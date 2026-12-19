//! The manual of the installed app, offered to the agent as a skill.
//!
//! `nautilus-manual/` is a resource of the bundle: `SKILL.md` at its root, the shipped chapters
//! beside it and `extension.mjs`, which hands Pi the folder it lives in through `resources_discover`.
//! Turns keep `--no-skills`; the skill reaches Pi as an extension's resource, the way the usage
//! limits do, so no turn carries `--skill`. A bundle without the resource runs the turn without it.

use std::path::{Path, PathBuf};

const MANUAL_DIR: &str = "nautilus-manual";
const EXTENSION_FILE: &str = "extension.mjs";

/// The extension of the manual, when the resource holds the skill beside it.
pub(crate) fn manual_skill_extension(resources_dir: &Path) -> Option<PathBuf> {
    let manual = resources_dir.join(MANUAL_DIR);
    let extension = manual.join(EXTENSION_FILE);
    (extension.is_file() && manual.join("SKILL.md").is_file()).then_some(extension)
}

#[cfg(test)]
mod tests {
    use super::*;

    fn scratch(name: &str) -> PathBuf {
        let dir = std::env::temp_dir().join(format!("manual-skill-{}-{}", name, std::process::id()));
        let _ = std::fs::remove_dir_all(&dir);
        std::fs::create_dir_all(&dir).unwrap();
        dir
    }

    #[test]
    fn the_extension_is_offered_only_with_the_skill_beside_it() {
        let resources = scratch("resource");
        let manual = resources.join("nautilus-manual");
        assert_eq!(manual_skill_extension(&resources), None, "no resource");
        std::fs::create_dir_all(&manual).unwrap();
        std::fs::write(manual.join("extension.mjs"), "export default () => {};").unwrap();
        assert_eq!(manual_skill_extension(&resources), None, "an extension without its skill");
        std::fs::write(manual.join("SKILL.md"), "---\nname: nautilus-manual\n---\n").unwrap();
        assert_eq!(manual_skill_extension(&resources), Some(manual.join("extension.mjs")));
        std::fs::remove_file(manual.join("extension.mjs")).unwrap();
        assert_eq!(manual_skill_extension(&resources), None, "a skill without its extension");
    }

    #[test]
    fn a_mediated_turn_loads_it_beside_the_persons_extensions() {
        let source = include_str!("main.rs");
        let turn = source.split("args.extend(mediated_turn_flags(&global_extensions, &mcp_builtins));").nth(1).expect("the turn's flags");
        let before_context = turn.split("mirror_context::prepare_turn").next().unwrap();
        assert!(before_context.contains("manual_skill::manual_skill_extension("), "the turn names the manual's extension to Pi");
    }

    #[test]
    fn no_turn_carries_a_skill_flag() {
        let source = include_str!("main.rs");
        assert!(!source.contains("\"--skill\""), "the manual reaches Pi as a resource, not as a flag");
    }
}
