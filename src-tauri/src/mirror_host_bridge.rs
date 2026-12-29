//! CV-010.DS-005 phase 2, slice 2d-1: the app's reads go through the Mirror host.
//!
//! This is a transport swap. The routes that read Mirror keep the answers they had when the
//! Python scripts gave them, so their callers do not change:
//!
//! - `catalog` and `inspect`, from `listJourneyConversations` and `inspectConversation`;
//! - the Journey registry, from `readJourneyTree`. Desktop stamps the envelope itself, at schema
//!   `0.1.0`, with no `sourceVersion`, which only the retired `journey mutate` needed. The tree's
//!   `findings` travel in the payload.
//!
//! The host runs the bound 0.3 home only (`request_for_home` checks its marker on every request).
//! Since slice 2f a packaged app carries its runtime in `Resources/mirror-host`; only the
//! Development channel, run from the repository, falls back to `.mirror-host/runtime/<platform>`.
//!
//! Slice 3a: the app creates a home through the same supervisor. The folder is named with the
//! person's user name, the kebab-case slug the core keys the identity on and the doorman reads
//! back from the folder's name, inside `~/Mirror Homes` unless the person chose another folder. Not `~/Mirror`:
//! macOS folds case, and `~/mirror` is where the Python Mirror's guide clones Mirror.

use crate::mirror_home::{load_home_binding, MarkedHome};
use crate::mirror_host::{MirrorHost, MirrorHostConfig, MirrorHostError};
use crate::runtime_channel::{RuntimeChannel, UNBOUND_0_3};
use serde_json::{json, Value};
use std::path::{Path, PathBuf};
use std::sync::Mutex;
use tauri::{AppHandle, Manager};

/// The supervisor, started on the first request and kept for the app's life.
#[derive(Default)]
pub(crate) struct MirrorHostState(Mutex<Option<MirrorHost>>);

const CATALOG_REJECTED: &str = "Mirror conversation catalog operation was rejected.";

/// `^[A-Za-z0-9][A-Za-z0-9._:-]{7,255}$`, the catalog script's rule for a Conversation id.
pub(crate) fn is_mirror_identifier(value: &str) -> bool {
    let mut characters = value.chars();
    (8..=256).contains(&value.len())
        && characters.next().is_some_and(|first| first.is_ascii_alphanumeric())
        && characters.all(|character| character.is_ascii_alphanumeric() || matches!(character, '.' | '_' | ':' | '-'))
}

/// The catalog script's `catalog` entries, from `listJourneyConversations`.
pub(crate) fn catalog_entries(rows: &Value) -> Result<Vec<Value>, String> {
    let rejected = || CATALOG_REJECTED.to_string();
    let mut seen = std::collections::HashSet::new();
    rows.as_array().ok_or_else(rejected)?.iter().map(|row| {
        let id = row.get("conversationId").and_then(Value::as_str).filter(|id| is_mirror_identifier(id)).ok_or_else(rejected)?;
        if !seen.insert(id.to_string()) {
            return Err(rejected());
        }
        let message_count = row.get("messageCount").and_then(Value::as_u64).ok_or_else(rejected)?;
        let mut entry = json!({
            "kind": "mirror_history",
            "conversationId": id,
            "title": row.get("title").and_then(Value::as_str).filter(|title| !title.is_empty()).unwrap_or("Untitled conversation"),
            "updatedAt": row.get("startedAt").cloned().unwrap_or(Value::Null),
            "messageCount": message_count,
            "availability": "available_in_mirror",
        });
        if let Some(persona) = row.get("persona").and_then(Value::as_str).filter(|persona| !persona.is_empty()) {
            entry["persona"] = json!(persona);
        }
        Ok(entry)
    }).collect()
}

/// The Journey registry payload, from `readJourneyTree`.
pub(crate) fn registry_from_tree(tree: &Value, synced_at: &str) -> Result<String, String> {
    let roots = tree.get("roots").filter(|roots| roots.is_array())
        .ok_or_else(|| "Mirror returned a Journey tree without roots.".to_string())?;
    let findings = tree.get("findings").and_then(Value::as_array)
        .ok_or_else(|| "Mirror returned a Journey tree without findings.".to_string())?;
    let mut payload = json!({"schemaVersion": "0.1.0", "source": "mirror", "syncedAt": synced_at, "roots": roots});
    if !findings.is_empty() {
        payload["findings"] = Value::Array(findings.clone());
    }
    let text = serde_json::to_string(&payload).map_err(|error| error.to_string())?;
    crate::validate_journey_registry_payload(&text)?;
    Ok(text)
}

pub(crate) const RUNTIME_MISSING: &str = "Nautilus is missing its Mirror host runtime. Reinstall the app.";
/// The app is whole except for its Node, which is another version's: what an update leaves when its
/// installer could not write `node.exe` and, in the silent mode, did not say so.
pub(crate) const RUNTIME_NODE_STALE: &str = "Nautilus was updated, but its Node runtime is from another version. Close Nautilus and install it again.";

/// Where the laid-out runtime is: the app's own `Resources/mirror-host` when it carries one,
/// checked against its receipt; otherwise, for the Development channel only, the repository's.
pub(crate) fn runtime_dir(channel: RuntimeChannel, resources: Option<&Path>, repository: &Path, arch: &str) -> Result<PathBuf, String> {
    let platform = crate::platform::runtime_platform(arch)
        .ok_or_else(|| format!("No Mirror host runtime is pinned for {} {arch}.", std::env::consts::OS))?;
    if let Some(directory) = resources.map(|resources| resources.join("mirror-host")) {
        if directory.join("host.mjs").is_file() {
            check_bundled_runtime(&directory, platform)?;
            return crate::platform::canonicalize(&directory).map_err(|error| format!("Could not resolve {}: {error}", directory.display()));
        }
    }
    if channel != RuntimeChannel::Development {
        return Err(RUNTIME_MISSING.to_string());
    }
    let directory = repository.join(".mirror-host").join("runtime").join(platform);
    if !directory.join("host.mjs").is_file() {
        return Err(format!("No Mirror host runtime at {}. Run: node scripts/mirror_host_pin.mjs materialize", directory.display()));
    }
    crate::platform::canonicalize(&directory).map_err(|error| format!("Could not resolve {}: {error}", directory.display()))
}

/// The runtime this process runs with. The resources folder is the one Tauri resolves on each system
/// (`platform::bundled_resources_dir_for`), found without an `AppHandle` so the runtime channel's
/// profile and the host supervisor read the same runtime.
pub(crate) fn current_runtime_dir() -> Result<PathBuf, String> {
    let resources = std::env::current_exe()
        .ok()
        .and_then(|exe| crate::platform::bundled_resources_dir(&exe, RuntimeChannel::active().product_name()));
    runtime_dir(
        RuntimeChannel::active(),
        resources.as_deref(),
        &Path::new(env!("CARGO_MANIFEST_DIR")).join(".."),
        std::env::consts::ARCH,
    )
}

/// CV-017.DS-002.TS-2: the folder of the embedded `mirror` command's launchers in `runtime_dir`, when
/// the runtime carries them: `bin/mirror` runnable on POSIX, `bin/mirror.cmd` on Windows. A runtime
/// laid out before them has none, and the agent's PATH is then what it was.
pub(crate) fn mirror_launcher_directory(runtime_dir: &Path) -> Option<PathBuf> {
    let directory = runtime_dir.join("bin");
    let launcher = directory.join(if cfg!(windows) { "mirror.cmd" } else { "mirror" });
    crate::platform::executable_file(&launcher).then_some(directory)
}

/// A bundled runtime is the one its receipt names: this platform's, with that `host.mjs`, and a
/// `node` to run it. A damaged app refuses rather than runs something else.
fn check_bundled_runtime(directory: &Path, platform: &str) -> Result<(), String> {
    use sha2::{Digest, Sha256};
    let receipt: Value = std::fs::read(directory.join("pin-receipt.json"))
        .ok()
        .and_then(|bytes| serde_json::from_slice(&bytes).ok())
        .ok_or_else(|| RUNTIME_MISSING.to_string())?;
    if receipt.get("platform").and_then(Value::as_str) != Some(platform) {
        return Err(format!("This Nautilus carries a Mirror host runtime for another machine ({platform} needed). Reinstall the app."));
    }
    let host = std::fs::read(directory.join("host.mjs")).map_err(|_| RUNTIME_MISSING.to_string())?;
    let recorded = receipt.pointer("/host/sha256").and_then(Value::as_str);
    let node = crate::platform::runtime_node_bin(directory);
    if recorded != Some(format!("{:x}", Sha256::digest(&host)).as_str()) || !node.is_file() {
        return Err(RUNTIME_MISSING.to_string());
    }
    // A Windows receipt also records the Node binary's own hash. The installer of an update that
    // cannot write `node.exe` leaves the previous version's there, and in the silent mode it says
    // nothing: the app that starts afterwards is the one that can tell.
    if let Some(expected) = receipt.pointer("/node/binarySha256").and_then(Value::as_str) {
        return node_verdict(node_binary_sha256(&node).as_deref(), expected).map(|_| ());
    }
    Ok(())
}

/// Which of the two sentences a Node answered with, when the receipt records its own hash. The file is
/// known to exist here: no hash means it could not be read, which is a damaged install and not another
/// version's file, and the sentence says the remedy either way. The two sentences are the whole of what
/// `src/domain/installationProblem.ts` knows, so a third would quietly send the person back to the screen
/// that offers a new Mirror home.
fn node_verdict(actual: Option<&str>, expected: &str) -> Result<(), String> {
    match actual {
        None => Err(RUNTIME_MISSING.to_string()),
        Some(actual) if actual != expected => Err(RUNTIME_NODE_STALE.to_string()),
        Some(_) => Ok(()),
    }
}

/// The Node binary's SHA-256. It is some ninety megabytes and this is asked on every turn, so the
/// answer is kept for the file as it is: its path, its length and the moment it was last written.
fn node_binary_sha256(node: &Path) -> Option<String> {
    use sha2::{Digest, Sha256};
    type Read = (PathBuf, u64, std::time::SystemTime, String);
    static LAST: std::sync::Mutex<Option<Read>> = std::sync::Mutex::new(None);
    let metadata = std::fs::metadata(node).ok()?;
    let written = metadata.modified().ok()?;
    let mut last = LAST.lock().unwrap_or_else(|poisoned| poisoned.into_inner());
    if let Some((path, length, at, hash)) = last.as_ref() {
        if path == node && *length == metadata.len() && *at == written {
            return Some(hash.clone());
        }
    }
    // Read a megabyte at a time: with the default small buffer the same hash took twice as long.
    let mut file = std::fs::File::open(node).ok()?;
    let mut buffer = vec![0u8; 1 << 20];
    let mut hasher = Sha256::new();
    loop {
        let read = std::io::Read::read(&mut file, &mut buffer).ok()?;
        if read == 0 { break; }
        hasher.update(&buffer[..read]);
    }
    let hash = format!("{:x}", hasher.finalize());
    *last = Some((node.to_path_buf(), metadata.len(), written, hash.clone()));
    Some(hash)
}

/// The sentence every route the 0.3 line does not carry answers with, before touching any state.
pub(crate) fn not_carried(what: &str) -> String {
    format!("{what} is not available in Nautilus yet.")
}

/// The catalog script's `rename` answer, from `renameConversation`.
pub(crate) fn rename_response(journey_id: &str, conversation_id: &str, result: &Value) -> Result<Value, String> {
    if result.get("conversationId").and_then(Value::as_str) != Some(conversation_id)
        || result.get("journeyId").and_then(Value::as_str) != Some(journey_id)
    {
        return Err(CATALOG_REJECTED.to_string());
    }
    let title = result.get("title").and_then(Value::as_str).ok_or_else(|| CATALOG_REJECTED.to_string())?;
    Ok(json!({"schemaVersion": "1.0.0", "operation": "rename", "status": "ok",
              "journeyId": journey_id, "conversationId": conversation_id, "title": title}))
}

/// The catalog script's `rebind-journey` answer, from `rebindConversationJourney`.
pub(crate) fn rebind_response(journey_id: &str, conversation_id: &str, result: &Value) -> Result<Value, String> {
    if result.get("conversationId").and_then(Value::as_str) != Some(conversation_id)
        || result.get("journeyId").and_then(Value::as_str) != Some(journey_id)
    {
        return Err(CATALOG_REJECTED.to_string());
    }
    let rebound = result.get("rebound").and_then(Value::as_bool).ok_or_else(|| CATALOG_REJECTED.to_string())?;
    Ok(json!({"schemaVersion": "1.0.0", "operation": "rebind-journey", "status": "ok", "journeyId": journey_id,
              "conversationId": conversation_id, "rebound": rebound,
              "previousJourneyId": result.get("previousJourneyId").cloned().unwrap_or(Value::Null)}))
}

/// The interface Desktop's Conversations carry; learning (slice 4a) asks for these alone.
/// CV-013.DS-002 slice 3 (CR171): `nautilus`. The core rewrites a Conversation's interface when it
/// is ensured again, so the ones already open keep the previous label until then.
pub(crate) const CONVERSATION_INTERFACE: &str = "nautilus";
pub(crate) const PREVIOUS_CONVERSATION_INTERFACE: &str = "nautilus_harness";

/// `provision_mirror_conversation.py`, answered by `ensureConversation`: the Mirror Conversation
/// bound to a Pi session. CV-015.DS-001.TS-8: a persona's is held to the persona (C1), a Journey's
/// to its Journey.
pub(crate) fn ensure_conversation(app: &AppHandle, session_id: &str, journey_id: &str, title: &str) -> Result<String, String> {
    let subject = crate::conversation_subject::read_subject(journey_id)?;
    ensure_conversation_using(session_id, &subject, title, |params| request(app, "ensureConversation", params))
}

/// `ensure_conversation` with the host call injected. `pub(crate)` for the real-host tests in
/// `mirror_context` that prove a persona's turn holds the persona (CV-015.DS-001.US-2).
pub(crate) fn ensure_conversation_using(
    session_id: &str,
    subject: &crate::conversation_subject::ConversationSubject,
    title: &str,
    ask: impl FnOnce(Value) -> Result<Value, String>,
) -> Result<String, String> {
    use crate::conversation_subject::ConversationSubject;
    let request = match subject {
        ConversationSubject::Journey(journey_id) => json!({"request": {
            "sessionId": session_id, "journeyId": journey_id, "title": title, "interface": CONVERSATION_INTERFACE,
        }}),
        ConversationSubject::Persona(persona_id) => json!({"request": {
            "sessionId": session_id, "personaId": persona_id, "title": title, "interface": CONVERSATION_INTERFACE,
        }}),
    };
    let result = ask(request)
        .map_err(|error| format!("Mirror conversation provisioning did not complete. {error}"))?;
    let subject_matches = match subject {
        ConversationSubject::Journey(journey_id) => result.get("journeyId").and_then(Value::as_str) == Some(journey_id.as_str()),
        ConversationSubject::Persona(persona_id) => result.get("personaId").and_then(Value::as_str) == Some(persona_id.as_str()),
    };
    if !subject_matches {
        return Err("Mirror did not return native conversation authority.".to_string());
    }
    result.get("conversationId").and_then(Value::as_str).filter(|id| !id.is_empty()).map(str::to_string)
        .ok_or_else(|| "Mirror did not return native conversation authority.".to_string())
}

/// CR363: what deleting one Core conversation came to.
#[derive(Debug, PartialEq)]
pub(crate) enum ConversationDeletion {
    /// Deleted, behind the Core's copy of the whole database: `{path, sha256, sizeBytes}`.
    Deleted(Value),
    /// The Core no longer has it in this Journey: missing, moved, or deleted by an earlier attempt.
    AlreadyGone,
}

/// CR363: why a deletion stopped. `Refused` changed nothing; after `Unknown` the Core may have deleted.
#[derive(Debug, PartialEq)]
pub(crate) enum ConversationDeletionFailure {
    Refused(String),
    Unknown(String),
}

/// Core CR234's `deleteConversation`, for one Core conversation of the subject `key` names. CV-015.DS-005.US-1:
/// a persona's is deleted by the persona (Core C10a), a Journey's by its Journey, as before.
pub(crate) fn delete_conversation(app: &AppHandle, key: &str, conversation_id: &str) -> Result<ConversationDeletion, ConversationDeletionFailure> {
    let subject = crate::conversation_subject::read_subject(key).map_err(ConversationDeletionFailure::Refused)?;
    let home = active_home(app).map_err(ConversationDeletionFailure::Refused)?;
    delete_conversation_using(&subject, conversation_id, |params| request_for(app, &home, "deleteConversation", params))
}

pub(crate) fn delete_conversation_using(
    subject: &crate::conversation_subject::ConversationSubject,
    conversation_id: &str,
    request: impl FnOnce(Value) -> Result<Value, MirrorHostError>,
) -> Result<ConversationDeletion, ConversationDeletionFailure> {
    use crate::conversation_subject::ConversationSubject;
    use ConversationDeletionFailure::{Refused, Unknown};
    let (subject_field, subject_id) = match subject {
        ConversationSubject::Journey(journey_id) => ("journeyId", journey_id.as_str()),
        ConversationSubject::Persona(persona_id) => ("personaId", persona_id.as_str()),
    };
    let answer = request(json!({"request": {"conversationId": conversation_id, subject_field: subject_id}}));
    match answer {
        Ok(result) => {
            let backup = result.get("backup").cloned().unwrap_or(Value::Null);
            if result.get("conversationId").and_then(Value::as_str) != Some(conversation_id)
                || result.get(subject_field).and_then(Value::as_str) != Some(subject_id)
                || backup.get("path").and_then(Value::as_str).is_none_or(str::is_empty)
                || backup.get("sha256").and_then(Value::as_str).is_none()
                || backup.get("sizeBytes").and_then(Value::as_u64).is_none()
            {
                return Err(Unknown("Mirror did not confirm that this conversation was deleted.".to_string()));
            }
            Ok(ConversationDeletion::Deleted(json!({
                "path": backup["path"], "sha256": backup["sha256"], "sizeBytes": backup["sizeBytes"],
            })))
        }
        Err(MirrorHostError::Rejected { name, reason, message }) => {
            let sentence = match (name.as_str(), reason.as_str()) {
                ("ConversationCallRejectedError", "conversation_unavailable") => return Ok(ConversationDeletion::AlreadyGone),
                ("ConversationCallRejectedError", "backup_failed") => {
                    "Mirror could not take and check a copy of your home, so nothing was deleted. Make room on the disk and try again."
                }
                ("ConversationCallRejectedError", "unknown_journey") => "This Journey no longer exists in Mirror. Nothing was deleted.",
                ("ConversationCallRejectedError", "unknown_persona") => "This persona no longer exists in Mirror. Nothing was deleted.",
                ("ConversationCallRejectedError", "invalid_request") => "Nautilus could not name this conversation to Mirror. Nothing was deleted.",
                ("DatabaseNotCurrentError", _) => "Your Mirror home needs an update before a conversation can be deleted. Nothing was deleted.",
                ("CoreCallMissingError", _) => "This version of Nautilus cannot delete conversations yet.",
                _ => return Err(Refused(describe(MirrorHostError::Rejected { name, reason, message }))),
            };
            Err(Refused(sentence.to_string()))
        }
        // The request never reached the Core.
        Err(error @ (MirrorHostError::Unavailable { .. } | MirrorHostError::SpawnFailed(_)
            | MirrorHostError::HandshakeRefused(_) | MirrorHostError::HomeNotMarked(_))) => Err(Refused(describe(error))),
        // It may have, and the answer was lost.
        Err(error) => Err(Unknown(describe(error))),
    }
}

const NOT_HELD: &str = "Mirror does not hold this conversation to the persona.";

/// CV-015.DS-005: Core C10b's `inspectConversation` names the persona that holds a Conversation. A persona's
/// own conversation, and the source of a thread carried from it, is checked here, never through a Journey's
/// catalog, which refuses a persona's key.
pub(crate) fn inspect_held_conversation(app: &AppHandle, persona_id: &str, conversation_id: &str) -> Result<(), String> {
    inspect_held_conversation_using(persona_id, conversation_id, |params| request(app, "inspectConversation", params))
}

pub(crate) fn inspect_held_conversation_using(
    persona_id: &str,
    conversation_id: &str,
    ask: impl FnOnce(Value) -> Result<Value, String>,
) -> Result<(), String> {
    if !is_mirror_identifier(conversation_id) {
        return Err(NOT_HELD.to_string());
    }
    let found = ask(json!({"request": {"conversationId": conversation_id}})).map_err(|_| NOT_HELD.to_string())?;
    if found.get("conversationId").and_then(Value::as_str) != Some(conversation_id)
        || found.get("journeyId").is_some_and(|journey| !journey.is_null())
        || found.get("personaId").and_then(Value::as_str) != Some(persona_id)
    {
        return Err(NOT_HELD.to_string());
    }
    Ok(())
}

pub(crate) fn describe(error: MirrorHostError) -> String {
    match error {
        MirrorHostError::Rejected { name, reason, .. } => format!("Mirror refused the request ({name}: {reason})."),
        MirrorHostError::HomeNotMarked(message) => message,
        MirrorHostError::Unavailable { failures } => {
            format!("The Mirror host is unavailable after {failures} consecutive failures. Restart Nautilus.")
        }
        MirrorHostError::SpawnFailed(message) => format!("The Mirror host could not start: {message}"),
        MirrorHostError::HandshakeRefused(message) => format!("The Mirror host was refused: {message}"),
        MirrorHostError::TimedOut { method, .. } => format!("The Mirror host did not answer {method} in time; it was restarted."),
        MirrorHostError::HostExited { .. } => "The Mirror host stopped; it will be restarted.".to_string(),
        MirrorHostError::Protocol(message) => format!("The Mirror host broke its protocol: {message}"),
    }
}

pub(crate) fn active_home(app: &AppHandle) -> Result<MarkedHome, String> {
    let app_data_root = app.path().app_data_dir().map_err(|error| error.to_string())?;
    load_home_binding(&app_data_root)?.ok_or_else(|| UNBOUND_0_3.to_string())
}

/// Send `method` about `home` through the app's supervisor.
pub(crate) fn request_for(app: &AppHandle, home: &MarkedHome, method: &str, params: Value) -> Result<Value, MirrorHostError> {
    with_host(app, |host| host.request_for_home(home, method, params))
}

/// The default folder for a created home, inside the person's home folder.
pub(crate) const DEFAULT_HOMES_FOLDER: &str = "Mirror Homes";
const USER_NAME_MAX: usize = 80;

/// The core's rule for a user name: lowercase ASCII letters and digits in runs joined by single
/// hyphens, at most 80 characters.
pub(crate) fn is_user_name(value: &str) -> bool {
    !value.is_empty()
        && value.len() <= USER_NAME_MAX
        && value.split('-').all(|run| !run.is_empty() && run.bytes().all(|b| b.is_ascii_lowercase() || b.is_ascii_digit()))
}

/// Where a home for `user_name` is created: `<folder>/<user_name>`, `folder` being the one the
/// person chose or `~/Mirror Homes`.
pub(crate) fn home_creation_target(user_home: &Path, folder: Option<&Path>, user_name: &str) -> Result<PathBuf, String> {
    if !is_user_name(user_name) {
        return Err("Your Mirror name must use lowercase letters, digits and single hyphens, up to 80 characters.".to_string());
    }
    let folder = match folder {
        Some(folder) if folder.is_absolute() => folder.to_path_buf(),
        Some(_) => return Err("Choose a folder for your Mirror home.".to_string()),
        None => user_home.join(DEFAULT_HOMES_FOLDER),
    };
    Ok(folder.join(user_name))
}

/// Have the host create a marked home at `home_path`.
/// RS034 CR404: `language`, when the app names one, is the one the Core seeds the home in.
pub(crate) fn create_home(app: &AppHandle, home_path: &Path, user_name: &str, language: Option<&str>) -> Result<Value, MirrorHostError> {
    let mut request = json!({"homePath": home_path, "userName": user_name});
    if let Some(language) = language {
        request["language"] = json!(language);
    }
    let params = json!({"request": request});
    with_host(app, |host| host.request("createMarkedHome", params))
}

/// A refused home creation, in the words the setup screen shows.
pub(crate) fn describe_home_creation(error: MirrorHostError, home_path: &Path) -> String {
    let MirrorHostError::Rejected { reason, .. } = &error else { return describe(error) };
    match reason.as_str() {
        "home_exists" => format!("{} already exists. Choose another name or another folder.", home_path.display()),
        "inside_repository" => format!(
            "{} is inside a code repository, such as a Mirror installation. Choose another folder.",
            home_path.parent().unwrap_or(home_path).display()
        ),
        "invalid_home_path" => "That folder can't hold a Mirror home: it must exist and not be a link. Choose another folder.".to_string(),
        "invalid_language" => "Nautilus named a language the Mirror cannot seed, so nothing was created. Try again; if it fails again, reinstall Nautilus.".to_string(),
        "invalid_user_name" => "Your Mirror name must use lowercase letters, digits and single hyphens, up to 80 characters.".to_string(),
        "templates_unavailable" | "seed_failed" => {
            "Mirror could not fill in your new home, so nothing was created. Try again; if it fails again, reinstall Nautilus.".to_string()
        }
        _ => describe(error),
    }
}

/// Slice 5a: a development or evaluation build never adopts a home where the terminal's homes live,
/// so building and checking adoption cannot reach the Navigator's production home. Only the user
/// channel, which reaches the installed app through a release, may.
pub(crate) fn adoption_channel_refusal(channel: crate::runtime_channel::RuntimeChannel, home_path: &Path) -> Option<&'static str> {
    let reserved = home_path.components().any(|part| part.as_os_str().to_string_lossy().eq_ignore_ascii_case(".mirror-minds"));
    (reserved && !channel.supports_updater())
        .then_some("This build of Nautilus is for development and does not open homes in .mirror-minds. Use a copy elsewhere.")
}

/// Slice 5a: what the folder at `home_path` is, changing nothing.
pub(crate) fn inspect_home_for_adoption(app: &AppHandle, home_path: &Path) -> Result<Value, MirrorHostError> {
    let params = json!({"request": {"homePath": home_path}});
    with_host(app, |host| host.request("inspectHomeForAdoption", params))
}

/// Slice 5a: migrate exactly `expected_pending` behind the core's verified backup, then mark the home.
pub(crate) fn adopt_home(app: &AppHandle, home_path: &Path, expected_pending: &[String]) -> Result<Value, MirrorHostError> {
    let params = json!({"request": {"homePath": home_path, "expectedPending": expected_pending}});
    with_host(app, |host| host.request("adoptHome", params))
}

const HOME_CHANGED: &str = "This home changed since you looked at it, so nothing was done. Choose it again to see it as it is now.";

/// A refused inspection or adoption, in the words the review shows.
pub(crate) fn describe_home_adoption(error: MirrorHostError, home_path: &Path) -> String {
    let MirrorHostError::Rejected { reason, .. } = &error else { return describe(error) };
    match reason.as_str() {
        "already_marked" => "This home is already a Nautilus home. Choose it again to open it.".to_string(),
        "not_adoptable" => format!("{} is not a Mirror home Nautilus can open. Choose another.", home_path.display()),
        "no_database" => format!("{} holds no Mirror database. Choose the folder that holds memory.db.", home_path.display()),
        "inside_repository" => format!(
            "{} is inside a code repository, such as a Mirror installation. Choose the home folder itself.",
            home_path.display()
        ),
        "invalid_home_path" => "That folder can't be opened as a Mirror home: it must exist and not be a link. Choose another.".to_string(),
        "pending_changed" => HOME_CHANGED.to_string(),
        "nothing_pending" => HOME_CHANGED.to_string(),
        "backup_failed" => {
            "Mirror could not take and check a copy of this home, so nothing was changed. Make room on the disk and try again.".to_string()
        }
        _ => describe(error),
    }
}

fn with_host<T>(app: &AppHandle, call: impl FnOnce(&mut MirrorHost) -> Result<T, MirrorHostError>) -> Result<T, MirrorHostError> {
    with_supervisor(&app.state::<MirrorHostState>().0, call)
}

/// Run `call` on the supervisor kept in `slot`, starting one on first use. The turns' host and
/// the learning host (slice 4a) are two slots, so learning never holds a turn's host.
pub(crate) fn with_supervisor<T>(
    slot: &Mutex<Option<MirrorHost>>,
    call: impl FnOnce(&mut MirrorHost) -> Result<T, MirrorHostError>,
) -> Result<T, MirrorHostError> {
    let mut guard = slot.lock().map_err(|_| MirrorHostError::Protocol("the Mirror host lock is poisoned".into()))?;
    if guard.is_none() {
        let directory = current_runtime_dir().map_err(MirrorHostError::SpawnFailed)?;
        let mut config = MirrorHostConfig::for_runtime(directory);
        // CR163's bound, single-sourced: the append deadline is the app's append timeout.
        config.deadlines.append = crate::MIRROR_APPEND_TIMEOUT;
        *guard = Some(MirrorHost::new(config));
    }
    call(guard.as_mut().expect("started above"))
}

/// Send `method` about the bound home.
pub(crate) fn request(app: &AppHandle, method: &str, params: Value) -> Result<Value, String> {
    let home = active_home(app)?;
    request_for(app, &home, method, params).map_err(describe)
}

/// Phase 4, slice 4b: the Desktop's Journey request envelope, unchanged from 0.2 but for the
/// whole-tree `expectedSourceVersion`, which the 0.3 tree has no longer. An edit carries its
/// Journey's `updatedAt` instead, and the core checks it.
pub(crate) const JOURNEY_MUTATION_SCHEMA: &str = "mirror.journey-mutation@1.0";
/// The exact sentence the frontend's `STALE_SOURCE_MESSAGE` compares by equality.
pub(crate) const JOURNEY_STALE_MESSAGE: &str = "Journeys changed in Mirror. Reload the tree and try again.";
const JOURNEY_MALFORMED: &str = "Journey mutation request is malformed.";

/// The core call (CV24.DS8) for one Desktop Journey request, with exactly the fields that
/// operation takes, as `journey mutate`'s `exact()` allowed them.
pub(crate) fn journey_call(request: &Value) -> Result<(&'static str, Value), String> {
    let malformed = || JOURNEY_MALFORMED.to_string();
    let envelope = request.as_object().ok_or_else(malformed)?;
    if envelope.keys().any(|key| !matches!(key.as_str(), "schemaVersion" | "requestId" | "operation" | "payload"))
        || envelope.get("schemaVersion").and_then(Value::as_str) != Some(JOURNEY_MUTATION_SCHEMA)
    {
        return Err(malformed());
    }
    let payload = envelope.get("payload").and_then(Value::as_object).ok_or_else(malformed)?;
    let (method, allowed, required): (&'static str, &[&str], &[&str]) = match envelope.get("operation").and_then(Value::as_str) {
        Some("create_journey") => ("addJourney", &["slug", "name", "description", "parentId", "position", "projectPath"], &["slug", "name", "description"]),
        Some("update_journey") => ("updateJourney", &["journeyId", "expectedUpdatedAt", "name", "description", "status"], &["journeyId", "expectedUpdatedAt"]),
        Some("set_project_path") => ("setJourneyProjectPath", &["journeyId", "projectPath"], &["journeyId", "projectPath"]),
        Some("clear_project_path") => ("setJourneyProjectPath", &["journeyId"], &["journeyId"]),
        Some("move_journey") => ("moveJourney", &["journeyId", "parentId", "position"], &["journeyId", "position"]),
        // CR204: a deletion acts on the exact preview the person confirmed, named by its digest.
        // `deleteProjectFolder` is the app's own step and never reaches Mirror.
        Some("delete_journey") => ("deleteJourneyWithRecords", &["journeyId", "expectedDigest", "deleteProjectFolder"], &["journeyId", "expectedDigest"]),
        _ => return Err(malformed()),
    };
    if payload.keys().any(|key| !allowed.contains(&key.as_str())) || required.iter().any(|key| !payload.contains_key(*key)) {
        return Err(malformed());
    }
    let mut call = payload.clone();
    if method == "setJourneyProjectPath" && !call.contains_key("projectPath") {
        call.insert("projectPath".into(), Value::Null);
    }
    if method == "moveJourney" && !call.contains_key("parentId") {
        call.insert("parentId".into(), Value::Null);
    }
    if method == "deleteJourneyWithRecords" {
        if call.get("expectedDigest").and_then(Value::as_str).is_none_or(str::is_empty)
            || call.get("deleteProjectFolder").is_some_and(|value| !value.is_boolean())
        {
            return Err(malformed());
        }
        call.remove("deleteProjectFolder");
    }
    Ok((method, Value::Object(call)))
}

/// A Journey refusal in the Navigator's words; any other failure as every host failure reads.
pub(crate) fn describe_journey_refusal(error: MirrorHostError) -> String {
    let MirrorHostError::Rejected { name, reason, .. } = &error else { return describe(error) };
    if name != "JourneyCallRejectedError" {
        return describe(error);
    }
    if let Some(children) = reason.strip_prefix("journey_has_children:") {
        return format!("Move or delete its child Journeys first: {}.", children.replace(',', ", "));
    }
    if let Some(table) = reason.strip_prefix("extension_rows_held:") {
        return format!("An extension's table {table} still points at this Journey, so Mirror deleted nothing.");
    }
    if let Some(classes) = reason.strip_prefix("journey_not_empty:") {
        return format!("Journey cannot be deleted because protected records remain: {}.", classes.replace('_', " ").replace(',', ", "));
    }
    match reason.as_str() {
        "journey_changed" => JOURNEY_STALE_MESSAGE.to_string(),
        "unknown_journey" => "Journey no longer exists in Mirror.".to_string(),
        "invalid_or_duplicate_slug" => "Journey slug is invalid or already exists.".to_string(),
        "invalid_name" => "Journey name is invalid.".to_string(),
        "invalid_description" => "Journey description must be 20 to 4,000 characters.".to_string(),
        "invalid_status" => "Journey status must be active, paused, completed or planned.".to_string(),
        "invalid_path" => "Project path must be an existing folder, given as a full path, and not a link.".to_string(),
        "unknown_parent" => "The selected parent Journey no longer exists.".to_string(),
        "invalid_parent" => "A Journey cannot be moved under itself or one of its own Journeys.".to_string(),
        "invalid_position" => "Journey position is invalid for the selected parent.".to_string(),
        "backup_failed" => "Mirror could not take a backup it could verify, so it deleted nothing.".to_string(),
        _ => "Mirror refused the Journey change.".to_string(),
    }
}

/// Whether the tree holds `journey_id` anywhere.
pub(crate) fn tree_contains(nodes: &Value, journey_id: &str) -> bool {
    nodes.as_array().is_some_and(|nodes| {
        nodes.iter().any(|node| {
            node.get("id").and_then(Value::as_str) == Some(journey_id)
                || node.get("children").is_some_and(|children| tree_contains(children, journey_id))
        })
    })
}

/// Send one Journey call about the bound home; it answers `{ journeyId, tree }`.
pub(crate) fn request_journey(app: &AppHandle, method: &str, request: Value) -> Result<Value, String> {
    let home = active_home(app)?;
    request_for(app, &home, method, json!({ "request": request })).map_err(describe_journey_refusal)
}

/// The catalog script's `catalog` and `inspect`, answered by the host.
pub(crate) fn conversation_catalog(app: &AppHandle, operation: &str, journey_id: &str, additional_args: &[&str]) -> Result<Value, String> {
    let subject = crate::conversation_subject::read_subject(journey_id)?;
    conversation_catalog_using(operation, journey_id, &subject, additional_args, |method, params| request(app, method, params))
}

/// `conversation_catalog` with the host call injected. CV-015.DS-001.TS-8: listing, inspecting,
/// renaming and moving are Journey calls, so a persona key is refused, fail closed, and never sent to a
/// Journey call. CV-015.DS-005 keeps it so (D4): a persona has no Mirror history, renames in the app's
/// catalog, and its conversations are inspected by their holder (`inspect_held_conversation`).
fn conversation_catalog_using(
    operation: &str,
    journey_id: &str,
    subject: &crate::conversation_subject::ConversationSubject,
    additional_args: &[&str],
    mut ask: impl FnMut(&str, Value) -> Result<Value, String>,
) -> Result<Value, String> {
    use crate::conversation_subject::ConversationSubject;
    let subject_journey_id = match subject {
        ConversationSubject::Journey(journey_id) => journey_id.as_str(),
        ConversationSubject::Persona(_) => return Err(CATALOG_REJECTED.to_string()),
    };
    let option = |name: &str| additional_args.windows(2).find(|pair| pair[0] == name).map(|pair| pair[1]);
    match operation {
        "catalog" => {
            let limit = option("--limit").and_then(|value| value.parse::<u64>().ok()).filter(|limit| (1..=100).contains(limit))
                .ok_or_else(|| CATALOG_REJECTED.to_string())?;
            let rows = ask("listJourneyConversations", json!({"request": {"journeyId": subject_journey_id, "limit": limit}}))?;
            Ok(json!({
                "schemaVersion": "1.0.0", "operation": "catalog", "status": "ok",
                "journeyId": journey_id, "entries": catalog_entries(&rows)?,
            }))
        }
        "inspect" => {
            let conversation_id = option("--conversation-id").filter(|id| is_mirror_identifier(id))
                .ok_or_else(|| CATALOG_REJECTED.to_string())?;
            let found = ask("inspectConversation", json!({"request": {"conversationId": conversation_id}}))
                .map_err(|_| CATALOG_REJECTED.to_string())?;
            if found.get("journeyId").and_then(Value::as_str) != Some(subject_journey_id)
                || found.get("conversationId").and_then(Value::as_str) != Some(conversation_id)
            {
                return Err(CATALOG_REJECTED.to_string());
            }
            Ok(json!({
                "schemaVersion": "1.0.0", "operation": "inspect", "status": "ok",
                "journeyId": journey_id, "conversationId": conversation_id,
            }))
        }
        "rename" => {
            let conversation_id = option("--conversation-id").filter(|id| is_mirror_identifier(id))
                .ok_or_else(|| CATALOG_REJECTED.to_string())?;
            let title = option("--title").ok_or_else(|| CATALOG_REJECTED.to_string())?;
            let result = ask("renameConversation", json!({"request": {"conversationId": conversation_id, "journeyId": subject_journey_id, "title": title}}))
                .map_err(|_| CATALOG_REJECTED.to_string())?;
            let mut renamed = rename_response(subject_journey_id, conversation_id, &result)?;
            renamed["journeyId"] = json!(journey_id);
            Ok(renamed)
        }
        "rebind-journey" => {
            let conversation_id = option("--conversation-id").filter(|id| is_mirror_identifier(id))
                .ok_or_else(|| CATALOG_REJECTED.to_string())?;
            let result = ask("rebindConversationJourney", json!({"request": {"conversationId": conversation_id, "journeyId": journey_id}}))
                .map_err(|_| CATALOG_REJECTED.to_string())?;
            rebind_response(journey_id, conversation_id, &result)
        }
        _ => Err(CATALOG_REJECTED.to_string()),
    }
}

#[cfg(test)]
mod tests {
    use super::*;
    use crate::conversation_subject::ConversationSubject;

    /// CV-015.DS-001.TS-5: a Journey's Mirror Conversation as it is ensured today, pinned before a
    /// persona's is ensured beside it.
    #[test]
    fn a_journey_conversation_is_ensured_with_its_journey_and_the_nautilus_interface() {
        let mut sent = None;
        let ensured = ensure_conversation_using("/s/one.jsonl", &ConversationSubject::Journey("mirror-desktop".to_string()), "Primeira", |params| {
            sent = Some(params);
            Ok(json!({"conversationId": "c-1", "journeyId": "mirror-desktop"}))
        });
        assert_eq!(ensured, Ok("c-1".to_string()));
        assert_eq!(sent, Some(json!({"request": {
            "sessionId": "/s/one.jsonl", "journeyId": "mirror-desktop", "title": "Primeira", "interface": "nautilus",
        }})));
    }

    #[test]
    fn a_persona_conversation_is_ensured_with_its_persona_and_no_journey() {
        let mut sent = None;
        let ensured = ensure_conversation_using("/s/one.jsonl", &ConversationSubject::Persona("estrategista".to_string()), "Estrategista", |params| {
            sent = Some(params);
            Ok(json!({"conversationId": "c-1", "personaId": "estrategista"}))
        });
        assert_eq!(ensured, Ok("c-1".to_string()));
        assert_eq!(sent, Some(json!({"request": {
            "sessionId": "/s/one.jsonl", "personaId": "estrategista", "title": "Estrategista", "interface": "nautilus",
        }})));
    }

    #[test]
    fn a_conversation_the_core_binds_to_another_subject_or_to_none_is_refused() {
        for answer in [
            json!({"conversationId": "c-1", "journeyId": "another-journey"}),
            json!({"conversationId": "c-1", "journeyId": null}),
            json!({"conversationId": "c-1"}),
            json!({"conversationId": "", "journeyId": "mirror-desktop"}),
            json!({"journeyId": "mirror-desktop"}),
        ] {
            assert_eq!(
                ensure_conversation_using("/s/one.jsonl", &ConversationSubject::Journey("mirror-desktop".to_string()), "Primeira", |_| Ok(answer.clone())),
                Err("Mirror did not return native conversation authority.".to_string()),
                "{answer}"
            );
        }
        // A persona's receipt must name the persona, not a Journey.
        for answer in [
            json!({"conversationId": "c-1", "personaId": "coach"}),
            json!({"conversationId": "c-1", "journeyId": "estrategista"}),
            json!({"conversationId": "c-1"}),
        ] {
            assert_eq!(
                ensure_conversation_using("/s/one.jsonl", &ConversationSubject::Persona("estrategista".to_string()), "Estrategista", |_| Ok(answer.clone())),
                Err("Mirror did not return native conversation authority.".to_string()),
                "{answer}"
            );
        }
    }

    fn persona_key() -> String {
        crate::conversation_subject::persona_subject_key("estrategista").unwrap()
    }

    /// CV-015.DS-001.TS-8: the catalog calls about a key are asked about the subject; a Journey's
    /// go as they are, and a persona's are refused, fail closed. CV-015.DS-005.TS-3 keeps this fence (D4).
    fn catalog_asking(operation: &str, key: &str, subject: &ConversationSubject, args: &[&str], answer: Value) -> (Result<Value, String>, Vec<(String, Value)>) {
        let mut sent = Vec::new();
        let result = conversation_catalog_using(operation, key, subject, args, |method, params| {
            sent.push((method.to_string(), params));
            Ok(answer.clone())
        });
        (result, sent)
    }

    #[test]
    fn a_catalog_is_listed_for_a_journey_and_a_persona_is_refused() {
        let rows = json!([{"conversationId": "conversation-0001", "title": "Primeira", "startedAt": "t", "messageCount": 2}]);
        let journey_subject = ConversationSubject::Journey("mirror-desktop".to_string());
        let (journey, sent) = catalog_asking("catalog", "mirror-desktop", &journey_subject, &["--limit", "100"], rows);
        assert_eq!(sent[0].1["request"]["journeyId"], "mirror-desktop");
        assert_eq!(journey.unwrap()["journeyId"], "mirror-desktop");
        let persona_subject = ConversationSubject::Persona("estrategista".to_string());
        for operation in ["catalog", "inspect", "rename", "rebind-journey"] {
            let (refused, sent) = catalog_asking(operation, &persona_key(), &persona_subject, &["--conversation-id", "conversation-0001"], json!({}));
            assert_eq!(refused, Err(CATALOG_REJECTED.to_string()), "{operation}");
            assert!(sent.is_empty(), "a persona key reaches no Journey call");
        }
    }

    #[test]
    fn an_inspected_conversation_must_belong_to_the_journey() {
        let args = ["--conversation-id", "conversation-0001"];
        let subject = ConversationSubject::Journey("mirror-desktop".to_string());
        let (found, _) = catalog_asking("inspect", "mirror-desktop", &subject, &args,
            json!({"conversationId": "conversation-0001", "journeyId": "mirror-desktop"}));
        assert_eq!(found.unwrap()["journeyId"], "mirror-desktop");
        let persona_key = persona_key();
        for elsewhere in ["journey-two".to_string(), persona_key] {
            let (refused, _) = catalog_asking("inspect", "mirror-desktop", &subject, &args,
                json!({"conversationId": "conversation-0001", "journeyId": elsewhere}));
            assert_eq!(refused, Err(CATALOG_REJECTED.to_string()), "{elsewhere}");
        }
    }

    #[test]
    fn a_rename_is_asked_of_the_journey_and_answered_under_it() {
        let args = ["--conversation-id", "conversation-0001", "--title", "Nova"];
        let subject = ConversationSubject::Journey("mirror-desktop".to_string());
        let (renamed, sent) = catalog_asking("rename", "mirror-desktop", &subject, &args,
            json!({"conversationId": "conversation-0001", "journeyId": "mirror-desktop", "title": "Nova"}));
        assert_eq!(sent[0].1["request"]["journeyId"], "mirror-desktop");
        assert_eq!(renamed.unwrap()["journeyId"], "mirror-desktop");
    }

    #[test]
    fn no_fixture_name_or_feature_remains_in_the_source() {
        for file in [
            include_str!("conversation_subject.rs"),
            include_str!("mirror_host_bridge.rs"),
            include_str!("main.rs"),
            include_str!("persona_desk.rs"),
            include_str!("mirror_context.rs"),
            include_str!("../Cargo.toml"),
        ] {
            // Split so the guard's own literals never match themselves.
            for forbidden in [
                concat!("persona-", "skeleton"),
                concat!("fixture-", "persona"),
                concat!("fixture", "::"),
                concat!("rehearsal-", "home.json"),
                concat!("ensure_fixture_", "journey_using"),
                concat!("without_fixture_", "journeys"),
                concat!("core_journey_", "for"),
                concat!("core_journey_", "id"),
                concat!("PERSONA_NOT_", "AVAILABLE"),
            ] {
                assert!(!file.contains(forbidden), "{forbidden} remains in the source");
            }
        }
    }

    #[test]
    fn a_refused_ensure_names_what_did_not_complete_and_keeps_the_cores_reason() {
        let refused = ensure_conversation_using("/s/one.jsonl", &ConversationSubject::Journey("mirror-desktop".to_string()), "Primeira", |_| Err("unknown_journey".to_string()));
        assert_eq!(refused, Err("Mirror conversation provisioning did not complete. unknown_journey".to_string()));
    }

    #[test]
    fn only_the_user_channel_adopts_a_home_where_the_terminal_homes_live() {
        let production = Path::new("/Users/ana/.mirror-minds/ana");
        let folded = Path::new("/Users/ana/.Mirror-Minds/ana");
        let elsewhere = Path::new("/Users/ana/Mirror Homes/copy-of-ana");
        for channel in [RuntimeChannel::Development, RuntimeChannel::Evaluation] {
            assert!(adoption_channel_refusal(channel, production).is_some());
            assert!(adoption_channel_refusal(channel, folded).is_some());
            assert_eq!(adoption_channel_refusal(channel, elsewhere), None);
        }
        assert_eq!(adoption_channel_refusal(RuntimeChannel::User, production), None);
        assert_eq!(adoption_channel_refusal(RuntimeChannel::User, elsewhere), None);
    }

    #[test]
    fn a_refused_adoption_is_said_in_plain_words() {
        let home = Path::new("/Users/ana/Mirror Homes/ana");
        let refused = |reason: &str| MirrorHostError::Rejected { name: "X".into(), reason: reason.into(), message: "m".into() };
        assert!(describe_home_adoption(refused("pending_changed"), home).contains("changed since you looked at it"));
        assert!(describe_home_adoption(refused("backup_failed"), home).contains("nothing was changed"));
        assert!(describe_home_adoption(refused("no_database"), home).contains("/Users/ana/Mirror Homes/ana holds no Mirror database"));
        assert_eq!(describe_home_adoption(refused("other"), home), "Mirror refused the request (X: other).");
    }

    #[test]
    fn identifiers_follow_the_catalog_rule() {
        for good in ["a1b2c3d4", "conv-desktop-0001", "A.b:c-d_e"] {
            assert!(is_mirror_identifier(good), "{good}");
        }
        for bad in ["", "short", "-starts-with-dash", "has space in it", "slash/inside", &"x".repeat(257)] {
            assert!(!is_mirror_identifier(bad), "{bad}");
        }
        assert!(is_mirror_identifier(&"x".repeat(256)));
    }

    #[test]
    fn catalog_entries_keep_the_script_shape() {
        let rows = json!([
            {"conversationId": "conv-new-0001", "title": null, "startedAt": "2026-10-29T10:00:00Z", "messageCount": 2, "persona": "engineer"},
            {"conversationId": "conv-old-0001", "title": "Older", "startedAt": "2026-10-28T10:00:00Z", "messageCount": 0, "persona": null},
        ]);
        assert_eq!(
            catalog_entries(&rows).unwrap(),
            vec![
                json!({"kind": "mirror_history", "conversationId": "conv-new-0001", "title": "Untitled conversation",
                       "updatedAt": "2026-10-29T10:00:00Z", "messageCount": 2, "availability": "available_in_mirror", "persona": "engineer"}),
                json!({"kind": "mirror_history", "conversationId": "conv-old-0001", "title": "Older",
                       "updatedAt": "2026-10-28T10:00:00Z", "messageCount": 0, "availability": "available_in_mirror"}),
            ]
        );
    }

    #[test]
    fn catalog_entries_refuse_a_bad_or_repeated_identity() {
        let row = |id: &str| json!({"conversationId": id, "title": "t", "startedAt": "x", "messageCount": 1, "persona": null});
        assert!(catalog_entries(&json!([row("bad id")])).is_err());
        assert!(catalog_entries(&json!([row("conv-same-0001"), row("conv-same-0001")])).is_err());
        assert!(catalog_entries(&json!({"not": "a list"})).is_err());
        assert!(catalog_entries(&json!([{"conversationId": "conv-ok-00001"}])).is_err());
        assert_eq!(catalog_entries(&json!([])).unwrap(), Vec::<Value>::new());
    }

    #[test]
    fn the_registry_is_stamped_by_desktop_and_passes_its_validator() {
        let tree = json!({
            "roots": [{"id": "one", "name": "One", "updatedAt": "2026-10-29T00:00:00Z", "siblingPosition": 0,
                       "children": [{"id": "child", "name": "Child", "updatedAt": "2026-10-29T00:00:00Z", "parentId": "one"}]}],
            "findings": [],
        });
        let payload = registry_from_tree(&tree, "2026-10-29T12:00:00Z").unwrap();
        let value: Value = serde_json::from_str(&payload).unwrap();
        assert_eq!(value, json!({"schemaVersion": "0.1.0", "source": "mirror", "syncedAt": "2026-10-29T12:00:00Z", "roots": tree["roots"]}));
        crate::validate_journey_registry_payload(&payload).unwrap();
    }

    #[test]
    fn findings_travel_in_the_payload_and_a_malformed_tree_is_refused() {
        let finding = json!({"kind": "malformed_order", "journeyId": null});
        let tree = json!({"roots": [{"id": "a", "name": "A", "updatedAt": "x"}], "findings": [finding]});
        let value: Value = serde_json::from_str(&registry_from_tree(&tree, "2026-10-29T12:00:00Z").unwrap()).unwrap();
        assert_eq!(value["findings"], json!([finding]));
        for bad in [json!({"findings": []}), json!({"roots": [], "findings": {}}), json!([]), json!({"roots": [{"name": "no id"}], "findings": []})] {
            assert!(registry_from_tree(&bad, "2026-10-29T12:00:00Z").is_err(), "{bad}");
        }
    }

    fn scratch_dir(label: &str) -> PathBuf {
        let directory = std::env::temp_dir().join(format!("mirror-host-bridge-{label}-{}-{:?}", std::process::id(), std::thread::current().id()));
        let _ = std::fs::remove_dir_all(&directory);
        std::fs::create_dir_all(&directory).unwrap();
        crate::platform::canonicalize(&directory).unwrap()
    }

    /// The host's own runtime platform, and one that is not it: the bridge's rule is about
    /// "this machine" and "another machine", whatever this machine is.
    fn this_platform() -> &'static str {
        crate::platform::runtime_platform("x86_64").unwrap()
    }
    fn other_platform() -> &'static str {
        if this_platform() == "darwin-arm64" { "darwin-x64" } else { "darwin-arm64" }
    }

    fn lay_out_bundled(resources: &Path, platform: &str, host: &str) -> PathBuf {
        use sha2::{Digest, Sha256};
        let directory = resources.join("mirror-host");
        let node = crate::platform::runtime_node_bin(&directory);
        std::fs::create_dir_all(node.parent().unwrap()).unwrap();
        std::fs::write(&node, "").unwrap();
        std::fs::write(directory.join("host.mjs"), host).unwrap();
        let receipt = json!({"platform": platform, "host": {"sha256": format!("{:x}", Sha256::digest(host.as_bytes()))}});
        std::fs::write(directory.join("pin-receipt.json"), receipt.to_string()).unwrap();
        directory
    }

    #[test]
    fn a_packaged_app_runs_the_runtime_it_carries_on_every_channel() {
        let base = scratch_dir("bundled");
        let bundled = lay_out_bundled(&base.join("Resources"), this_platform(), "// host\n");
        let repository = base.join("repository");
        for channel in [RuntimeChannel::User, RuntimeChannel::Evaluation, RuntimeChannel::Development] {
            assert_eq!(runtime_dir(channel, Some(&base.join("Resources")), &repository, "x86_64").unwrap(), bundled);
        }
        let _ = std::fs::remove_dir_all(&base);
    }

    #[test]
    fn a_damaged_or_foreign_bundled_runtime_is_refused_not_replaced() {
        let base = scratch_dir("damaged");
        let resources = base.join("Resources");
        let repository = base.join("repository");
        std::fs::create_dir_all(repository.join(format!(".mirror-host/runtime/{}", this_platform()))).unwrap();
        std::fs::write(repository.join(format!(".mirror-host/runtime/{}/host.mjs", this_platform())), "").unwrap();
        let bundled = lay_out_bundled(&resources, other_platform(), "// host\n");
        let foreign = runtime_dir(RuntimeChannel::Development, Some(&resources), &repository, "x86_64").unwrap_err();
        assert!(foreign.contains("another machine"), "{foreign}");
        lay_out_bundled(&resources, this_platform(), "// host\n");
        std::fs::write(bundled.join("host.mjs"), "// edited\n").unwrap();
        assert_eq!(runtime_dir(RuntimeChannel::User, Some(&resources), &repository, "x86_64").unwrap_err(), RUNTIME_MISSING);
        lay_out_bundled(&resources, this_platform(), "// host\n");
        std::fs::remove_file(crate::platform::runtime_node_bin(&bundled)).unwrap();
        assert_eq!(runtime_dir(RuntimeChannel::User, Some(&resources), &repository, "x86_64").unwrap_err(), RUNTIME_MISSING);
        lay_out_bundled(&resources, this_platform(), "// host\n");
        std::fs::remove_file(bundled.join("pin-receipt.json")).unwrap();
        assert_eq!(runtime_dir(RuntimeChannel::Development, Some(&resources), &repository, "x86_64").unwrap_err(), RUNTIME_MISSING);
        let _ = std::fs::remove_dir_all(&base);
    }

    /// A file that cannot be read is a damaged install, not another version's. The two sentences are
    /// all `src/domain/installationProblem.ts` knows, and telling a damaged install that its Node is from
    /// another version would send the person looking for the wrong cause.
    #[test]
    fn a_node_that_cannot_be_read_is_a_damaged_install_not_another_version() {
        assert_eq!(node_verdict(None, "a"), Err(RUNTIME_MISSING.to_string()));
        assert_eq!(node_verdict(Some("b"), "a"), Err(RUNTIME_NODE_STALE.to_string()));
        assert_eq!(node_verdict(Some("a"), "a"), Ok(()));
    }

    /// An update's installer that cannot write `node.exe` leaves the previous version's under the new
    /// app, and in the silent mode says nothing. The receipt of a Windows runtime records the Node
    /// binary's own hash, so the app that starts afterwards says it, in words that name the remedy.
    #[test]
    fn a_node_the_receipt_does_not_name_is_refused_in_its_own_words() {
        use sha2::{Digest, Sha256};
        let base = scratch_dir("stale-node");
        let resources = base.join("Resources");
        let repository = base.join("repository");
        let bundled = lay_out_bundled(&resources, this_platform(), "// host\n");
        let node = crate::platform::runtime_node_bin(&bundled);
        let host_hash = format!("{:x}", Sha256::digest(b"// host\n"));
        let receipt = |node_hash: Option<String>| {
            let mut receipt = json!({"platform": this_platform(), "host": {"sha256": host_hash}, "node": {"version": "24.0.0"}});
            if let Some(hash) = node_hash { receipt["node"]["binarySha256"] = json!(hash); }
            std::fs::write(bundled.join("pin-receipt.json"), receipt.to_string()).unwrap();
        };
        let ask = || runtime_dir(RuntimeChannel::User, Some(&resources), &repository, "x86_64");

        std::fs::write(&node, "the Node of this version").unwrap();
        receipt(Some(format!("{:x}", Sha256::digest(b"the Node of this version"))));
        assert_eq!(ask().unwrap(), bundled);
        assert_eq!(ask().unwrap(), bundled, "asked again, the same file answers the same");

        std::fs::write(&node, "the Node the previous version left behind").unwrap();
        assert_eq!(ask().unwrap_err(), RUNTIME_NODE_STALE);
        assert!(RUNTIME_NODE_STALE.contains("install it again"), "{RUNTIME_NODE_STALE}");

        std::fs::write(&node, "the Node of this version").unwrap();
        assert_eq!(ask().unwrap(), bundled, "installed again, the runtime is accepted");

        // A runtime whose receipt records no binary hash (macOS, and every runtime laid out before
        // this) is judged as before: a Node that is there.
        std::fs::write(&node, "any Node").unwrap();
        receipt(None);
        assert_eq!(ask().unwrap(), bundled);
        let _ = std::fs::remove_dir_all(&base);
    }

    #[test]
    fn without_a_bundled_runtime_only_the_development_channel_falls_back_to_the_repository() {
        let base = scratch_dir("fallback");
        let repository = base.join("repository");
        std::fs::create_dir_all(repository.join(format!(".mirror-host/runtime/{}", this_platform()))).unwrap();
        std::fs::write(repository.join(format!(".mirror-host/runtime/{}/host.mjs", this_platform())), "").unwrap();
        let empty_resources = base.join("Resources");
        std::fs::create_dir_all(&empty_resources).unwrap();
        for resources in [None, Some(empty_resources.as_path())] {
            assert_eq!(
                runtime_dir(RuntimeChannel::Development, resources, &repository, "x86_64").unwrap(),
                repository.join(format!(".mirror-host/runtime/{}", this_platform()))
            );
            // The other pinned architecture of this OS has no runtime laid out here, so the
            // answer names the command; an architecture the pin does not know names itself.
            let other_arch = runtime_dir(RuntimeChannel::Development, resources, &repository, "aarch64").unwrap_err();
            assert!(other_arch.contains("materialize") || other_arch.contains("aarch64"), "{other_arch}");
            assert!(runtime_dir(RuntimeChannel::Development, resources, &repository, "riscv64").unwrap_err().contains("riscv64"));
            for channel in [RuntimeChannel::User, RuntimeChannel::Evaluation] {
                assert_eq!(runtime_dir(channel, resources, &repository, "x86_64").unwrap_err(), RUNTIME_MISSING);
            }
        }
        let _ = std::fs::remove_dir_all(&base);
    }

    /// The real host, through the same functions the app's routes use. Run with
    #[test]
    fn the_launcher_folder_is_named_only_when_the_runtime_carries_a_runnable_launcher() {
        let runtime = std::env::temp_dir().join(format!("cv017-launcher-{}-{:?}", std::process::id(), std::thread::current().id()));
        let _ = std::fs::remove_dir_all(&runtime);
        std::fs::create_dir_all(runtime.join("bin")).unwrap();
        assert_eq!(mirror_launcher_directory(&runtime), None);
        let launcher = runtime.join("bin").join(if cfg!(windows) { "mirror.cmd" } else { "mirror" });
        std::fs::write(&launcher, "launcher").unwrap();
        #[cfg(unix)]
        {
            assert_eq!(mirror_launcher_directory(&runtime), None, "a launcher that cannot run is not offered");
            use std::os::unix::fs::PermissionsExt;
            std::fs::set_permissions(&launcher, std::fs::Permissions::from_mode(0o755)).unwrap();
        }
        assert_eq!(mirror_launcher_directory(&runtime), Some(runtime.join("bin")));
        let _ = std::fs::remove_dir_all(&runtime);
    }

    /// `MIRROR_HOST_RUNTIME=<repo>/.mirror-host/runtime/<platform> cargo test -- --ignored real_host_feeds`.
    #[test]
    #[ignore]
    fn real_host_feeds_the_catalog_and_the_registry_in_the_shapes_the_app_reads() {
        let runtime = PathBuf::from(std::env::var("MIRROR_HOST_RUNTIME").expect("MIRROR_HOST_RUNTIME"));
        let parent = std::env::temp_dir().join(format!("mirror-bridge-real-{}", std::process::id()));
        let _ = std::fs::remove_dir_all(&parent);
        std::fs::create_dir_all(&parent).unwrap();
        let parent = parent.canonicalize().unwrap();
        let mut host = MirrorHost::new(MirrorHostConfig::for_runtime(runtime));
        host.request("createMarkedHome", json!({"request": {"homePath": parent.join("ana"), "userName": "ana"}})).unwrap();
        let home = MarkedHome::open(&parent.join("ana")).unwrap();

        let tree = host.request_for_home(&home, "readJourneyTree", json!({})).unwrap();
        let registry: Value = serde_json::from_str(&registry_from_tree(&tree, "2026-10-29T12:00:00Z").unwrap()).unwrap();
        let journey = registry["roots"][0]["id"].as_str().expect("a seeded home has a Journey").to_string();

        let conversation = ensure_conversation_using("s-1", &ConversationSubject::Journey(journey.clone()), "Primeira", |params| {
            host.request_for_home(&home, "ensureConversation", params).map_err(describe)
        }).unwrap();
        let rows = host.request_for_home(&home, "listJourneyConversations", json!({"request": {"journeyId": journey, "limit": 100}})).unwrap();
        let entries = catalog_entries(&rows).unwrap();
        assert_eq!(entries.len(), 1);
        assert_eq!(entries[0]["conversationId"], conversation.as_str());
        assert_eq!(entries[0]["title"], "Primeira");
        assert_eq!(entries[0]["availability"], "available_in_mirror");
        let inspected = host.request_for_home(&home, "inspectConversation", json!({"request": {"conversationId": conversation}})).unwrap();
        assert_eq!(inspected["journeyId"], journey.as_str());

        // Slice 2d-2: the writes, through the same adapters the app's routes use.
        let item = json!({
            "itemId": "turn-1", "runId": "run-1", "journeyId": journey, "conversationId": conversation,
            "sourceInterface": "nautilus-harness",
            "messages": [
                {"id": "user-real-0001", "role": "user", "content": "olá", "createdAt": "2026-10-29T12:00:00Z"},
                {"id": "assistant-real-0001", "role": "assistant", "content": "oi", "createdAt": "2026-10-29T12:00:01Z"},
            ],
        });
        let failures = parent.join("failures.jsonl");
        let accepted = crate::run_explicit_mirror_append_using(&item, |payload| {
            host.request_for_home(&home, "appendConversationMessages", json!({"request": payload}))
        }, &failures).unwrap();
        assert_eq!(accepted["insertedCount"], 2);
        let replay = crate::run_explicit_mirror_append_using(&item, |payload| {
            host.request_for_home(&home, "appendConversationMessages", json!({"request": payload}))
        }, &failures).unwrap();
        assert_eq!(replay["existingCount"], 2, "a replay is idempotent");
        let mut conflicting = item.clone();
        conflicting["messages"][0]["content"] = json!("changed");
        assert_eq!(crate::run_explicit_mirror_append_using(&conflicting, |payload| {
            host.request_for_home(&home, "appendConversationMessages", json!({"request": payload}))
        }, &failures).unwrap_err(), "mirror_append_idempotency_conflict");
        assert!(!failures.to_string_lossy().is_empty() && failures.exists());

        let renamed = host.request_for_home(&home, "renameConversation",
            json!({"request": {"conversationId": conversation, "journeyId": journey, "title": "Renomeada"}})).unwrap();
        assert_eq!(rename_response(&journey, &conversation, &renamed).unwrap()["title"], "Renomeada");
        // Core 0.45.0-next.1 moves a Conversation only to a Journey that exists.
        host.request_for_home(&home, "addJourney", json!({"request": {"slug": "outra-journey", "name": "Outra", "description": "A place to move the conversation to, with a description as long as a real one.", "parentId": null, "position": 0}})).unwrap();
        let rebound = host.request_for_home(&home, "rebindConversationJourney",
            json!({"request": {"conversationId": conversation, "journeyId": "outra-journey"}})).unwrap();
        assert_eq!(rebind_response("outra-journey", &conversation, &rebound).unwrap()["previousJourneyId"], journey.as_str());
        let _ = std::fs::remove_dir_all(&parent);
    }

    /// CV-015.DS-001.TS-8, against the real Core with C1 to C4:
    /// `MIRROR_HOST_RUNTIME=<runtime> cargo test -- --ignored real_host_holds_a_persona`.
    #[test]
    #[ignore]
    fn real_host_holds_a_persona_conversation() {
        let runtime = PathBuf::from(std::env::var("MIRROR_HOST_RUNTIME").expect("MIRROR_HOST_RUNTIME"));
        let parent = std::env::temp_dir().join(format!("mirror-bridge-persona-{}", std::process::id()));
        let _ = std::fs::remove_dir_all(&parent);
        std::fs::create_dir_all(&parent).unwrap();
        let parent = parent.canonicalize().unwrap();
        let mut host = MirrorHost::new(MirrorHostConfig::for_runtime(runtime));
        host.request("createMarkedHome", json!({"request": {"homePath": parent.join("ana"), "userName": "ana"}})).unwrap();
        let home = MarkedHome::open(&parent.join("ana")).unwrap();
        // `strategist` is one of the seeded personas, so no fence or marker is needed: the persona
        // conversation works in any home bound to a Core with C1 to C3.
        let key = crate::conversation_subject::persona_subject_key("strategist").unwrap();
        let subject = ConversationSubject::Persona("strategist".to_string());

        let mut ask = |method: &str, params: Value| host.request_for_home(&home, method, params).map_err(describe);
        let conversation = ensure_conversation_using("s-persona", &subject, "Strategist", |params| ask("ensureConversation", params)).unwrap();
        assert_eq!(ensure_conversation_using("s-persona", &subject, "Strategist", |params| ask("ensureConversation", params)).unwrap(),
            conversation, "the same session finds the same conversation");

        let item = json!({
            "itemId": "turn-1", "runId": "run-1", "journeyId": key, "conversationId": conversation,
            "sourceInterface": "nautilus",
            "messages": [
                {"id": "user-persona-0001", "role": "user", "content": "olá", "createdAt": "2026-12-21T12:00:00Z"},
                {"id": "assistant-persona-0001", "role": "assistant", "content": "oi", "createdAt": "2026-12-21T12:00:01Z"},
            ],
        });
        let failures = parent.join("failures.jsonl");
        let mut append = |candidate: &Value| crate::run_explicit_mirror_append_using(candidate, |payload| {
            host.request_for_home(&home, "appendConversationMessages", json!({"request": payload}))
        }, &failures);
        let receipt = append(&item).unwrap();
        assert_eq!((receipt["status"].as_str(), receipt["insertedCount"].as_u64(), receipt["personaId"].as_str()),
            (Some("accepted"), Some(2), Some("strategist")));
        let replay = append(&item).unwrap();
        assert_eq!(replay["existingCount"], 2, "a replay is idempotent");

        // The persona made no Journey.
        let mut ask = |method: &str, params: Value| host.request_for_home(&home, method, params).map_err(describe);
        let tree = ask("readJourneyTree", json!({})).unwrap();
        assert!(!tree_contains(&tree["roots"], "strategist"), "no Journey was made for the persona");

        // A persona key sent as a Journey is refused by the Core, and so is the reserved prefix as
        // a Journey slug (C4).
        assert!(ensure_conversation_using("s-raw", &ConversationSubject::Journey(key.clone()), "Raw", |params| ask("ensureConversation", params)).is_err(),
            "the raw key is refused by the Core");
        assert!(ask("addJourney", json!({"request": {"slug": key, "name": "Raw", "description": "A Journey under the reserved prefix, which the Core refuses."}})).is_err(),
            "the reserved prefix is refused as a Journey slug");
        let _ = std::fs::remove_dir_all(&parent);
    }

    fn journey_request(operation: &str, payload: Value) -> Value {
        json!({"schemaVersion": JOURNEY_MUTATION_SCHEMA, "requestId": "request-001", "operation": operation, "payload": payload})
    }

    #[test]
    fn each_journey_request_becomes_its_core_call_with_exactly_its_fields() {
        let cases = [
            ("create_journey", json!({"slug": "work", "name": "Work", "description": "d", "parentId": null, "position": 0}), "addJourney",
             json!({"slug": "work", "name": "Work", "description": "d", "parentId": null, "position": 0})),
            ("update_journey", json!({"journeyId": "work", "expectedUpdatedAt": "t", "name": "W"}), "updateJourney",
             json!({"journeyId": "work", "expectedUpdatedAt": "t", "name": "W"})),
            ("set_project_path", json!({"journeyId": "work", "projectPath": "/p"}), "setJourneyProjectPath", json!({"journeyId": "work", "projectPath": "/p"})),
            ("clear_project_path", json!({"journeyId": "work"}), "setJourneyProjectPath", json!({"journeyId": "work", "projectPath": null})),
            ("move_journey", json!({"journeyId": "work", "position": 1}), "moveJourney", json!({"journeyId": "work", "parentId": null, "position": 1})),
            ("delete_journey", json!({"journeyId": "work", "expectedDigest": "abc"}), "deleteJourneyWithRecords", json!({"journeyId": "work", "expectedDigest": "abc"})),
            ("delete_journey", json!({"journeyId": "work", "expectedDigest": "abc", "deleteProjectFolder": true}), "deleteJourneyWithRecords",
             json!({"journeyId": "work", "expectedDigest": "abc"})),
        ];
        for (operation, payload, method, call) in cases {
            assert_eq!(journey_call(&journey_request(operation, payload)).unwrap(), (method, call), "{operation}");
        }
    }

    #[test]
    fn a_journey_request_outside_its_operation_s_fields_is_refused() {
        let malformed = [
            journey_request("create_journey", json!({"slug": "work", "name": "Work"})),
            journey_request("update_journey", json!({"journeyId": "work", "name": "W"})),
            journey_request("update_journey", json!({"journeyId": "work", "expectedUpdatedAt": "t", "slug": "renamed"})),
            journey_request("clear_project_path", json!({"journeyId": "work", "projectPath": "/p"})),
            journey_request("delete_journey", json!({"journeyId": "work", "expectedDigest": "abc", "force": true})),
            journey_request("delete_journey", json!({"journeyId": "work"})),
            journey_request("delete_journey", json!({"journeyId": "work", "expectedDigest": ""})),
            journey_request("delete_journey", json!({"journeyId": "work", "expectedDigest": 7})),
            journey_request("delete_journey", json!({"journeyId": "work", "expectedDigest": "abc", "deleteProjectFolder": "yes"})),
            journey_request("rename_journey", json!({"journeyId": "work"})),
            json!({"schemaVersion": "other", "operation": "delete_journey", "payload": {"journeyId": "work"}}),
            json!({"schemaVersion": JOURNEY_MUTATION_SCHEMA, "expectedSourceVersion": "x", "operation": "delete_journey", "payload": {"journeyId": "work"}}),
            json!({"schemaVersion": JOURNEY_MUTATION_SCHEMA, "operation": "delete_journey", "payload": []}),
        ];
        for request in malformed {
            assert_eq!(journey_call(&request).unwrap_err(), JOURNEY_MALFORMED, "{request}");
        }
    }

    #[test]
    fn a_journey_refusal_reads_as_a_sentence_and_a_stale_edit_as_the_reload_message() {
        let refused = |reason: &str| MirrorHostError::Rejected { name: "JourneyCallRejectedError".into(), reason: reason.into(), message: reason.into() };
        assert_eq!(describe_journey_refusal(refused("journey_changed")), JOURNEY_STALE_MESSAGE);
        assert_eq!(
            describe_journey_refusal(refused("journey_not_empty:conversations,runtime_sessions")),
            "Journey cannot be deleted because protected records remain: conversations, runtime sessions."
        );
        assert_eq!(describe_journey_refusal(refused("journey_has_children:a,b")), "Move or delete its child Journeys first: a, b.");
        assert_eq!(
            describe_journey_refusal(refused("extension_rows_held:ext_maestro_runtime_state")),
            "An extension's table ext_maestro_runtime_state still points at this Journey, so Mirror deleted nothing."
        );
        assert_eq!(describe_journey_refusal(refused("backup_failed")), "Mirror could not take a backup it could verify, so it deleted nothing.");
        for reason in ["unknown_journey", "invalid_or_duplicate_slug", "invalid_name", "invalid_description", "invalid_status",
                       "invalid_path", "unknown_parent", "invalid_parent", "invalid_position", "something_new"] {
            let sentence = describe_journey_refusal(refused(reason));
            assert!(sentence.ends_with('.') && !sentence.contains('_'), "{reason}: {sentence}");
        }
        let other = MirrorHostError::Rejected { name: "DatabaseNotCurrentError".into(), reason: "ahead".into(), message: String::new() };
        assert_eq!(describe_journey_refusal(other), "Mirror refused the request (DatabaseNotCurrentError: ahead).");
    }

    #[test]
    fn the_tree_is_searched_at_every_depth() {
        let roots = json!([{"id": "a", "children": [{"id": "b", "children": [{"id": "c"}]}]}, {"id": "d"}]);
        for id in ["a", "b", "c", "d"] {
            assert!(tree_contains(&roots, id), "{id}");
        }
        assert!(!tree_contains(&roots, "e"));
        assert!(!tree_contains(&json!({}), "a"));
    }

    /// Slice 4b through the real core: create, edit, move, path, delete, and the refusals the
    /// app names. Run as `real_host_feeds` is.
    #[test]
    #[ignore]
    fn real_host_administers_journeys_in_the_shapes_the_app_reads() {
        let runtime = PathBuf::from(std::env::var("MIRROR_HOST_RUNTIME").expect("MIRROR_HOST_RUNTIME"));
        let parent = std::env::temp_dir().join(format!("mirror-bridge-journeys-{}", std::process::id()));
        let _ = std::fs::remove_dir_all(&parent);
        std::fs::create_dir_all(&parent).unwrap();
        let parent = parent.canonicalize().unwrap();
        let mut host = MirrorHost::new(MirrorHostConfig::for_runtime(runtime));
        host.request("createMarkedHome", json!({"request": {"homePath": parent.join("ana"), "userName": "ana"}})).unwrap();
        let home = MarkedHome::open(&parent.join("ana")).unwrap();
        let mut send = |operation: &str, payload: Value| {
            let (method, call) = journey_call(&journey_request(operation, payload)).unwrap();
            host.request_for_home(&home, method, json!({"request": call})).map_err(describe_journey_refusal)
        };
        let created = send("create_journey", json!({"slug": "escrita", "name": "Escrita", "description": "Um lugar para escrever o livro.", "parentId": null, "position": 1})).unwrap();
        let registry: Value = serde_json::from_str(&registry_from_tree(&created["tree"], "2026-10-30T12:00:00Z").unwrap()).unwrap();
        assert_eq!(registry["roots"][1]["id"], "escrita");
        assert_eq!(registry["roots"][1]["name"], "Escrita");
        let updated_at = registry["roots"][1]["updatedAt"].as_str().unwrap().to_string();
        let edited = send("update_journey", json!({"journeyId": "escrita", "expectedUpdatedAt": updated_at, "name": "O Livro", "status": "paused"})).unwrap();
        assert_eq!(edited["tree"]["roots"][1]["name"], "O Livro");
        assert_eq!(edited["tree"]["roots"][1]["status"], "paused");
        assert_eq!(send("update_journey", json!({"journeyId": "escrita", "expectedUpdatedAt": updated_at, "name": "Tarde"})).unwrap_err(), JOURNEY_STALE_MESSAGE);
        let project = parent.join("projeto");
        std::fs::create_dir_all(&project).unwrap();
        let pathed = send("set_project_path", json!({"journeyId": "escrita", "projectPath": project})).unwrap();
        assert_eq!(pathed["tree"]["roots"][1]["projectPath"], json!(project));
        assert!(send("set_project_path", json!({"journeyId": "escrita", "projectPath": "relativo"})).unwrap_err().contains("full path"));
        send("clear_project_path", json!({"journeyId": "escrita"})).unwrap();
        let seeded = registry["roots"][0]["id"].as_str().unwrap().to_string();
        let moved = send("move_journey", json!({"journeyId": "escrita", "parentId": seeded, "position": 0})).unwrap();
        assert!(tree_contains(&moved["tree"]["roots"][0]["children"], "escrita"));
        // CR204: a deletion acts on its preview's digest, refuses a parent naming its children,
        // and answers with the tree and the backup it took first.
        let mut preview = |journey: &str| host.request_for_home(&home, "previewJourneyDeletion", json!({"request": {"journeyId": journey}})).unwrap();
        let parent_preview = preview(&seeded);
        let escrita_preview = preview("escrita");
        assert_eq!(parent_preview["children"], json!(["escrita"]));
        let digest = |preview: &Value| preview["digest"].as_str().unwrap().to_string();
        let mut send = |operation: &str, payload: Value| {
            let (method, call) = journey_call(&journey_request(operation, payload)).unwrap();
            host.request_for_home(&home, method, json!({"request": call})).map_err(describe_journey_refusal)
        };
        assert_eq!(send("delete_journey", json!({"journeyId": seeded, "expectedDigest": digest(&parent_preview)})).unwrap_err(),
            "Move or delete its child Journeys first: escrita.");
        assert_eq!(send("delete_journey", json!({"journeyId": "escrita", "expectedDigest": "0".repeat(64)})).unwrap_err(), JOURNEY_STALE_MESSAGE);
        let deleted = send("delete_journey", json!({"journeyId": "escrita", "expectedDigest": digest(&escrita_preview), "deleteProjectFolder": false})).unwrap();
        assert!(!tree_contains(&deleted["tree"]["roots"], "escrita"));
        assert!(std::path::Path::new(deleted["backup"]["path"].as_str().unwrap()).is_file());
        let _ = std::fs::remove_dir_all(&parent);
    }

    #[test]
    fn rename_and_rebind_answers_keep_the_script_shape() {
        let renamed = json!({"conversationId": "conv-one-0001", "journeyId": "j1", "title": "Nova"});
        assert_eq!(
            rename_response("j1", "conv-one-0001", &renamed).unwrap(),
            json!({"schemaVersion": "1.0.0", "operation": "rename", "status": "ok", "journeyId": "j1", "conversationId": "conv-one-0001", "title": "Nova"})
        );
        assert!(rename_response("j1", "conv-other-001", &renamed).is_err());
        assert!(rename_response("j2", "conv-one-0001", &renamed).is_err());
        let rebound = json!({"conversationId": "conv-one-0001", "journeyId": "j2", "rebound": true, "previousJourneyId": "j1"});
        assert_eq!(
            rebind_response("j2", "conv-one-0001", &rebound).unwrap(),
            json!({"schemaVersion": "1.0.0", "operation": "rebind-journey", "status": "ok", "journeyId": "j2",
                   "conversationId": "conv-one-0001", "rebound": true, "previousJourneyId": "j1"})
        );
        assert!(rebind_response("j2", "conv-one-0001", &json!({"conversationId": "conv-one-0001", "journeyId": "j2"})).is_err());
    }

    #[cfg(unix)]
    #[test]
    fn a_created_home_is_named_for_its_user_inside_mirror_unless_another_folder_was_chosen() {
        let user_home = Path::new("/Users/ana");
        assert_eq!(home_creation_target(user_home, None, "ana-souza").unwrap(), PathBuf::from("/Users/ana/Mirror Homes/ana-souza"));
        // Never a Mirror checkout's name, in any case: APFS folds case.
        assert_ne!(DEFAULT_HOMES_FOLDER.to_lowercase(), "mirror");
        assert_eq!(
            home_creation_target(user_home, Some(Path::new("/Volumes/Notes")), "ana").unwrap(),
            PathBuf::from("/Volumes/Notes/ana")
        );
        assert!(home_creation_target(user_home, Some(Path::new("notes")), "ana").is_err());
        for refused in ["", "Ana", "ana souza", "ana--souza", "-ana", "ana-", "ana/..", "..", "ana_souza", "josé", &"a".repeat(81)] {
            assert!(home_creation_target(user_home, None, refused).is_err(), "{refused:?}");
        }
        assert!(is_user_name(&"a".repeat(80)) && is_user_name("ana-2") && is_user_name("7"));
    }

    #[test]
    fn a_refused_home_creation_reads_as_a_sentence_naming_what_to_do() {
        let rejected = |reason: &str| MirrorHostError::Rejected { name: "HomeCreationRefusedError".into(), reason: reason.into(), message: "m".into() };
        let target = Path::new("/Users/ana/Mirror Homes/ana");
        assert!(describe_home_creation(rejected("home_exists"), target).starts_with("/Users/ana/Mirror Homes/ana already exists."));
        for reason in ["inside_repository", "invalid_home_path", "invalid_user_name", "templates_unavailable", "seed_failed"] {
            let sentence = describe_home_creation(rejected(reason), target);
            assert!(!sentence.contains(reason) && !sentence.contains("Rejected"), "{reason}: {sentence}");
        }
        assert!(describe_home_creation(MirrorHostError::Unavailable { failures: 3 }, target).contains("unavailable"));
    }

    #[test]
    fn what_0_3_does_not_carry_says_so() {
        for what in ["Journey administration", "Terminal recall", "The Canvas"] {
            assert_eq!(not_carried(what), format!("{what} is not available in Nautilus yet."));
        }
    }

    /// CV-015.DS-005.TS-2 (C10a): a persona the home does not have is its own sentence, and nothing about it reads as
    /// "already gone", which would drop a conversation the Core still keeps.
    #[test]
    fn a_deletion_for_a_persona_the_home_lacks_is_refused_in_a_sentence() {
        let subject = ConversationSubject::Persona("ghost".to_string());
        let refused = delete_conversation_using(&subject, "mirror-conversation-1", |_| {
            Err(MirrorHostError::Rejected { name: "ConversationCallRejectedError".into(), reason: "unknown_persona".into(), message: String::new() })
        });
        assert_eq!(refused, Err(ConversationDeletionFailure::Refused("This persona no longer exists in Mirror. Nothing was deleted.".to_string())));
    }

    /// CV-015.DS-005.TS-2, against the real Core with C10 (RS015, CR242 and CR243):
    /// `MIRROR_HOST_RUNTIME=<runtime> cargo test -- --ignored real_host_deletes_and_inspects_a_held_persona`.
    #[test]
    #[ignore]
    fn real_host_deletes_and_inspects_a_held_persona_conversation() {
        let (parent, mut host, home, journey, _runtime) = fence_home("c10");
        let mut ask = |method: &str, params: Value| host.request_for_home(&home, method, params).map_err(describe);
        let strategist = ConversationSubject::Persona("strategist".to_string());
        let mine = ensure_conversation_using("s-c10-a", &strategist, "Strategist", |params| ask("ensureConversation", params)).unwrap();
        let other = ensure_conversation_using("s-c10-b", &ConversationSubject::Persona("coach".to_string()), "Coach", |params| ask("ensureConversation", params)).unwrap();
        let journeys = ensure_conversation_using("s-c10-j", &ConversationSubject::Journey(journey.clone()), "Journey", |params| ask("ensureConversation", params)).unwrap();

        // C10b: the Core names the persona that holds a conversation, and only for one held by a persona.
        let held = |persona: &str, conversation: &str, ask: &mut dyn FnMut(&str, Value) -> Result<Value, String>| {
            inspect_held_conversation_using(persona, conversation, |params| ask("inspectConversation", params))
        };
        assert_eq!(held("strategist", &mine, &mut ask), Ok(()));
        assert_eq!(held("coach", &mine, &mut ask), Err(NOT_HELD.to_string()), "another persona does not hold it");
        assert_eq!(held("strategist", &other, &mut ask), Err(NOT_HELD.to_string()));
        assert_eq!(held("strategist", &journeys, &mut ask), Err(NOT_HELD.to_string()), "a Journey's conversation is not a persona's");

        // C10a: deleting by persona takes a backup and deletes only that persona's own conversation.
        let mut delete = |subject: &ConversationSubject, conversation: &str| delete_conversation_using(subject, conversation, |params| {
            host.request_for_home(&home, "deleteConversation", params)
        });
        assert_eq!(delete(&ConversationSubject::Persona("coach".to_string()), &mine), Ok(ConversationDeletion::AlreadyGone), "not the coach's");
        assert_eq!(delete(&strategist, &journeys), Ok(ConversationDeletion::AlreadyGone), "not a Journey's");
        assert_eq!(delete(&ConversationSubject::Journey(journey.clone()), &mine), Ok(ConversationDeletion::AlreadyGone), "a persona's is not deleted as a Journey's");
        match delete(&strategist, &mine) {
            Ok(ConversationDeletion::Deleted(backup)) => assert!(std::path::Path::new(backup["path"].as_str().unwrap()).exists(), "{backup}"),
            other => panic!("expected a deletion with its backup: {other:?}"),
        }
        assert_eq!(delete(&strategist, &mine), Ok(ConversationDeletion::AlreadyGone), "deleting twice finds it gone");
        assert!(matches!(delete(&ConversationSubject::Persona("ghost".to_string()), &other),
            Err(ConversationDeletionFailure::Refused(sentence)) if sentence == "This persona no longer exists in Mirror. Nothing was deleted."));

        // What was not named stays.
        let mut ask = |method: &str, params: Value| host.request_for_home(&home, method, params).map_err(describe);
        assert_eq!(held("coach", &other, &mut ask), Ok(()));
        assert_eq!(held("strategist", &mine, &mut ask), Err(NOT_HELD.to_string()), "the deleted one is no longer held");
        assert!(ask("inspectConversation", json!({"request": {"conversationId": journeys}})).is_ok());
        let _ = std::fs::remove_dir_all(&parent);
    }

    #[test]
    fn a_host_error_reads_as_a_sentence() {
        assert_eq!(
            describe(MirrorHostError::Rejected { name: "DatabaseNotCurrentError".into(), reason: "pending".into(), message: "m".into() }),
            "Mirror refused the request (DatabaseNotCurrentError: pending)."
        );
        assert!(describe(MirrorHostError::HomeNotMarked("x is not a marked 0.3 home.".into())).contains("not a marked 0.3 home"));
        assert!(describe(MirrorHostError::Unavailable { failures: 3 }).contains("unavailable"));
    }
    // CR363: each answer of the Core's `deleteConversation`, in the person's words.
    fn deleting(answer: Result<Value, MirrorHostError>) -> Result<ConversationDeletion, ConversationDeletionFailure> {
        let mut sent = Value::Null;
        let subject = ConversationSubject::Journey("journey-one".to_string());
        let result = delete_conversation_using(&subject, "mirror-conversation-1", |params| { sent = params; answer });
        assert_eq!(sent, json!({"request": {"conversationId": "mirror-conversation-1", "journeyId": "journey-one"}}));
        result
    }

    fn refused(name: &str, reason: &str) -> Result<Value, MirrorHostError> {
        Err(MirrorHostError::Rejected { name: name.into(), reason: reason.into(), message: reason.into() })
    }

    #[test]
    fn a_core_deletion_keeps_its_backup_receipt() {
        let backup = json!({"path": "/h/backups/pre-conversation-deletion-x.db", "sha256": "ab", "sizeBytes": 10});
        assert_eq!(
            deleting(Ok(json!({"conversationId": "mirror-conversation-1", "journeyId": "journey-one", "backup": backup}))),
            Ok(ConversationDeletion::Deleted(backup.clone()))
        );
        // An answer about another conversation, or without its backup, is not a confirmation.
        for answer in [
            json!({"conversationId": "mirror-conversation-2", "journeyId": "journey-one", "backup": backup}),
            json!({"conversationId": "mirror-conversation-1", "journeyId": "journey-one"}),
        ] {
            assert!(matches!(deleting(Ok(answer)), Err(ConversationDeletionFailure::Unknown(_))));
        }
    }

    /// CV-015.DS-005.US-1 (C10a): a persona's conversation is deleted by the persona, and confirmed only by a
    /// receipt that names it; a Journey's keeps sending its Journey (pinned above).
    #[test]
    fn a_persona_conversation_is_deleted_by_its_persona() {
        let backup = json!({"path": "/h/backups/pre-conversation-deletion-x.db", "sha256": "ab", "sizeBytes": 10});
        let subject = ConversationSubject::Persona("strategist".to_string());
        let ask = |answer: Value| {
            let mut sent = Value::Null;
            let result = delete_conversation_using(&subject, "mirror-conversation-1", |params| { sent = params; Ok(answer) });
            (result, sent)
        };
        let (deleted, sent) = ask(json!({"conversationId": "mirror-conversation-1", "personaId": "strategist", "backup": backup}));
        assert_eq!(sent, json!({"request": {"conversationId": "mirror-conversation-1", "personaId": "strategist"}}));
        assert_eq!(deleted, Ok(ConversationDeletion::Deleted(backup.clone())));
        for answer in [
            json!({"conversationId": "mirror-conversation-1", "personaId": "coach", "backup": backup}),
            json!({"conversationId": "mirror-conversation-1", "journeyId": "strategist", "backup": backup}),
            json!({"conversationId": "mirror-conversation-1", "journeyId": crate::conversation_subject::persona_subject_key("strategist").unwrap(), "backup": backup}),
        ] {
            assert!(matches!(ask(answer).0, Err(ConversationDeletionFailure::Unknown(_))));
        }
    }

    /// CV-015.DS-005 (C10b): a Conversation is held to a persona only when the Core names that persona as its
    /// holder and no Journey; a Journey's, another persona's, or an answer about another id are not.
    #[test]
    fn a_held_conversation_is_the_one_the_core_names_the_persona_holder_of() {
        let inspect = |answer: Result<Value, String>| {
            let mut sent = Value::Null;
            let result = inspect_held_conversation_using("strategist", "mirror-conversation-1", |params| { sent = params; answer });
            (result, sent)
        };
        let (held, sent) = inspect(Ok(json!({"conversationId": "mirror-conversation-1", "journeyId": null, "personaId": "strategist"})));
        assert_eq!(sent, json!({"request": {"conversationId": "mirror-conversation-1"}}));
        assert_eq!(held, Ok(()));
        for answer in [
            Ok(json!({"conversationId": "mirror-conversation-1", "journeyId": null, "personaId": "coach"})),
            Ok(json!({"conversationId": "mirror-conversation-1", "journeyId": "maestro", "personaId": "strategist"})),
            Ok(json!({"conversationId": "mirror-conversation-1", "journeyId": null})),
            Ok(json!({"conversationId": "mirror-conversation-2", "journeyId": null, "personaId": "strategist"})),
            Err("unavailable".to_string()),
        ] {
            assert_eq!(inspect(answer).0, Err(NOT_HELD.to_string()));
        }
        assert_eq!(inspect_held_conversation_using("strategist", "../x", |_| panic!("never asked")), Err(NOT_HELD.to_string()));
    }

    #[test]
    fn each_core_refusal_reads_as_a_sentence_that_says_nothing_was_deleted() {
        assert_eq!(deleting(refused("ConversationCallRejectedError", "conversation_unavailable")), Ok(ConversationDeletion::AlreadyGone));
        for (name, reason, sentence) in [
            ("ConversationCallRejectedError", "backup_failed", "Mirror could not take and check a copy of your home, so nothing was deleted. Make room on the disk and try again."),
            ("ConversationCallRejectedError", "unknown_journey", "This Journey no longer exists in Mirror. Nothing was deleted."),
            ("ConversationCallRejectedError", "invalid_request", "Nautilus could not name this conversation to Mirror. Nothing was deleted."),
            ("DatabaseNotCurrentError", "pending", "Your Mirror home needs an update before a conversation can be deleted. Nothing was deleted."),
            ("CoreCallMissingError", "not_in_this_core", "This version of Nautilus cannot delete conversations yet."),
        ] {
            assert_eq!(deleting(refused(name, reason)), Err(ConversationDeletionFailure::Refused(sentence.into())), "{reason}");
        }
    }

    /// CV-015.DS-001.TS-9: a fresh marked home with its seeded Journey, and the runtime the
    /// embedded Core runs from.
    fn fence_home(label: &str) -> (PathBuf, MirrorHost, MarkedHome, String, PathBuf) {
        let runtime = PathBuf::from(std::env::var("MIRROR_HOST_RUNTIME").expect("MIRROR_HOST_RUNTIME"));
        let parent = std::env::temp_dir().join(format!("mirror-fence-{label}-{}", std::process::id()));
        let _ = std::fs::remove_dir_all(&parent);
        std::fs::create_dir_all(&parent).unwrap();
        let parent = parent.canonicalize().unwrap();
        let mut host = MirrorHost::new(MirrorHostConfig::for_runtime(runtime.clone()));
        host.request("createMarkedHome", json!({"request": {"homePath": parent.join("ana"), "userName": "ana"}})).unwrap();
        let home = MarkedHome::open(&parent.join("ana")).unwrap();
        let tree = host.request_for_home(&home, "readJourneyTree", json!({})).unwrap();
        let journey = tree["roots"][0]["id"].as_str().expect("a seeded home has a Journey").to_string();
        (parent, host, home, journey, runtime)
    }

    /// The embedded Core's own CLI on a home, with nothing of the app's environment reaching it.
    fn fence_cli(runtime: &Path, home: &MarkedHome, args: &[&str]) -> std::process::Output {
        let mut command = std::process::Command::new(crate::platform::runtime_node_bin(runtime));
        crate::platform::without_console(&mut command);
        command
            .arg(crate::journey_briefing::embedded_mirror_script(runtime))
            .args(args)
            .current_dir(&home.home_path)
            .env_clear()
            .env("MIRROR_HOME", &home.home_path)
            .env("MIRROR_USER", home.home_path.file_name().unwrap_or_default())
            .env("DB_PATH", &home.db_path)
            .env("XDG_CONFIG_HOME", home.home_path.join(".mirror-desktop").join("no-user-configuration"));
        crate::platform::system_environment(&mut command);
        command.output().unwrap()
    }

    /// CV-015.DS-001.TS-9, against the real Core on both pins:
    /// `MIRROR_HOST_RUNTIME=<runtime> cargo test -- --ignored real_host_refuses_a_persona_key`.
    ///
    /// A persona key sent as if it were a Journey id, on a seam that does not branch. The Core
    /// refuses it, the app says so, and no Journey gains a conversation, a message or a memory.
    #[test]
    #[ignore]
    fn real_host_refuses_a_persona_key_sent_as_a_journey_on_provisioning_and_append() {
        let (parent, mut host, home, journey, _runtime) = fence_home("provision");
        let key = crate::conversation_subject::persona_subject_key("strategist").unwrap();
        assert!(matches!(crate::conversation_subject::read_subject(&key), Ok(ConversationSubject::Persona(id)) if id == "strategist"));
        let tree_before = host.request_for_home(&home, "readJourneyTree", json!({})).unwrap();
        let memories_before = host.request_for_home(&home, "listJourneyMemories", json!({"request": {"journeyId": journey}})).unwrap();

        // A Journey conversation exists, so the append seam has something it could write to.
        let conversation = ensure_conversation_using("s-journey", &ConversationSubject::Journey(journey.clone()), "Journey", |params| {
            host.request_for_home(&home, "ensureConversation", params).map_err(describe)
        }).unwrap();

        // Provisioning: the persona key sent as a Journey id. The Core refuses it and the app
        // reports the refusal.
        let refused = ensure_conversation_using("s-fence", &ConversationSubject::Journey(key.clone()), "Fence", |params| {
            host.request_for_home(&home, "ensureConversation", params).map_err(describe)
        }).unwrap_err();
        assert!(refused.starts_with("Mirror conversation provisioning did not complete."), "{refused}");
        assert!(refused.contains("unknown_journey"), "{refused}");
        assert_eq!(host.request_for_home(&home, "readJourneyTree", json!({})).unwrap(), tree_before, "no Journey was made");
        assert_eq!(host.request_for_home(&home, "listJourneyConversations", json!({"request": {"journeyId": journey, "limit": 100}})).unwrap().as_array().map(Vec::len), Some(1),
            "no conversation was made for the seeded Journey");

        // Append: the persona key sent as a Journey id in the 1.0.0 envelope the unbranched path
        // builds. The Core refuses it with journey_mismatch.
        let messages = json!([
            {"id": "user-fence-0001", "role": "user", "content": "olá", "createdAt": "2026-12-21T12:00:00Z"},
            {"id": "assistant-fence-0001", "role": "assistant", "content": "oi", "createdAt": "2026-12-21T12:00:01Z"},
        ]);
        let raw = json!({
            "schemaVersion": "1.0.0", "conversationId": conversation, "journeyId": key,
            "sourceInterface": "nautilus", "messages": messages,
        });
        let rejected = host.request_for_home(&home, "appendConversationMessages", json!({"request": raw})).unwrap();
        assert_eq!(rejected["status"], "rejected");
        assert_eq!(rejected["reason"], "journey_mismatch");

        // The app reports a Core append refusal by its named reason: a real Journey item whose
        // Conversation belongs to another Journey is refused the same way and recorded.
        host.request_for_home(&home, "addJourney", json!({"request": {"slug": "outra-journey", "name": "Outra", "description": "A place to move the conversation to, with a description as long as a real one.", "parentId": null, "position": 0}})).unwrap();
        let failures = parent.join("failures.jsonl");
        let mismatched = json!(
            {"itemId": "turn-other", "runId": "run-other", "journeyId": "outra-journey", "conversationId": conversation, "sourceInterface": "nautilus", "messages": messages}
        );
        assert_eq!(crate::run_explicit_mirror_append_using(&mismatched, |payload| {
            host.request_for_home(&home, "appendConversationMessages", json!({"request": payload}))
        }, &failures).unwrap_err(), "mirror_append_journey_mismatch");
        assert!(failures.exists(), "the refusal was recorded");

        // Nothing was written: the proper append finds the conversation empty and inserts both.
        let item = json!(
            {"itemId": "turn-journey", "runId": "run-journey", "journeyId": journey, "conversationId": conversation, "sourceInterface": "nautilus", "messages": messages}
        );
        let accepted = crate::run_explicit_mirror_append_using(&item, |payload| {
            host.request_for_home(&home, "appendConversationMessages", json!({"request": payload}))
        }, &failures).unwrap();
        assert_eq!((accepted["insertedCount"].as_u64(), accepted["existingCount"].as_u64()), (Some(2), Some(0)));
        assert_eq!(host.request_for_home(&home, "listJourneyMemories", json!({"request": {"journeyId": journey}})).unwrap(), memories_before,
            "the refused seam wrote no memory to any Journey");
        assert!(host.request_for_home(&home, "listJourneyMemories", json!({"request": {"journeyId": key}})).unwrap()["memories"].as_array().is_some_and(Vec::is_empty));
        assert!(!tree_contains(&host.request_for_home(&home, "readJourneyTree", json!({})).unwrap()["roots"], &key));
        let _ = std::fs::remove_dir_all(&parent);
    }

    /// CV-015.DS-001.TS-9 on the dev pin (C1 to C4): a persona conversation is held to its persona
    /// and no missed seam moves it onto a Journey or writes into it.
    /// `MIRROR_HOST_RUNTIME=<runtime> cargo test -- --ignored real_host_keeps_a_persona_conversation`.
    #[test]
    #[ignore]
    fn real_host_keeps_a_persona_conversation_off_every_journey_when_a_seam_misses() {
        let (parent, mut host, home, journey, _runtime) = fence_home("held");
        let key = crate::conversation_subject::persona_subject_key("strategist").unwrap();
        let subject = ConversationSubject::Persona("strategist".to_string());
        let conversation = ensure_conversation_using("s-held", &subject, "Strategist", |params| {
            host.request_for_home(&home, "ensureConversation", params).map_err(describe)
        }).unwrap();
        let messages = json!([
            {"id": "user-held-0001", "role": "user", "content": "olá", "createdAt": "2026-12-21T12:00:00Z"},
            {"id": "assistant-held-0001", "role": "assistant", "content": "oi", "createdAt": "2026-12-21T12:00:01Z"},
        ]);

        // The persona key sent as a Journey id into the held Conversation is refused.
        let raw = json!({
            "schemaVersion": "1.0.0", "conversationId": conversation, "journeyId": key,
            "sourceInterface": "nautilus", "messages": messages,
        });
        let rejected = host.request_for_home(&home, "appendConversationMessages", json!({"request": raw})).unwrap();
        assert_eq!((rejected["status"].as_str(), rejected["reason"].as_str()), (Some("rejected"), Some("journey_mismatch")));

        // The Core refuses to rebind a persona Conversation onto a real Journey; the app's catalog
        // refuses the persona key before any call.
        assert!(host.request_for_home(&home, "rebindConversationJourney", json!({"request": {"conversationId": conversation, "journeyId": journey}})).is_err(),
            "a persona Conversation is not moved onto a Journey");
        let mut sent = false;
        let refused = conversation_catalog_using("rebind-journey", &key, &subject, &["--conversation-id", &conversation], |_, _| {
            sent = true;
            Ok(json!({}))
        });
        assert_eq!(refused, Err(CATALOG_REJECTED.to_string()));
        assert!(!sent, "the app never sends a persona key to a Journey catalog call");

        // Nothing was written by any of it: the proper append inserts both messages.
        let item = json!(
            {"itemId": "turn-held", "runId": "run-held", "journeyId": key, "conversationId": conversation, "sourceInterface": "nautilus", "messages": messages}
        );
        let failures = parent.join("failures.jsonl");
        let accepted = crate::run_explicit_mirror_append_using(&item, |payload| {
            host.request_for_home(&home, "appendConversationMessages", json!({"request": payload}))
        }, &failures).unwrap();
        assert_eq!((accepted["insertedCount"].as_u64(), accepted["existingCount"].as_u64()), (Some(2), Some(0)));

        let found = host.request_for_home(&home, "inspectConversation", json!({"request": {"conversationId": conversation}})).unwrap();
        assert!(found["journeyId"].is_null(), "the persona Conversation has no Journey: {found}");
        assert_eq!(found["messageCount"], 2);
        assert!(host.request_for_home(&home, "listJourneyConversations", json!({"request": {"journeyId": journey, "limit": 100}})).unwrap().as_array().is_some_and(Vec::is_empty));
        let memories = host.request_for_home(&home, "listJourneyMemories", json!({"request": {"journeyId": journey}})).unwrap();
        assert!(memories["memories"].as_array().is_some_and(Vec::is_empty));
        assert!(!tree_contains(&host.request_for_home(&home, "readJourneyTree", json!({})).unwrap()["roots"], &key));
        let _ = std::fs::remove_dir_all(&parent);
    }

    /// CV-015.DS-001.TS-9, against the real Core on both pins: a Journey slug beginning with the
    /// reserved prefix is refused on creation and rename, and nothing is written.
    /// `MIRROR_HOST_RUNTIME=<runtime> cargo test -- --ignored real_host_refuses_the_reserved_prefix`.
    #[test]
    #[ignore]
    fn real_host_refuses_the_reserved_prefix_as_a_journey_slug_on_creation_and_rename() {
        let (parent, mut host, home, _journey, runtime) = fence_home("slug");
        let key = crate::conversation_subject::persona_subject_key("strategist").unwrap();
        let description = "A Journey under the reserved prefix, which the Core refuses to make.";
        let tree_before = host.request_for_home(&home, "readJourneyTree", json!({})).unwrap();

        // The app's own creation path.
        let refused = host.request_for_home(&home, "addJourney", json!({"request": {"slug": key, "name": "Raw", "description": description, "parentId": null, "position": 0}}))
            .map_err(describe_journey_refusal).unwrap_err();
        assert_eq!(refused, "Journey slug is invalid or already exists.");
        assert_eq!(host.request_for_home(&home, "readJourneyTree", json!({})).unwrap(), tree_before);

        // The terminal's own creation and rename, on the embedded Core.
        let created = fence_cli(&runtime, &home, &["journey", "create", &key, "--description", description]);
        assert!(!created.status.success(), "journey create refused the reserved prefix");
        assert!(!String::from_utf8_lossy(&created.stderr).trim().is_empty());
        assert_eq!(host.request_for_home(&home, "readJourneyTree", json!({})).unwrap(), tree_before);
        host.request_for_home(&home, "addJourney", json!({"request": {"slug": "kobana-billing", "name": "Billing", "description": "A real Journey that a rename will try to put under the reserved prefix.", "parentId": null, "position": 0}})).unwrap();
        let with_journey = host.request_for_home(&home, "readJourneyTree", json!({})).unwrap();
        let renamed = fence_cli(&runtime, &home, &["journey", "rename", "kobana-billing", &key]);
        assert!(!renamed.status.success(), "journey rename refused the reserved prefix");
        assert!(!String::from_utf8_lossy(&renamed.stderr).trim().is_empty());
        assert_eq!(host.request_for_home(&home, "readJourneyTree", json!({})).unwrap(), with_journey);

        // The app's briefing write, which sets a Journey identity under the key it is given.
        let refused = crate::journey_briefing::run_briefing_write(
            crate::journey_briefing::briefing_write_command(&runtime, &home, &key),
            "# Estrategista\n",
            crate::journey_briefing::WRITE_JOURNEY_BRIEFING_WAIT,
        ).unwrap_err();
        assert!(refused.starts_with("Mirror refused to write the briefing"), "{refused}");
        assert_eq!(host.request_for_home(&home, "readJourneyTree", json!({})).unwrap(), with_journey);
        let _ = std::fs::remove_dir_all(&parent);
    }

    #[test]
    fn a_host_that_never_got_the_request_refuses_and_one_that_lost_it_does_not_know() {
        assert!(matches!(deleting(Err(MirrorHostError::Unavailable { failures: 3 })), Err(ConversationDeletionFailure::Refused(_))));
        assert!(matches!(deleting(Err(MirrorHostError::HomeNotMarked("x".into()))), Err(ConversationDeletionFailure::Refused(_))));
        assert!(matches!(
            deleting(Err(MirrorHostError::TimedOut { method: "deleteConversation".into(), stderr_tail: String::new() })),
            Err(ConversationDeletionFailure::Unknown(_))
        ));
        assert!(matches!(deleting(Err(MirrorHostError::HostExited { stderr_tail: String::new() })), Err(ConversationDeletionFailure::Unknown(_))));
    }
}

