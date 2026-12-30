// CR078: durable store for Model Intents, the Navigator-authored bindings between a purpose
// and the model and thinking level that serve it.
//
// Deliberately separate from `agent-settings.json`. That file validates by exact key
// allowlist as a secret-exclusion guard, and its value rule admits neither spaces nor
// accents, so it cannot hold a label a person would write. Here the label is human text and
// is validated as such, while machine identifiers keep the stricter rule.
//
// CR256: 2.0.0 lets one purpose hold a model per provider and keeps the Navigator's provider
// order. 1.0.0, one model per intent, stays readable; the app writes 2.0.0 back.
//
// CR257: 2.1.0 adds an optional line saying when to use an intent. The app writes 2.1.0 only
// while some intent carries one, so a store without them stays readable by older apps.
use serde_json::Value;
use std::{fs, io::Write, path::Path};
use tauri::{AppHandle, Manager};

const MODEL_INTENTS_FILE: &str = "model-intents.json";
const MODEL_INTENTS_MAX_BYTES: usize = 64 * 1024;
const MODEL_INTENTS_MAX: usize = 12;
const MODEL_INTENT_LABEL_MAX_CHARS: usize = 80;
const MODEL_INTENT_BINDINGS_MAX: usize = 4;
const MODEL_INTENT_USE_MAX_CHARS: usize = 160;

#[tauri::command(async)]
pub fn load_model_intents(app: AppHandle) -> Result<Option<String>, String> {
    let _serialized = crate::native_command_serialization::acquire();
    let app_data_dir = app
        .path()
        .app_data_dir()
        .map_err(|error| error.to_string())?;
    load_model_intents_at(&app_data_dir)
}

#[tauri::command(async)]
pub fn save_model_intents(app: AppHandle, payload: String) -> Result<(), String> {
    let _serialized = crate::native_command_serialization::acquire();
    let app_data_dir = app
        .path()
        .app_data_dir()
        .map_err(|error| error.to_string())?;
    save_model_intents_at(&app_data_dir, &payload)
}

/// RS034 CR427: the store's text written to a file the person chooses, and nowhere else. The payload is
/// held to what a saved store is, so the file carries labels, models and thinking levels and never a key.
#[tauri::command(async)]
pub fn export_model_intents(payload: String) -> Result<Option<String>, String> {
    let _serialized = crate::native_command_serialization::acquire();
    validate_model_intents_payload(&payload)?;
    let target = rfd::FileDialog::new()
        .set_title("Export Model Intents")
        .set_file_name(MODEL_INTENTS_FILE)
        .add_filter("Model Intents", &["json"])
        .save_file();
    let Some(target) = target else { return Ok(None) };
    write_export_at(&target, &payload)?;
    Ok(Some(target.to_string_lossy().into_owned()))
}

/// RS034 CR427: the text of a file the person chooses, bounded as the store is. The app checks its
/// shape and shows what an import would change before anything is saved.
#[tauri::command(async)]
pub fn read_model_intents_file() -> Result<Option<String>, String> {
    let _serialized = crate::native_command_serialization::acquire();
    let source = rfd::FileDialog::new()
        .set_title("Import Model Intents")
        .add_filter("Model Intents", &["json"])
        .pick_file();
    let Some(source) = source else { return Ok(None) };
    read_import_at(&source).map(Some)
}

fn write_export_at(target: &Path, payload: &str) -> Result<(), String> {
    validate_model_intents_payload(payload)?;
    if let Ok(metadata) = fs::symlink_metadata(target) {
        if metadata.file_type().is_symlink() || !metadata.is_file() {
            return Err("Nautilus writes the export only to a plain file.".to_string());
        }
    }
    fs::write(target, payload.as_bytes()).map_err(|error| format!("Could not write the export: {error}"))
}

fn read_import_at(source: &Path) -> Result<String, String> {
    let metadata = fs::metadata(source).map_err(|error| format!("Could not read the file: {error}"))?;
    if !metadata.is_file() {
        return Err("This is not a file Nautilus can read.".to_string());
    }
    if metadata.len() > MODEL_INTENTS_MAX_BYTES as u64 {
        return Err("This file is not a set of Model Intents: it is larger than such a file can be.".to_string());
    }
    let bytes = fs::read(source).map_err(|error| format!("Could not read the file: {error}"))?;
    String::from_utf8(bytes).map_err(|_| "This file is not a set of Model Intents: it is not text.".to_string())
}

fn load_model_intents_at(app_data_dir: &Path) -> Result<Option<String>, String> {
    validate_safe_directory(app_data_dir, false)?;
    let path = app_data_dir.join(MODEL_INTENTS_FILE);
    if !path.exists() {
        return Ok(None);
    }
    let metadata = fs::symlink_metadata(&path)
        .map_err(|error| format!("Could not inspect model intents: {}", error))?;
    if metadata.file_type().is_symlink() || !metadata.is_file() {
        return Err("Model intents path is not a safe regular file.".to_string());
    }
    if metadata.len() > MODEL_INTENTS_MAX_BYTES as u64 {
        return Err("Model intents exceed the storage limit.".to_string());
    }
    let payload = fs::read_to_string(&path)
        .map_err(|error| format!("Could not load model intents: {}", error))?;
    validate_model_intents_payload(&payload)?;
    Ok(Some(payload))
}

fn save_model_intents_at(app_data_dir: &Path, payload: &str) -> Result<(), String> {
    validate_model_intents_payload(payload)?;
    if !app_data_dir.exists() {
        fs::create_dir_all(app_data_dir)
            .map_err(|error| format!("Could not create model intents directory: {}", error))?;
    }
    validate_safe_directory(app_data_dir, true)?;
    let path = app_data_dir.join(MODEL_INTENTS_FILE);
    if path.exists() {
        let metadata = fs::symlink_metadata(&path)
            .map_err(|error| format!("Could not inspect model intents target: {}", error))?;
        if metadata.file_type().is_symlink() || !metadata.is_file() {
            return Err("Model intents target is not a safe regular file.".to_string());
        }
    }
    let staged = app_data_dir.join(format!("{}.tmp", MODEL_INTENTS_FILE));
    if staged.exists() {
        let metadata = fs::symlink_metadata(&staged)
            .map_err(|error| format!("Could not inspect staged model intents: {}", error))?;
        if metadata.file_type().is_symlink() || !metadata.is_file() {
            return Err("Staged model intents path is unsafe.".to_string());
        }
        fs::remove_file(&staged)
            .map_err(|error| format!("Could not clear staged model intents: {}", error))?;
    }
    let mut options = fs::OpenOptions::new();
    options.write(true).create_new(true);
    let mut file = options
        .open(&staged)
        .map_err(|error| format!("Could not stage model intents: {}", error))?;
    file.write_all(payload.as_bytes())
        .and_then(|_| file.sync_all())
        .map_err(|error| format!("Could not write staged model intents: {}", error))?;
    fs::rename(&staged, &path)
        .map_err(|error| format!("Could not publish model intents: {}", error))
}

fn validate_safe_directory(path: &Path, must_exist: bool) -> Result<(), String> {
    if !path.exists() {
        return if must_exist {
            Err("Model intents directory does not exist.".to_string())
        } else {
            Ok(())
        };
    }
    let metadata = fs::symlink_metadata(path)
        .map_err(|error| format!("Could not inspect model intents directory: {}", error))?;
    if metadata.file_type().is_symlink() || !metadata.is_dir() {
        return Err("Model intents directory is unsafe.".to_string());
    }
    Ok(())
}

fn validate_model_intents_payload(payload: &str) -> Result<(), String> {
    if payload.len() > MODEL_INTENTS_MAX_BYTES {
        return Err("Model intents exceed the storage limit.".to_string());
    }
    let root: Value = serde_json::from_str(payload)
        .map_err(|_| "Model intents contain malformed JSON.".to_string())?;
    let root = root
        .as_object()
        .ok_or_else(|| "Model intents root is invalid.".to_string())?;
    let (legacy, with_use) = match root.get("schemaVersion").and_then(Value::as_str) {
        Some("1.0.0") => (true, false),
        Some("2.0.0") => (false, false),
        Some("2.1.0") => (false, true),
        _ => return Err("Model intents schema version is unsupported.".to_string()),
    };
    if legacy {
        exact_json_keys(root.keys().map(String::as_str), &["schemaVersion", "intents"], "root")?;
    } else {
        exact_json_keys(
            root.keys().map(String::as_str),
            &["schemaVersion", "providerOrder", "intents"],
            "root",
        )?;
        validate_provider_order(root.get("providerOrder"))?;
    }
    let intents = root
        .get("intents")
        .and_then(Value::as_array)
        .ok_or_else(|| "Model intents collection is invalid.".to_string())?;
    if intents.len() > MODEL_INTENTS_MAX {
        return Err("Model intents reached their limit.".to_string());
    }
    let mut identities = std::collections::BTreeSet::new();
    for intent in intents {
        let intent = intent
            .as_object()
            .ok_or_else(|| "Model intent is invalid.".to_string())?;
        let shape: &[&str] = if legacy {
            &["id", "label", "model", "thinkingLevel"]
        } else {
            &["id", "label", "bindings"]
        };
        let use_line = if with_use { intent.get("whenToUse") } else { None };
        exact_json_keys(
            intent.keys().map(String::as_str).filter(|key| use_line.is_none() || *key != "whenToUse"),
            shape,
            "intent",
        )?;
        if let Some(line) = use_line {
            if !line.as_str().is_some_and(valid_use) {
                return Err("Model intent use is invalid.".to_string());
            }
        }
        let id = intent
            .get("id")
            .and_then(Value::as_str)
            .filter(|value| valid_identifier(value))
            .ok_or_else(|| "Model intent identity is invalid.".to_string())?;
        if !identities.insert(id.to_string()) {
            return Err("Model intent identity is already used.".to_string());
        }
        let label = intent
            .get("label")
            .and_then(Value::as_str)
            .ok_or_else(|| "Model intent label is invalid.".to_string())?;
        if !valid_label(label) {
            return Err("Model intent label is invalid.".to_string());
        }
        if legacy {
            validate_binding_values(intent)?;
        } else {
            validate_bindings(intent.get("bindings"))?;
        }
    }
    Ok(())
}

fn validate_bindings(value: Option<&Value>) -> Result<(), String> {
    let bindings = value
        .and_then(Value::as_array)
        .filter(|bindings| !bindings.is_empty())
        .ok_or_else(|| "Model intent needs a model.".to_string())?;
    if bindings.len() > MODEL_INTENT_BINDINGS_MAX {
        return Err("Model intent has too many models.".to_string());
    }
    let mut providers = std::collections::BTreeSet::new();
    for binding in bindings {
        let binding = binding
            .as_object()
            .ok_or_else(|| "Model intent binding is invalid.".to_string())?;
        exact_json_keys(binding.keys().map(String::as_str), &["model", "thinkingLevel"], "intent binding")?;
        validate_binding_values(binding)?;
        let provider = binding["model"]["provider"].as_str().unwrap_or_default();
        if !providers.insert(provider.to_string()) {
            return Err("Model intent uses a provider twice.".to_string());
        }
    }
    Ok(())
}

/// A model and a thinking level: the pair a 1.0.0 intent holds directly and a binding holds now.
fn validate_binding_values(binding: &serde_json::Map<String, Value>) -> Result<(), String> {
    validate_intent_model(binding.get("model"))?;
    let thinking = binding
        .get("thinkingLevel")
        .and_then(Value::as_str)
        .ok_or_else(|| "Model intent thinking level is invalid.".to_string())?;
    if !matches!(
        thinking,
        "pi-default" | "off" | "minimal" | "low" | "medium" | "high" | "xhigh" | "max"
    ) {
        return Err("Model intent thinking level is invalid.".to_string());
    }
    Ok(())
}

fn validate_provider_order(value: Option<&Value>) -> Result<(), String> {
    let invalid = || "Model intents provider order is invalid.".to_string();
    let order = value.and_then(Value::as_array).ok_or_else(invalid)?;
    if order.len() > MODEL_INTENTS_MAX * MODEL_INTENT_BINDINGS_MAX {
        return Err(invalid());
    }
    let mut seen = std::collections::BTreeSet::new();
    for provider in order {
        let provider = provider.as_str().ok_or_else(invalid)?;
        if !valid_machine_value(provider) || provider.contains('/') || !seen.insert(provider) {
            return Err(invalid());
        }
    }
    Ok(())
}

fn validate_intent_model(value: Option<&Value>) -> Result<(), String> {
    let model = value
        .and_then(Value::as_object)
        .ok_or_else(|| "Model intent model is invalid.".to_string())?;
    exact_json_keys(model.keys().map(String::as_str), &["provider", "model"], "intent model")?;
    let provider = model
        .get("provider")
        .and_then(Value::as_str)
        .ok_or_else(|| "Model intent provider is invalid.".to_string())?;
    if !valid_machine_value(provider) || provider.contains('/') {
        return Err("Model intent provider is invalid.".to_string());
    }
    let name = model
        .get("model")
        .and_then(Value::as_str)
        .ok_or_else(|| "Model intent model is invalid.".to_string())?;
    if !valid_machine_value(name) {
        return Err("Model intent model is invalid.".to_string());
    }
    Ok(())
}

/// A human label: bounded, carrying at least one word, hiding no control characters.
/// Spaces and accents are the point; the agent settings value rule admits neither.
fn valid_label(value: &str) -> bool {
    let trimmed = value.trim();
    !trimmed.is_empty()
        && trimmed.chars().count() <= MODEL_INTENT_LABEL_MAX_CHARS
        && !value
            .chars()
            .any(|character| character.is_control() || character == '\u{2028}' || character == '\u{2029}')
}

/// CR257: a line of human text saying when to use an intent; blank is allowed and dropped by the app.
fn valid_use(value: &str) -> bool {
    value.trim().chars().count() <= MODEL_INTENT_USE_MAX_CHARS
        && !value
            .chars()
            .any(|character| character.is_control() || character == '\u{2028}' || character == '\u{2029}')
}

fn valid_identifier(value: &str) -> bool {
    let bytes = value.as_bytes();
    (2..=80).contains(&bytes.len())
        && bytes
            .iter()
            .all(|byte| byte.is_ascii_lowercase() || byte.is_ascii_digit() || *byte == b'-')
        && !bytes.first().is_some_and(|byte| *byte == b'-')
        && !bytes.last().is_some_and(|byte| *byte == b'-')
}

fn valid_machine_value(value: &str) -> bool {
    let bytes = value.as_bytes();
    (1..=160).contains(&bytes.len())
        && bytes[0].is_ascii_alphanumeric()
        && bytes.iter().all(|byte| {
            byte.is_ascii_alphanumeric() || matches!(byte, b'.' | b'_' | b':' | b'+' | b'/' | b'-')
        })
}

fn exact_json_keys<'a>(
    keys: impl Iterator<Item = &'a str>,
    allowed: &[&str],
    label: &str,
) -> Result<(), String> {
    let mut seen = std::collections::BTreeSet::new();
    for key in keys {
        if !allowed.contains(&key) {
            return Err(format!("Model intents {} contains an unsupported field.", label));
        }
        seen.insert(key);
    }
    if seen.len() != allowed.len() {
        return Err(format!("Model intents {} is missing a required field.", label));
    }
    Ok(())
}

#[cfg(test)]
mod tests {
    use super::*;
    use serde_json::json;
    use std::time::{SystemTime, UNIX_EPOCH};

    #[test]
    fn an_export_is_a_valid_store_written_where_chosen_and_an_import_is_bounded() {
        let root = test_root("cr427-transfer");
        fs::create_dir_all(&root).unwrap();
        let payload = json!({"schemaVersion": "2.0.0", "providerOrder": [], "intents": [
            {"id": "writing", "label": "Writing", "bindings": [{"model": {"provider": "openai-codex", "model": "gpt-5.5"}, "thinkingLevel": "medium"}]}
        ]}).to_string();
        let target = root.join("mine.json");
        write_export_at(&target, &payload).unwrap();
        assert_eq!(read_import_at(&target).unwrap(), payload);
        // A payload the store would refuse is never written.
        let bad = root.join("bad.json");
        assert!(write_export_at(&bad, "{\"apiKey\": \"sk\"}").is_err());
        assert!(!bad.exists());
        // A file larger than a store can be, or not text, is refused.
        let big = root.join("big.json");
        fs::write(&big, vec![b' '; MODEL_INTENTS_MAX_BYTES + 1]).unwrap();
        assert!(read_import_at(&big).unwrap_err().contains("larger"));
        let binary = root.join("binary.json");
        fs::write(&binary, [0xff, 0xfe, 0x00]).unwrap();
        assert!(read_import_at(&binary).unwrap_err().contains("not text"));
        assert!(read_import_at(&root).is_err());
        let _ = fs::remove_dir_all(&root);
    }

    fn test_root(label: &str) -> std::path::PathBuf {
        std::env::temp_dir().join(format!(
            "nautilus-{}-{}",
            label,
            SystemTime::now().duration_since(UNIX_EPOCH).unwrap().as_nanos(),
        ))
    }

    fn payload() -> String {
        json!({
            "schemaVersion": "1.0.0",
            "intents": [{
                "id": "intent-everyday",
                "label": "Para tarefas cotidianas",
                "model": {"provider": "openai-codex", "model": "gpt-5.5"},
                "thinkingLevel": "medium"
            }]
        })
        .to_string()
    }

    #[test]
    fn accepts_the_human_labels_the_agent_settings_rule_cannot_express() {
        // Spaces and accents are exactly why this store exists.
        assert!(validate_model_intents_payload(&payload()).is_ok());
        let accented = payload().replace(
            "Para tarefas cotidianas",
            "Para as implementações mais difíceis",
        );
        assert!(validate_model_intents_payload(&accented).is_ok());
    }

    #[test]
    fn rejects_labels_that_are_empty_oversized_or_hide_control_characters() {
        let empty = payload().replace("Para tarefas cotidianas", "   ");
        assert_eq!(
            validate_model_intents_payload(&empty).unwrap_err(),
            "Model intent label is invalid."
        );
        let oversized = payload().replace("Para tarefas cotidianas", &"a".repeat(81));
        assert_eq!(
            validate_model_intents_payload(&oversized).unwrap_err(),
            "Model intent label is invalid."
        );
        let broken = payload().replace("Para tarefas cotidianas", "linha\\nquebrada");
        assert_eq!(
            validate_model_intents_payload(&broken).unwrap_err(),
            "Model intent label is invalid."
        );
        // Counted in characters, not bytes: an accented label at the bound still fits.
        let bounded = payload().replace("Para tarefas cotidianas", &"é".repeat(80));
        assert!(validate_model_intents_payload(&bounded).is_ok());
    }

    fn payload_v2() -> String {
        json!({
            "schemaVersion": "2.0.0",
            "providerOrder": ["claude-bridge"],
            "intents": [{
                "id": "execucao-seria",
                "label": "Execução Séria",
                "bindings": [
                    {"model": {"provider": "claude-bridge", "model": "claude-opus-5-5"}, "thinkingLevel": "pi-default"},
                    {"model": {"provider": "openai-codex", "model": "gpt-6.1-sol"}, "thinkingLevel": "high"}
                ]
            }]
        })
        .to_string()
    }

    // CR256: a purpose served by several providers, written as 2.0.0; 1.0.0 stays readable.
    #[test]
    fn accepts_a_purpose_served_by_several_providers_and_still_reads_one_model_intents() {
        assert!(validate_model_intents_payload(&payload_v2()).is_ok());
        assert!(validate_model_intents_payload(&payload()).is_ok());
        // Each schema keeps its own exact shape.
        assert!(validate_model_intents_payload(&payload_v2().replace("\"bindings\"", "\"model\"")).is_err());
        assert!(validate_model_intents_payload(r#"{"schemaVersion":"2.0.0","intents":[]}"#).is_err());
    }

    #[test]
    fn refuses_bindings_that_are_empty_repeat_a_provider_or_exceed_the_bound() {
        let empty = json!({"schemaVersion":"2.0.0","providerOrder":[],"intents":[
            {"id":"intent-a","label":"A","bindings":[]}
        ]})
        .to_string();
        assert_eq!(validate_model_intents_payload(&empty).unwrap_err(), "Model intent needs a model.");
        let repeated = payload_v2().replace("openai-codex", "claude-bridge");
        assert_eq!(
            validate_model_intents_payload(&repeated).unwrap_err(),
            "Model intent uses a provider twice."
        );
        let binding = |index: usize| json!({"model":{"provider":format!("p{}", index),"model":"m"},"thinkingLevel":"low"});
        let many = json!({"schemaVersion":"2.0.0","providerOrder":[],"intents":[
            {"id":"intent-a","label":"A","bindings":(0..5).map(binding).collect::<Vec<_>>()}
        ]})
        .to_string();
        assert_eq!(
            validate_model_intents_payload(&many).unwrap_err(),
            "Model intent has too many models."
        );
        let bad_order = payload_v2().replace("[\"claude-bridge\"]", "[\"claude bridge\"]");
        assert_eq!(
            validate_model_intents_payload(&bad_order).unwrap_err(),
            "Model intents provider order is invalid."
        );
        let repeated_order = payload_v2().replace("[\"claude-bridge\"]", "[\"a\",\"a\"]");
        assert_eq!(
            validate_model_intents_payload(&repeated_order).unwrap_err(),
            "Model intents provider order is invalid."
        );
    }

    // CR257: 2.1.0 adds an optional line saying when to use an intent; 2.0.0 keeps its exact shape.
    #[test]
    fn reads_when_to_use_only_in_2_1_0_and_bounds_it() {
        let with_use = |version: &str, line: &str| {
            json!({"schemaVersion": version, "providerOrder": [], "intents": [
                {"id":"intent-a","label":"A","whenToUse": line,"bindings":[
                    {"model":{"provider":"p","model":"m"},"thinkingLevel":"low"}
                ]}
            ]})
            .to_string()
        };
        assert!(validate_model_intents_payload(&with_use("2.1.0", "Quando vai chegar a um cliente.")).is_ok());
        assert!(validate_model_intents_payload(&with_use("2.1.0", &"é".repeat(160))).is_ok());
        assert_eq!(
            validate_model_intents_payload(&with_use("2.0.0", "Quando.")).unwrap_err(),
            "Model intents intent contains an unsupported field."
        );
        assert_eq!(
            validate_model_intents_payload(&with_use("2.1.0", &"a".repeat(161))).unwrap_err(),
            "Model intent use is invalid."
        );
        assert_eq!(
            validate_model_intents_payload(&with_use("2.1.0", "linha\nquebrada")).unwrap_err(),
            "Model intent use is invalid."
        );
        // The line is optional in 2.1.0.
        assert!(validate_model_intents_payload(&payload_v2().replace("2.0.0", "2.1.0")).is_ok());
    }

    #[test]
    fn rejects_unsupported_shape_identity_and_machine_values() {
        assert_eq!(
            validate_model_intents_payload(r#"{"schemaVersion":"3.0.0","intents":[]}"#).unwrap_err(),
            "Model intents schema version is unsupported."
        );
        assert!(validate_model_intents_payload(r#"{"schemaVersion":"1.0.0","intents":[],"extra":1}"#).is_err());
        let duplicated = json!({
            "schemaVersion": "1.0.0",
            "intents": [
                {"id":"intent-a","label":"A","model":{"provider":"p","model":"m"},"thinkingLevel":"high"},
                {"id":"intent-a","label":"B","model":{"provider":"p","model":"m"},"thinkingLevel":"low"}
            ]
        })
        .to_string();
        assert_eq!(
            validate_model_intents_payload(&duplicated).unwrap_err(),
            "Model intent identity is already used."
        );
        let spaced_provider = payload().replace("openai-codex", "open ai");
        assert_eq!(
            validate_model_intents_payload(&spaced_provider).unwrap_err(),
            "Model intent provider is invalid."
        );
        let bad_thinking = payload().replace("\"medium\"", "\"turbo\"");
        assert_eq!(
            validate_model_intents_payload(&bad_thinking).unwrap_err(),
            "Model intent thinking level is invalid."
        );
    }

    #[test]
    fn atomically_publishes_and_reloads_without_leaving_a_staged_file() {
        let root = test_root("model-intents");
        assert_eq!(load_model_intents_at(&root).unwrap(), None);
        save_model_intents_at(&root, &payload()).unwrap();
        assert_eq!(load_model_intents_at(&root).unwrap(), Some(payload()));
        assert!(!root.join(format!("{}.tmp", MODEL_INTENTS_FILE)).exists());

        // A rejected payload leaves the published file untouched.
        let before = fs::read_to_string(root.join(MODEL_INTENTS_FILE)).unwrap();
        assert!(save_model_intents_at(&root, r#"{"schemaVersion":"1.0.0"}"#).is_err());
        assert_eq!(fs::read_to_string(root.join(MODEL_INTENTS_FILE)).unwrap(), before);
        fs::remove_dir_all(root).unwrap();
    }
}
