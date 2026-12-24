//! CV-015.DS-005.US-2: the record of each thread carried from a persona into a Journey, kept in the home's
//! state beside the persona's thread: the passage the persona records in its journal on its next turn (D8),
//! and the line above an existing conversation's composer while the prepared message waits (D7). The app
//! parses it (`src/domain/personaCarry.ts`); this keeps it bounded, regular and out of a symlink's reach.

use serde_json::Value;
use std::fs;
use std::path::{Path, PathBuf};
use tauri::AppHandle;

const FILE_NAME: &str = "persona-carries.v1.json";
const MAX_PAYLOAD_BYTES: usize = 256 * 1024;
const UNAVAILABLE: &str = "The record of carried conversations is unavailable.";

#[tauri::command(async)]
pub(crate) fn load_persona_carries(app: AppHandle) -> Result<Option<String>, String> {
    let _serialized = crate::native_command_serialization::acquire();
    load_at(&crate::home_state::home_state_dir(&app)?)
}

#[tauri::command(async)]
pub(crate) fn save_persona_carries(app: AppHandle, payload: String) -> Result<(), String> {
    let _serialized = crate::native_command_serialization::acquire();
    save_at(&crate::home_state::home_state_dir(&app)?, &payload)
}

fn state_path(root: &Path) -> PathBuf {
    root.join(FILE_NAME)
}

fn validate_payload(payload: &str) -> Result<(), String> {
    if payload.len() > MAX_PAYLOAD_BYTES {
        return Err(UNAVAILABLE.to_string());
    }
    let value: Value = serde_json::from_str(payload).map_err(|_| UNAVAILABLE.to_string())?;
    if value.get("schemaVersion").and_then(Value::as_str) != Some("1.0.0") || !value.get("carries").is_some_and(Value::is_array) {
        return Err(UNAVAILABLE.to_string());
    }
    Ok(())
}

fn load_at(root: &Path) -> Result<Option<String>, String> {
    let path = state_path(root);
    let metadata = match fs::symlink_metadata(&path) {
        Ok(metadata) => metadata,
        Err(error) if error.kind() == std::io::ErrorKind::NotFound => return Ok(None),
        Err(_) => return Err(UNAVAILABLE.to_string()),
    };
    if metadata.file_type().is_symlink() || !metadata.is_file() || metadata.len() as usize > MAX_PAYLOAD_BYTES {
        return Err(UNAVAILABLE.to_string());
    }
    let payload = fs::read_to_string(path).map_err(|_| UNAVAILABLE.to_string())?;
    validate_payload(&payload)?;
    Ok(Some(payload))
}

fn save_at(root: &Path, payload: &str) -> Result<(), String> {
    validate_payload(payload)?;
    fs::create_dir_all(root).map_err(|_| UNAVAILABLE.to_string())?;
    if fs::symlink_metadata(root).map_err(|_| UNAVAILABLE.to_string())?.file_type().is_symlink() {
        return Err(UNAVAILABLE.to_string());
    }
    let target = state_path(root);
    if fs::symlink_metadata(&target).is_ok_and(|metadata| metadata.file_type().is_symlink()) {
        return Err(UNAVAILABLE.to_string());
    }
    let staged = root.join(format!("{FILE_NAME}.tmp"));
    fs::write(&staged, payload).map_err(|_| UNAVAILABLE.to_string())?;
    fs::rename(&staged, &target).map_err(|_| UNAVAILABLE.to_string())
}

#[cfg(test)]
mod tests {
    use super::*;

    fn scratch(label: &str) -> PathBuf {
        let root = std::env::temp_dir().join(format!("persona-carries-{label}-{}", std::process::id()));
        let _ = fs::remove_dir_all(&root);
        root
    }

    #[test]
    fn a_record_is_kept_and_read_back_as_it_was_written() {
        let root = scratch("round-trip");
        assert_eq!(load_at(&root), Ok(None));
        let payload = r#"{"schemaVersion":"1.0.0","carries":[{"id":"a"}]}"#;
        save_at(&root, payload).unwrap();
        assert_eq!(load_at(&root), Ok(Some(payload.to_string())));
        let _ = fs::remove_dir_all(&root);
    }

    #[test]
    fn anything_but_a_bounded_record_is_refused() {
        let root = scratch("refused");
        for bad in ["nonsense", r#"{"schemaVersion":"2.0.0","carries":[]}"#, r#"{"schemaVersion":"1.0.0"}"#] {
            assert_eq!(save_at(&root, bad), Err(UNAVAILABLE.to_string()), "{bad}");
        }
        let huge = format!(r#"{{"schemaVersion":"1.0.0","carries":["{}"]}}"#, "x".repeat(MAX_PAYLOAD_BYTES));
        assert_eq!(save_at(&root, &huge), Err(UNAVAILABLE.to_string()));
        let _ = fs::remove_dir_all(&root);
    }

    #[cfg(unix)]
    #[test]
    fn a_symlinked_record_is_never_followed() {
        let root = scratch("symlink");
        fs::create_dir_all(&root).unwrap();
        let elsewhere = root.join("elsewhere.json");
        fs::write(&elsewhere, r#"{"schemaVersion":"1.0.0","carries":[]}"#).unwrap();
        std::os::unix::fs::symlink(&elsewhere, state_path(&root)).unwrap();
        assert_eq!(load_at(&root), Err(UNAVAILABLE.to_string()));
        assert_eq!(save_at(&root, r#"{"schemaVersion":"1.0.0","carries":[]}"#), Err(UNAVAILABLE.to_string()));
        let _ = fs::remove_dir_all(&root);
    }
}
