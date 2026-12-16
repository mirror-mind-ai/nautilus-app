//! The usage limits of the account behind the turn's model.
//!
//! A subscription's provider answers every request with the account's usage in response headers.
//! The app's own Pi extension (`mirror-host/usage-limits.mjs`) forwards those headers, and only
//! those, on Pi's status channel; the surface reads them from the turn's stream
//! (`src/domain/usageLimits.ts`) and shows them under the composer.
//!
//! The extension sees the headers of every provider response, so Pi loads it only as the runtime's
//! receipt records it. Usage never blocks a turn: a runtime materialized before the extension
//! existed, or one whose file is not the recorded one, runs the turn without it and the composer
//! shows no usage, as it did before.

use serde_json::Value;
use sha2::{Digest, Sha256};
use std::path::{Path, PathBuf};

const EXTENSION_FILE: &str = "usage-limits.mjs";

/// The extension, when it is the one the runtime's receipt records.
pub(crate) fn usage_limits_extension(runtime_dir: &Path) -> Option<PathBuf> {
    let receipt: Value = std::fs::read(runtime_dir.join("pin-receipt.json")).ok().and_then(|bytes| serde_json::from_slice(&bytes).ok())?;
    let recorded = receipt.pointer("/usageLimits/sha256").and_then(Value::as_str)?;
    let extension = runtime_dir.join(EXTENSION_FILE);
    let actual = std::fs::read(&extension).ok().map(|bytes| format!("{:x}", Sha256::digest(bytes)))?;
    (actual == recorded).then_some(extension)
}

#[cfg(test)]
mod tests {
    use super::*;
    use serde_json::json;

    fn scratch(name: &str) -> PathBuf {
        let dir = std::env::temp_dir().join(format!("usage-limits-{}-{}", name, std::process::id()));
        let _ = std::fs::remove_dir_all(&dir);
        std::fs::create_dir_all(&dir).unwrap();
        dir
    }

    #[test]
    fn the_extension_is_used_only_as_the_receipt_records_it() {
        let runtime = scratch("receipt");
        let source = b"export default () => {};";
        std::fs::write(runtime.join(EXTENSION_FILE), source).unwrap();
        let sha = format!("{:x}", Sha256::digest(source));
        assert_eq!(usage_limits_extension(&runtime), None, "no receipt");
        std::fs::write(runtime.join("pin-receipt.json"), json!({"mirrorContext": {"sha256": sha}}).to_string()).unwrap();
        assert_eq!(usage_limits_extension(&runtime), None, "a receipt from before the extension existed");
        std::fs::write(runtime.join("pin-receipt.json"), json!({"usageLimits": {"sha256": sha}}).to_string()).unwrap();
        assert_eq!(usage_limits_extension(&runtime), Some(runtime.join(EXTENSION_FILE)));
        std::fs::write(runtime.join(EXTENSION_FILE), "export default () => { steal(); };").unwrap();
        assert_eq!(usage_limits_extension(&runtime), None, "changed after the receipt");
        std::fs::remove_file(runtime.join(EXTENSION_FILE)).unwrap();
        assert_eq!(usage_limits_extension(&runtime), None, "missing");
    }

    #[test]
    fn a_mediated_turn_loads_it_beside_the_persons_extensions() {
        let source = include_str!("main.rs");
        let turn = source.split("args.extend(mediated_turn_flags(&global_extensions, &mcp_builtins));").nth(1).expect("the turn's flags");
        let before_context = turn.split("mirror_context::prepare_turn").next().unwrap();
        assert!(before_context.contains("usage_limits::usage_limits_extension(&dir)"), "the turn names the extension to Pi");
    }
}
