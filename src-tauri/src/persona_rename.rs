//! RS045.CR423: a persona's id changed, and its name with it when asked, in one act.
//!
//! Mirror's records move through the Core's `previewPersonaRename` and `renamePersona` (Core CR248),
//! behind its named backup. This module carries the rest, which the Core cannot see:
//!
//! - **Nautilus's files for the persona.** Its conversation machinery is kept under the subject key
//!   the persona's subject key (thread, Conversation spaces, segments, turn journal, timings), in file names
//!   and inside them, where thread and conversation ids are made by joining the key to a nonce. Each
//!   file is written again under the new key, with the key rewritten, and the old files are then
//!   moved, not erased, into `renamed-personas/<stamp>-<old>-to-<new>/`: the app's equivalent of the
//!   Core's backup.
//! - **Pi's session stays.** The Core knows a conversation by its Pi session file, and its rename
//!   keeps that session (the first turn under the new id delivers the persona again). So Pi's session
//!   ids, files and transcripts are never renamed or rewritten here.
//! - **What names the persona among other things**: the drafts, the preferences (the active place,
//!   the last-worked marks), who answers a conversation, the carried threads, the mark a carried
//!   conversation keeps of its persona, the model chosen for a conversation, and the persona's image.
//! - **The desk folder**, when the person asks and the folder is named by the old id: renamed beside
//!   itself, then recorded in the Core again (`setPersonaDesk`).
//!
//! The Core moves first. What Nautilus then moves is recorded in `persona-rename.pending.json` until
//! it is all done, so a move that stops halfway is tried again, and never undone.
//!
//! The functions take paths, not the app, so each rule has a test.

use std::fs;
use std::path::{Path, PathBuf};

use serde_json::{json, Map, Value};
use tauri::{AppHandle, Manager};

use crate::conversation_subject::persona_subject_key;

/// Where a renamed persona's old Nautilus files are moved, under the home's state folder.
pub(crate) const RENAMED_PERSONAS_DIRECTORY: &str = "renamed-personas";
/// The record of a rename the Core made and Nautilus has not finished moving.
pub(crate) const PENDING_FILE: &str = "persona-rename.pending.json";
/// Fields that hold Pi's identity of a session: they stay, so the Core still knows the session.
const PI_IDENTITY_FIELDS: [&str; 4] = ["piSessionId", "piSessionFile", "sessionFile", "requestedPiSessionId"];
/// Fields whose value is a bare persona id that names the persona as a reference.
const PERSONA_ID_FIELDS: [&str; 2] = ["personaId", "sourcePersonaId"];
/// Maps whose values are bare persona ids: who answers a conversation, the persona a waiting message leaves with.
const PERSONA_ID_MAPS: [&str; 2] = ["choices", "queuedPersonas"];
/// Files at the top of a home's state folder that name personas among other things.
const SHARED_FILES: [&str; 4] = ["composer-drafts.json", "journey-preferences.json", "persona-choices.v1.json", "persona-carries.v1.json"];
const PERSONA_APPEARANCE_DIRECTORY: &str = "persona-appearance";

/// `text` with every whole occurrence of the subject key `from` made `to`, or `None` when it has none.
/// An occurrence is whole when nothing of an id comes before it, and after it comes nothing of an id
/// either, or one of the nonces the app joins to a key (`-<hex>`, `-g<n>-<hex>`, `-g<n>-<digits>`), so
/// the key of `coach` never touches the key of `coach-senior`.
pub(crate) fn replace_subject_key(text: &str, from: &str, to: &str) -> Option<String> {
    if from.is_empty() || !text.contains(from) {
        return None;
    }
    let mut out = String::with_capacity(text.len());
    let mut last = 0;
    let mut changed = false;
    for (at, _) in text.match_indices(from) {
        if at < last {
            continue;
        }
        let before = text[..at].chars().next_back();
        let after = &text[at + from.len()..];
        if before.is_some_and(|character| character.is_ascii_alphanumeric()) || !key_ends_here(after) {
            continue;
        }
        out.push_str(&text[last..at]);
        out.push_str(to);
        last = at + from.len();
        changed = true;
    }
    if !changed {
        return None;
    }
    out.push_str(&text[last..]);
    Some(out)
}

/// The shortest run of hex digits taken for a nonce: the app's are nanoseconds, sixteen digits or more.
const MIN_NONCE_DIGITS: usize = 12;

/// Whether a key ends where `rest` begins: nothing of an id follows, or a nonce the app joins to keys does.
fn key_ends_here(rest: &str) -> bool {
    let ends = |rest: &str| rest.chars().next().is_none_or(|character| !(character.is_ascii_alphanumeric() || character == '-'));
    let Some(tail) = rest.strip_prefix('-') else { return ends(rest) };
    let hex_run = |text: &str| text.bytes().take_while(u8::is_ascii_hexdigit).count();
    // `-g<n>-<nonce>`: a generation, then its nonce.
    if let Some(generation) = tail.strip_prefix('g') {
        let digits = generation.bytes().take_while(u8::is_ascii_digit).count();
        if digits > 0 {
            if let Some(nonce) = generation[digits..].strip_prefix('-') {
                let run = hex_run(nonce);
                if run >= MIN_NONCE_DIGITS && ends(&nonce[run..]) {
                    return true;
                }
            }
        }
    }
    let run = hex_run(tail);
    run >= MIN_NONCE_DIGITS && ends(&tail[run..])
}

/// `value` with the persona `from` named `to` wherever it names it, or `None` when it does not.
pub(crate) fn rewrite_json(value: &Value, from: &str, to: &str) -> Option<Value> {
    let (Ok(from_key), Ok(to_key)) = (persona_subject_key(from), persona_subject_key(to)) else { return None };
    let names = Names { from, to, from_key: &from_key, to_key: &to_key };
    rewrite_value(value, &names, None, false, false)
}

struct Names<'a> {
    from: &'a str,
    to: &'a str,
    from_key: &'a str,
    to_key: &'a str,
}

/// `field` is the key the value sits under; `is_id` says the value itself is a bare persona id when it is
/// text; `holds_ids` says the value is a map whose values are.
fn rewrite_value(value: &Value, names: &Names, field: Option<&str>, is_id: bool, holds_ids: bool) -> Option<Value> {
    match value {
        Value::String(text) => {
            if field.is_some_and(|field| PI_IDENTITY_FIELDS.contains(&field)) {
                None
            } else if is_id && text == names.from {
                Some(Value::String(names.to.to_string()))
            } else {
                replace_subject_key(text, names.from_key, names.to_key).map(Value::String)
            }
        }
        Value::Array(items) => {
            let rewritten: Vec<Option<Value>> = items.iter().map(|item| rewrite_value(item, names, field, is_id, false)).collect();
            rewritten.iter().any(Option::is_some).then(|| {
                Value::Array(items.iter().zip(rewritten).map(|(item, next)| next.unwrap_or_else(|| item.clone())).collect())
            })
        }
        Value::Object(fields) => {
            let mut changed = false;
            let mut next = Map::new();
            for (key, item) in fields {
                let child_is_id = holds_ids || PERSONA_ID_FIELDS.contains(&key.as_str());
                let child_holds_ids = PERSONA_ID_MAPS.contains(&key.as_str());
                let item = match rewrite_value(item, names, Some(key), child_is_id, child_holds_ids) {
                    Some(item) => { changed = true; item }
                    None => item.clone(),
                };
                let key = match replace_subject_key(key, names.from_key, names.to_key) {
                    Some(key) => { changed = true; key }
                    None => key.clone(),
                };
                next.insert(key, item);
            }
            changed.then_some(Value::Object(next))
        }
        _ => None,
    }
}

/// A rename the Core made, as Nautilus still has to finish it.
#[derive(Debug, Clone, PartialEq)]
pub(crate) struct PendingRename {
    pub from: String,
    pub to: String,
    pub stamp: String,
    /// The desk folder and the folder it becomes, when the person asked for it.
    pub desk: Option<(PathBuf, PathBuf)>,
}

pub(crate) fn write_pending(state_dir: &Path, pending: &PendingRename) -> Result<(), String> {
    let desk = pending.desk.as_ref().map(|(from, to)| json!({ "from": from, "to": to })).unwrap_or(Value::Null);
    let record = json!({ "schemaVersion": "1.0.0", "from": pending.from, "to": pending.to, "stamp": pending.stamp, "desk": desk });
    write_atomically(&state_dir.join(PENDING_FILE), &serde_json::to_vec_pretty(&record).map_err(|error| error.to_string())?)
        .map_err(|error| format!("Nautilus could not record the rename it still has to finish: {error}"))
}

pub(crate) fn read_pending(state_dir: &Path) -> Result<Option<PendingRename>, String> {
    let path = state_dir.join(PENDING_FILE);
    let text = match fs::read_to_string(&path) {
        Ok(text) => text,
        Err(error) if error.kind() == std::io::ErrorKind::NotFound => return Ok(None),
        Err(error) => return Err(format!("Nautilus could not read the rename it still has to finish: {error}")),
    };
    let unreadable = || format!("{} is not a rename Nautilus recorded.", path.display());
    let record: Value = serde_json::from_str(&text).map_err(|_| unreadable())?;
    let id = |key: &str| record.get(key).and_then(Value::as_str).filter(|id| persona_subject_key(id).is_ok()).map(str::to_string);
    let (Some(from), Some(to)) = (id("from"), id("to")) else { return Err(unreadable()) };
    let stamp = record.get("stamp").and_then(Value::as_str)
        .filter(|stamp| !stamp.is_empty() && stamp.bytes().all(|byte| byte.is_ascii_alphanumeric()))
        .ok_or_else(unreadable)?.to_string();
    let desk = match record.get("desk") {
        None | Some(Value::Null) => None,
        Some(desk) => {
            let folder = |key: &str| desk.get(key).and_then(Value::as_str).map(PathBuf::from).filter(|path| path.is_absolute());
            Some((folder("from").ok_or_else(unreadable)?, folder("to").ok_or_else(unreadable)?))
        }
    };
    if from == to {
        return Err(unreadable());
    }
    Ok(Some(PendingRename { from, to, stamp, desk }))
}

pub(crate) fn clear_pending(state_dir: &Path) -> Result<(), String> {
    match fs::remove_file(state_dir.join(PENDING_FILE)) {
        Err(error) if error.kind() != std::io::ErrorKind::NotFound => Err(format!("Nautilus could not clear the record of the rename: {error}")),
        _ => Ok(()),
    }
}

/// The persona's own entries under its subject key, Pi's sessions left out: they stay as they are.
fn own_entries(state_dir: &Path, persona: &str) -> Result<Vec<crate::journey_deletion::JourneyStateEntry>, String> {
    let key = persona_subject_key(persona)?;
    Ok(crate::journey_deletion::journey_state_entries(state_dir, &key)?
        .into_iter()
        .filter(|entry| entry.kind != "pi_session")
        .collect())
}

fn image_path(state_dir: &Path, persona: &str) -> PathBuf {
    state_dir.join(PERSONA_APPEARANCE_DIRECTORY).join(format!("{persona}.png"))
}

/// How many of each kind of Nautilus's files the persona has, for the confirmation.
pub(crate) fn state_counts(state_dir: &Path, from: &str) -> Result<Value, String> {
    let mut counts = crate::journey_deletion::journey_state_counts(&own_entries(state_dir, from)?);
    if image_path(state_dir, from).is_file() {
        counts["image"] = json!(1);
    }
    Ok(counts)
}

/// Why Nautilus cannot take `to`, when it already keeps a conversation or an image under it.
pub(crate) fn state_conflict(state_dir: &Path, to: &str) -> Result<Option<String>, String> {
    if !own_entries(state_dir, to)?.is_empty() {
        return Ok(Some(format!("Nautilus still keeps a conversation under the id {to}, from an earlier persona, so it cannot take this id. Choose another.")));
    }
    if fs::symlink_metadata(image_path(state_dir, to)).is_ok() {
        return Ok(Some(format!("Nautilus already keeps an image for the id {to}, so it cannot take this id. Choose another.")));
    }
    Ok(None)
}

/// Write `bytes` at `path` through a file beside it, so the path holds the old bytes or the new, never half.
fn write_atomically(path: &Path, bytes: &[u8]) -> std::io::Result<()> {
    let staging = path.with_file_name(format!(".{}.renaming", path.file_name().and_then(|name| name.to_str()).unwrap_or("file")));
    fs::write(&staging, bytes).and_then(|()| fs::rename(&staging, path)).inspect_err(|_| {
        let _ = fs::remove_file(&staging);
    })
}

/// JSON written back in the shape it was read: indented when it was, on one line when it was not.
fn json_bytes(value: &Value, original: &str) -> Vec<u8> {
    let written = if original.contains('\n') { serde_json::to_vec_pretty(value) } else { serde_json::to_vec(value) };
    written.unwrap_or_default()
}

/// A file's bytes with the persona renamed: as JSON when it is, as text when it is not, as it is otherwise.
fn renamed_bytes(bytes: Vec<u8>, from: &str, to: &str, from_key: &str, to_key: &str) -> Vec<u8> {
    let text = match String::from_utf8(bytes) {
        Ok(text) => text,
        Err(error) => return error.into_bytes(),
    };
    if !text.contains(from_key) {
        return text.into_bytes();
    }
    match serde_json::from_str::<Value>(&text) {
        Ok(value) => match rewrite_json(&value, from, to) {
            Some(value) => json_bytes(&value, &text),
            None => text.into_bytes(),
        },
        Err(_) => replace_subject_key(&text, from_key, to_key).unwrap_or(text).into_bytes(),
    }
}

fn files_under(path: &Path, files: &mut Vec<PathBuf>, problems: &mut Vec<String>) {
    match fs::symlink_metadata(path) {
        Ok(metadata) if metadata.file_type().is_symlink() => problems.push(format!("{} is a link, so Nautilus left it where it is.", path.display())),
        Ok(metadata) if metadata.is_dir() => match fs::read_dir(path) {
            Ok(entries) => {
                let mut children: Vec<PathBuf> = entries.filter_map(|entry| entry.ok().map(|entry| entry.path())).collect();
                children.sort();
                for child in children {
                    files_under(&child, files, problems);
                }
            }
            Err(error) => problems.push(format!("Nautilus could not read {}: {error}", path.display())),
        },
        Ok(_) => files.push(path.to_path_buf()),
        Err(error) => problems.push(format!("Nautilus could not read {}: {error}", path.display())),
    }
}

fn sha256(bytes: &[u8]) -> String {
    use sha2::{Digest, Sha256};
    format!("{:x}", Sha256::digest(bytes))
}

/// A segments receipt written under the new key describes files whose bytes changed: each hash that
/// matched the old file is taken again from the new one. A hash that did not match stays, so damage
/// that was there is still found, never healed here.
fn rehash_receipt(source: &Path, target: &Path) -> Result<(), String> {
    let (Some(source_dir), Some(target_dir)) = (source.parent(), target.parent()) else { return Ok(()) };
    let original = fs::read_to_string(target).map_err(|error| error.to_string())?;
    let mut receipt: Value = serde_json::from_str(&original).map_err(|error| error.to_string())?;
    let matches = |stored: Option<&Value>, path: &Path| fs::read(path).ok().is_some_and(|bytes| stored.and_then(Value::as_str) == Some(sha256(&bytes).as_str()));
    let rehash = |path: &Path| fs::read(path).map(|bytes| sha256(&bytes)).ok();
    if matches(receipt.get("manifestSha256"), &source_dir.with_extension("json")) {
        if let Some(hash) = rehash(&target_dir.with_extension("json")) {
            receipt["manifestSha256"] = json!(hash);
        }
    }
    if let Some(hashes) = receipt.get_mut("projectionHashes").and_then(Value::as_array_mut) {
        for item in hashes {
            let Some(segment) = item.get("segmentId").and_then(Value::as_str).map(str::to_string) else { continue };
            if segment.contains(['/', '\\']) || segment.starts_with('.') {
                continue;
            }
            let file = format!("{segment}.json");
            if matches(item.get("sha256"), &source_dir.join(&file)) {
                if let Some(hash) = rehash(&target_dir.join(&file)) {
                    item["sha256"] = json!(hash);
                }
            }
        }
    }
    write_atomically(target, &json_bytes(&receipt, &original)).map_err(|error| error.to_string())
}

/// Rewrite one file that names personas among other things, in place. A file that is not there is fine.
fn rewrite_shared_file(path: &Path, from: &str, to: &str) -> Result<(), String> {
    let metadata = match fs::symlink_metadata(path) {
        Ok(metadata) => metadata,
        Err(error) if error.kind() == std::io::ErrorKind::NotFound => return Ok(()),
        Err(error) => return Err(format!("Nautilus could not read {}: {error}", path.display())),
    };
    if !metadata.is_file() {
        return Err(format!("{} is not a file Nautilus made, so it was left as it is.", path.display()));
    }
    let original = fs::read_to_string(path).map_err(|error| format!("Nautilus could not read {}: {error}", path.display()))?;
    let value: Value = serde_json::from_str(&original).map_err(|_| format!("{} is not JSON Nautilus can read, so it was left as it is.", path.display()))?;
    match rewrite_json(&value, from, to) {
        Some(value) => write_atomically(path, &json_bytes(&value, &original)).map_err(|error| format!("Nautilus could not write {}: {error}", path.display())),
        None => Ok(()),
    }
}

/// Where an old entry is kept: its place under the rename's folder, or beside it when an earlier attempt kept one there.
fn aside_target(aside: &Path, relative: &Path) -> PathBuf {
    let target = aside.join(relative);
    if fs::symlink_metadata(&target).is_err() {
        return target;
    }
    let name = target.file_name().map(|name| name.to_string_lossy().into_owned()).unwrap_or_default();
    (2..).map(|n| target.with_file_name(format!("{name}.{n}"))).find(|candidate| fs::symlink_metadata(candidate).is_err()).unwrap_or(target)
}

/// Move Nautilus's state for the persona from its old id to its new one. Answers what it could not move.
/// Each file is written under the new key only when it is not there yet, so a move tried again never writes
/// over what already moved; the old entries are kept aside only once every file has its new copy.
pub(crate) fn move_state(state_dir: &Path, agent_settings: Option<&Path>, pending: &PendingRename) -> Vec<String> {
    let (from, to) = (pending.from.as_str(), pending.to.as_str());
    let (Ok(from_key), Ok(to_key)) = (persona_subject_key(from), persona_subject_key(to)) else {
        return vec!["The rename names an id that is not a persona's.".to_string()];
    };
    let mut problems = Vec::new();
    let entries = match own_entries(state_dir, from) {
        Ok(entries) => entries,
        Err(problem) => return vec![problem],
    };
    let mut files = Vec::new();
    for entry in &entries {
        files_under(&state_dir.join(&entry.relative), &mut files, &mut problems);
    }
    let mut written: Vec<(PathBuf, PathBuf)> = Vec::new();
    for source in files {
        let Ok(relative) = source.strip_prefix(state_dir) else { continue };
        let target_relative: PathBuf = relative.components().map(|part| {
            let part = part.as_os_str().to_string_lossy();
            replace_subject_key(&part, &from_key, &to_key).unwrap_or_else(|| part.into_owned())
        }).collect();
        let target = state_dir.join(target_relative);
        if fs::symlink_metadata(&target).is_ok() {
            continue;
        }
        let copied = fs::read(&source)
            .map(|bytes| renamed_bytes(bytes, from, to, &from_key, &to_key))
            .and_then(|bytes| target.parent().map_or(Ok(()), fs::create_dir_all).and_then(|()| write_atomically(&target, &bytes)));
        match copied {
            Ok(()) => written.push((source, target)),
            Err(error) => problems.push(format!("Nautilus could not move {}: {error}", relative.display())),
        }
    }
    for (source, target) in &written {
        let is_receipt = target.file_name().is_some_and(|name| name == "complete.json")
            && target.parent().and_then(Path::extension).is_some_and(|extension| extension == "segments");
        if is_receipt {
            if let Err(error) = rehash_receipt(source, target) {
                problems.push(format!("Nautilus could not check the segments of {}: {error}", target.display()));
            }
        }
    }
    let mut shared: Vec<PathBuf> = SHARED_FILES.iter().map(|name| state_dir.join(name)).collect();
    if let Ok(spaces) = fs::read_dir(state_dir.join("conversation-spaces")) {
        let mut catalogs: Vec<PathBuf> = spaces.filter_map(|entry| entry.ok())
            .filter(|entry| entry.file_name().to_string_lossy() != from_key.as_str())
            .map(|entry| entry.path().join("catalog.json"))
            .collect();
        catalogs.sort();
        shared.extend(catalogs);
    }
    shared.extend(agent_settings.map(Path::to_path_buf));
    for path in shared {
        if let Err(problem) = rewrite_shared_file(&path, from, to) {
            problems.push(problem);
        }
    }
    let aside = state_dir.join(RENAMED_PERSONAS_DIRECTORY).join(format!("{}-{from}-to-{to}", pending.stamp));
    if problems.is_empty() {
        for entry in &entries {
            let target = aside_target(&aside, &entry.relative);
            let moved = target.parent().map_or(Ok(()), fs::create_dir_all).and_then(|()| fs::rename(state_dir.join(&entry.relative), &target));
            if let Err(error) = moved {
                problems.push(format!("Nautilus could not keep {} aside in {}: {error}", entry.relative.display(), aside.display()));
            }
        }
    }
    let (old_image, new_image) = (image_path(state_dir, from), image_path(state_dir, to));
    if old_image.is_file() {
        let moved = if fs::symlink_metadata(&new_image).is_ok() {
            let target = aside_target(&aside, Path::new(PERSONA_APPEARANCE_DIRECTORY).join(format!("{from}.png")).as_path());
            target.parent().map_or(Ok(()), fs::create_dir_all).and_then(|()| fs::rename(&old_image, &target))
        } else {
            fs::rename(&old_image, &new_image)
        };
        if let Err(error) = moved {
            problems.push(format!("Nautilus could not move the persona's image: {error}"));
        }
    }
    problems
}

/// What happens to a persona's desk when its id changes.
#[derive(Debug, PartialEq)]
pub(crate) enum DeskOffer {
    /// No desk is recorded.
    None,
    /// A desk is recorded and is not there; it stays recorded as it is.
    Gone(PathBuf),
    /// The desk's folder is not named by the id, so it stays where it is.
    Stays(PathBuf),
    /// The folder is named by the id and can be renamed beside itself.
    Rename { from: PathBuf, to: PathBuf },
    /// The folder is named by the id, and why it cannot be renamed.
    Blocked { from: PathBuf, to: PathBuf, reason: String },
}

pub(crate) fn desk_offer(recorded: Option<&Path>, from: &str, to: &str, mirror_home: &Path) -> DeskOffer {
    let Some(desk) = recorded else { return DeskOffer::None };
    if crate::journey_workspace::chosen_folder(desk, mirror_home).is_err() {
        return DeskOffer::Gone(desk.to_path_buf());
    }
    let (Some(name), Some(parent)) = (desk.file_name(), desk.parent()) else { return DeskOffer::Stays(desk.to_path_buf()) };
    if name != from {
        return DeskOffer::Stays(desk.to_path_buf());
    }
    let target = parent.join(to);
    if fs::symlink_metadata(&target).is_ok() {
        let reason = format!("A folder named {to} is already beside the desk, so the desk keeps its folder.");
        return DeskOffer::Blocked { from: desk.to_path_buf(), to: target, reason };
    }
    DeskOffer::Rename { from: desk.to_path_buf(), to: target }
}

pub(crate) fn desk_offer_transport(offer: &DeskOffer) -> Value {
    match offer {
        DeskOffer::None => json!({ "state": "none" }),
        DeskOffer::Gone(desk) => json!({ "state": "gone", "desk": desk }),
        DeskOffer::Stays(desk) => json!({ "state": "stays", "desk": desk }),
        DeskOffer::Rename { from, to } => json!({ "state": "rename", "desk": from, "to": to }),
        DeskOffer::Blocked { from, to, reason } => json!({ "state": "blocked", "desk": from, "to": to, "reason": reason }),
    }
}

/// Rename the desk folder, unless an earlier attempt already did.
pub(crate) fn move_desk(from: &Path, to: &Path) -> Result<(), String> {
    let is_folder = |path: &Path| fs::symlink_metadata(path).is_ok_and(|metadata| metadata.is_dir());
    match (is_folder(from), fs::symlink_metadata(to).is_ok()) {
        (true, false) => fs::rename(from, to)
            .map_err(|error| format!("Nautilus could not rename the desk folder {} to {}: {error}", from.display(), to.display())),
        (false, true) if is_folder(to) => Ok(()),
        (true, true) => Err(format!("Both {} and {} are there, so the desk folder was not renamed.", from.display(), to.display())),
        _ => Err(format!("The desk folder {} is not there, so it was not renamed.", from.display())),
    }
}

/// Everything a pending rename still needs: the state, then the desk and its record in the Core.
/// The record is cleared only when nothing is left; answers what is left.
pub(crate) fn finish(
    state_dir: &Path,
    agent_settings: Option<&Path>,
    pending: &PendingRename,
    record_desk: impl FnOnce(&Path) -> Result<(), String>,
) -> Vec<String> {
    let mut problems = move_state(state_dir, agent_settings, pending);
    if let Some((from, to)) = &pending.desk {
        match move_desk(from, to).and_then(|()| record_desk(to)) {
            Ok(()) => {}
            Err(problem) => problems.push(problem),
        }
    }
    if problems.is_empty() {
        if let Err(problem) = clear_pending(state_dir) {
            problems.push(problem);
        }
    }
    problems
}

/// The Core's two calls, named once so the real-host test proves the commands' own.
pub(crate) const PREVIEW_PERSONA_RENAME_METHOD: &str = "previewPersonaRename";
pub(crate) const RENAME_PERSONA_METHOD: &str = "renamePersona";
const RENAME_MALFORMED: &str = "Persona request is malformed.";
const RENAME_UNREADABLE: &str = "Mirror's list of what this persona's id carries could not be read.";
/// Held identical to the surface's `PERSONA_RENAME_CHANGED`: a stale preview is reviewed again.
pub(crate) const PERSONA_RENAME_CHANGED: &str = "This persona changed in Mirror since the change was reviewed. Review it again and confirm.";

/// The Core's request: the persona, its new id, its new name when one is asked, and the digest of the preview when confirming.
pub(crate) fn persona_rename_call(persona: &str, new_persona: &str, name: Option<&str>, digest: Option<&str>) -> Result<Value, String> {
    let is_digest = |digest: &str| digest.len() == 64 && digest.bytes().all(|byte| byte.is_ascii_hexdigit());
    if persona_subject_key(persona).is_err() || persona_subject_key(new_persona).is_err() || digest.is_some_and(|digest| !is_digest(digest)) {
        return Err(RENAME_MALFORMED.to_string());
    }
    let mut call = json!({ "persona": persona, "newPersona": new_persona });
    if let Some(name) = name {
        call["name"] = json!(name);
    }
    if let Some(digest) = digest {
        call["expectedDigest"] = json!(digest);
    }
    Ok(call)
}

/// The Core's preview, when it is one: what each place holds, the heirs, the Journeys and the digest.
pub(crate) fn persona_rename_preview_answer(result: Value) -> Result<Value, String> {
    let id = |key: &str| result.get(key).and_then(Value::as_str).is_some_and(|id| persona_subject_key(id).is_ok());
    let ids = |key: &str| result.get(key).and_then(Value::as_array).is_some_and(|items| items.iter().all(Value::is_string));
    let readable = id("persona")
        && id("newPersona")
        && result.get("name").is_some_and(|name| name.is_null() || name.is_string())
        && ids("heirs")
        && ids("journey_defaults")
        && result.get("moved").and_then(Value::as_object).is_some_and(|moved| moved.values().all(Value::is_u64))
        && result.get("sticky_default").is_some_and(Value::is_boolean)
        && result.get("digest").and_then(Value::as_str).is_some_and(|digest| !digest.is_empty());
    if readable { Ok(result) } else { Err(RENAME_UNREADABLE.to_string()) }
}

/// A rename's refusal in the Navigator's words; any other failure as every persona failure reads.
pub(crate) fn describe_persona_rename_refusal(error: crate::mirror_host::MirrorHostError) -> String {
    let reason = match &error {
        crate::mirror_host::MirrorHostError::Rejected { name, reason, .. } if name == "PersonaCallRejectedError" => reason.as_str(),
        _ => "",
    };
    match reason {
        "persona_changed" => PERSONA_RENAME_CHANGED.to_string(),
        "persona_id_unchanged" => "The new id is this persona's own id. Type another.".to_string(),
        "persona_id_in_use" => {
            "Mirror still keeps history under this id, from a persona that no longer exists or a record that names it, so the id cannot be taken. Choose another.".to_string()
        }
        "backup_failed" => "Mirror could not take its backup, so nothing was changed.".to_string(),
        "metadata_unreadable" => "Mirror cannot read this persona's details, so it changed nothing.".to_string(),
        _ => crate::persona_admin::describe_persona_refusal(error),
    }
}

/// Why the id cannot change now: the persona's own work, as it stands in the way of a Journey's deletion,
/// and, since the window reads everything again after the change, work in any other conversation.
pub(crate) fn rename_busy(own_running: Option<bool>, own_pending: Option<usize>, elsewhere: Option<bool>) -> Option<String> {
    match (own_running, own_pending, elsewhere) {
        (Some(running), Some(pending), Some(elsewhere)) => {
            if running {
                Some("This persona is working. Change its id when its turn has ended.".to_string())
            } else if pending > 0 {
                Some(format!("{pending} turn(s) of this persona are still being saved into Mirror. Try again when they are saved."))
            } else if elsewhere {
                Some("A turn is working in another conversation. The window reads everything again after the change, so change the id when every turn has ended.".to_string())
            } else {
                None
            }
        }
        _ => Some("Nautilus cannot tell whether a conversation is working right now. Try again in a moment.".to_string()),
    }
}


/// The settings every home shares, where the model chosen for a conversation is kept by its key.
fn agent_settings_path(app: &AppHandle) -> Option<PathBuf> {
    app.path().app_data_dir().ok().map(|dir| dir.join(crate::agent_settings::AGENT_SETTINGS_FILE))
}

fn busy_for(app: &AppHandle, persona: &str) -> Option<String> {
    persona_subject_key(persona).ok().and_then(|key| crate::persona_rename_busy(app, &key))
}

fn recorded_desk_of(app: &AppHandle, home: &crate::mirror_home::MarkedHome, persona: &str) -> Result<Option<PathBuf>, String> {
    Ok(crate::persona_desk::recorded_desk(&crate::persona_desk::read_persona_in(app, home, persona)?))
}

fn pending_refusal(pending: &PendingRename) -> String {
    format!("Nautilus is still finishing the change of {} to {}. Finish it before changing an id again.", pending.from, pending.to)
}

/// The desk under the new id, recorded in the Core unless it already is.
fn record_desk(app: &AppHandle, home: &crate::mirror_home::MarkedHome, persona: &str, desk: &Path) -> Result<(), String> {
    let read = crate::persona_desk::read_persona_in(app, home, persona)?;
    if crate::persona_desk::recorded_desk(&read).as_deref() == Some(desk) {
        return Ok(());
    }
    let updated_at = read.get("updatedAt").and_then(Value::as_str).unwrap_or_default();
    let call = crate::persona_desk::persona_desk_call(persona, desk, updated_at);
    crate::mirror_host_bridge::request_for(app, home, crate::persona_desk::SET_PERSONA_DESK_METHOD, json!({ "request": call }))
        .map(|_| ())
        .map_err(|error| format!("Mirror did not record the desk at {}: {}", desk.display(), crate::persona_admin::describe_persona_refusal(error)))
}

/// RS045.CR423: what changing a persona's id would move, in Mirror and here, and why it cannot now, if it cannot.
#[tauri::command(async)]
pub(crate) fn preview_persona_rename(app: AppHandle, persona: String, new_persona: String, name: Option<String>) -> Result<Value, String> {
    let _serialized = crate::native_command_serialization::acquire();
    let call = persona_rename_call(&persona, &new_persona, name.as_deref(), None)?;
    let home = crate::mirror_host_bridge::active_home(&app)?;
    let mirror = crate::mirror_host_bridge::request_for(&app, &home, PREVIEW_PERSONA_RENAME_METHOD, json!({ "request": call }))
        .map_err(describe_persona_rename_refusal)
        .and_then(persona_rename_preview_answer)?;
    let state_dir = crate::home_state::home_state_dir(&app)?;
    let profile = crate::active_runtime_channel()?;
    let desk = desk_offer(recorded_desk_of(&app, &home, &persona)?.as_deref(), &persona, &new_persona, &profile.mirror_home);
    let busy = match read_pending(&state_dir)? {
        Some(pending) => Some(pending_refusal(&pending)),
        None => busy_for(&app, &persona),
    };
    Ok(json!({
        "mirror": mirror,
        "nautilus": { "moves": state_counts(&state_dir, &persona)?, "conflict": state_conflict(&state_dir, &new_persona)? },
        "busy": busy,
        "desk": desk_offer_transport(&desk),
    }))
}

/// RS045.CR423: the id changed in Mirror as the preview with `expected_digest` showed it, then here. Once Mirror
/// has changed it, nothing here undoes it: what Nautilus could not move is answered and kept to be tried again.
#[tauri::command(async)]
pub(crate) fn rename_persona(
    app: AppHandle,
    persona: String,
    new_persona: String,
    name: Option<String>,
    expected_digest: String,
    rename_desk: bool,
) -> Result<Value, String> {
    let _serialized = crate::native_command_serialization::acquire();
    let call = persona_rename_call(&persona, &new_persona, name.as_deref(), Some(&expected_digest))?;
    let home = crate::mirror_host_bridge::active_home(&app)?;
    let state_dir = crate::home_state::home_state_dir(&app)?;
    if let Some(pending) = read_pending(&state_dir)? {
        return Err(pending_refusal(&pending));
    }
    if let Some(busy) = busy_for(&app, &persona) {
        return Err(busy);
    }
    if let Some(conflict) = state_conflict(&state_dir, &new_persona)? {
        return Err(conflict);
    }
    let profile = crate::active_runtime_channel()?;
    let desk = match desk_offer(recorded_desk_of(&app, &home, &persona)?.as_deref(), &persona, &new_persona, &profile.mirror_home) {
        DeskOffer::Rename { from, to } if rename_desk => Some((from, to)),
        _ => None,
    };
    let result = crate::mirror_host_bridge::request_for(&app, &home, RENAME_PERSONA_METHOD, json!({ "request": call }))
        .map_err(describe_persona_rename_refusal)?;
    // Mirror has changed the id: from here on a failure is reported and kept, never returned as a refusal.
    let renamed = result.get("persona").cloned().filter(|read| crate::persona_admin::persona_answer(read.clone()).is_ok()).unwrap_or(Value::Null);
    let backup = result.pointer("/backup/path").and_then(Value::as_str).map(str::to_string);
    let pending = PendingRename { from: persona, to: new_persona.clone(), stamp: chrono::Utc::now().format("%Y%m%dT%H%M%SZ").to_string(), desk };
    let mut problems = Vec::new();
    if let Err(problem) = write_pending(&state_dir, &pending) {
        problems.push(problem);
    }
    let _ = crate::mirror_context::remember_persona_name_in(&state_dir, &new_persona, renamed.get("name").and_then(Value::as_str));
    problems.extend(finish(&state_dir, agent_settings_path(&app).as_deref(), &pending, |desk| record_desk(&app, &home, &new_persona, desk)));
    Ok(json!({ "backup": backup, "persona": renamed, "problems": problems }))
}

/// RS045.CR423: a rename Mirror made and Nautilus has not finished moving, tried again: from the confirmation
/// and each time the app opens. Answers `pending: false` with no ids when there was none.
#[tauri::command(async)]
pub(crate) fn finish_persona_rename(app: AppHandle) -> Result<Value, String> {
    let _serialized = crate::native_command_serialization::acquire();
    let state_dir = crate::home_state::home_state_dir(&app)?;
    let Some(pending) = read_pending(&state_dir)? else { return Ok(json!({ "pending": false })) };
    let answer = |still: bool, problems: Vec<String>| json!({ "pending": still, "from": pending.from, "to": pending.to, "problems": problems });
    if let Some(busy) = busy_for(&app, &pending.to) {
        return Ok(answer(true, vec![busy]));
    }
    let home = crate::mirror_host_bridge::active_home(&app)?;
    let listed = crate::mirror_host_bridge::request_for(&app, &home, crate::persona_admin::LIST_PERSONAS_METHOD, json!({}))
        .map_err(crate::persona_admin::describe_persona_refusal)?;
    // A persona made again under the old id owns that id now: its files are not the renamed persona's to move.
    if listed.as_array().is_some_and(|items| items.iter().any(|item| item.get("id").and_then(Value::as_str) == Some(pending.from.as_str()))) {
        clear_pending(&state_dir)?;
        let left = format!("A persona with the id {} exists again, so Nautilus left what it had not moved for {} where it was.", pending.from, pending.to);
        return Ok(answer(false, vec![left]));
    }
    let problems = finish(&state_dir, agent_settings_path(&app).as_deref(), &pending, |desk| record_desk(&app, &home, &pending.to, desk));
    Ok(answer(!problems.is_empty(), problems))
}

#[cfg(test)]
mod tests {
    use super::*;
    use crate::conversation_subject::PERSONA_SUBJECT_PREFIX;

    /// Fixtures write a subject key as `§<id>`: only the subject modules spell the prefix.
    fn k(text: &str) -> String {
        text.replace('§', PERSONA_SUBJECT_PREFIX)
    }

    fn keyed(value: Value) -> Value {
        serde_json::from_str(&k(&value.to_string())).unwrap()
    }

    fn scratch(label: &str) -> PathBuf {
        let unique = std::time::SystemTime::now().duration_since(std::time::UNIX_EPOCH).unwrap().as_nanos();
        let root = std::env::temp_dir().join(format!("persona-rename-{label}-{}-{unique}", std::process::id()));
        fs::create_dir_all(&root).unwrap();
        // The way the code under test reads a path: on Windows `std`'s own canonicalize adds the `\\?\` prefix this strips.
        crate::platform::canonicalize(&root).unwrap()
    }

    fn put(root: &Path, relative: &str, text: &str) {
        let path = root.join(k(relative));
        fs::create_dir_all(path.parent().unwrap()).unwrap();
        fs::write(path, k(text)).unwrap();
    }

    fn read(root: &Path, relative: &str) -> Value {
        serde_json::from_str(&fs::read_to_string(root.join(k(relative))).unwrap()).unwrap()
    }

    fn sha(bytes: &[u8]) -> String {
        use sha2::{Digest, Sha256};
        format!("{:x}", Sha256::digest(bytes))
    }

    fn pending(desk: Option<(PathBuf, PathBuf)>) -> PendingRename {
        PendingRename { from: "coach".into(), to: "orientador".into(), stamp: "20261226T120000Z".into(), desk }
    }


    fn refused(reason: &str) -> crate::mirror_host::MirrorHostError {
        crate::mirror_host::MirrorHostError::Rejected { name: "PersonaCallRejectedError".into(), reason: reason.into(), message: reason.into() }
    }

    #[test]
    fn a_rename_names_two_persona_ids_a_name_when_asked_and_the_digest_when_confirmed() {
        let digest = "a".repeat(64);
        assert_eq!(persona_rename_call("coach", "orientador", None, None).unwrap(), json!({"persona": "coach", "newPersona": "orientador"}));
        assert_eq!(persona_rename_call("coach", "orientador", Some("Orientador"), Some(&digest)).unwrap(),
            json!({"persona": "coach", "newPersona": "orientador", "name": "Orientador", "expectedDigest": digest}));
        for (persona, next, digest) in [("Coach", "orientador", None), ("coach", "../x", None), ("coach", "", None), ("coach", "coach--x", None),
                                        ("coach", "orientador", Some("short")), ("coach", "orientador", Some("z".repeat(64).as_str()))] {
            assert_eq!(persona_rename_call(persona, next, None, digest).unwrap_err(), RENAME_MALFORMED, "{persona} {next} {digest:?}");
        }
    }

    #[test]
    fn a_preview_is_the_core_s_or_a_failure() {
        let core = json!({"persona": "coach", "newPersona": "orientador", "name": null, "heirs": ["coach-jr"],
            "moved": {"persona": 1, "conversations": 3, "memories": 7}, "journey_defaults": ["personal-growth"], "sticky_default": false, "digest": "d"});
        assert_eq!(persona_rename_preview_answer(core.clone()).unwrap(), core);
        let mut named = core.clone();
        named["name"] = json!("Orientador");
        assert!(persona_rename_preview_answer(named).is_ok());
        for broken in [json!({}), json!(null), json!({"persona": "coach"}),
                       { let mut v = core.clone(); v["moved"] = json!({"memories": -1}); v },
                       { let mut v = core.clone(); v["heirs"] = json!("coach-jr"); v },
                       { let mut v = core.clone(); v["digest"] = json!(""); v },
                       { let mut v = core.clone(); v["newPersona"] = json!("../x"); v }] {
            assert_eq!(persona_rename_preview_answer(broken.clone()).unwrap_err(), RENAME_UNREADABLE, "{broken}");
        }
    }

    #[test]
    fn every_refusal_of_a_rename_is_a_sentence_and_a_stale_preview_is_reviewed_again() {
        assert_eq!(describe_persona_rename_refusal(refused("persona_changed")), PERSONA_RENAME_CHANGED);
        assert!(describe_persona_rename_refusal(refused("persona_id_unchanged")).contains("own id"));
        assert!(describe_persona_rename_refusal(refused("persona_exists")).contains("already keeps a persona"));
        assert!(describe_persona_rename_refusal(refused("persona_id_in_use")).contains("history"));
        assert!(describe_persona_rename_refusal(refused("backup_failed")).contains("nothing was changed"));
        assert!(describe_persona_rename_refusal(refused("metadata_unreadable")).contains("changed nothing"));
        for reason in ["invalid_persona_id", "invalid_name", "unknown_persona", "invalid_request", "something_new"] {
            let sentence = describe_persona_rename_refusal(refused(reason));
            assert!(sentence.ends_with('.') && !sentence.contains('_'), "{reason}: {sentence}");
        }
    }

    #[test]
    fn the_id_waits_for_the_persona_s_own_work_and_for_every_other_turn() {
        assert_eq!(rename_busy(Some(false), Some(0), Some(false)), None);
        assert!(rename_busy(Some(true), Some(0), Some(true)).unwrap().contains("This persona is working"));
        assert!(rename_busy(Some(false), Some(2), Some(false)).unwrap().contains("still being saved"));
        assert!(rename_busy(Some(false), Some(0), Some(true)).unwrap().contains("another conversation"));
        for unknown in [(None, Some(0), Some(false)), (Some(false), None, Some(false)), (Some(false), Some(0), None)] {
            assert!(rename_busy(unknown.0, unknown.1, unknown.2).unwrap().contains("cannot tell"), "{unknown:?}");
        }
    }

    /// RS045.CR423 through the real core, run as `real_host_feeds` is: the Core keeps the conversation's Pi
    /// session, so the same session names the same conversation under the new id, and the desk follows.
    #[test]
    #[ignore]
    fn real_host_a_persona_s_id_changes_and_its_conversation_and_desk_follow() {
        use crate::mirror_home::MarkedHome;
        use crate::mirror_host::{MirrorHost, MirrorHostConfig};
        let runtime = PathBuf::from(std::env::var("MIRROR_HOST_RUNTIME").expect("MIRROR_HOST_RUNTIME"));
        let parent = scratch("real-host");
        let mut host = MirrorHost::new(MirrorHostConfig::for_runtime(runtime));
        host.request("createMarkedHome", json!({"request": {"homePath": parent.join("ana"), "userName": "ana"}})).unwrap();
        let home = MarkedHome::open(&parent.join("ana")).unwrap();
        let read = |host: &mut MirrorHost, persona: &str| host.request_for_home(&home, "readPersona", json!({"request": {"persona": persona}})).unwrap();
        let desk = parent.join("desks/coach");
        fs::create_dir_all(&desk).unwrap();
        let at = read(&mut host, "coach")["updatedAt"].as_str().unwrap().to_string();
        host.request_for_home(&home, crate::persona_desk::SET_PERSONA_DESK_METHOD, json!({"request": crate::persona_desk::persona_desk_call("coach", &desk, &at)})).unwrap();
        let session = parent.join(k("state/pi-sessions/2026_desktop-§coach-18f3ed9e79e4c3b8.jsonl"));
        let session = session.to_string_lossy().into_owned();
        let ensure = |host: &mut MirrorHost, persona: &str| host.request_for_home(&home, "ensureConversation",
            json!({"request": {"sessionId": session, "personaId": persona, "title": "Coach", "interface": "nautilus"}})).unwrap();
        let conversation = ensure(&mut host, "coach")["conversationId"].as_str().unwrap().to_string();

        let preview = host.request_for_home(&home, PREVIEW_PERSONA_RENAME_METHOD,
            json!({"request": persona_rename_call("coach", "orientador", Some("Orientador"), None).unwrap()})).unwrap();
        let preview = persona_rename_preview_answer(preview).unwrap();
        assert_eq!(preview["moved"]["conversations"], 1);
        let offer = desk_offer(crate::persona_desk::recorded_desk(&read(&mut host, "coach")).as_deref(), "coach", "orientador", &home.home_path);
        let DeskOffer::Rename { from, to } = offer else { panic!("{offer:?}") };
        let stale = host.request_for_home(&home, RENAME_PERSONA_METHOD,
            json!({"request": persona_rename_call("coach", "orientador", Some("Orientador"), Some(&"0".repeat(64))).unwrap()})).unwrap_err();
        assert_eq!(describe_persona_rename_refusal(stale), PERSONA_RENAME_CHANGED);
        let receipt = host.request_for_home(&home, RENAME_PERSONA_METHOD,
            json!({"request": persona_rename_call("coach", "orientador", Some("Orientador"), preview["digest"].as_str()).unwrap()})).unwrap();
        assert_eq!(receipt["persona"]["id"], "orientador");
        assert!(PathBuf::from(receipt.pointer("/backup/path").unwrap().as_str().unwrap()).is_file());

        let state = parent.join("state");
        fs::create_dir_all(&state).unwrap();
        let rename = PendingRename { from: "coach".into(), to: "orientador".into(), stamp: "20261226T120000Z".into(), desk: Some((from, to.clone())) };
        write_pending(&state, &rename).unwrap();
        let left = finish(&state, None, &rename, |folder| {
            let read = read(&mut host, "orientador");
            host.request_for_home(&home, crate::persona_desk::SET_PERSONA_DESK_METHOD,
                json!({"request": crate::persona_desk::persona_desk_call("orientador", folder, read["updatedAt"].as_str().unwrap())}))
                .map(|_| ()).map_err(crate::persona_admin::describe_persona_refusal)
        });
        assert!(left.is_empty(), "{left:?}");
        let recorded = crate::persona_desk::recorded_desk(&read(&mut host, "orientador")).unwrap();
        assert_eq!(crate::platform::canonicalize(&recorded).unwrap(), crate::platform::canonicalize(&to).unwrap());
        assert!(!desk.exists());
        // The same Pi session names the same conversation, now held to the new id.
        assert_eq!(ensure(&mut host, "orientador")["conversationId"].as_str(), Some(conversation.as_str()));
        let refused = host.request_for_home(&home, "readPersona", json!({"request": {"persona": "coach"}})).unwrap_err();
        assert!(matches!(refused, crate::mirror_host::MirrorHostError::Rejected { ref reason, .. } if reason == "unknown_persona"), "{refused:?}");
        let _ = fs::remove_dir_all(&parent);
    }

    /// The Windows CI of alpha.45 failed persona_desk's tests because `std`'s `canonicalize` adds `\\?\` there and the
    /// code under test strips it. macOS never shows it, so the rule is held by reading the source: these two files read a
    /// path the way the code does.
    #[test]
    fn the_tests_of_the_desk_and_of_the_rename_read_a_path_as_the_code_under_test_does() {
        // Composed, so this file's own text does not hold what it counts.
        let std_call = concat!(".canonical", "ize()");
        for (file, source) in [("persona_desk.rs", include_str!("persona_desk.rs")), ("persona_rename.rs", include_str!("persona_rename.rs"))] {
            let lines: Vec<usize> = source.lines().enumerate().filter(|(_, line)| line.contains(std_call)).map(|(index, _)| index + 1).collect();
            assert!(lines.is_empty(), "{file} calls std's canonicalize on lines {lines:?}; use crate::platform::canonicalize");
        }
    }

    #[test]
    fn a_key_is_replaced_whole_with_the_nonces_the_app_joins_to_it_and_nowhere_else() {
        let r = |text: &str| replace_subject_key(&k(text), &k("§coach"), &k("§orientador"));
        let replaced = |text: &str| Some(k(text));
        assert_eq!(r("§coach"), replaced("§orientador"));
        assert_eq!(r("nautilus-thread-§coach"), replaced("nautilus-thread-§orientador"));
        assert_eq!(r("desktop-thread-§coach-18f3ed9e79e4c3b8"), replaced("desktop-thread-§orientador-18f3ed9e79e4c3b8"));
        assert_eq!(r("desktop-conversation-§coach-18f3ed9e79e4c3b8"), replaced("desktop-conversation-§orientador-18f3ed9e79e4c3b8"));
        assert_eq!(r("nautilus-§coach-g1-18f3bfe7e8bde6f0"), replaced("nautilus-§orientador-g1-18f3bfe7e8bde6f0"));
        assert_eq!(r("start-§coach-g1-1766455679430123456"), replaced("start-§orientador-g1-1766455679430123456"));
        assert_eq!(r("§coach|desktop-thread-§coach-18f3ed9e79e4c3b8"), replaced("§orientador|desktop-thread-§orientador-18f3ed9e79e4c3b8"));
        assert_eq!(r("/state/conversation-segments/§coach/x.json"), replaced("/state/conversation-segments/§orientador/x.json"));
        assert_eq!(r("§coach__conversation_desktop-thread-§coach-18f3ed9e79e4c3b8"),
            replaced("§orientador__conversation_desktop-thread-§orientador-18f3ed9e79e4c3b8"));
        // Another persona whose id begins with the old one, and words that only look like it, stay.
        for untouched in ["§coach-senior", "§coaching", "§coach-g1", "§coach-abc", "x§coach", "§coach2", "coach", "mirror-desktop"] {
            assert_eq!(r(untouched), None, "{untouched}");
        }
        assert_eq!(r("§coach-senior and §coach."), replaced("§coach-senior and §orientador."));
    }

    #[test]
    fn json_names_the_new_id_everywhere_but_pi_s_own_identity_of_a_session() {
        let value = keyed(json!({
            "journeyId": "§coach",
            "threadId": "desktop-thread-§coach-18f3ed9e79e4c3b8",
            "piSessionId": "desktop-§coach-18f3ed9e79e4c3b8",
            "piSessionFile": "/state/pi-sessions/2026_desktop-§coach-18f3ed9e79e4c3b8.jsonl",
            "reconciliation": {"checkpoints": {"pi": {"sessionFile": "/state/pi-sessions/x_nautilus-§coach-g1-18f3bfe7e8bde6f0.jsonl"}},
                               "authority": {"piSessionId": "nautilus-§coach-g1-18f3bfe7e8bde6f0", "requestedPiSessionId": "nautilus-§coach-g1-18f3bfe7e8bde6f0"}},
            "drafts": {"§coach": "olá", "mirror-desktop": "oi"},
            "choices": {"personal-growth": "coach", "leituras": "writer"},
            "queuedPersonas": {"§coach": "coach"},
            "carries": [{"personaId": "coach", "source": {"title": "Coach"}}, {"personaId": "writer"}],
            "entries": [{"sourcePersonaId": "coach"}],
            "responsePersonas": {"assistant-1": "coach"},
            "persona": "coach",
            "title": "Coach",
            "count": 3,
        }));
        let rewritten = rewrite_json(&value, "coach", "orientador").unwrap();
        assert_eq!(rewritten, keyed(json!({
            "journeyId": "§orientador",
            "threadId": "desktop-thread-§orientador-18f3ed9e79e4c3b8",
            "piSessionId": "desktop-§coach-18f3ed9e79e4c3b8",
            "piSessionFile": "/state/pi-sessions/2026_desktop-§coach-18f3ed9e79e4c3b8.jsonl",
            "reconciliation": {"checkpoints": {"pi": {"sessionFile": "/state/pi-sessions/x_nautilus-§coach-g1-18f3bfe7e8bde6f0.jsonl"}},
                               "authority": {"piSessionId": "nautilus-§coach-g1-18f3bfe7e8bde6f0", "requestedPiSessionId": "nautilus-§coach-g1-18f3bfe7e8bde6f0"}},
            "drafts": {"§orientador": "olá", "mirror-desktop": "oi"},
            "choices": {"personal-growth": "orientador", "leituras": "writer"},
            "queuedPersonas": {"§orientador": "orientador"},
            "carries": [{"personaId": "orientador", "source": {"title": "Coach"}}, {"personaId": "writer"}],
            "entries": [{"sourcePersonaId": "orientador"}],
            // History the persona signed keeps its words, as the Core keeps messages and memory texts.
            "responsePersonas": {"assistant-1": "coach"},
            "persona": "coach",
            "title": "Coach",
            "count": 3,
        })));
        assert_eq!(rewrite_json(&json!({"journeyId": "mirror-desktop", "personaId": "writer"}), "coach", "orientador"), None);
    }

    /// A home's state for `coach` as the app writes it: a root thread, a Desktop Conversation, segments with a
    /// verified receipt, a turn journal, timings, its Pi sessions, an image, and the files that name it among others.
    fn coach_home(label: &str) -> PathBuf {
        let state = scratch(label);
        let session_root = state.join(k("pi-sessions/2026-12-23T02-07-59-430Z_nautilus-§coach-g1-18f3bfe7e8bde6f0.jsonl"));
        let session_desktop = state.join(k("pi-sessions/2026-12-23T16-05-41-617Z_desktop-§coach-18f3ed9e79e4c3b8.jsonl"));
        put(&state, "pi-sessions/2026-12-23T02-07-59-430Z_nautilus-§coach-g1-18f3bfe7e8bde6f0.jsonl",
            "{\"type\":\"session\",\"id\":\"nautilus-§coach-g1-18f3bfe7e8bde6f0\",\"cwd\":\"/desks/coach\"}\n");
        put(&state, "pi-sessions/2026-12-23T16-05-41-617Z_desktop-§coach-18f3ed9e79e4c3b8.jsonl",
            "{\"type\":\"session\",\"id\":\"desktop-§coach-18f3ed9e79e4c3b8\",\"cwd\":\"/desks/coach\"}\n");
        let thread = keyed(json!({"schemaVersion": "1.0.0", "thread": {"threadId": "nautilus-thread-§coach", "journeyId": "§coach",
            "generations": [{"generation": 1, "piSessionId": "nautilus-§coach-g1-18f3bfe7e8bde6f0", "piSessionFile": session_root,
                "activationReceipt": {"journeyId": "§coach", "threadId": "nautilus-thread-§coach"}}]}}));
        put(&state, "journey-threads/§coach.json", &serde_json::to_string_pretty(&thread).unwrap());
        put(&state, "journey-thread-operations/§coach.json",
            r#"{"operationId":"start-§coach-g1-1766455679430123456","journeyId":"§coach","threadId":"nautilus-thread-§coach","piSessionId":"nautilus-§coach-g1-18f3bfe7e8bde6f0"}"#);
        put(&state, "dedicated-journey-conversations/§coach/generation-1.json",
            r#"{"conversation":{"id":"nautilus-thread-§coach","journeyId":"§coach","liveIdentity":{"piSessionId":"nautilus-§coach-g1-18f3bfe7e8bde6f0"}}}"#);
        put(&state, "dedicated-journey-conversations/§coach/threads/desktop-thread-§coach-18f3ed9e79e4c3b8/generation-1.json",
            r#"{"conversation":{"id":"desktop-thread-§coach-18f3ed9e79e4c3b8","journeyId":"§coach"}}"#);
        put(&state, "conversation-spaces/§coach/catalog.json", &keyed(json!({"journeyId": "§coach", "entries": [{
            "conversationId": "desktop-conversation-§coach-18f3ed9e79e4c3b8", "threadId": "desktop-thread-§coach-18f3ed9e79e4c3b8",
            "journeyId": "§coach", "authority": {"generations": [{"piSessionId": "desktop-§coach-18f3ed9e79e4c3b8", "piSessionFile": session_desktop}]}}]})).to_string());
        let manifest = serde_json::to_vec_pretty(&keyed(json!({"journeyId": "§coach", "threadId": "nautilus-thread-§coach", "generation": 1,
            "piSessionId": "nautilus-§coach-g1-18f3bfe7e8bde6f0", "segments": [{"segmentId": "segment-1"}]}))).unwrap();
        let segment = k(r#"{"journeyId":"§coach","threadId":"nautilus-thread-§coach","messages":[]}"#);
        put(&state, "conversation-segments/§coach/nautilus-thread-§coach/generation-1.json", std::str::from_utf8(&manifest).unwrap());
        put(&state, "conversation-segments/§coach/nautilus-thread-§coach/generation-1.segments/segment-1.json", &segment);
        put(&state, "conversation-segments/§coach/nautilus-thread-§coach/generation-1.segments/complete.json", &keyed(json!({
            "journeyId": "§coach", "threadId": "nautilus-thread-§coach", "generation": 1, "piSessionId": "nautilus-§coach-g1-18f3bfe7e8bde6f0",
            "manifestSha256": sha(&manifest), "projectionHashes": [{"segmentId": "segment-1", "sha256": sha(segment.as_bytes())}]})).to_string());
        put(&state, "settlement-timings/§coach.json", r#"{"journeyId":"§coach","records":[{"journeyId":"§coach"}]}"#);
        put(&state, "turn-journal/§coach.json", r#"{"records":[{"authority":{"journeyId":"§coach","threadId":"nautilus-thread-§coach","piSessionId":"nautilus-§coach-g1-18f3bfe7e8bde6f0"}}]}"#);
        put(&state, "persona-appearance/coach.png", "png");
        put(&state, "composer-drafts.json", r#"{"schemaVersion":"1.0.0","drafts":{"§coach":"um rascunho","mirror-desktop":"outro"},"savedAt":"2026-12-26T12:00:00Z"}"#);
        put(&state, "journey-preferences.json", r#"{"schemaVersion":"0.1.0","preferences":{"activeJourneyId":"§coach","lastWorkedAtByJourneyId":{"§coach":"t","leituras":"u"}}}"#);
        put(&state, "persona-choices.v1.json", r#"{"schemaVersion":"1.0.0","choices":{"personal-growth":"coach"}}"#);
        put(&state, "persona-carries.v1.json", r#"{"schemaVersion":"1.0.0","carries":[{"id":"carry-1","personaId":"coach","source":{"title":"Coach"}}]}"#);
        put(&state, "conversation-spaces/personal-growth/catalog.json", r#"{"journeyId":"personal-growth","entries":[{"threadId":"desktop-thread-personal-growth-18f","sourcePersonaId":"coach"}]}"#);
        // Another persona whose key begins with the old one: none of it moves.
        put(&state, "journey-threads/§coach-senior.json", r#"{"thread":{"journeyId":"§coach-senior"}}"#);
        state
    }

    #[test]
    fn the_preview_counts_what_moves_and_refuses_an_id_nautilus_already_keeps() {
        let state = coach_home("counts");
        let counts = state_counts(&state, "coach").unwrap();
        assert_eq!(counts, json!({"thread": 1, "thread_operation": 1, "dedicated_conversations": 1, "conversation_segments": 1,
            "conversation_space": 1, "settlement_timings": 1, "turn_journal": 1, "image": 1}));
        assert_eq!(state_conflict(&state, "orientador").unwrap(), None);
        assert!(state_conflict(&state, "coach-senior").unwrap().unwrap().contains("coach-senior"));
        put(&state, "persona-appearance/mentor.png", "png");
        assert!(state_conflict(&state, "mentor").unwrap().unwrap().contains("image"));
        let _ = fs::remove_dir_all(&state);
    }

    #[test]
    fn the_state_moves_to_the_new_key_and_the_old_files_are_kept_aside() {
        let state = coach_home("moves");
        let before_root_session = fs::read(state.join(k("pi-sessions/2026-12-23T02-07-59-430Z_nautilus-§coach-g1-18f3bfe7e8bde6f0.jsonl"))).unwrap();
        let problems = move_state(&state, None, &pending(None));
        assert!(problems.is_empty(), "{problems:?}");
        let thread = read(&state, "journey-threads/§orientador.json");
        assert_eq!(thread["thread"]["threadId"], k("nautilus-thread-§orientador"));
        assert_eq!(thread["thread"]["journeyId"], k("§orientador"));
        assert_eq!(thread["thread"]["generations"][0]["piSessionId"], k("nautilus-§coach-g1-18f3bfe7e8bde6f0"));
        assert!(thread["thread"]["generations"][0]["piSessionFile"].as_str().unwrap().ends_with(&k("_nautilus-§coach-g1-18f3bfe7e8bde6f0.jsonl")));
        assert_eq!(read(&state, "journey-thread-operations/§orientador.json")["operationId"], k("start-§orientador-g1-1766455679430123456"));
        assert_eq!(read(&state, "dedicated-journey-conversations/§orientador/threads/desktop-thread-§orientador-18f3ed9e79e4c3b8/generation-1.json")
            ["conversation"]["id"], k("desktop-thread-§orientador-18f3ed9e79e4c3b8"));
        let catalog = read(&state, "conversation-spaces/§orientador/catalog.json");
        assert_eq!(catalog["entries"][0]["conversationId"], k("desktop-conversation-§orientador-18f3ed9e79e4c3b8"));
        assert_eq!(catalog["entries"][0]["authority"]["generations"][0]["piSessionId"], k("desktop-§coach-18f3ed9e79e4c3b8"));
        assert_eq!(read(&state, "turn-journal/§orientador.json")["records"][0]["authority"]["threadId"], k("nautilus-thread-§orientador"));
        assert_eq!(read(&state, "settlement-timings/§orientador.json")["records"][0]["journeyId"], k("§orientador"));
        // The segments' receipt still verifies the files it describes, now that they say the new key.
        let base = k("conversation-segments/§orientador/nautilus-thread-§orientador/generation-1");
        let receipt = read(&state, &format!("{base}.segments/complete.json"));
        assert_eq!(receipt["journeyId"], k("§orientador"));
        assert_eq!(receipt["manifestSha256"], sha(&fs::read(state.join(format!("{base}.json"))).unwrap()));
        assert_eq!(receipt["projectionHashes"][0]["sha256"], sha(&fs::read(state.join(format!("{base}.segments/segment-1.json"))).unwrap()));
        assert_eq!(read(&state, &format!("{base}.json"))["threadId"], k("nautilus-thread-§orientador"));
        // What names the persona among other things follows it.
        assert_eq!(read(&state, "composer-drafts.json")["drafts"], keyed(json!({"§orientador": "um rascunho", "mirror-desktop": "outro"})));
        let preferences = read(&state, "journey-preferences.json");
        assert_eq!(preferences["preferences"]["activeJourneyId"], k("§orientador"));
        assert_eq!(preferences["preferences"]["lastWorkedAtByJourneyId"], keyed(json!({"§orientador": "t", "leituras": "u"})));
        assert_eq!(read(&state, "persona-choices.v1.json")["choices"]["personal-growth"], "orientador");
        assert_eq!(read(&state, "persona-carries.v1.json")["carries"][0]["personaId"], "orientador");
        assert_eq!(read(&state, "conversation-spaces/personal-growth/catalog.json")["entries"][0]["sourcePersonaId"], "orientador");
        assert!(state.join("persona-appearance/orientador.png").is_file() && !state.join("persona-appearance/coach.png").exists());
        // The old files are kept aside, not erased; Pi's sessions and the other persona are untouched.
        let aside = state.join(RENAMED_PERSONAS_DIRECTORY).join("20261226T120000Z-coach-to-orientador");
        assert!(aside.join(k("journey-threads/§coach.json")).is_file());
        assert!(aside.join(k("conversation-segments/§coach")).is_dir());
        for gone in ["journey-threads/§coach.json", "conversation-spaces/§coach", "turn-journal/§coach.json"] {
            assert!(!state.join(k(gone)).exists(), "{gone}");
        }
        assert_eq!(fs::read(state.join(k("pi-sessions/2026-12-23T02-07-59-430Z_nautilus-§coach-g1-18f3bfe7e8bde6f0.jsonl"))).unwrap(), before_root_session);
        assert_eq!(read(&state, "journey-threads/§coach-senior.json")["thread"]["journeyId"], k("§coach-senior"));
        let _ = fs::remove_dir_all(&state);
    }

    #[test]
    fn a_move_tried_again_finishes_what_is_left_and_never_writes_over_what_already_moved() {
        let state = coach_home("again");
        assert!(move_state(&state, None, &pending(None)).is_empty());
        // The persona works under its new id, then an old file is found again (a move that stopped halfway).
        put(&state, "turn-journal/§orientador.json", r#"{"records":[{"newer":true}]}"#);
        put(&state, "turn-journal/§coach.json", r#"{"records":[{"authority":{"journeyId":"§coach"}}]}"#);
        put(&state, "journey-threads/§coach.json", r#"{"thread":{"journeyId":"§coach"}}"#);
        fs::remove_file(state.join(k("journey-threads/§orientador.json"))).unwrap();
        assert!(move_state(&state, None, &pending(None)).is_empty());
        assert_eq!(read(&state, "turn-journal/§orientador.json"), json!({"records":[{"newer":true}]}));
        assert_eq!(read(&state, "journey-threads/§orientador.json")["thread"]["journeyId"], k("§orientador"));
        assert!(!state.join(k("turn-journal/§coach.json")).exists());
        let _ = fs::remove_dir_all(&state);
    }

    #[test]
    fn the_model_chosen_for_its_conversations_follows_the_persona() {
        let state = coach_home("settings");
        let settings = state.join("agent-settings.json");
        fs::write(&settings, k(r#"{"schemaVersion":"1.0.0","journeyOverrides":{"§coach":{"model":"m"}},"conversationOverrides":{"§coach|":{"model":"m"},"leituras|":{"model":"n"}}}"#)).unwrap();
        assert!(move_state(&state, Some(&settings), &pending(None)).is_empty());
        let moved: Value = serde_json::from_str(&fs::read_to_string(&settings).unwrap()).unwrap();
        assert_eq!(moved["journeyOverrides"], keyed(json!({"§orientador": {"model": "m"}})));
        assert_eq!(moved["conversationOverrides"], keyed(json!({"§orientador|": {"model": "m"}, "leituras|": {"model": "n"}})));
        let _ = fs::remove_dir_all(&state);
    }

    #[test]
    fn a_pending_rename_is_kept_until_it_is_cleared() {
        let state = scratch("pending");
        assert_eq!(read_pending(&state).unwrap(), None);
        // Absolute where the test runs: `/desks/coach` has no drive on Windows, so the code rightly refuses it there.
        let desk = Some((state.join("desks").join("coach"), state.join("desks").join("orientador")));
        write_pending(&state, &pending(desk.clone())).unwrap();
        assert_eq!(read_pending(&state).unwrap(), Some(pending(desk)));
        clear_pending(&state).unwrap();
        assert_eq!(read_pending(&state).unwrap(), None);
        fs::write(state.join(PENDING_FILE), r#"{"from":"../x","to":"y"}"#).unwrap();
        assert!(read_pending(&state).is_err());
        let _ = fs::remove_dir_all(&state);
    }

    #[test]
    fn a_desk_named_by_the_id_is_offered_beside_itself_and_any_other_stays() {
        let root = scratch("desks");
        let home = root.join("home");
        fs::create_dir_all(&home).unwrap();
        fs::create_dir_all(root.join("desks/coach")).unwrap();
        fs::create_dir_all(root.join("desks/minha-mesa")).unwrap();
        assert_eq!(desk_offer(None, "coach", "orientador", &home), DeskOffer::None);
        assert_eq!(desk_offer(Some(&root.join("desks/coach")), "coach", "orientador", &home),
            DeskOffer::Rename { from: root.join("desks/coach"), to: root.join("desks/orientador") });
        assert_eq!(desk_offer(Some(&root.join("desks/minha-mesa")), "coach", "orientador", &home), DeskOffer::Stays(root.join("desks/minha-mesa")));
        assert_eq!(desk_offer(Some(&root.join("desks/gone")), "gone", "orientador", &home), DeskOffer::Gone(root.join("desks/gone")));
        fs::create_dir_all(root.join("desks/orientador")).unwrap();
        let blocked = desk_offer(Some(&root.join("desks/coach")), "coach", "orientador", &home);
        assert!(matches!(&blocked, DeskOffer::Blocked { reason, .. } if reason.contains("orientador")), "{blocked:?}");
        assert_eq!(desk_offer_transport(&DeskOffer::Stays(root.join("desks/minha-mesa"))), json!({"state": "stays", "desk": root.join("desks/minha-mesa")}));
        let _ = fs::remove_dir_all(&root);
    }

    #[test]
    fn the_desk_is_renamed_once_and_recorded_and_the_record_is_cleared_only_when_nothing_is_left() {
        let state = coach_home("finish");
        let desks = scratch("finish-desks");
        fs::create_dir_all(desks.join("coach")).unwrap();
        fs::write(desks.join("coach/journal.md"), "# Journal").unwrap();
        let rename = pending(Some((desks.join("coach"), desks.join("orientador"))));
        write_pending(&state, &rename).unwrap();
        let refused = finish(&state, None, &rename, |_| Err("Mirror refused the desk.".to_string()));
        assert_eq!(refused, vec!["Mirror refused the desk.".to_string()]);
        assert!(desks.join("orientador/journal.md").is_file() && !desks.join("coach").exists());
        assert!(read_pending(&state).unwrap().is_some(), "kept, so it is tried again");
        let mut recorded = None;
        let left = finish(&state, None, &rename, |desk| { recorded = Some(desk.to_path_buf()); Ok(()) });
        assert!(left.is_empty(), "{left:?}");
        assert_eq!(recorded, Some(desks.join("orientador")));
        assert_eq!(read_pending(&state).unwrap(), None);
        assert!(move_desk(&desks.join("coach"), &desks.join("orientador")).is_ok(), "already renamed");
        assert!(move_desk(&desks.join("none"), &desks.join("nowhere")).is_err());
        let _ = fs::remove_dir_all(&state);
        let _ = fs::remove_dir_all(&desks);
    }
}
