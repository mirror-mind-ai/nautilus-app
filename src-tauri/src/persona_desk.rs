//! CV-015.DS-002.TS-3: a persona's desk, the folder where its conversation works.
//!
//! A desk lives outside the Mirror home and its path is recorded in the Core (`setPersonaDesk`,
//! answered by `readPersona` as `deskPath`), so a rehearsal home never learns production's desks and
//! a desk never sits beside `memory.db`. The app proposes the folder, as it does a Journey's: beside
//! the desks this home already records when they share a folder, else in `~/Mirror Personas/<home>`. The
//! person sees it and may choose another. Setting a desk up makes the folder, has the Core record it,
//! and only then writes the starting files, never over one that is there; a folder the setup made is
//! removed again, while still empty, when the Core refuses it.
//!
//! A persona's turn works at its recorded desk and nowhere else: with no desk, or a desk that is gone,
//! the turn is refused and nothing is made. DS-001's bare desk inside the home is gone.

use std::fs;
use std::io::Write;
use std::path::{Path, PathBuf};

use serde_json::{json, Value};
use tauri::{AppHandle, Manager};

use crate::conversation_subject::{persona_subject_key, read_subject, ConversationSubject};
use crate::journey_ground::TextLanguage;
use crate::journey_workspace::{self, GroundExisting, JourneyWorkspace};

/// The folder of the person's home where desks go when this Mirror records none yet.
pub(crate) const DESKS_ROOT: &str = "Mirror Personas";
const PERSONA_UNKNOWN: &str = "Mirror does not keep this persona, so its conversation was not opened.";
const BAD_PERSONA_ID: &str = "This persona's id cannot name a desk.";

/// Which rule chose a desk's folder, carried as data so the surface can say it.
#[derive(Debug, PartialEq, Clone, Copy)]
pub(crate) enum DeskRule {
    /// The folder the Core already records for this persona.
    Recorded,
    /// The folder every other desk of this home sits in, when they agree.
    SharedRoot,
    DefaultRoot,
    /// A folder the person chose, on the setup surface.
    Chosen,
}

impl DeskRule {
    pub(crate) fn label(self) -> &'static str {
        match self {
            DeskRule::Recorded => "recorded",
            DeskRule::SharedRoot => "shared_root",
            DeskRule::DefaultRoot => "default_root",
            DeskRule::Chosen => "chosen",
        }
    }
}

#[derive(Debug, PartialEq)]
pub(crate) struct DeskPlan {
    pub path: PathBuf,
    pub rule: DeskRule,
    pub existing: GroundExisting,
}

/// What a setup did, as paths the surface can show.
#[derive(Debug, PartialEq)]
pub(crate) struct DeskSetUp {
    pub folder: PathBuf,
    pub created: Vec<PathBuf>,
    pub left_alone: Vec<PathBuf>,
}

fn checked_persona_id(persona_id: &str) -> Result<(), String> {
    match persona_subject_key(persona_id).and_then(|key| read_subject(&key)) {
        Ok(ConversationSubject::Persona(id)) if id == persona_id => Ok(()),
        _ => Err(BAD_PERSONA_ID.to_string()),
    }
}

/// Why `folder` cannot be a desk before anything is made: a relative path, the Mirror home or a
/// folder inside it. A folder not made yet is judged by the nearest folder above it that exists.
fn desk_folder_problem(folder: &Path, mirror_home: &Path) -> Option<String> {
    if !folder.is_absolute() {
        return Some(format!("The folder {} is not an absolute path.", folder.display()));
    }
    let home = crate::platform::canonicalize(mirror_home).unwrap_or_else(|_| mirror_home.to_path_buf());
    let mut existing = folder;
    let mut rest: Vec<&std::ffi::OsStr> = Vec::new();
    let resolved = loop {
        match crate::platform::canonicalize(existing) {
            Ok(path) => break rest.iter().rev().fold(path, |path, part| path.join(part)),
            Err(_) => match (existing.parent(), existing.file_name()) {
                (Some(parent), Some(name)) => {
                    rest.push(name);
                    existing = parent;
                }
                _ => break folder.to_path_buf(),
            },
        }
    };
    if resolved.starts_with(&home) {
        return Some(format!("The folder {} is inside your Mirror home.", folder.display()));
    }
    None
}

/// The folder a desk would be set up in, decided without writing anything: the one the Core records,
/// else beside the desks this home records when they share a folder, else `~/Mirror Personas/<home>`.
pub(crate) fn plan_desk(
    persona_id: &str,
    recorded: Option<&Path>,
    other_desks: &[PathBuf],
    mirror_home: &Path,
    user_home: &Path,
) -> Result<DeskPlan, String> {
    checked_persona_id(persona_id)?;
    let (path, rule) = match recorded {
        Some(recorded) => (recorded.to_path_buf(), DeskRule::Recorded),
        None => match journey_workspace::shared_root(other_desks, mirror_home) {
            Some(root) => (root.join(persona_id), DeskRule::SharedRoot),
            None => (default_desks_root(user_home, mirror_home).join(persona_id), DeskRule::DefaultRoot),
        },
    };
    // The default desk sits two folders below the person's home, and neither may be a link.
    let within = (rule == DeskRule::DefaultRoot).then_some(user_home);
    plan_at(path, rule, mirror_home, within)
}

/// RS034 CR369: the default folder of a Mirror's desks is named after its home, so two Mirrors on one
/// computer, which both seed `coach`, never propose the same desk. A hidden home names a visible folder;
/// a home whose name gives none keeps the shared root, as before.
fn default_desks_root(user_home: &Path, mirror_home: &Path) -> PathBuf {
    let root = user_home.join(DESKS_ROOT);
    let name = mirror_home.file_name().map(|name| name.to_string_lossy().trim_start_matches('.').to_string()).unwrap_or_default();
    if name.is_empty() { root } else { root.join(name) }
}

/// The folder the person chose for a desk, judged by the rules a proposed one is.
pub(crate) fn plan_chosen_desk(persona_id: &str, folder: &Path, mirror_home: &Path) -> Result<DeskPlan, String> {
    checked_persona_id(persona_id)?;
    plan_at(folder.to_path_buf(), DeskRule::Chosen, mirror_home, None)
}

/// `within`, when given, is the folder below which every parent of the desk is checked; otherwise only
/// the desk's own parent is.
fn plan_at(path: PathBuf, rule: DeskRule, mirror_home: &Path, within: Option<&Path>) -> Result<DeskPlan, String> {
    if let Some(problem) = desk_folder_problem(&path, mirror_home) {
        return Err(problem);
    }
    let parents: Vec<&Path> = match within {
        Some(within) => path.ancestors().skip(1).take_while(|parent| *parent != within && parent.starts_with(within)).collect(),
        None => path.parent().into_iter().collect(),
    };
    for parent in parents {
        match fs::symlink_metadata(parent) {
            Ok(metadata) if metadata.file_type().is_symlink() => {
                return Err(format!("{} is a link, and a desk is not made through a link.", parent.display()));
            }
            Ok(metadata) if !metadata.is_dir() => return Err(format!("{} is not a folder.", parent.display())),
            Ok(_) => {}
            Err(error) if error.kind() == std::io::ErrorKind::NotFound => {}
            Err(error) => return Err(format!("Could not read {}: {error}", parent.display())),
        }
    }
    let existing = journey_workspace::existing_at(&path)?;
    Ok(DeskPlan { path, rule, existing })
}

/// Make the desk at `folder`, have `record` keep it in the Core, then write the starting entries that
/// are missing. The Core records only a folder that exists, so the folder comes first and the files
/// after; a refusal leaves only the folders this call made, still empty, and those are removed.
pub(crate) fn set_up_desk_using(
    persona_id: &str,
    folder: &Path,
    language: TextLanguage,
    date: &str,
    mirror_home: &Path,
    user_home: &Path,
    record: impl FnOnce(&Path) -> Result<(), String>,
) -> Result<DeskSetUp, String> {
    checked_persona_id(persona_id)?;
    if let Some(problem) = desk_folder_problem(folder, mirror_home) {
        return Err(problem);
    }
    let made = crate::journey_ground::prepare_ground_within(folder, Some(&user_home.join(DESKS_ROOT)))?;
    let undo = |error: String| {
        crate::journey_ground::release_ground(&made);
        Err(error)
    };
    let desk = match journey_workspace::chosen_folder(folder, mirror_home) {
        Ok(desk) => desk,
        Err(error) => return undo(error),
    };
    if let Err(error) = record(&desk) {
        return undo(error);
    }
    let mut created = Vec::new();
    let mut left_alone = Vec::new();
    for (relative, text) in starting_entries(language, date) {
        let path = desk.join(relative);
        match text {
            Some(text) => match fs::OpenOptions::new().write(true).create_new(true).open(&path) {
                Ok(mut file) => {
                    file.write_all(text.as_bytes()).map_err(|error| format!("Could not write {}: {error}", path.display()))?;
                    created.push(path);
                }
                Err(error) if error.kind() == std::io::ErrorKind::AlreadyExists => left_alone.push(path),
                Err(error) => return Err(format!("Could not create {}: {error}", path.display())),
            },
            None => match fs::symlink_metadata(&path) {
                Ok(metadata) if metadata.is_dir() && !metadata.file_type().is_symlink() => left_alone.push(path),
                Ok(_) => return Err(format!("{} is there and is not a folder.", path.display())),
                Err(error) if error.kind() == std::io::ErrorKind::NotFound => {
                    fs::create_dir(&path).map_err(|error| format!("Could not create {}: {error}", path.display()))?;
                    created.push(path);
                }
                Err(error) => return Err(format!("Could not read {}: {error}", path.display())),
            },
        }
    }
    Ok(DeskSetUp { folder: desk, created, left_alone })
}

/// The starting entries of a desk in a language, as the plan's appendix gives them (approved by the
/// Navigator on 2026-12-21): three files and `work/`, a folder. The names stay English in every language.
pub(crate) fn starting_entries(language: TextLanguage, date: &str) -> Vec<(&'static str, Option<String>)> {
    match language {
        TextLanguage::English => vec![
            ("agreements.md", Some("# Agreements\n\nOne line for each standing agreement between the person and this Role: the agreement, the date it was made and why.\n".to_string())),
            ("journal.md", Some(format!("# Journal\n\n- {date}: The desk was set up.\n"))),
            ("dossier.md", Some("# Dossier\n\nWhat this Role knows of the person's territory in its domain, kept current. Each item says where it came from.\n".to_string())),
            ("work", None),
        ],
        TextLanguage::BrazilianPortuguese => vec![
            ("agreements.md", Some("# Acordos\n\nUma linha para cada acordo vigente entre a pessoa e este papel: o acordo, a data em que foi feito e por quê.\n".to_string())),
            ("journal.md", Some(format!("# Diário\n\n- {date}: A mesa foi montada.\n"))),
            ("dossier.md", Some("# Dossiê\n\nO que este papel sabe do território da pessoa no seu domínio, mantido atual. Cada item diz de onde veio.\n".to_string())),
            ("work", None),
        ],
    }
}

/// The persona `read_persona` answered for `persona_id`, or the refusal of a conversation not opened.
fn read_matching(persona_id: &str, read_persona: impl FnOnce(&str) -> Result<Value, String>) -> Result<Value, String> {
    let persona = read_persona(persona_id)?;
    if persona.get("id").and_then(Value::as_str) != Some(persona_id) {
        return Err(PERSONA_UNKNOWN.to_string());
    }
    Ok(persona)
}

/// What a persona's conversation needs before it is provisioned: nothing for a Journey; for a persona,
/// that the Core keeps it. No desk is made here: a desk is set up from the persona's place.
pub(crate) fn prepare_subject_using(
    key: &str,
    read_persona: impl FnOnce(&str) -> Result<Value, String>,
) -> Result<(), String> {
    match read_subject(key)? {
        ConversationSubject::Journey(_) => Ok(()),
        ConversationSubject::Persona(persona_id) => read_matching(&persona_id, read_persona).map(|_| ()),
    }
}

/// The folder a persona's turn works in, the desk the Core records for it; `None` for a Journey, which
/// reads no persona. A persona with no desk, or one whose desk is missing or inside the Mirror home,
/// runs no turn, and nothing is made.
pub(crate) fn desk_workspace(
    key: &str,
    mirror_home: &Path,
    read_persona: impl FnOnce(&str) -> Result<Value, String>,
) -> Result<Option<JourneyWorkspace>, String> {
    let persona_id = match read_subject(key)? {
        ConversationSubject::Journey(_) => return Ok(None),
        ConversationSubject::Persona(persona_id) => persona_id,
    };
    let persona = read_matching(&persona_id, read_persona)?;
    let name = persona.get("name").and_then(Value::as_str).filter(|name| !name.trim().is_empty()).unwrap_or(&persona_id);
    let Some(desk) = persona.get("deskPath").and_then(Value::as_str).filter(|desk| !desk.is_empty()) else {
        return Err(format!("{name} has no desk yet, so this turn did not run. Open {name} in Personas and set up its desk."));
    };
    match journey_workspace::chosen_folder(Path::new(desk), mirror_home) {
        Ok(path) => Ok(Some(JourneyWorkspace { path, note: None })),
        Err(_) => Err(format!("{name}'s desk at {desk} is not there, so this turn did not run. Set up the desk again to make it.")),
    }
}

/// The desk paths the Core records for this home's other personas, from its list (C6).
fn other_desks(listed: &Value, persona_id: &str) -> Vec<PathBuf> {
    listed.as_array().into_iter().flatten()
        .filter(|entry| entry.get("id").and_then(Value::as_str) != Some(persona_id))
        .filter_map(|entry| entry.get("deskPath").and_then(Value::as_str).filter(|desk| !desk.is_empty()).map(PathBuf::from))
        .collect()
}

pub(crate) fn recorded_desk(persona: &Value) -> Option<PathBuf> {
    persona.get("deskPath").and_then(Value::as_str).filter(|desk| !desk.is_empty()).map(PathBuf::from)
}

pub(crate) fn read_persona_in(app: &AppHandle, home: &crate::mirror_home::MarkedHome, persona_id: &str) -> Result<Value, String> {
    let call = crate::persona_admin::persona_read_call(persona_id)?;
    let result = crate::mirror_host_bridge::request_for(app, home, "readPersona", json!({ "request": call }))
        .map_err(describe_unread_persona)?;
    read_matching(persona_id, |_| crate::persona_admin::persona_answer(result))
}

fn user_home(app: &AppHandle) -> Result<PathBuf, String> {
    app.path().home_dir().map_err(|error| format!("Could not resolve your home folder: {error}"))
}

/// The plan as the setup surface reads it.
pub(crate) fn plan_transport(plan: &DeskPlan) -> Value {
    json!({
        "path": plan.path.to_string_lossy(),
        "rule": plan.rule.label(),
        "existing": crate::journey_ground::existing_label(plan.existing),
    })
}

/// CV-015.DS-002.TS-3: where a persona's desk would be set up, read without writing anything.
#[tauri::command(async)]
pub(crate) fn plan_persona_desk(app: AppHandle, persona: String, folder: Option<String>) -> Result<Value, String> {
    let _serialized = crate::native_command_serialization::acquire();
    checked_persona_id(&persona)?;
    let home = crate::mirror_host_bridge::active_home(&app)?;
    let profile = crate::active_runtime_channel()?;
    if let Some(folder) = folder.as_deref().map(str::trim).filter(|folder| !folder.is_empty()) {
        return plan_chosen_desk(&persona, Path::new(folder), &profile.mirror_home).map(|plan| plan_transport(&plan));
    }
    let read = read_persona_in(&app, &home, &persona)?;
    let listed = crate::mirror_host_bridge::request_for(&app, &home, crate::persona_admin::LIST_PERSONAS_METHOD, json!({}))
        .map_err(crate::persona_admin::describe_persona_refusal)?;
    let recorded = recorded_desk(&read);
    let plan = plan_desk(&persona, recorded.as_deref(), &other_desks(&listed, &persona), &profile.mirror_home, &user_home(&app)?)?;
    Ok(plan_transport(&plan))
}

/// What the persona's place decides on: no desk recorded, a desk the disk has, or a recorded desk that is gone
/// (missing, or inside the Mirror home, which a desk never is).
pub(crate) fn desk_state(recorded: Option<&Path>, mirror_home: &Path) -> Value {
    let Some(desk) = recorded else { return json!({"state": "none"}) };
    let state = match journey_workspace::chosen_folder(desk, mirror_home) {
        Ok(_) => "ready",
        Err(_) => "gone",
    };
    json!({"state": state, "desk": desk.to_string_lossy()})
}

/// CV-015.DS-002.US-1: whether a persona has a desk, read without writing anything.
#[tauri::command(async)]
pub(crate) fn persona_desk_state(app: AppHandle, persona: String) -> Result<Value, String> {
    let _serialized = crate::native_command_serialization::acquire();
    checked_persona_id(&persona)?;
    let home = crate::mirror_host_bridge::active_home(&app)?;
    let profile = crate::active_runtime_channel()?;
    let read = read_persona_in(&app, &home, &persona)?;
    Ok(desk_state(recorded_desk(&read).as_deref(), &profile.mirror_home))
}

/// CV-015.DS-004.TS-1: the file the Journal view shows, the persona's own record at its desk.
pub(crate) const JOURNAL_FILE: &str = "journal.md";

/// The journal of the desk the Core recorded, read through the same bounded read as a Journey's documents:
/// none, gone, missing (a desk without the file), unreadable (refused, with why), or read (the document,
/// which may itself be unavailable, oversized or not text). Nothing is made.
pub(crate) fn journal_answer(recorded: Option<&Path>, mirror_home: &Path) -> Value {
    let Some(desk) = recorded else { return json!({"state": "none"}) };
    let shown = desk.to_string_lossy();
    let Ok(folder) = journey_workspace::chosen_folder(desk, mirror_home) else {
        return json!({"state": "gone", "desk": shown});
    };
    if let Err(error) = fs::symlink_metadata(folder.join(JOURNAL_FILE)) {
        if error.kind() == std::io::ErrorKind::NotFound {
            return json!({"state": "missing", "desk": shown});
        }
    }
    match crate::read_journey_document_at(&folder, JOURNAL_FILE) {
        Ok(document) => match serde_json::to_value(document) {
            Ok(document) => json!({"state": "read", "desk": shown, "document": document}),
            Err(_) => json!({"state": "unreadable", "desk": shown, "reason": "the journal could not be prepared"}),
        },
        Err(reason) => json!({"state": "unreadable", "desk": shown, "reason": reason}),
    }
}

/// RS045.CR425: the icon the agent draws at a desk when its persona has no image, offered as that image.
pub(crate) const DESK_ICON_FILE: &str = "icon.png";

/// The desk's `icon.png`, only when the recorded desk is there and the file is a plain file in it, not a link.
pub(crate) fn desk_icon_at(recorded: Option<&Path>, mirror_home: &Path) -> Option<PathBuf> {
    let folder = journey_workspace::chosen_folder(recorded?, mirror_home).ok()?;
    let icon = folder.join(DESK_ICON_FILE);
    fs::symlink_metadata(&icon).ok()?.is_file().then_some(icon)
}

/// The desk's icon made the persona's image through the same normalization as a chosen file; the desk's file
/// is only read. The agent never writes in the app's data, and nothing here runs unless the person chooses it.
pub(crate) fn take_desk_icon_at(recorded: Option<&Path>, mirror_home: &Path, home_state_dir: &Path, persona: &str) -> Result<String, String> {
    let icon = desk_icon_at(recorded, mirror_home).ok_or_else(|| "This persona's desk holds no icon.png to use.".to_string())?;
    crate::journey_appearance::import_persona_image_at(home_state_dir, persona, &icon)
}

/// RS045.CR425: whether the persona's desk holds an icon to offer; the frontend names no path.
#[tauri::command(async)]
pub(crate) fn persona_desk_icon(app: AppHandle, persona: String) -> Result<bool, String> {
    let _serialized = crate::native_command_serialization::acquire();
    checked_persona_id(&persona)?;
    let home = crate::mirror_host_bridge::active_home(&app)?;
    let profile = crate::active_runtime_channel()?;
    let read = read_persona_in(&app, &home, &persona)?;
    Ok(desk_icon_at(recorded_desk(&read).as_deref(), &profile.mirror_home).is_some())
}

/// RS045.CR425: the desk's icon chosen by the person as the persona's image.
#[tauri::command(async)]
pub(crate) fn use_persona_desk_icon(app: AppHandle, persona: String) -> Result<String, String> {
    let _serialized = crate::native_command_serialization::acquire();
    checked_persona_id(&persona)?;
    let home = crate::mirror_host_bridge::active_home(&app)?;
    let profile = crate::active_runtime_channel()?;
    let read = read_persona_in(&app, &home, &persona)?;
    take_desk_icon_at(recorded_desk(&read).as_deref(), &profile.mirror_home, &crate::home_state::home_state_dir(&app)?, &persona)
}

/// RS045.CR419: the canvas a desk keeps of its projects in progress, read with the same reader as a Journey's canvas
/// (`canvas.html` in place of `canvas.md`, links and oversized files refused with a reason): none, gone, or read, where a
/// desk with no project answers its canvas undrawn. Nothing is made.
pub(crate) fn desk_canvas_answer(recorded: Option<&Path>, mirror_home: &Path) -> Value {
    let Some(desk) = recorded else { return json!({"state": "none"}) };
    let Ok(folder) = journey_workspace::chosen_folder(desk, mirror_home) else {
        return json!({"state": "gone", "desk": desk.to_string_lossy()});
    };
    match crate::read_journey_canvas_at(&folder).and_then(|canvas| serde_json::to_value(canvas).map_err(|error| error.to_string())) {
        Ok(canvas) => json!({"state": "read", "canvas": canvas}),
        Err(_) => json!({"state": "gone", "desk": desk.to_string_lossy()}),
    }
}

/// RS045.CR419: the canvas of the persona's desk, from the desk the Core recorded; the frontend names no path.
#[tauri::command(async)]
pub(crate) fn read_persona_desk_canvas(app: AppHandle, persona: String) -> Result<Value, String> {
    let _serialized = crate::native_command_serialization::acquire();
    checked_persona_id(&persona)?;
    let home = crate::mirror_host_bridge::active_home(&app)?;
    let profile = crate::active_runtime_channel()?;
    let read = read_persona_in(&app, &home, &persona)?;
    Ok(desk_canvas_answer(recorded_desk(&read).as_deref(), &profile.mirror_home))
}

/// The recorded desk, only when it is there; with no desk, or one that is gone, why not, in words.
pub(crate) fn desk_to_open(recorded: Option<&Path>, mirror_home: &Path, name: &str) -> Result<PathBuf, String> {
    let Some(desk) = recorded else { return Err(format!("{name} has no desk yet.")) };
    journey_workspace::chosen_folder(desk, mirror_home).map_err(|_| format!("{name}'s desk at {} is not there.", desk.display()))
}

/// CV-015.DS-004.TS-1, revised: the folder a persona's Desk is drawn from, the desk the Core recorded, for the
/// Field's own commands under the persona's subject key; `None` for anything else, a Journey reading no persona.
/// No desk and a gone desk are refused in words, and nothing is made.
pub(crate) fn desk_root(
    key: &str,
    mirror_home: &Path,
    read_persona: impl FnOnce(&str) -> Result<Value, String>,
) -> Result<Option<PathBuf>, String> {
    let Ok(ConversationSubject::Persona(persona_id)) = read_subject(key) else { return Ok(None) };
    let persona = read_matching(&persona_id, read_persona)?;
    let name = persona.get("name").and_then(Value::as_str).filter(|name| !name.trim().is_empty()).unwrap_or(&persona_id);
    desk_to_open(recorded_desk(&persona).as_deref(), mirror_home, name).map(Some)
}

/// `desk_root` read through the Core, and only for a persona's key: a Journey's Field calls nothing here.
pub(crate) fn persona_desk_root(app: &AppHandle, key: &str) -> Result<Option<PathBuf>, String> {
    if !matches!(read_subject(key), Ok(ConversationSubject::Persona(_))) {
        return Ok(None);
    }
    let home = crate::mirror_host_bridge::active_home(app)?;
    let profile = crate::active_runtime_channel()?;
    desk_root(key, &profile.mirror_home, |persona| read_persona_in(app, &home, persona))
}

/// CV-015.DS-004.TS-1: the persona's journal, from the desk the Core recorded; the frontend names no path.
#[tauri::command(async)]
pub(crate) fn read_persona_journal(app: AppHandle, persona: String) -> Result<Value, String> {
    let _serialized = crate::native_command_serialization::acquire();
    checked_persona_id(&persona)?;
    let home = crate::mirror_host_bridge::active_home(&app)?;
    let profile = crate::active_runtime_channel()?;
    let read = read_persona_in(&app, &home, &persona)?;
    Ok(journal_answer(recorded_desk(&read).as_deref(), &profile.mirror_home))
}

/// The record the Core is asked to keep: the persona, its desk, and the reading it was set up from.
pub(crate) fn persona_desk_call(persona_id: &str, desk: &Path, expected_updated_at: &str) -> Value {
    json!({ "persona": persona_id, "deskPath": desk.to_string_lossy(), "expectedUpdatedAt": expected_updated_at })
}

/// CV-015.DS-002.TS-3: set a persona's desk up in `folder`: made, recorded in the Core, given its starting
/// entries in `language` (`pt-BR` or English). Blocking work runs off the command thread, and the
/// command guard is taken only around each call to the Core.
#[tauri::command]
pub(crate) async fn set_up_persona_desk(
    app: AppHandle,
    persona: String,
    folder: String,
    language: Option<String>,
) -> Result<Value, String> {
    checked_persona_id(&persona)?;
    let home = crate::mirror_host_bridge::active_home(&app)?;
    let profile = crate::active_runtime_channel()?;
    let user_home = user_home(&app)?;
    tauri::async_runtime::spawn_blocking(move || {
        let read = {
            let _serialized = crate::native_command_serialization::acquire();
            read_persona_in(&app, &home, &persona)?
        };
        let updated_at = read.get("updatedAt").and_then(Value::as_str).unwrap_or_default().to_string();
        let date = chrono::Utc::now().format("%Y-%m-%d").to_string();
        let done = set_up_desk_using(
            &persona,
            Path::new(&folder),
            TextLanguage::of(language.as_deref()),
            &date,
            &profile.mirror_home,
            &user_home,
            |desk| {
                let _serialized = crate::native_command_serialization::acquire();
                crate::mirror_host_bridge::request_for(&app, &home, SET_PERSONA_DESK_METHOD,
                    json!({ "request": persona_desk_call(&persona, desk, &updated_at) }))
                    .map(|_| ())
                    .map_err(crate::persona_admin::describe_persona_refusal)
            },
        )?;
        let paths = |paths: &[PathBuf]| paths.iter().map(|path| path.to_string_lossy().into_owned()).collect::<Vec<_>>();
        Ok(json!({ "folder": done.folder.to_string_lossy(), "created": paths(&done.created), "leftAlone": paths(&done.left_alone) }))
    })
    .await
    .map_err(|error| format!("The desk's setup stopped: {error}"))?
}

/// C6: the Core's call that records a persona's desk.
pub(crate) const SET_PERSONA_DESK_METHOD: &str = "setPersonaDesk";

/// The Core's refusal to read a persona, in the words of a conversation that was not opened.
pub(crate) fn describe_unread_persona(error: crate::mirror_host::MirrorHostError) -> String {
    match &error {
        crate::mirror_host::MirrorHostError::Rejected { name, reason, .. }
            if name == "PersonaCallRejectedError" && reason == "unknown_persona" => PERSONA_UNKNOWN.to_string(),
        _ => crate::persona_admin::describe_persona_refusal(error),
    }
}

#[cfg(test)]
mod tests {
    use super::*;
    use std::cell::RefCell;

    const DATE: &str = "2026-12-21";

    fn scratch(label: &str) -> PathBuf {
        let unique = std::time::SystemTime::now().duration_since(std::time::UNIX_EPOCH).unwrap().as_nanos();
        let path = std::env::temp_dir().join(format!("persona-desk-{label}-{}-{unique}", std::process::id()));
        fs::create_dir_all(&path).unwrap();
        // The way the code under test reads a path: on Windows `std`'s own canonicalize adds the `\\?\` prefix this strips.
        crate::platform::canonicalize(&path).unwrap()
    }

    /// A person's home with a Mirror home inside it, as on a machine.
    struct Layout {
        user_home: PathBuf,
        mirror_home: PathBuf,
    }

    fn layout(label: &str) -> Layout {
        let user_home = scratch(label);
        let mirror_home = user_home.join(".mirror-minds").join("ana");
        fs::create_dir_all(&mirror_home).unwrap();
        Layout { user_home, mirror_home }
    }

    fn tree(root: &Path) -> Vec<String> {
        fn walk(dir: &Path, root: &Path, found: &mut Vec<String>) {
            for entry in fs::read_dir(dir).unwrap() {
                let path = entry.unwrap().path();
                found.push(path.strip_prefix(root).unwrap().to_string_lossy().into_owned());
                if path.is_dir() && !path.is_symlink() {
                    walk(&path, root, found);
                }
            }
        }
        let mut found = Vec::new();
        walk(root, root, &mut found);
        found.sort();
        found
    }

    #[test]
    fn a_home_with_no_desks_proposes_one_in_mirror_personas_and_writes_nothing() {
        let l = layout("default");
        let before = tree(&l.user_home);
        let plan = plan_desk("coach", None, &[], &l.mirror_home, &l.user_home).unwrap();
        // RS034 CR369: under the home's folder name, so a second Mirror does not propose the same desk.
        assert_eq!(plan, DeskPlan {
            path: l.user_home.join("Mirror Personas").join("ana").join("coach"),
            rule: DeskRule::DefaultRoot,
            existing: GroundExisting::Nothing,
        });
        assert_eq!(tree(&l.user_home), before, "a plan writes nothing");
    }

    #[test]
    fn two_mirrors_with_no_desks_propose_two_desks_for_the_same_persona() {
        let l = layout("two-mirrors");
        let rehearsal = l.user_home.join("Mirror Homes").join("rehearsal");
        fs::create_dir_all(&rehearsal).unwrap();
        let first = plan_desk("coach", None, &[], &l.mirror_home, &l.user_home).unwrap();
        let second = plan_desk("coach", None, &[], &rehearsal, &l.user_home).unwrap();
        assert_eq!(second.path, l.user_home.join("Mirror Personas").join("rehearsal").join("coach"));
        assert_ne!(first.path, second.path);
    }

    #[test]
    fn a_hidden_home_folder_names_a_visible_folder_of_desks() {
        let l = layout("hidden");
        let hidden = l.user_home.join(".ana-mirror");
        fs::create_dir_all(&hidden).unwrap();
        let plan = plan_desk("coach", None, &[], &hidden, &l.user_home).unwrap();
        assert_eq!(plan.path, l.user_home.join("Mirror Personas").join("ana-mirror").join("coach"));
    }

    #[test]
    fn a_desk_beside_the_ones_this_home_records_stays_where_they_are() {
        // The desks set up before RS034 sit in `~/Mirror Personas/<id>`; the next one goes beside them.
        let l = layout("existing");
        let root = l.user_home.join("Mirror Personas");
        fs::create_dir_all(root.join("strategist")).unwrap();
        let plan = plan_desk("coach", None, &[root.join("strategist")], &l.mirror_home, &l.user_home).unwrap();
        assert_eq!((plan.path, plan.rule), (root.join("coach"), DeskRule::SharedRoot));
    }

    #[test]
    fn a_desk_under_the_homes_folder_is_set_up_and_a_refusal_takes_back_what_it_made() {
        let l = layout("nested");
        let folder = l.user_home.join("Mirror Personas").join("ana").join("coach");
        let done = set_up_desk_using("coach", &folder, TextLanguage::English, DATE, &l.mirror_home, &l.user_home, |_| Ok(())).unwrap();
        assert_eq!(done.folder, folder);
        assert_eq!(tree(&folder), vec!["agreements.md", "dossier.md", "journal.md", "work"]);

        let other = layout("nested-refused");
        let refused_folder = other.user_home.join("Mirror Personas").join("ana").join("coach");
        let refused = set_up_desk_using("coach", &refused_folder, TextLanguage::English, DATE, &other.mirror_home, &other.user_home,
            |_| Err("persona_changed".to_string()));
        assert_eq!(refused, Err("persona_changed".to_string()));
        assert!(!other.user_home.join("Mirror Personas").join("ana").exists(), "the home's folder the setup made goes too");
    }

    #[test]
    fn a_desk_is_proposed_beside_the_desks_this_home_records() {
        let l = layout("shared");
        let root = l.user_home.join("Desks");
        fs::create_dir_all(root.join("strategist")).unwrap();
        fs::create_dir_all(root.join("writer")).unwrap();
        let plan = plan_desk("coach", None, &[root.join("strategist"), root.join("writer")], &l.mirror_home, &l.user_home).unwrap();
        assert_eq!((plan.path, plan.rule), (root.join("coach"), DeskRule::SharedRoot));

        // Desks in two folders do not agree on one, so the default is proposed.
        let other = l.user_home.join("Elsewhere").join("writer");
        fs::create_dir_all(&other).unwrap();
        let plan = plan_desk("coach", None, &[root.join("strategist"), other], &l.mirror_home, &l.user_home).unwrap();
        assert_eq!(plan.rule, DeskRule::DefaultRoot);
    }

    #[test]
    fn a_recorded_desk_is_proposed_again_and_what_is_there_is_named() {
        let l = layout("recorded");
        let recorded = l.user_home.join("Desks").join("coach");
        let plan = plan_desk("coach", Some(&recorded), &[], &l.mirror_home, &l.user_home).unwrap();
        assert_eq!((plan.path.clone(), plan.rule, plan.existing), (recorded.clone(), DeskRule::Recorded, GroundExisting::Nothing));
        fs::create_dir_all(&recorded).unwrap();
        fs::write(recorded.join("journal.md"), "kept").unwrap();
        assert_eq!(plan_desk("coach", Some(&recorded), &[], &l.mirror_home, &l.user_home).unwrap().existing, GroundExisting::FolderWithFiles);
    }

    #[test]
    fn a_desk_is_never_planned_inside_the_mirror_home_or_from_a_bad_id() {
        let l = layout("inside");
        let inside = l.mirror_home.join("personas").join("coach");
        let refused = plan_desk("coach", Some(&inside), &[], &l.mirror_home, &l.user_home).unwrap_err();
        assert!(refused.contains("inside your Mirror home"), "{refused}");
        for bad in ["", "..", "Coach", "a/b", "a--b"] {
            assert!(plan_desk(bad, None, &[], &l.mirror_home, &l.user_home).is_err(), "{bad:?}");
        }
        assert!(plan_desk("coach", Some(Path::new("relative/coach")), &[], &l.mirror_home, &l.user_home).is_err());
    }

    #[cfg(unix)]
    #[test]
    fn a_desk_is_never_planned_through_a_link() {
        let l = layout("link");
        let outside = scratch("link-target");
        std::os::unix::fs::symlink(&outside, l.user_home.join("Mirror Personas")).unwrap();
        let refused = plan_desk("coach", None, &[], &l.mirror_home, &l.user_home).unwrap_err();
        assert!(refused.contains("link"), "{refused}");

        // RS034 CR369: nor through a link at the home's own folder of desks.
        let l = layout("link-home");
        let outside = scratch("link-home-target");
        fs::create_dir_all(l.user_home.join("Mirror Personas")).unwrap();
        std::os::unix::fs::symlink(&outside, l.user_home.join("Mirror Personas").join("ana")).unwrap();
        let refused = plan_desk("coach", None, &[], &l.mirror_home, &l.user_home).unwrap_err();
        assert!(refused.contains("link"), "{refused}");
    }

    #[test]
    fn setting_up_makes_the_desk_records_it_and_then_writes_its_starting_entries() {
        let l = layout("setup");
        let folder = l.user_home.join("Mirror Personas").join("coach");
        let order = RefCell::new(Vec::new());
        let done = set_up_desk_using("coach", &folder, TextLanguage::English, DATE, &l.mirror_home, &l.user_home, |path| {
            assert!(path.is_dir(), "the Core is asked to record a folder that exists");
            assert!(tree(path).is_empty(), "and before any starting file is written");
            order.borrow_mut().push(path.to_path_buf());
            Ok(())
        })
        .unwrap();
        assert_eq!(order.into_inner(), vec![folder.clone()]);
        assert_eq!(done.folder, folder);
        assert_eq!(tree(&folder), vec!["agreements.md", "dossier.md", "journal.md", "work"]);
        assert!(done.left_alone.is_empty());
        assert_eq!(done.created.len(), 4);
        assert_eq!(fs::read_to_string(folder.join("journal.md")).unwrap(), "# Journal\n\n- 2026-12-21: The desk was set up.\n");
        assert!(tree(&l.mirror_home).is_empty(), "nothing inside the Mirror home");
    }

    #[test]
    fn a_desk_in_portuguese_has_its_starting_entries_in_portuguese() {
        let l = layout("pt");
        let folder = l.user_home.join("Mirror Personas").join("coach");
        set_up_desk_using("coach", &folder, TextLanguage::BrazilianPortuguese, DATE, &l.mirror_home, &l.user_home, |_| Ok(())).unwrap();
        assert_eq!(fs::read_to_string(folder.join("journal.md")).unwrap(), "# Diário\n\n- 2026-12-21: A mesa foi montada.\n");
        assert_eq!(
            fs::read_to_string(folder.join("agreements.md")).unwrap(),
            "# Acordos\n\nUma linha para cada acordo vigente entre a pessoa e este papel: o acordo, a data em que foi feito e por quê.\n"
        );
        assert_eq!(
            fs::read_to_string(folder.join("dossier.md")).unwrap(),
            "# Dossiê\n\nO que este papel sabe do território da pessoa no seu domínio, mantido atual. Cada item diz de onde veio.\n"
        );
    }

    #[test]
    fn the_starting_entries_are_the_approved_words() {
        let english = starting_entries(TextLanguage::English, DATE);
        assert_eq!(english, vec![
            ("agreements.md", Some("# Agreements\n\nOne line for each standing agreement between the person and this Role: the agreement, the date it was made and why.\n".to_string())),
            ("journal.md", Some("# Journal\n\n- 2026-12-21: The desk was set up.\n".to_string())),
            ("dossier.md", Some("# Dossier\n\nWhat this Role knows of the person's territory in its domain, kept current. Each item says where it came from.\n".to_string())),
            ("work", None),
        ]);
    }

    #[test]
    fn a_folder_with_files_keeps_them_and_says_so() {
        let l = layout("kept");
        let folder = l.user_home.join("Desks").join("coach");
        fs::create_dir_all(folder.join("work")).unwrap();
        fs::write(folder.join("agreements.md"), "my own\n").unwrap();
        let done = set_up_desk_using("coach", &folder, TextLanguage::English, DATE, &l.mirror_home, &l.user_home, |_| Ok(())).unwrap();
        assert_eq!(fs::read_to_string(folder.join("agreements.md")).unwrap(), "my own\n");
        assert_eq!(done.left_alone, vec![folder.join("agreements.md"), folder.join("work")]);
        assert_eq!(done.created, vec![folder.join("journal.md"), folder.join("dossier.md")]);
    }

    #[test]
    fn a_refused_record_removes_the_empty_folder_the_setup_made_and_leaves_one_that_was_there() {
        let l = layout("refused");
        let made = l.user_home.join("Mirror Personas").join("coach");
        let refused = set_up_desk_using("coach", &made, TextLanguage::English, DATE, &l.mirror_home, &l.user_home,
            |_| Err("persona_changed".to_string()));
        assert_eq!(refused, Err("persona_changed".to_string()));
        assert!(!made.exists(), "the folder the setup made is gone");
        assert!(!l.user_home.join("Mirror Personas").exists(), "and the root it made too");

        let there = l.user_home.join("Desks").join("coach");
        fs::create_dir_all(&there).unwrap();
        assert!(set_up_desk_using("coach", &there, TextLanguage::English, DATE, &l.mirror_home, &l.user_home,
            |_| Err("persona_changed".to_string())).is_err());
        assert!(there.is_dir(), "a folder that was there stays");
        assert!(tree(&there).is_empty(), "and gets nothing");
    }

    #[test]
    fn a_desk_is_never_set_up_inside_the_mirror_home_or_at_a_relative_path() {
        let l = layout("never");
        let asked = RefCell::new(false);
        for folder in [l.mirror_home.join("personas").join("coach"), l.mirror_home.clone(), PathBuf::from("relative/coach")] {
            assert!(set_up_desk_using("coach", &folder, TextLanguage::English, DATE, &l.mirror_home, &l.user_home,
                |_| { *asked.borrow_mut() = true; Ok(()) }).is_err(), "{folder:?}");
        }
        assert!(!*asked.borrow(), "the Core is never asked");
        assert!(tree(&l.mirror_home).is_empty());
    }

    #[test]
    fn a_journey_is_prepared_by_doing_nothing() {
        assert_eq!(prepare_subject_using("mirror-desktop", |_| panic!("a Journey reads no persona")), Ok(()));
    }

    #[test]
    fn a_persona_is_read_before_its_conversation_and_no_desk_is_made_for_it() {
        let key = persona_subject_key("coach").unwrap();
        let read = RefCell::new(Vec::new());
        assert_eq!(prepare_subject_using(&key, |persona| {
            read.borrow_mut().push(persona.to_string());
            Ok(json!({"id": "coach", "prompt": "p", "updatedAt": "t"}))
        }), Ok(()));
        assert_eq!(read.into_inner(), vec!["coach"]);
        assert_eq!(prepare_subject_using(&key, |_| Err(PERSONA_UNKNOWN.to_string())), Err(PERSONA_UNKNOWN.to_string()));
        assert_eq!(prepare_subject_using(&key, |_| Ok(json!({"id": "writer"}))), Err(PERSONA_UNKNOWN.to_string()));
        assert!(prepare_subject_using(crate::conversation_subject::PERSONA_SUBJECT_PREFIX, |_| panic!("read")).is_err());
    }

    #[test]
    fn a_journey_turn_reads_no_persona_and_has_no_desk() {
        let l = layout("journey");
        assert_eq!(desk_workspace("mirror-desktop", &l.mirror_home, |_| panic!("a Journey reads no persona")), Ok(None));
    }

    #[test]
    fn a_persona_turn_works_at_its_recorded_desk() {
        let l = layout("turn");
        let desk = l.user_home.join("Desks").join("coach");
        fs::create_dir_all(&desk).unwrap();
        let key = persona_subject_key("coach").unwrap();
        let workspace = desk_workspace(&key, &l.mirror_home, |_| Ok(json!({"id": "coach", "name": "Coach", "deskPath": desk.to_string_lossy()}))).unwrap();
        assert_eq!(workspace, Some(JourneyWorkspace { path: desk, note: None }));
    }

    #[test]
    fn a_persona_with_no_desk_or_a_desk_that_is_gone_runs_no_turn_and_makes_nothing() {
        let l = layout("gone");
        let key = persona_subject_key("coach").unwrap();
        let before = tree(&l.user_home);
        let none = desk_workspace(&key, &l.mirror_home, |_| Ok(json!({"id": "coach", "name": "Coach", "deskPath": null}))).unwrap_err();
        assert_eq!(none, "Coach has no desk yet, so this turn did not run. Open Coach in Personas and set up its desk.");

        let gone = l.user_home.join("Desks").join("coach");
        let refused = desk_workspace(&key, &l.mirror_home, |_| Ok(json!({"id": "coach", "name": "Coach", "deskPath": gone.to_string_lossy()}))).unwrap_err();
        assert_eq!(refused, format!("Coach's desk at {} is not there, so this turn did not run. Set up the desk again to make it.", gone.display()));

        let unnamed = desk_workspace(&key, &l.mirror_home, |_| Ok(json!({"id": "coach"}))).unwrap_err();
        assert!(unnamed.starts_with("coach has no desk yet"), "{unnamed}");
        assert_eq!(desk_workspace(&key, &l.mirror_home, |_| Ok(json!({"id": "writer"}))), Err(PERSONA_UNKNOWN.to_string()));
        assert_eq!(tree(&l.user_home), before, "nothing was made");
    }

    #[test]
    fn a_desk_recorded_inside_the_home_is_not_worked_at() {
        let l = layout("inside-turn");
        let inside = l.mirror_home.join("personas").join("coach");
        fs::create_dir_all(&inside).unwrap();
        let key = persona_subject_key("coach").unwrap();
        assert!(desk_workspace(&key, &l.mirror_home, |_| Ok(json!({"id": "coach", "deskPath": inside.to_string_lossy()}))).is_err());
    }

    #[test]
    fn the_cores_unknown_persona_reads_as_a_conversation_not_opened() {
        let refusal = crate::mirror_host::MirrorHostError::Rejected {
            name: "PersonaCallRejectedError".to_string(), reason: "unknown_persona".to_string(), message: String::new(),
        };
        assert_eq!(describe_unread_persona(refusal), PERSONA_UNKNOWN);
    }

    #[test]
    fn the_other_desks_are_the_listed_ones_of_other_personas() {
        let listed = json!([
            {"id": "coach", "deskPath": "/d/coach"},
            {"id": "writer", "deskPath": "/d/writer"},
            {"id": "teacher", "deskPath": null},
            {"id": "doctor"},
            {"id": "thinker", "deskPath": ""},
        ]);
        assert_eq!(other_desks(&listed, "coach"), vec![PathBuf::from("/d/writer")]);
        assert!(other_desks(&json!(null), "coach").is_empty());
    }

    #[test]
    fn the_record_names_the_persona_its_desk_and_the_reading() {
        assert_eq!(persona_desk_call("coach", Path::new("/d/coach"), "t1"),
            json!({"persona": "coach", "deskPath": "/d/coach", "expectedUpdatedAt": "t1"}));
        assert_eq!(SET_PERSONA_DESK_METHOD, "setPersonaDesk");
        let plan = DeskPlan { path: PathBuf::from("/d/coach"), rule: DeskRule::SharedRoot, existing: GroundExisting::Nothing };
        assert_eq!(plan_transport(&plan), json!({"path": "/d/coach", "rule": "shared_root", "existing": "nothing"}));
    }

    /// Against the real Core (C1 to C3): `MIRROR_HOST_RUNTIME=<runtime> cargo test -- --ignored real_host_prepares`.
    /// DS-002 made no desk here; the home gets nothing for a persona's conversation.
    #[test]
    #[ignore]
    fn real_host_prepares_a_known_persona_and_refuses_an_unknown_one() {
        use crate::mirror_home::MarkedHome;
        use crate::mirror_host::{MirrorHost, MirrorHostConfig};
        let runtime = PathBuf::from(std::env::var("MIRROR_HOST_RUNTIME").expect("MIRROR_HOST_RUNTIME"));
        let parent = scratch("real-host");
        let mut host = MirrorHost::new(MirrorHostConfig::for_runtime(runtime));
        host.request("createMarkedHome", json!({"request": {"homePath": parent.join("ana"), "userName": "ana"}})).unwrap();
        let home = MarkedHome::open(&parent.join("ana")).unwrap();
        let before = tree(&home.home_path);
        let mut prepare = |persona: &str| {
            let key = persona_subject_key(persona).unwrap();
            prepare_subject_using(&key, |persona| host.request_for_home(&home, "readPersona",
                json!({"request": crate::persona_admin::persona_read_call(persona).unwrap()})).map_err(describe_unread_persona))
        };
        assert_eq!(prepare("nobody-here"), Err(PERSONA_UNKNOWN.to_string()));
        assert_eq!(prepare("coach"), Ok(()));
        assert_eq!(tree(&home.home_path), before, "no desk inside the home");
        let _ = fs::remove_dir_all(&parent);
    }

    /// TS-3 against the real Core (C6, CR239): a desk is recorded, read back by `readPersona` and
    /// `listPersonas`, taken by one persona only, and refused where the Core's rules say.
    #[test]
    #[ignore]
    fn real_host_records_a_desk_and_refuses_the_ones_it_must() {
        use crate::mirror_home::MarkedHome;
        use crate::mirror_host::{MirrorHost, MirrorHostConfig};
        let runtime = PathBuf::from(std::env::var("MIRROR_HOST_RUNTIME").expect("MIRROR_HOST_RUNTIME"));
        let parent = scratch("real-desk");
        let mut host = MirrorHost::new(MirrorHostConfig::for_runtime(runtime));
        host.request("createMarkedHome", json!({"request": {"homePath": parent.join("ana"), "userName": "ana"}})).unwrap();
        let home = MarkedHome::open(&parent.join("ana")).unwrap();
        let user_home = parent.join("user");
        let desks = parent.join("desks");
        fs::create_dir_all(&desks).unwrap();
        let mut read = |host: &mut MirrorHost, persona: &str| {
            host.request_for_home(&home, "readPersona", json!({"request": crate::persona_admin::persona_read_call(persona).unwrap()})).unwrap()
        };
        let list = |host: &mut MirrorHost| host.request_for_home(&home, "listPersonas", json!({"request": {}})).unwrap();
        let reason = |error: crate::mirror_host::MirrorHostError| match error {
            crate::mirror_host::MirrorHostError::Rejected { reason, .. } => reason,
            other => panic!("not a refusal: {other:?}"),
        };

        assert_eq!(read(&mut host, "coach")["deskPath"], Value::Null);
        assert!(list(&mut host).as_array().unwrap().iter().all(|entry| entry["deskPath"].is_null()));

        // Set up through the app's own function, recording through the real Core.
        let desk = desks.join("coach");
        let updated = read(&mut host, "coach")["updatedAt"].as_str().unwrap().to_string();
        let done = set_up_desk_using("coach", &desk, TextLanguage::English, "2026-12-21", &home.home_path, &user_home, |folder| {
            host.request_for_home(&home, SET_PERSONA_DESK_METHOD, json!({"request": persona_desk_call("coach", folder, &updated)}))
                .map(|_| ()).map_err(crate::persona_admin::describe_persona_refusal)
        }).unwrap();
        assert_eq!(done.created.len(), 4);
        let recorded = PathBuf::from(read(&mut host, "coach")["deskPath"].as_str().unwrap());
        assert_eq!(crate::platform::canonicalize(&recorded).unwrap(), crate::platform::canonicalize(&desk).unwrap());
        let listed = list(&mut host);
        let coach = listed.as_array().unwrap().iter().find(|entry| entry["id"] == "coach").unwrap();
        assert_eq!(coach["deskPath"], read(&mut host, "coach")["deskPath"]);
        assert_eq!(other_desks(&listed, "strategist"), vec![recorded.clone()]);

        // A turn prepares the persona now, and the desk is where it runs.
        let key = persona_subject_key("coach").unwrap();
        assert_eq!(prepare_subject_using(&key, |persona| host.request_for_home(&home, "readPersona",
            json!({"request": crate::persona_admin::persona_read_call(persona).unwrap()})).map_err(describe_unread_persona)), Ok(()));

        // Refusals, in the Core's own reasons; none writes.
        let before = read(&mut host, "strategist");
        let at = |host: &mut MirrorHost, path: &Path| host.request_for_home(&home, SET_PERSONA_DESK_METHOD,
            json!({"request": persona_desk_call("strategist", path, before["updatedAt"].as_str().unwrap())}));
        assert_eq!(reason(at(&mut host, &desk).unwrap_err()), "desk_taken");
        assert_eq!(reason(at(&mut host, &home.home_path).unwrap_err()), "desk_in_mirror_home");
        assert_eq!(reason(at(&mut host, &desks.join("missing")).unwrap_err()), "invalid_desk_path");
        assert_eq!(reason(at(&mut host, Path::new("relative/desk")).unwrap_err()), "invalid_desk_path");
        let stale = host.request_for_home(&home, SET_PERSONA_DESK_METHOD,
            json!({"request": persona_desk_call("strategist", &desks, "2000-01-01T00:00:00.000Z")})).unwrap_err();
        assert_eq!(reason(stale), "persona_changed");
        assert_eq!(read(&mut host, "strategist"), before, "a refusal writes nothing");
        let _ = fs::remove_dir_all(&parent);
    }

    /// US-1: a folder the person chooses is judged by the same rules, and says it was chosen.
    #[test]
    fn a_chosen_folder_is_planned_by_the_same_rules_and_named_chosen() {
        let l = layout("chosen");
        let folder = l.user_home.join("Elsewhere").join("coach-office");
        let plan = plan_chosen_desk("coach", &folder, &l.mirror_home).unwrap();
        assert_eq!((plan.path.clone(), plan.rule, plan.existing), (folder.clone(), DeskRule::Chosen, GroundExisting::Nothing));
        assert_eq!(plan_transport(&plan)["rule"], json!("chosen"));
        fs::create_dir_all(&folder).unwrap();
        fs::write(folder.join("notes.md"), "mine").unwrap();
        assert_eq!(plan_chosen_desk("coach", &folder, &l.mirror_home).unwrap().existing, GroundExisting::FolderWithFiles);
        assert!(plan_chosen_desk("coach", &l.mirror_home.join("inside"), &l.mirror_home).is_err());
        assert!(plan_chosen_desk("coach", Path::new("relative/desk"), &l.mirror_home).is_err());
        assert!(plan_chosen_desk("../coach", &folder, &l.mirror_home).is_err());
    }

    /// US-1: what the surface decides on. A desk the Core records and the disk has is ready; one it records
    /// and the disk lacks is gone, and says where it was; none is none.
    #[test]
    fn a_persona_desk_is_none_ready_or_gone() {
        let l = layout("state");
        let there = l.user_home.join("desks").join("coach");
        fs::create_dir_all(&there).unwrap();
        assert_eq!(desk_state(None, &l.mirror_home), json!({"state": "none"}));
        assert_eq!(desk_state(Some(&there), &l.mirror_home), json!({"state": "ready", "desk": there.to_string_lossy()}));
        let lost = l.user_home.join("desks").join("lost");
        assert_eq!(desk_state(Some(&lost), &l.mirror_home), json!({"state": "gone", "desk": lost.to_string_lossy()}));
        let inside = l.mirror_home.join("coach");
        fs::create_dir_all(&inside).unwrap();
        assert_eq!(desk_state(Some(&inside), &l.mirror_home)["state"], json!("gone"), "a desk inside the home is not a desk");
    }

    /// US-2 against the real Core (CR238, CR239): a persona with a desk and a briefing is deleted. The preview
    /// counts the briefing, the deletion takes it and the recorded path, and the folder stays with its files.
    #[test]
    #[ignore]
    fn real_host_deletes_a_persona_and_leaves_its_desk() {
        use crate::mirror_home::MarkedHome;
        use crate::mirror_host::{MirrorHost, MirrorHostConfig};
        let runtime = PathBuf::from(std::env::var("MIRROR_HOST_RUNTIME").expect("MIRROR_HOST_RUNTIME"));
        let parent = scratch("real-delete");
        let mut host = MirrorHost::new(MirrorHostConfig::for_runtime(runtime));
        host.request("createMarkedHome", json!({"request": {"homePath": parent.join("ana"), "userName": "ana"}})).unwrap();
        let home = MarkedHome::open(&parent.join("ana")).unwrap();
        let user_home = parent.join("user");
        let desk = parent.join("desks").join("gardener");
        fs::create_dir_all(parent.join("desks")).unwrap();
        host.request_for_home(&home, "createPersona", json!({"request": {"persona": "gardener", "name": "Gardener", "prompt": "# Gardener"}})).unwrap();
        let updated = host.request_for_home(&home, "readPersona", json!({"request": {"persona": "gardener"}})).unwrap()["updatedAt"].as_str().unwrap().to_string();
        set_up_desk_using("gardener", &desk, TextLanguage::English, "2026-12-21", &home.home_path, &user_home, |folder| {
            host.request_for_home(&home, SET_PERSONA_DESK_METHOD, json!({"request": persona_desk_call("gardener", folder, &updated)}))
                .map(|_| ()).map_err(crate::persona_admin::describe_persona_refusal)
        }).unwrap();
        host.request_for_home(&home, "writePersonaBriefing", json!({"request": {"persona": "gardener", "content": "## Language\n\nx", "expectedUpdatedAt": null}})).unwrap();
        fs::write(desk.join("work").join("plan.md"), "the gardener's own work").unwrap();

        let preview = host.request_for_home(&home, "previewPersonaDeletion", json!({"request": {"persona": "gardener"}})).unwrap();
        assert_eq!(preview["deleted"]["persona_briefings"], json!(1));
        let digest = preview["digest"].as_str().unwrap();
        host.request_for_home(&home, "deletePersona", json!({"request": crate::persona_admin::persona_deletion_call("gardener", digest).unwrap()})).unwrap();

        assert!(desk.join("agreements.md").is_file() && desk.join("work").join("plan.md").is_file(), "the desk stays on disk");
        let after = host.request_for_home(&home, "readPersonaBriefing", json!({"request": {"persona": "gardener"}})).unwrap_err();
        match after {
            crate::mirror_host::MirrorHostError::Rejected { reason, .. } => assert_eq!(reason, "unknown_persona"),
            other => panic!("not a refusal: {other:?}"),
        }
        let _ = fs::remove_dir_all(&parent);
    }

    /// TS-6: DS-001's desk inside the Mirror home is gone, and nothing makes a desk on a turn.
    #[test]
    fn no_desk_is_made_inside_the_home_any_more() {
        let source = include_str!("persona_desk.rs");
        let production = &source[..source.find("#[cfg(test)]").unwrap()];
        for gone in [concat!("DESKS_", "FOLDER"), concat!("fn ensure", "_desk"), concat!("\"per", "sonas\"")] {
            assert!(!production.contains(gone), "{gone} is still here");
        }
    }

    /// CV-015.DS-004.TS-1: a desk with its journal, made in a scratch home.
    fn desk_with(label: &str, journal: Option<&[u8]>) -> (Layout, PathBuf) {
        let layout = layout(label);
        let desk = layout.user_home.join("Mirror Personas").join("strategist");
        fs::create_dir_all(&desk).unwrap();
        if let Some(bytes) = journal {
            fs::write(desk.join(JOURNAL_FILE), bytes).unwrap();
        }
        (layout, desk)
    }

    #[test]
    fn the_journal_is_read_from_the_recorded_desk_with_when_it_changed() {
        let (layout, desk) = desk_with("journal-read", Some("# Diário\n\n- 2026-12-22: A mesa foi montada.\n".as_bytes()));
        let answer = journal_answer(Some(&desk), &layout.mirror_home);
        assert_eq!(answer["state"], "read");
        assert_eq!(answer["desk"], desk.to_string_lossy().as_ref());
        assert_eq!(answer["document"]["status"], "ready");
        assert_eq!(answer["document"]["previewKind"], "markdown");
        assert_eq!(answer["document"]["content"], "# Diário\n\n- 2026-12-22: A mesa foi montada.\n");
        assert!(answer["document"]["modifiedAt"].as_u64().unwrap() > 0);
        let _ = fs::remove_dir_all(&layout.user_home);
    }

    #[test]
    fn no_desk_a_gone_desk_and_a_desk_without_its_journal_are_each_said_and_nothing_is_made() {
        let (layout, desk) = desk_with("journal-states", None);
        assert_eq!(journal_answer(None, &layout.mirror_home), json!({"state": "none"}));
        let before = tree(&layout.user_home);
        assert_eq!(journal_answer(Some(&desk), &layout.mirror_home), json!({"state": "missing", "desk": desk.to_string_lossy()}));
        let gone = layout.user_home.join("Mirror Personas").join("coach");
        assert_eq!(journal_answer(Some(&gone), &layout.mirror_home), json!({"state": "gone", "desk": gone.to_string_lossy()}));
        let inside = layout.mirror_home.join("desk");
        fs::create_dir_all(&inside).unwrap();
        assert_eq!(journal_answer(Some(&inside), &layout.mirror_home)["state"], "gone", "a desk is never inside the Mirror home");
        fs::remove_dir_all(&inside).unwrap();
        assert_eq!(tree(&layout.user_home), before, "reading made nothing");
        let _ = fs::remove_dir_all(&layout.user_home);
    }

    #[test]
    fn an_oversized_or_unreadable_journal_is_refused_as_the_bounded_read_refuses_it() {
        let (layout, desk) = desk_with("journal-oversized", Some(&vec![b'a'; 1024 * 1024 + 1]));
        let answer = journal_answer(Some(&desk), &layout.mirror_home);
        assert_eq!((answer["state"].as_str(), answer["document"]["status"].as_str(), answer["document"]["reason"].as_str()),
            (Some("read"), Some("unavailable"), Some("oversized")));
        fs::write(desk.join(JOURNAL_FILE), [0xff, 0xfe, 0x00, 0x41]).unwrap();
        assert_eq!(journal_answer(Some(&desk), &layout.mirror_home)["document"]["reason"], "invalid_utf8");
        let _ = fs::remove_dir_all(&layout.user_home);
    }

    #[cfg(unix)]
    #[test]
    fn a_journal_that_links_out_of_the_desk_is_not_read() {
        let (layout, desk) = desk_with("journal-link", None);
        let outside = layout.user_home.join("secret.md");
        fs::write(&outside, "not the persona's").unwrap();
        std::os::unix::fs::symlink(&outside, desk.join(JOURNAL_FILE)).unwrap();
        let answer = journal_answer(Some(&desk), &layout.mirror_home);
        assert_eq!(answer["state"], "unreadable");
        assert!(answer.get("document").is_none());
        assert!(!answer.to_string().contains("not the persona's"));
        let _ = fs::remove_dir_all(&layout.user_home);
    }

    #[test]
    fn only_a_desk_that_is_there_is_opened() {
        let (layout, desk) = desk_with("desk-open", None);
        assert_eq!(desk_to_open(Some(&desk), &layout.mirror_home, "Strategist").unwrap(), desk);
        assert_eq!(desk_to_open(None, &layout.mirror_home, "Strategist").unwrap_err(), "Strategist has no desk yet.");
        let gone = layout.user_home.join("nowhere");
        assert_eq!(desk_to_open(Some(&gone), &layout.mirror_home, "Strategist").unwrap_err(),
            format!("Strategist's desk at {} is not there.", gone.display()));
        let _ = fs::remove_dir_all(&layout.user_home);
    }

    /// CV-015.DS-004.TS-1, revised: the Desk is the Field rooted at the desk the Core recorded.
    fn strategist_at(desk: Option<&Path>) -> Value {
        json!({"id": "strategist", "name": "Strategist", "deskPath": desk.map(|desk| desk.to_string_lossy().into_owned())})
    }

    #[test]
    fn a_persona_field_starts_at_its_recorded_desk_and_a_journey_reads_no_persona() {
        let (layout, desk) = desk_with("field-root", None);
        let key = persona_subject_key("strategist").unwrap();
        assert_eq!(desk_root("mirror-desktop", &layout.mirror_home, |_| panic!("a Journey reads no persona")), Ok(None));
        assert_eq!(desk_root(&key, &layout.mirror_home, |_| Ok(strategist_at(Some(&desk)))), Ok(Some(desk.clone())));
        let before = tree(&layout.user_home);
        assert_eq!(desk_root(&key, &layout.mirror_home, |_| Ok(strategist_at(None))).unwrap_err(), "Strategist has no desk yet.");
        let gone = layout.user_home.join("nowhere");
        assert_eq!(desk_root(&key, &layout.mirror_home, |_| Ok(strategist_at(Some(&gone)))).unwrap_err(),
            format!("Strategist's desk at {} is not there.", gone.display()));
        let inside = layout.mirror_home.join("desk");
        fs::create_dir_all(&inside).unwrap();
        assert!(desk_root(&key, &layout.mirror_home, |_| Ok(strategist_at(Some(&inside)))).is_err(), "a desk is never inside the Mirror home");
        fs::remove_dir_all(&inside).unwrap();
        assert_eq!(desk_root(&key, &layout.mirror_home, |_| Ok(json!({"id": "writer"}))), Err(PERSONA_UNKNOWN.to_string()));
        assert_eq!(tree(&layout.user_home), before, "resolving made nothing");
        let _ = fs::remove_dir_all(&layout.user_home);
    }

    #[test]
    fn the_desk_is_listed_and_read_through_the_fields_own_bounded_reads() {
        let (layout, desk) = desk_with("field-list", Some(b"# Journal\n"));
        fs::create_dir_all(desk.join("work")).unwrap();
        fs::write(desk.join("work").join("plano.md"), "# Plano\n").unwrap();
        fs::write(layout.user_home.join("secret.md"), "not the persona's").unwrap();
        let key = persona_subject_key("strategist").unwrap();
        let root = desk_root(&key, &layout.mirror_home, |_| Ok(strategist_at(Some(&desk)))).unwrap().unwrap();
        let listed = crate::list_journey_documentation_at(&root, None).unwrap();
        let names: Vec<&str> = listed.items.iter().map(|item| item.name.as_str()).collect();
        assert!(names.contains(&"journal.md") && names.contains(&"work"), "{names:?}");
        assert_eq!(crate::read_journey_document_at(&root, "work/plano.md").unwrap().content.as_deref(), Some("# Plano\n"));
        assert!(crate::read_journey_document_at(&root, "../secret.md").is_err(), "nothing outside the desk is read");
        let _ = fs::remove_dir_all(&layout.user_home);
    }

    #[test]
    fn the_journal_is_reached_by_the_persona_id_alone_and_no_view_opens_the_desk() {
        let source = include_str!("persona_desk.rs");
        let production = &source[..source.find("#[cfg(test)]").unwrap()];
        assert!(production.contains("pub(crate) fn read_persona_journal(app: AppHandle, persona: String) -> Result<Value, String>"));
        // CV-015.DS-004, revised (D9): the header's folder link opens the desk, so no command of its own does.
        assert!(!production.contains(concat!("fn open_persona", "_desk(")));
        let main = include_str!("main.rs");
        assert!(main.contains("persona_desk::read_persona_journal,") && !main.contains(concat!("persona_desk::open_persona", "_desk,")));
    }

    #[test]
    fn rs045_cr425_the_desks_icon_is_offered_and_taken_as_the_persona_image_leaving_the_desk_as_it_was() {
        let (layout, desk) = desk_with("desk-icon", None);
        let state = layout.user_home.join("app-state");
        assert_eq!(desk_icon_at(None, &layout.mirror_home), None, "no desk, nothing offered");
        assert_eq!(desk_icon_at(Some(&desk), &layout.mirror_home), None, "no icon.png, nothing offered");
        assert!(take_desk_icon_at(Some(&desk), &layout.mirror_home, &state, "strategist").is_err());
        assert!(!crate::journey_appearance::has_persona_image_at(&state, "strategist"));

        let icon = desk.join(DESK_ICON_FILE);
        image::RgbaImage::from_pixel(1024, 1024, image::Rgba([30, 60, 90, 255])).save(&icon).unwrap();
        assert_eq!(desk_icon_at(Some(&desk), &layout.mirror_home), Some(icon.clone()));
        let before = fs::read(&icon).unwrap();
        let image = take_desk_icon_at(Some(&desk), &layout.mirror_home, &state, "strategist").unwrap();
        assert!(image.starts_with("data:image/png;base64,"), "the same normalized image an imported file gives");
        assert!(crate::journey_appearance::has_persona_image_at(&state, "strategist"));
        assert_eq!(fs::read(&icon).unwrap(), before, "the desk's file is left as it was");

        let gone = layout.user_home.join("nowhere");
        assert_eq!(desk_icon_at(Some(&gone), &layout.mirror_home), None, "a desk that is gone offers nothing");
        #[cfg(unix)]
        {
            let elsewhere = layout.user_home.join("elsewhere.png");
            fs::rename(&icon, &elsewhere).unwrap();
            std::os::unix::fs::symlink(&elsewhere, &icon).unwrap();
            assert_eq!(desk_icon_at(Some(&desk), &layout.mirror_home), None, "a link named icon.png is not offered");
            assert!(take_desk_icon_at(Some(&desk), &layout.mirror_home, &state, "strategist").is_err());
        }
        let _ = fs::remove_dir_all(&layout.user_home);
    }

    #[test]
    fn rs045_cr425_the_desks_icon_is_reached_by_the_persona_id_alone() {
        let source = include_str!("persona_desk.rs");
        let production = &source[..source.find("#[cfg(test)]").unwrap()];
        assert!(production.contains("pub(crate) fn persona_desk_icon(app: AppHandle, persona: String) -> Result<bool, String>"));
        assert!(production.contains("pub(crate) fn use_persona_desk_icon(app: AppHandle, persona: String) -> Result<String, String>"));
        let main = include_str!("main.rs");
        assert!(main.contains("persona_desk::persona_desk_icon,") && main.contains("persona_desk::use_persona_desk_icon,"));
    }

    #[test]
    fn rs045_cr419_the_desks_canvas_is_read_as_a_journeys_and_absent_when_undrawn() {
        let (layout, desk) = desk_with("desk-canvas", None);
        assert_eq!(desk_canvas_answer(None, &layout.mirror_home), json!({"state": "none"}));
        let gone = layout.user_home.join("nowhere");
        assert_eq!(desk_canvas_answer(Some(&gone), &layout.mirror_home)["state"], "gone");

        let undrawn = desk_canvas_answer(Some(&desk), &layout.mirror_home);
        assert_eq!(undrawn["state"], "read");
        assert_eq!(undrawn["canvas"]["status"], "undrawn", "a desk with no project has no canvas: {undrawn}");

        fs::write(desk.join("canvas.md"), "# Projects\n").unwrap();
        let markdown = desk_canvas_answer(Some(&desk), &layout.mirror_home);
        assert_eq!(markdown["canvas"]["status"], "drawn");
        assert_eq!(markdown["canvas"]["relativePath"], "canvas.md");
        fs::write(desk.join("canvas.html"), "<h1>Projects</h1>").unwrap();
        let html = desk_canvas_answer(Some(&desk), &layout.mirror_home);
        assert_eq!(html["canvas"]["relativePath"], "canvas.html", "the HTML canvas is drawn in place of the Markdown one");
        assert_eq!(html["canvas"]["content"], "<h1>Projects</h1>");
        #[cfg(unix)]
        {
            let elsewhere = layout.user_home.join("elsewhere.html");
            fs::rename(desk.join("canvas.html"), &elsewhere).unwrap();
            std::os::unix::fs::symlink(&elsewhere, desk.join("canvas.html")).unwrap();
            let link = desk_canvas_answer(Some(&desk), &layout.mirror_home);
            assert_eq!(link["canvas"]["status"], "unavailable");
            assert_eq!(link["canvas"]["reason"], "symlink");
        }
        let _ = fs::remove_dir_all(&layout.user_home);
    }

    #[test]
    fn rs045_cr419_the_desks_canvas_is_reached_by_the_persona_id_alone_and_the_journeys_stays_its_own() {
        let source = include_str!("persona_desk.rs");
        let production = &source[..source.find("#[cfg(test)]").unwrap()];
        assert!(production.contains("pub(crate) fn read_persona_desk_canvas(app: AppHandle, persona: String) -> Result<Value, String>"));
        assert!(production.contains("crate::read_journey_canvas_at(&folder)"), "the same reader as a Journey's canvas");
        let main = include_str!("main.rs");
        assert!(main.contains("persona_desk::read_persona_desk_canvas,"));
    }
}
