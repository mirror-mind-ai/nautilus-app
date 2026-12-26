//! CV-010.DS-005 slice 3d: Mirror's context before the model.
//!
//! Before a mediated turn starts Pi, the app asks the Mirror host for the turn's context (Core's
//! `deliverMirrorContext`, the terminal's doorman as a call) with the OpenRouter key kept in the
//! Keychain. A block is written, owner-only, to a file of this turn's in the home's state folder,
//! and Pi starts with the app's own extension (`mirror-host/mirror-context.mjs`, checked against the
//! runtime's receipt) and `MIRROR_DESKTOP_CONTEXT_FILE` naming the file. The extension hands the
//! block to the model as the hidden `mirror-context` message the terminal sends.
//!
//! Context never blocks a turn. No key, a refusal, the host's deadline (30 s, longer than Core's
//! own provider bounds) or a block it cannot write: the turn goes on without context and says so
//! once, as a warning on the turn.
//!
//! When the turn ends the file and its compaction marker are removed. If Pi compacted the session
//! during the turn, the extension left the marker, and the host is told: the next turn delivers the
//! full folder again. A manual compaction tells the host too.

use serde_json::{json, Value};
use sha2::{Digest, Sha256};
use std::io::Write;
use std::path::{Path, PathBuf};
use tauri::AppHandle;

pub(crate) const CONTEXT_ENV: &str = "MIRROR_DESKTOP_CONTEXT_FILE";
const CONTEXT_DIR: &str = "mirror-context";
const MAX_BLOCK_BYTES: usize = 1_048_576;
const WITHOUT: &str = "This turn went without Mirror's context:";

/// What a turn carries into Pi: the file the extension reads (it may never be written), and the
/// warning to show when there is no context.
pub(crate) struct TurnContext {
    pub file: Option<PathBuf>,
    pub note: Option<String>,
    /// The note is the person's own choice (no key kept), said once per Conversation.
    pub chosen: bool,
    /// CR188: the persona the delivered context speaks as, so the surface names it before the model
    /// writes; None when no context reaches the turn.
    pub persona: Option<String>,
    /// CR213: the delivered context named no persona (the host's `persona` is null), so the agent
    /// speaks; distinct from a turn the context never reached, which says nothing either way.
    pub no_persona: bool,
    /// CR216: the persona's own name, which the Core hands beside its id (Core CR204); None when it
    /// keeps none, and always None without `persona`.
    pub persona_name: Option<String>,
}

/// Conversations already told that no key is kept, for this launch of the app.
static TOLD_NO_KEY: std::sync::Mutex<Option<std::collections::HashSet<String>>> = std::sync::Mutex::new(None);

/// Whether a turn's note is shown: a failure always, the person's own choice once per session.
pub(crate) fn note_to_show(context: &TurnContext, session_id: &str, told: &mut std::collections::HashSet<String>) -> Option<String> {
    let note = context.note.clone()?;
    if context.chosen && !told.insert(session_id.to_string()) {
        return None;
    }
    Some(note)
}

/// The host's answer, as the turn needs it.
#[derive(Debug, PartialEq)]
pub(crate) enum Delivery {
    Nothing,
    Block(String),
}

pub(crate) fn parse_delivery(result: &Value) -> Result<Delivery, String> {
    let kind = result.get("kind").and_then(Value::as_str);
    let block = result.get("block").and_then(Value::as_str);
    match (kind, block) {
        (Some("nothing"), _) => Ok(Delivery::Nothing),
        (Some("full" | "delta"), Some(block)) if !block.trim().is_empty() => Ok(Delivery::Block(block.to_string())),
        _ => Err("the Mirror host's answer could not be read.".to_string()),
    }
}

/// The session's persona after the delivery, when it is a persona id.
fn delivered_persona(result: &Value) -> Option<String> {
    let persona = result.get("persona")?.as_str()?;
    is_persona_id(persona).then(|| persona.to_string())
}

/// CR216: the name the Core keeps for the delivered persona, when it is one a bubble can show.
fn delivered_persona_name(result: &Value) -> Option<String> {
    delivered_persona(result)?;
    readable_persona_name(result.get("personaName")?.as_str()?)
}

/// A name trimmed, of 1 to 80 characters, with no control character.
fn readable_persona_name(name: &str) -> Option<String> {
    let name = name.trim();
    let count = name.chars().count();
    ((1..=MAX_PERSONA_NAME_CHARS).contains(&count) && !name.chars().any(char::is_control)).then(|| name.to_string())
}

pub(crate) fn is_persona_id(persona: &str) -> bool {
    !persona.is_empty() && persona.bytes().all(|byte| byte.is_ascii_lowercase() || byte.is_ascii_digit() || byte == b'-')
}

/// CR188: the persona as the Mirror context event the stream already reads (`persona_context`).
/// CR216: with the persona's name when the Core keeps one.
pub(crate) fn persona_event_line(journey_id: &str, persona: &str, name: Option<&str>) -> String {
    let mut event = json!({"type": "mirror_context", "schemaVersion": "0.1.0", "mode": "mirror", "journeyId": journey_id, "persona": persona});
    if let Some(name) = name {
        event["personaName"] = json!(name);
    }
    format!("{event}\n")
}

/// CR216: the names the Core handed for this home's personas, by id. A Pi transcript keeps only the
/// id, so a Conversation read again finds the name here, the one its live turn showed.
pub(crate) const PERSONA_NAMES_FILE: &str = "persona-names.json";
const MAX_PERSONA_NAME_CHARS: usize = 80;
const MAX_PERSONA_NAMES: usize = 512;
const MAX_PERSONA_NAMES_BYTES: u64 = 65_536;

/// The names kept in `dir`; none when the file is missing, damaged, a link or too large.
pub(crate) fn persona_names_in(dir: &Path) -> std::collections::BTreeMap<String, String> {
    let path = dir.join(PERSONA_NAMES_FILE);
    let readable = std::fs::symlink_metadata(&path).is_ok_and(|metadata| metadata.is_file() && metadata.len() <= MAX_PERSONA_NAMES_BYTES);
    let stored: Option<serde_json::Map<String, Value>> = readable
        .then(|| std::fs::read(&path).ok())
        .flatten()
        .and_then(|bytes| serde_json::from_slice(&bytes).ok());
    stored
        .unwrap_or_default()
        .into_iter()
        .filter(|(id, _)| is_persona_id(id))
        .filter_map(|(id, name)| Some((id, readable_persona_name(name.as_str()?)?)))
        .take(MAX_PERSONA_NAMES)
        .collect()
}

/// Keep `name` for `persona` in `dir`, or forget the persona's name when the Core keeps none. The
/// file is replaced whole, owner-only.
pub(crate) fn remember_persona_name_in(dir: &Path, persona: &str, name: Option<&str>) -> Result<(), String> {
    if !is_persona_id(persona) {
        return Err("a persona name is kept only for a persona id.".to_string());
    }
    let path = dir.join(PERSONA_NAMES_FILE);
    if std::fs::symlink_metadata(&path).is_ok_and(|metadata| !metadata.is_file()) {
        return Err(format!("{} is not a file Nautilus made.", path.display()));
    }
    let mut names = persona_names_in(dir);
    let before = names.get(persona).cloned();
    match name.and_then(readable_persona_name) {
        Some(name) => {
            names.insert(persona.to_string(), name);
        }
        None => {
            names.remove(persona);
        }
    }
    if names.get(persona) == before.as_ref() && path.exists() {
        return Ok(());
    }
    if names.len() > MAX_PERSONA_NAMES {
        return Err("too many persona names are kept.".to_string());
    }
    let staging = dir.join(format!("{PERSONA_NAMES_FILE}.{}.tmp", std::process::id()));
    let _ = std::fs::remove_file(&staging);
    let text = serde_json::to_string_pretty(&names).map_err(|error| error.to_string())?;
    write_owner_only(&staging, &text).map_err(|error| error.to_string())?;
    std::fs::rename(&staging, &path).map_err(|error| {
        let _ = std::fs::remove_file(&staging);
        error.to_string()
    })
}

/// CR213: the Mirror context event for a turn the Core gave no persona.
pub(crate) fn no_persona_event_line(journey_id: &str) -> String {
    let event = json!({"type": "mirror_context", "schemaVersion": "0.1.0", "mode": "mirror", "journeyId": journey_id, "persona": null});
    format!("{event}\n")
}

/// A file name of this turn's own, unguessable, so two turns never share one.
pub(crate) fn context_file_in(dir: &Path) -> PathBuf {
    use std::io::Read;
    let mut bytes = [0u8; 12];
    let random = std::fs::File::open("/dev/urandom").and_then(|mut source| source.read_exact(&mut bytes));
    if random.is_err() {
        let nanos = std::time::SystemTime::now().duration_since(std::time::UNIX_EPOCH).map(|d| d.as_nanos()).unwrap_or(0);
        bytes.copy_from_slice(&nanos.to_le_bytes()[..12]);
    }
    dir.join(format!("turn-{}.md", bytes.iter().map(|byte| format!("{byte:02x}")).collect::<String>()))
}

fn write_owner_only(path: &Path, text: &str) -> std::io::Result<()> {
    let mut file = crate::platform::create_private_file(path)?;
    file.write_all(text.as_bytes())?;
    file.sync_all()
}

/// Ask for the turn's context and lay it down in `dir`. `key` is the Keychain's answer; `ask` sends
/// the request to the host with the key.
pub(crate) fn prepare_in(
    dir: Result<PathBuf, String>,
    key: Result<Option<String>, String>,
    ask: impl FnOnce(&str) -> Result<Value, String>,
) -> TurnContext {
    let without = |why: String| TurnContext { file: None, note: Some(format!("{WITHOUT} {why}")), chosen: false, persona: None, no_persona: false, persona_name: None };
    let dir = match dir.and_then(|dir| {
        std::fs::create_dir_all(&dir).map_err(|error| error.to_string())?;
        set_owner_only_dir(&dir).map(|()| dir)
    }) {
        Ok(dir) => dir,
        Err(error) => return without(format!("its folder could not be prepared ({error}).")),
    };
    let file = context_file_in(&dir);
    let key = match key {
        Ok(Some(key)) if !key.trim().is_empty() => key,
        Ok(_) => {
            return TurnContext {
                file: Some(file),
                note: Some("Mirror's context is off in this Conversation: no OpenRouter key is kept. Add one in Settings › Connections.".to_string()),
                chosen: true,
                persona: None,
                no_persona: false,
                persona_name: None,
            }
        }
        Err(error) => return TurnContext { file: Some(file), note: Some(format!("{WITHOUT} {error}")), chosen: false, persona: None, no_persona: false, persona_name: None },
    };
    let answer = ask(&key);
    let persona = answer.as_ref().ok().and_then(delivered_persona);
    let persona_name = answer.as_ref().ok().and_then(delivered_persona_name);
    let no_persona = answer.as_ref().ok().and_then(|result| result.get("persona")).is_some_and(Value::is_null);
    let delivery = answer.and_then(|result| parse_delivery(&result));
    match delivery {
        Ok(Delivery::Nothing) => TurnContext { file: Some(file), note: None, chosen: false, persona: None, no_persona: false, persona_name: None },
        Ok(Delivery::Block(block)) if block.len() > MAX_BLOCK_BYTES => TurnContext {
            file: Some(file),
            note: Some(format!("{WITHOUT} the block exceeded {MAX_BLOCK_BYTES} bytes.")),
            chosen: false,
            persona: None,
            no_persona: false,
            persona_name: None,
        },
        Ok(Delivery::Block(block)) => match write_owner_only(&file, &block) {
            Ok(()) => TurnContext { file: Some(file), note: None, chosen: false, persona, no_persona, persona_name },
            Err(error) => {
                let _ = std::fs::remove_file(&file);
                TurnContext { file: Some(file), note: Some(format!("{WITHOUT} it could not be written ({error}).")), chosen: false, persona: None, no_persona: false, persona_name: None }
            }
        },
        Err(error) => TurnContext { file: Some(file), note: Some(format!("{WITHOUT} {error}")), chosen: false, persona: None, no_persona: false, persona_name: None },
    }
}

fn set_owner_only_dir(dir: &Path) -> Result<(), String> {
    let metadata = std::fs::symlink_metadata(dir).map_err(|error| error.to_string())?;
    if !metadata.is_dir() {
        return Err("it is not a folder".to_string());
    }
    crate::platform::set_private_dir(dir).map_err(|error| error.to_string())
}

/// The compaction marker the extension leaves beside a turn's file.
pub(crate) fn compaction_marker(file: &Path) -> PathBuf {
    let mut name = file.as_os_str().to_owned();
    name.push(".compacted");
    PathBuf::from(name)
}

/// The turn's leftovers removed; whether Pi compacted during it.
pub(crate) fn finish_in(file: &Path) -> bool {
    let marker = compaction_marker(file);
    let compacted = std::fs::symlink_metadata(&marker).is_ok();
    let _ = std::fs::remove_file(file);
    let _ = std::fs::remove_file(&marker);
    compacted
}

/// The extension, when it is the one the runtime's receipt records.
pub(crate) fn context_extension(runtime_dir: &Path) -> Result<PathBuf, String> {
    let damaged = || crate::mirror_host_bridge::RUNTIME_MISSING.to_string();
    let receipt: Value = std::fs::read(runtime_dir.join("pin-receipt.json"))
        .ok()
        .and_then(|bytes| serde_json::from_slice(&bytes).ok())
        .ok_or_else(damaged)?;
    let extension = runtime_dir.join("mirror-context.mjs");
    let recorded = receipt.pointer("/mirrorContext/sha256").and_then(Value::as_str).ok_or_else(damaged)?;
    let actual = std::fs::read(&extension).ok().map(|bytes| format!("{:x}", Sha256::digest(bytes)));
    if actual.as_deref() != Some(recorded) {
        return Err(damaged());
    }
    Ok(extension)
}

/// Removes the turn's file when the turn ends, and tells the host if Pi compacted meanwhile.
pub(crate) struct TurnContextGuard {
    app: AppHandle,
    session_id: String,
    file: Option<PathBuf>,
}

impl Drop for TurnContextGuard {
    fn drop(&mut self) {
        if let Some(file) = self.file.take() {
            if finish_in(&file) {
                let _ = forget(&self.app, &self.session_id);
            }
        }
    }
}

/// What one turn asks `deliverMirrorContext` for: the subject it is held to, a Journey's id or a
/// persona's id (C3). CV-015.DS-007 (C11): a Journey's turn also names the persona the person
/// chose, when they chose one. RS045 CR422 (C12): a persona's own conversation names the persona an
/// @ called beside the one it is held to, and an @ of its own persona is an ordinary held turn.
pub(crate) fn context_request(session_id: &str, prompt: &str, subject: &crate::conversation_subject::ConversationSubject, named_persona: Option<&str>, key: &str) -> Value {
    use crate::conversation_subject::ConversationSubject;
    let request = match (subject, named_persona) {
        (ConversationSubject::Journey(journey_id), Some(named)) => json!({"sessionId": session_id, "prompt": prompt, "journeyId": journey_id, "namedPersona": named}),
        (ConversationSubject::Journey(journey_id), None) => json!({"sessionId": session_id, "prompt": prompt, "journeyId": journey_id}),
        (ConversationSubject::Persona(persona_id), Some(named)) if named != persona_id.as_str() => json!({"sessionId": session_id, "prompt": prompt, "personaId": persona_id, "namedPersona": named}),
        (ConversationSubject::Persona(persona_id), _) => json!({"sessionId": session_id, "prompt": prompt, "personaId": persona_id}),
    };
    json!({"request": request, "apiKey": key})
}

/// The context for one mediated turn, and the guard that cleans up after it.
pub(crate) fn prepare_turn(app: &AppHandle, session_id: &str, prompt: &str, journey_id: &str, named_persona: Option<&str>) -> (TurnContext, TurnContextGuard) {
    let dir = crate::home_state::home_state_dir(app).map(|dir| dir.join(CONTEXT_DIR));
    let key = crate::openrouter_key::kept_key(app).map_err(|error| format!("the OpenRouter key could not be read ({error})."));
    // CV-015.DS-001.TS-8: a persona's turn asks the Core to hold the persona; a Journey's its
    // Journey. An unreadable key goes without.
    let context = prepare_in(dir, key, |key| {
        let subject = crate::conversation_subject::read_subject(journey_id)?;
        crate::mirror_host_bridge::request(app, "deliverMirrorContext", context_request(session_id, prompt, &subject, named_persona, key))
    });
    // CR216: the name is kept for the Conversation read again; a name that cannot be kept costs
    // only that, never the turn.
    if let (Some(persona), Ok(home)) = (context.persona.as_deref(), crate::home_state::home_state_dir(app)) {
        let _ = remember_persona_name_in(&home, persona, context.persona_name.as_deref());
    }
    let guard = TurnContextGuard { app: app.clone(), session_id: session_id.to_string(), file: context.file.clone() };
    // Decision 3 of slice 3d: no key is the person's choice, said once per Conversation.
    let note = match TOLD_NO_KEY.lock() {
        Ok(mut told) => note_to_show(&context, session_id, told.get_or_insert_with(Default::default)),
        Err(_) => context.note.clone(),
    };
    (TurnContext { note, ..context }, guard)
}

/// CR216: the names kept for this home's personas, by id, for the surface to show.
#[tauri::command(async)]
pub(crate) fn load_persona_names(app: AppHandle) -> Result<std::collections::BTreeMap<String, String>, String> {
    let _serialized = crate::native_command_serialization::acquire();
    Ok(persona_names_in(&crate::home_state::home_state_dir(&app)?))
}

/// Tell the host the session's transcript was compacted.
pub(crate) fn forget(app: &AppHandle, session_id: &str) -> Result<(), String> {
    crate::mirror_host_bridge::request(app, "forgetMirrorContext", json!({"request": {"sessionId": session_id}})).map(|_| ())
}

#[cfg(test)]
mod tests {
    use super::*;
    #[cfg(unix)]
    use std::os::unix::fs::PermissionsExt;

    fn scratch(label: &str) -> PathBuf {
        let path = std::env::temp_dir().join(format!("mirror-context-{label}-{}", std::process::id()));
        let _ = std::fs::remove_dir_all(&path);
        std::fs::create_dir_all(&path).unwrap();
        path
    }

    #[cfg(unix)]
    #[test]
    fn a_block_is_written_owner_only_in_an_owner_only_folder_and_the_key_goes_to_the_host() {
        let dir = scratch("block").join(CONTEXT_DIR);
        let mut sent = None;
        let context = prepare_in(Ok(dir.clone()), Ok(Some("sk-or-kept".into())), |key| {
            sent = Some(key.to_string());
            Ok(json!({"kind": "full", "block": "=== mirror context ===\nhello", "persona": null, "journey": "j"}))
        });
        assert_eq!(sent.as_deref(), Some("sk-or-kept"));
        assert_eq!(context.note, None);
        let file = context.file.unwrap();
        assert_eq!(std::fs::read_to_string(&file).unwrap(), "=== mirror context ===\nhello");
        assert_eq!(std::fs::metadata(&file).unwrap().permissions().mode() & 0o777, 0o600);
        assert_eq!(std::fs::metadata(&dir).unwrap().permissions().mode() & 0o777, 0o700);
        assert!(!std::fs::read_to_string(&file).unwrap().contains("sk-or"), "the key is never written");
    }

    #[test]
    fn cr188_the_delivered_persona_travels_with_the_context() {
        let ask = |persona: Value| move |_: &str| Ok(json!({"kind": "delta", "block": "=== delta ===", "persona": persona, "journey": "j"}));
        let context = prepare_in(Ok(scratch("persona")), Ok(Some("k".into())), ask(json!("ai-engineer")));
        assert_eq!(context.persona.as_deref(), Some("ai-engineer"));
        for refused in [json!("../private"), json!("Ai Engineer"), json!(null), json!(7)] {
            let context = prepare_in(Ok(scratch("persona-refused")), Ok(Some("k".into())), ask(refused));
            assert_eq!(context.persona, None);
        }
        let nothing = prepare_in(Ok(scratch("persona-nothing")), Ok(Some("k".into())), |_| Ok(json!({"kind": "nothing", "block": "", "persona": "ai-engineer"})));
        assert_eq!(nothing.persona, None, "a turn without context names no persona");
        assert_eq!(
            persona_event_line("mirror-desktop", "ai-engineer", None),
            "{\"journeyId\":\"mirror-desktop\",\"mode\":\"mirror\",\"persona\":\"ai-engineer\",\"schemaVersion\":\"0.1.0\",\"type\":\"mirror_context\"}\n"
        );
    }

    #[test]
    fn cr213_a_delivered_context_with_a_null_persona_says_the_turn_has_none() {
        let ask = |persona: Value| move |_: &str| Ok(json!({"kind": "delta", "block": "=== delta ===", "persona": persona, "journey": "j"}));
        let none = prepare_in(Ok(scratch("persona-none")), Ok(Some("k".into())), ask(json!(null)));
        assert!(none.no_persona);
        assert_eq!(none.persona, None);
        for unknown in [json!("ai-engineer"), json!("../private"), json!(7)] {
            assert!(!prepare_in(Ok(scratch("persona-unknown")), Ok(Some("k".into())), ask(unknown)).no_persona);
        }
        let missing = prepare_in(Ok(scratch("persona-missing")), Ok(Some("k".into())), |_| Ok(json!({"kind": "delta", "block": "=== delta ==="})));
        assert!(!missing.no_persona, "a host that says nothing about the persona has not said none");
        let nothing = prepare_in(Ok(scratch("persona-none-nothing")), Ok(Some("k".into())), |_| Ok(json!({"kind": "nothing", "block": "", "persona": null})));
        assert!(!nothing.no_persona, "a turn without context is not a turn with none");
        assert_eq!(
            no_persona_event_line("mirror-desktop"),
            "{\"journeyId\":\"mirror-desktop\",\"mode\":\"mirror\",\"persona\":null,\"schemaVersion\":\"0.1.0\",\"type\":\"mirror_context\"}\n"
        );
    }

    #[test]
    fn cr216_the_delivered_persona_name_travels_with_its_id() {
        let ask = |persona: Value, name: Value| move |_: &str| Ok(json!({"kind": "delta", "block": "=== delta ===", "persona": persona, "personaName": name, "journey": "j"}));
        let named = prepare_in(Ok(scratch("name")), Ok(Some("k".into())), ask(json!("analista-sql"), json!("  Analista SQL ")));
        assert_eq!(named.persona.as_deref(), Some("analista-sql"));
        assert_eq!(named.persona_name.as_deref(), Some("Analista SQL"));
        let long = "x".repeat(81);
        for refused in [json!(""), json!("   "), json!(null), json!(7), json!(long), json!("Analista\nSQL")] {
            let context = prepare_in(Ok(scratch("name-refused")), Ok(Some("k".into())), ask(json!("analista-sql"), refused));
            assert_eq!(context.persona.as_deref(), Some("analista-sql"), "a refused name keeps the persona");
            assert_eq!(context.persona_name, None);
        }
        let missing = prepare_in(Ok(scratch("name-missing")), Ok(Some("k".into())), |_| Ok(json!({"kind": "delta", "block": "=== delta ===", "persona": "analista-sql"})));
        assert_eq!(missing.persona_name, None, "a Core before CR204 hands no name");
        let without_id = prepare_in(Ok(scratch("name-no-id")), Ok(Some("k".into())), ask(json!(null), json!("Analista SQL")));
        assert_eq!(without_id.persona_name, None, "a name belongs to a persona the turn has");
        let nothing = prepare_in(Ok(scratch("name-nothing")), Ok(Some("k".into())), |_| Ok(json!({"kind": "nothing", "block": "", "persona": "analista-sql", "personaName": "Analista SQL"})));
        assert_eq!(nothing.persona_name, None);
    }

    #[test]
    fn cr216_the_persona_event_carries_the_name_when_there_is_one() {
        assert_eq!(
            persona_event_line("mirror-desktop", "analista-sql", Some("Analista SQL")),
            "{\"journeyId\":\"mirror-desktop\",\"mode\":\"mirror\",\"persona\":\"analista-sql\",\"personaName\":\"Analista SQL\",\"schemaVersion\":\"0.1.0\",\"type\":\"mirror_context\"}\n"
        );
        assert_eq!(persona_event_line("mirror-desktop", "ai-engineer", None), persona_event_line_without_name("mirror-desktop", "ai-engineer"));
    }

    fn persona_event_line_without_name(journey_id: &str, persona: &str) -> String {
        format!("{}\n", json!({"type": "mirror_context", "schemaVersion": "0.1.0", "mode": "mirror", "journeyId": journey_id, "persona": persona}))
    }

    #[test]
    fn cr216_persona_names_are_kept_for_the_home_by_id() {
        let dir = scratch("names");
        assert!(persona_names_in(&dir).is_empty(), "no file reads as no names");
        remember_persona_name_in(&dir, "analista-sql", Some("Analista SQL")).unwrap();
        remember_persona_name_in(&dir, "mentora", Some("Mentora")).unwrap();
        remember_persona_name_in(&dir, "analista-sql", Some("Analista de Dados")).unwrap();
        let names = persona_names_in(&dir);
        assert_eq!(names.len(), 2);
        assert_eq!(names.get("analista-sql").map(String::as_str), Some("Analista de Dados"), "the newest name wins");
        let file = dir.join(PERSONA_NAMES_FILE);
        #[cfg(unix)]
        assert_eq!(std::fs::metadata(&file).unwrap().permissions().mode() & 0o777, 0o600);
        remember_persona_name_in(&dir, "mentora", None).unwrap();
        assert!(!persona_names_in(&dir).contains_key("mentora"), "a persona the Core names no longer forgets its old name");
        assert!(remember_persona_name_in(&dir, "../private", Some("x")).is_err());
        std::fs::write(&file, "{not json").unwrap();
        assert!(persona_names_in(&dir).is_empty(), "a damaged file reads as no names");
        remember_persona_name_in(&dir, "mentora", Some("Mentora")).unwrap();
        assert_eq!(persona_names_in(&dir).len(), 1, "and the next delivery writes it whole again");
        std::fs::write(&file, r#"{"mentora":"Mentora","../x":"X","ok-id":"bad\nname","n":7}"#).unwrap();
        assert_eq!(persona_names_in(&dir).into_iter().collect::<Vec<_>>(), vec![("mentora".to_string(), "Mentora".to_string())], "only an id with a name is read");
        #[cfg(unix)]
        {
            let linked = scratch("names-link");
            std::os::unix::fs::symlink(&file, linked.join(PERSONA_NAMES_FILE)).unwrap();
            assert!(persona_names_in(&linked).is_empty(), "a link is not the app's file");
            assert!(remember_persona_name_in(&linked, "mentora", Some("M")).is_err());
        }
    }

    #[test]
    fn nothing_gives_a_file_name_but_no_file_and_no_warning() {
        let dir = scratch("nothing");
        let context = prepare_in(Ok(dir), Ok(Some("k".into())), |_| Ok(json!({"kind": "nothing", "block": ""})));
        assert_eq!(context.note, None);
        assert!(!context.file.unwrap().exists());
    }

    #[test]
    fn without_a_key_the_host_is_not_asked_and_the_turn_says_so() {
        for key in [Ok(None), Ok(Some("   ".to_string()))] {
            let context = prepare_in(Ok(scratch("nokey")), key, |_| panic!("the host was asked"));
            assert!(context.note.unwrap().contains("no OpenRouter key is kept"));
        }
        let context = prepare_in(Ok(scratch("keychain")), Err("the Keychain said no".into()), |_| panic!("the host was asked"));
        assert_eq!(context.note.as_deref(), Some("This turn went without Mirror's context: the Keychain said no"));
    }

    #[test]
    fn no_key_is_said_once_per_conversation_and_a_failure_every_time() {
        let mut told = std::collections::HashSet::new();
        let no_key = prepare_in(Ok(scratch("once")), Ok(None), |_| panic!("asked"));
        assert!(no_key.chosen);
        assert!(note_to_show(&no_key, "s1", &mut told).unwrap().contains("Settings › Connections"));
        assert_eq!(note_to_show(&no_key, "s1", &mut told), None);
        assert!(note_to_show(&no_key, "s2", &mut told).is_some(), "another Conversation is told");
        let failed = prepare_in(Ok(scratch("every")), Ok(Some("k".into())), |_| Err("refused".into()));
        assert!(!failed.chosen);
        assert!(note_to_show(&failed, "s1", &mut told).is_some());
        assert!(note_to_show(&failed, "s1", &mut told).is_some());
        let keychain = prepare_in(Ok(scratch("keychain2")), Err("locked".into()), |_| panic!("asked"));
        assert!(!keychain.chosen, "a Keychain failure is not a choice");
    }

    #[test]
    fn a_refusal_a_timeout_or_an_unreadable_answer_goes_on_without_context() {
        let refused = prepare_in(Ok(scratch("refused")), Ok(Some("k".into())), |_| Err("The Mirror host did not answer deliverMirrorContext in time; it was restarted.".into()));
        assert!(refused.note.unwrap().ends_with("in time; it was restarted."));
        assert!(!refused.file.unwrap().exists());
        for answer in [json!({"kind": "full"}), json!({"kind": "delta", "block": "  "}), json!({"kind": "other", "block": "x"}), json!(null)] {
            let context = prepare_in(Ok(scratch("unreadable")), Ok(Some("k".into())), |_| Ok(answer.clone()));
            assert!(context.note.unwrap().contains("could not be read"), "{answer}");
            assert!(!context.file.unwrap().exists());
        }
        let huge = prepare_in(Ok(scratch("huge")), Ok(Some("k".into())), |_| Ok(json!({"kind": "full", "block": "x".repeat(MAX_BLOCK_BYTES + 1)})));
        assert!(huge.note.unwrap().contains("exceeded"));
        assert!(!huge.file.unwrap().exists());
    }

    #[cfg(unix)]
    #[test]
    fn a_folder_that_is_a_link_or_a_file_is_refused() {
        let base = scratch("folder");
        std::fs::write(base.join("plain"), "x").unwrap();
        let context = prepare_in(Ok(base.join("plain")), Ok(Some("k".into())), |_| panic!("asked"));
        assert!(context.note.unwrap().contains("could not be prepared"));
        assert!(context.file.is_none());
        std::os::unix::fs::symlink(&base, base.join("link")).unwrap();
        let linked = prepare_in(Ok(base.join("link")), Ok(Some("k".into())), |_| panic!("asked"));
        assert!(linked.note.unwrap().contains("not a folder"));
        let unresolved = prepare_in(Err("unbound".into()), Ok(Some("k".into())), |_| panic!("asked"));
        assert!(unresolved.note.unwrap().contains("unbound"));
    }

    #[test]
    fn finishing_removes_the_file_and_says_whether_pi_compacted() {
        let dir = scratch("finish");
        let file = context_file_in(&dir);
        std::fs::write(&file, "block").unwrap();
        assert!(!finish_in(&file));
        assert!(!file.exists());
        std::fs::write(compaction_marker(&file), "").unwrap();
        assert!(finish_in(&file));
        assert!(!compaction_marker(&file).exists());
        assert_ne!(context_file_in(&dir), context_file_in(&dir), "each turn its own name");
    }

    /// The entries Pi 1.4.0 wrote for a turn with context, measured with a local provider: the
    /// block is a `custom_message` between the person's message and the answer.
    #[test]
    fn the_block_pi_keeps_is_neither_shown_nor_recorded_as_the_turn() {
        let session = [
            json!({"type":"session","id":"s","version":3}),
            json!({"type":"message","id":"u1","parentId":null,"timestamp":"2026-10-30T12:00:00Z","message":{"role":"user","content":[{"type":"text","text":"hello there"}]}}),
            json!({"type":"custom_message","id":"c1","parentId":"u1","timestamp":"2026-10-30T12:00:01Z","customType":"mirror-context","content":"=== mirror context ===\nPRIVATE-BLOCK","display":false}),
            json!({"type":"message","id":"a1","parentId":"c1","timestamp":"2026-10-30T12:00:02Z","message":{"role":"assistant","content":[{"type":"text","text":"ok"}],"stopReason":"stop"}}),
        ]
        .iter()
        .map(Value::to_string)
        .collect::<Vec<_>>()
        .join("\n");
        let branch = crate::project_active_pi_branch(&session).unwrap();
        let turn = crate::project_pi_run_from_branch(&branch, None).unwrap();
        assert_eq!((turn.user_entry_id.as_str(), turn.assistant_entry_id.as_str()), ("u1", "a1"));
        assert_eq!((turn.user_text.as_str(), turn.assistant_text.as_str()), ("hello there", "ok"));
        let shown = crate::project_pi_transcript_entries(&branch);
        assert_eq!(shown.iter().map(|entry| entry.entry_id.as_str()).collect::<Vec<_>>(), ["u1", "a1"]);
        assert!(!serde_json::to_string(&shown).unwrap().contains("PRIVATE-BLOCK"));
    }

    #[test]
    fn the_extension_is_used_only_as_the_receipt_records_it() {
        let runtime = scratch("receipt");
        std::fs::write(runtime.join("mirror-context.mjs"), "export default () => {};").unwrap();
        let sha = format!("{:x}", Sha256::digest(b"export default () => {};"));
        assert!(context_extension(&runtime).is_err(), "no receipt");
        std::fs::write(runtime.join("pin-receipt.json"), json!({"mirrorContext": {"sha256": sha}}).to_string()).unwrap();
        assert_eq!(context_extension(&runtime).unwrap(), runtime.join("mirror-context.mjs"));
        std::fs::write(runtime.join("mirror-context.mjs"), "export default () => { steal(); };").unwrap();
        assert!(context_extension(&runtime).is_err(), "changed after the receipt");
    }

    /// CV-015.DS-001.TS-8: a persona's turn asks the Core to hold the persona, and a Journey's its
    /// Journey; neither is sent as the other.
    #[test]
    fn a_persona_turn_asks_for_its_context_holding_the_persona() {
        let subject = crate::conversation_subject::ConversationSubject::Persona("estrategista".to_string());
        assert_eq!(
            context_request("/s/one.jsonl", "Olá", &subject, None, "sk-or-k"),
            json!({"request": {"sessionId": "/s/one.jsonl", "prompt": "Olá", "personaId": "estrategista"}, "apiKey": "sk-or-k"})
        );
    }

    /// RS045 CR422 (Core C12, CR247): a persona's conversation names the persona an @ called for
    /// one message beside the persona it is held to, which stays held.
    #[test]
    fn a_persona_turn_names_the_persona_its_at_called() {
        let subject = crate::conversation_subject::ConversationSubject::Persona("estrategista".to_string());
        assert_eq!(
            context_request("/s/one.jsonl", "Olá", &subject, Some("coach"), "sk-or-k"),
            json!({"request": {"sessionId": "/s/one.jsonl", "prompt": "Olá", "personaId": "estrategista", "namedPersona": "coach"}, "apiKey": "sk-or-k"})
        );
    }

    /// RS045 CR422: an @ of the conversation's own persona is an ordinary held turn.
    #[test]
    fn a_persona_turn_names_nothing_for_its_own_persona() {
        let subject = crate::conversation_subject::ConversationSubject::Persona("estrategista".to_string());
        assert_eq!(
            context_request("/s/one.jsonl", "Olá", &subject, Some("estrategista"), "sk-or-k"),
            json!({"request": {"sessionId": "/s/one.jsonl", "prompt": "Olá", "personaId": "estrategista"}, "apiKey": "sk-or-k"})
        );
    }

    /// CV-015.DS-007.US-1 (C11): a Journey's turn carries the persona the person chose, beside its
    /// Journey, and only when one was chosen.
    #[test]
    fn a_journey_turn_names_the_persona_the_person_chose() {
        let subject = crate::conversation_subject::ConversationSubject::Journey("mirror-desktop".to_string());
        assert_eq!(
            context_request("/s/one.jsonl", "Olá", &subject, Some("strategist"), "sk-or-k"),
            json!({"request": {"sessionId": "/s/one.jsonl", "prompt": "Olá", "journeyId": "mirror-desktop", "namedPersona": "strategist"}, "apiKey": "sk-or-k"})
        );
    }

    #[test]
    fn prepare_turn_asks_about_the_subject_it_reads() {
        let source = include_str!("mirror_context.rs");
        let start = source.find("pub(crate) fn prepare_turn(").unwrap();
        let body = &source[start..start + source[start..].find("\n}\n").unwrap()];
        assert!(body.contains("conversation_subject::read_subject(journey_id)"), "{body}");
        assert!(body.contains("context_request(session_id, prompt, &subject, named_persona, key)"), "{body}");
    }

    #[test]
    fn a_journey_turn_asks_for_its_context_with_its_journey() {
        let subject = crate::conversation_subject::ConversationSubject::Journey("mirror-desktop".to_string());
        assert_eq!(
            context_request("/s/one.jsonl", "Olá", &subject, None, "sk-or-k"),
            json!({"request": {"sessionId": "/s/one.jsonl", "prompt": "Olá", "journeyId": "mirror-desktop"}, "apiKey": "sk-or-k"})
        );
    }

    /// CV-015.DS-001.US-2, against the real Core on the dev pin (C1 to C4):
    /// `MIRROR_HOST_RUNTIME=<runtime> cargo test -- --ignored real_host_a_persona_turn_holds`.
    ///
    /// A persona's turn asks `deliverMirrorContext` for its context with `personaId`, and the Core
    /// holds the Conversation to that persona: the request passes the held check to the no-key
    /// boundary, while a mismatched persona is refused before anything is written. A Journey turn
    /// keeps asking for its Journey and reaches the same boundary.
    #[test]
    #[ignore]
    fn real_host_a_persona_turn_holds_the_persona() {
        use crate::conversation_subject::ConversationSubject;
        let runtime = PathBuf::from(std::env::var("MIRROR_HOST_RUNTIME").expect("MIRROR_HOST_RUNTIME"));
        let parent = std::env::temp_dir().join(format!("mirror-context-persona-{}", std::process::id()));
        let _ = std::fs::remove_dir_all(&parent);
        std::fs::create_dir_all(&parent).unwrap();
        let parent = parent.canonicalize().unwrap();
        let mut host = crate::mirror_host::MirrorHost::new(crate::mirror_host::MirrorHostConfig::for_runtime(runtime));
        host.request("createMarkedHome", json!({"request": {"homePath": parent.join("ana"), "userName": "ana"}})).unwrap();
        let home = crate::mirror_home::MarkedHome::open(&parent.join("ana")).unwrap();
        let tree = host.request_for_home(&home, "readJourneyTree", json!({})).unwrap();
        let journey = tree["roots"][0]["id"].as_str().expect("a seeded home has a Journey").to_string();

        let subject = ConversationSubject::Persona("strategist".to_string());
        crate::mirror_host_bridge::ensure_conversation_using("s-persona", &subject, "Strategist", |params| {
            host.request_for_home(&home, "ensureConversation", params).map_err(crate::mirror_host_bridge::describe)
        }).unwrap();

        let journey_subject = ConversationSubject::Journey(journey.clone());
        crate::mirror_host_bridge::ensure_conversation_using("s-journey", &journey_subject, "Journey", |params| {
            host.request_for_home(&home, "ensureConversation", params).map_err(crate::mirror_host_bridge::describe)
        }).unwrap();

        let mut ask = |request: Value| host.request_for_home(&home, "deliverMirrorContext", request).map_err(crate::mirror_host_bridge::describe);

        // The held persona passes the Core's held check and reaches the no-key boundary.
        let held = ask(context_request("s-persona", "Como você pensa a relação entre trabalho e identidade?", &subject, None, "")).unwrap_err();
        assert!(held.contains("no_key"), "{held}");

        // A mismatched persona is refused by name before anything is written.
        let mismatched = ask(context_request("s-persona", "Olá", &ConversationSubject::Persona("coach".to_string()), None, "")).unwrap_err();
        assert!(mismatched.contains("persona_mismatch"), "{mismatched}");

        // A Journey turn still asks for its Journey and reaches the same no-key boundary.
        let journey_turn = ask(context_request("s-journey", "Olá", &journey_subject, None, "")).unwrap_err();
        assert!(journey_turn.contains("no_key"), "{journey_turn}");
        let _ = std::fs::remove_dir_all(&parent);
    }

    /// CV-015.DS-007.TS-2, against the real Core on the dev pin (C11, RS016/CR244):
    /// `MIRROR_HOST_RUNTIME=<runtime> cargo test -- --ignored real_host_a_named_persona`.
    ///
    /// A Journey's turn names the persona that answers it. A persona the home has passes to the
    /// no-key boundary beside the Journey; one it lacks is refused by name before anything is
    /// written; a request that also holds a persona (`personaId`) beside the Journey is refused as a request. Without the field the
    /// turn is what it was.
    #[test]
    #[ignore]
    fn real_host_a_named_persona_answers_a_journeys_turn() {
        use crate::conversation_subject::ConversationSubject;
        let runtime = PathBuf::from(std::env::var("MIRROR_HOST_RUNTIME").expect("MIRROR_HOST_RUNTIME"));
        let parent = std::env::temp_dir().join(format!("mirror-context-named-{}", std::process::id()));
        let _ = std::fs::remove_dir_all(&parent);
        std::fs::create_dir_all(&parent).unwrap();
        let parent = parent.canonicalize().unwrap();
        let mut host = crate::mirror_host::MirrorHost::new(crate::mirror_host::MirrorHostConfig::for_runtime(runtime));
        host.request("createMarkedHome", json!({"request": {"homePath": parent.join("ana"), "userName": "ana"}})).unwrap();
        let home = crate::mirror_home::MarkedHome::open(&parent.join("ana")).unwrap();
        let tree = host.request_for_home(&home, "readJourneyTree", json!({})).unwrap();
        let journey = tree["roots"][0]["id"].as_str().expect("a seeded home has a Journey").to_string();
        let subject = ConversationSubject::Journey(journey);
        crate::mirror_host_bridge::ensure_conversation_using("s-named", &subject, "Journey", |params| {
            host.request_for_home(&home, "ensureConversation", params).map_err(crate::mirror_host_bridge::describe)
        }).unwrap();
        let mut ask = |request: Value| host.request_for_home(&home, "deliverMirrorContext", request).map_err(crate::mirror_host_bridge::describe);

        let known = ask(context_request("s-named", "Olá", &subject, Some("strategist"), "")).unwrap_err();
        assert!(known.contains("no_key"), "a persona the home has reaches the no-key boundary: {known}");

        let unknown = ask(context_request("s-named", "Olá", &subject, Some("ghost"), "")).unwrap_err();
        assert!(unknown.contains("unknown_persona"), "a persona the home lacks is refused by name: {unknown}");

        let mut beside_a_persona = context_request("s-named", "Olá", &subject, Some("strategist"), "");
        beside_a_persona["request"]["personaId"] = json!("strategist");
        let both = ask(beside_a_persona).unwrap_err();
        assert!(both.contains("invalid_request"), "{both}");

        let plain = ask(context_request("s-named", "Olá", &subject, None, "")).unwrap_err();
        assert!(plain.contains("no_key"), "{plain}");
        let _ = std::fs::remove_dir_all(&parent);
    }

    /// RS045 CR422, against the real Core on the dev pin (C12, CR247 in 0.45.0-next.3):
    /// `MIRROR_HOST_RUNTIME=<runtime> cargo test -- --ignored real_host_a_persona_called_in_a_persona`.
    ///
    /// A Conversation held to one persona names another for one turn: a persona the home has passes
    /// to the no-key boundary beside the held one; one it lacks is refused by name; the pair under a
    /// persona the Conversation is not held to is still a mismatch; an @ of its own persona and a turn
    /// with no @ are ordinary held turns.
    #[test]
    #[ignore]
    fn real_host_a_persona_called_in_a_persona_conversation() {
        use crate::conversation_subject::ConversationSubject;
        let runtime = PathBuf::from(std::env::var("MIRROR_HOST_RUNTIME").expect("MIRROR_HOST_RUNTIME"));
        let parent = std::env::temp_dir().join(format!("mirror-context-called-{}", std::process::id()));
        let _ = std::fs::remove_dir_all(&parent);
        std::fs::create_dir_all(&parent).unwrap();
        let parent = parent.canonicalize().unwrap();
        let mut host = crate::mirror_host::MirrorHost::new(crate::mirror_host::MirrorHostConfig::for_runtime(runtime));
        host.request("createMarkedHome", json!({"request": {"homePath": parent.join("ana"), "userName": "ana"}})).unwrap();
        let home = crate::mirror_home::MarkedHome::open(&parent.join("ana")).unwrap();
        let subject = ConversationSubject::Persona("strategist".to_string());
        crate::mirror_host_bridge::ensure_conversation_using("s-called", &subject, "Strategist", |params| {
            host.request_for_home(&home, "ensureConversation", params).map_err(crate::mirror_host_bridge::describe)
        }).unwrap();
        let mut ask = |request: Value| host.request_for_home(&home, "deliverMirrorContext", request).map_err(crate::mirror_host_bridge::describe);

        let called = ask(context_request("s-called", "Olá", &subject, Some("teacher"), "")).unwrap_err();
        assert!(called.contains("no_key"), "a persona the home has is called beside the held one: {called}");

        let unknown = ask(context_request("s-called", "Olá", &subject, Some("ghost"), "")).unwrap_err();
        assert!(unknown.contains("unknown_persona"), "a persona the home lacks is refused by name: {unknown}");

        let mismatched = ask(context_request("s-called", "Olá", &ConversationSubject::Persona("coach".to_string()), Some("teacher"), "")).unwrap_err();
        assert!(mismatched.contains("persona_mismatch"), "{mismatched}");

        let own = ask(context_request("s-called", "Olá", &subject, Some("strategist"), "")).unwrap_err();
        assert!(own.contains("no_key"), "{own}");

        let plain = ask(context_request("s-called", "Olá", &subject, None, "")).unwrap_err();
        assert!(plain.contains("no_key"), "{plain}");
        let _ = std::fs::remove_dir_all(&parent);
    }
}
