//! CV-015.DS-007.US-1: the persona the person fixed for each Journey conversation (D3), kept in the home's
//! state so the choice survives a relaunch. The app parses it (`src/domain/personaChoice.ts`); this keeps it
//! bounded, regular and out of a symlink's reach, as `persona_carry_state` does for carried threads.

use serde_json::Value;
use std::fs;
use std::path::{Path, PathBuf};
use tauri::AppHandle;

const FILE_NAME: &str = "persona-choices.v1.json";
const MAX_PAYLOAD_BYTES: usize = 128 * 1024;
const UNAVAILABLE: &str = "The record of who answers in each conversation is unavailable.";

#[tauri::command(async)]
pub(crate) fn load_persona_choices(app: AppHandle) -> Result<Option<String>, String> {
    let _serialized = crate::native_command_serialization::acquire();
    load_at(&crate::home_state::home_state_dir(&app)?)
}

#[tauri::command(async)]
pub(crate) fn save_persona_choices(app: AppHandle, payload: String) -> Result<(), String> {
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
    if value.get("schemaVersion").and_then(Value::as_str) != Some("1.0.0") || !value.get("choices").is_some_and(Value::is_object) {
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
        let root = std::env::temp_dir().join(format!("persona-choices-{label}-{}", std::process::id()));
        let _ = fs::remove_dir_all(&root);
        root
    }

    #[test]
    fn a_record_is_kept_and_read_back_as_it_was_written() {
        let root = scratch("round-trip");
        assert_eq!(load_at(&root), Ok(None));
        let payload = r#"{"schemaVersion":"1.0.0","choices":{"mirror-desktop":"strategist"}}"#;
        save_at(&root, payload).unwrap();
        assert_eq!(load_at(&root), Ok(Some(payload.to_string())));
        let _ = fs::remove_dir_all(&root);
    }

    #[test]
    fn anything_but_a_bounded_record_is_refused() {
        let root = scratch("refused");
        for bad in ["nonsense", r#"{"schemaVersion":"2.0.0","choices":{}}"#, r#"{"schemaVersion":"1.0.0"}"#, r#"{"schemaVersion":"1.0.0","choices":[]}"#] {
            assert_eq!(save_at(&root, bad), Err(UNAVAILABLE.to_string()), "{bad}");
        }
        let huge = format!(r#"{{"schemaVersion":"1.0.0","choices":{{"k":"{}"}}}}"#, "x".repeat(MAX_PAYLOAD_BYTES));
        assert_eq!(save_at(&root, &huge), Err(UNAVAILABLE.to_string()));
        let _ = fs::remove_dir_all(&root);
    }

    #[cfg(unix)]
    #[test]
    fn a_symlinked_record_is_never_followed() {
        let root = scratch("symlink");
        fs::create_dir_all(&root).unwrap();
        let elsewhere = root.join("elsewhere.json");
        fs::write(&elsewhere, r#"{"schemaVersion":"1.0.0","choices":{}}"#).unwrap();
        std::os::unix::fs::symlink(&elsewhere, state_path(&root)).unwrap();
        assert_eq!(load_at(&root), Err(UNAVAILABLE.to_string()));
        assert_eq!(save_at(&root, r#"{"schemaVersion":"1.0.0","choices":{}}"#), Err(UNAVAILABLE.to_string()));
        let _ = fs::remove_dir_all(&root);
    }
}
