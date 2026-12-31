//! CV-021.DS-004: what the Mirror Pocket shows of a subject's Conversation, read by the Door
//! straight from the files the window reads, never asked of the window.
//!
//! The window projects the Pi transcript in the frontend (`projectPiBackedConversationSurface`).
//! The phone keeps less of it: every request and each turn's final answer, never a note the agent
//! left on the way, a tool call or a thought (the Navigator, 2026-12-31). So this reader applies
//! only the rules that change which of those are read: a correction is not a request, an entry
//! without text is not shown, and an empty request does not split a turn. The answer goes out as Pi
//! wrote it; the phone cleans it with the window's own `normalizePiResponse`.
//!
//! Both sides run the same table of cases, `src/domain/pocketConversation.cases.json`, so a rule
//! changed on one side breaks the other's test. A turn that did not finish is told apart by
//! different evidence on each side (the window by a failed turn record, this reader by how Pi
//! stopped), so it is the one rule tested here alone.

use serde::{Deserialize, Serialize};
use serde_json::Value;
use std::collections::{HashMap, HashSet};
use std::path::Path;

pub(crate) const PAGE_DEFAULT: usize = 30;
pub(crate) const PAGE_MAX: usize = 100;
const CURSOR_MAX_CHARS: usize = 160;
/// The window's own bound on a stored projection (`load_dedicated_journey_conversation`).
const PROJECTION_MAX_BYTES: u64 = 128 * 1024 * 1024;

/// One entry of the active branch, as the window's inspection hands it over.
#[derive(Clone, Debug, Default, Deserialize)]
#[serde(rename_all = "camelCase")]
pub(crate) struct TranscriptLine {
    #[serde(rename = "entryId")]
    pub id: String,
    pub role: String,
    #[serde(rename = "visibleText")]
    pub text: String,
    pub timestamp: String,
    #[serde(default)]
    pub stop_reason: Option<String>,
    /// On a request, the persona its Mirror context named.
    #[serde(default, rename = "mirrorPersona")]
    pub persona: Option<String>,
    /// On a request, how many files it sent.
    #[serde(default)]
    pub attachments: usize,
}

/// One entry the phone shows: a request, a final answer, or the place of a turn that did not finish.
#[derive(Clone, Debug, PartialEq, Eq, Serialize)]
#[serde(rename_all = "camelCase")]
pub(crate) struct PocketEntry {
    pub id: String,
    pub role: &'static str,
    pub text: String,
    pub created_at: String,
    #[serde(skip_serializing_if = "Option::is_none")]
    pub persona: Option<String>,
    #[serde(skip_serializing_if = "is_zero")]
    pub attachments: usize,
    /// A chapter of the Conversation closed just before this entry.
    #[serde(skip_serializing_if = "std::ops::Not::not")]
    pub chapter: bool,
    #[serde(skip_serializing_if = "std::ops::Not::not")]
    pub unfinished: bool,
}

fn is_zero(count: &usize) -> bool {
    *count == 0
}

/// What a request opened, gathered until the next request closes it.
#[derive(Default)]
struct Run<'a> {
    request: Option<&'a TranscriptLine>,
    persona: Option<String>,
    answer: Option<&'a TranscriptLine>,
    /// How Pi stopped the run's last answer entry, text or not; `None` while it has none.
    last_stop: Option<Option<&'a str>>,
    chapter: bool,
}

impl Run<'_> {
    /// Pi records `stop` or `length` on an answer that ended the turn. An entry without the field
    /// is trusted as finished, so an older session is not shown as a list of broken turns.
    fn finished(&self) -> bool {
        matches!(self.last_stop, Some(None | Some("stop" | "length")))
    }
}

fn close_run(run: Run, shown: &mut Vec<PocketEntry>, running: bool) {
    if run.request.is_none() && run.last_stop.is_none() {
        return;
    }
    if run.finished() {
        if let Some(answer) = run.answer {
            shown.push(PocketEntry {
                id: answer.id.clone(),
                role: "assistant",
                text: answer.text.clone(),
                created_at: answer.timestamp.clone(),
                persona: run.persona,
                attachments: 0,
                chapter: run.chapter,
                unfinished: false,
            });
        }
        return;
    }
    // A turn still running is the computer's to show; the phone says it runs.
    if running {
        return;
    }
    let anchor = run.request.or(run.answer);
    shown.push(PocketEntry {
        id: format!("{}~unfinished", anchor.map(|line| line.id.as_str()).unwrap_or("start")),
        role: "assistant",
        text: String::new(),
        created_at: run.answer.or(run.request).map(|line| line.timestamp.clone()).unwrap_or_default(),
        persona: None,
        attachments: 0,
        chapter: run.chapter,
        unfinished: true,
    });
}

/// The phone's entries, oldest first. `running` says the last turn is still running.
pub(crate) fn pocket_entries(
    lines: &[TranscriptLine],
    corrections: &HashSet<String>,
    chapter_starts: &HashSet<String>,
    running: bool,
) -> Vec<PocketEntry> {
    let mut shown = Vec::new();
    let mut pending_chapter = false;
    let mut run = Run::default();
    for line in lines {
        if chapter_starts.contains(&line.id) {
            pending_chapter = true;
        }
        match line.role.as_str() {
            "user" if corrections.contains(&line.id) => {}
            "user" => {
                let shows = !line.text.trim().is_empty() || line.attachments > 0;
                if shows {
                    close_run(std::mem::take(&mut run), &mut shown, false);
                    shown.push(PocketEntry {
                        id: line.id.clone(),
                        role: "user",
                        text: line.text.clone(),
                        created_at: line.timestamp.clone(),
                        persona: None,
                        attachments: line.attachments,
                        chapter: std::mem::take(&mut pending_chapter),
                        unfinished: false,
                    });
                    run.request = Some(line);
                }
                // The window signs a turn's answers as the last request before them named, even one
                // it does not show.
                run.persona = line.persona.clone();
            }
            "assistant" => {
                run.last_stop = Some(line.stop_reason.as_deref());
                if !line.text.trim().is_empty() {
                    run.chapter |= std::mem::take(&mut pending_chapter);
                    run.answer = Some(line);
                }
            }
            _ => {}
        }
    }
    close_run(run, &mut shown, running);
    shown
}

/// The Pi entries a correction claims, by the window's rule (`claimedCorrectionEntries`): a claim
/// two records make, or one a different turn names as its request, is refused, and the entry stays
/// a request.
pub(crate) fn claimed_corrections(projection: &Value) -> HashSet<String> {
    let conversation = projection.get("conversation").unwrap_or(projection);
    let owners: HashMap<&str, Option<&str>> = conversation
        .pointer("/reconciliation/turns")
        .and_then(Value::as_array)
        .into_iter()
        .flatten()
        .filter_map(|turn| Some((turn.pointer("/pi/userEntryId")?.as_str()?, turn.get("turnId").and_then(Value::as_str))))
        .collect();
    let mut claims = HashSet::new();
    let mut ambiguous = HashSet::new();
    for evidence in conversation.get("steeringEvidence").and_then(Value::as_array).into_iter().flatten() {
        let Some(entry_id) = evidence.get("piUserEntryId").and_then(Value::as_str).filter(|id| !id.is_empty()) else {
            continue;
        };
        let turn_id = evidence.get("turnId").and_then(Value::as_str);
        if owners.get(entry_id).is_some_and(|owner| *owner != turn_id) || !claims.insert(entry_id.to_string()) {
            ambiguous.insert(entry_id.to_string());
        }
    }
    claims.retain(|entry_id| !ambiguous.contains(entry_id));
    claims
}

/// A page asked by the phone: the entries before `before` (the last ones without it), `limit` of them.
#[derive(Debug, PartialEq, Eq)]
pub(crate) struct PageRequest {
    pub before: Option<String>,
    pub limit: usize,
}

/// Reads `?before=<cursor>&limit=<n>`. A cursor is the Door's own id, so only its characters pass,
/// and nothing is decoded.
pub(crate) fn parse_page_request(query: Option<&str>) -> Result<PageRequest, String> {
    let mut request = PageRequest { before: None, limit: PAGE_DEFAULT };
    for pair in query.unwrap_or_default().split('&').filter(|pair| !pair.is_empty()) {
        let (key, value) = pair.split_once('=').unwrap_or((pair, ""));
        match key {
            "before" => {
                let plain = !value.is_empty()
                    && value.chars().count() <= CURSOR_MAX_CHARS
                    && value.chars().all(|c| c.is_ascii_alphanumeric() || matches!(c, '-' | '_' | '.' | '~'));
                if !plain {
                    return Err("The cursor is not one the Door gave.".to_string());
                }
                request.before = Some(value.to_string());
            }
            "limit" => {
                request.limit = value
                    .parse::<usize>()
                    .ok()
                    .filter(|limit| (1..=PAGE_MAX).contains(limit))
                    .ok_or_else(|| format!("A page holds 1 to {PAGE_MAX} entries."))?;
            }
            _ => {}
        }
    }
    Ok(request)
}

/// The cursor names no entry of the Conversation as it is now (Pi rewrote the branch).
#[derive(Debug, PartialEq, Eq)]
pub(crate) struct CursorStale;

/// One page, oldest first, and the cursor of the page before it, `None` at the beginning.
pub(crate) fn page(entries: &[PocketEntry], request: &PageRequest) -> Result<(Vec<PocketEntry>, Option<String>), CursorStale> {
    let end = match request.before.as_deref() {
        None => entries.len(),
        Some(before) => entries.iter().position(|entry| entry.id == before).ok_or(CursorStale)?,
    };
    let start = end.saturating_sub(request.limit);
    let before = (start > 0).then(|| entries[start].id.clone());
    Ok((entries[start..end].to_vec(), before))
}

#[derive(Debug, PartialEq, Eq)]
pub(crate) enum ReadRefusal {
    /// The thread was made by another Nautilus build; the message names both.
    OtherBuild(String),
    Unavailable(String),
}

/// A subject's Conversation, or `None` when the subject has no thread yet. `check_session` is the
/// window's validation of a Pi session file, given its id and path.
pub(crate) fn read_conversation_at(
    app_data_dir: &Path,
    key: &str,
    check_session: &dyn Fn(&str, &str) -> Result<(), String>,
    running: bool,
) -> Result<Option<Vec<PocketEntry>>, ReadRefusal> {
    let unavailable = |message: &str| ReadRefusal::Unavailable(message.to_string());
    let thread_path = crate::journey_thread_path_at(app_data_dir, key).map_err(|message| ReadRefusal::Unavailable(message))?;
    if !thread_path.exists() {
        return Ok(None);
    }
    let stored: Value = std::fs::read_to_string(&thread_path)
        .ok()
        .and_then(|payload| serde_json::from_str(&payload).ok())
        .ok_or_else(|| unavailable("The Conversation's thread could not be read."))?;
    let thread = crate::unwrap_persisted_thread(&stored);
    if stored.get("schemaVersion").and_then(Value::as_str) != Some("1.0.0")
        || thread.get("journeyId").and_then(Value::as_str) != Some(key)
    {
        return Err(unavailable("Stored Journey thread authority is invalid."));
    }
    crate::validate_thread_runtime_channel_name(thread, crate::runtime_channel::RuntimeChannel::active().as_str())
        .map_err(ReadRefusal::OtherBuild)?;
    let generation = thread.get("activeGeneration").and_then(Value::as_u64);
    let active = thread
        .get("generations")
        .and_then(Value::as_array)
        .and_then(|items| items.iter().find(|item| item.get("generation").and_then(Value::as_u64) == generation))
        .filter(|item| item.get("status").and_then(Value::as_str) == Some("ready"))
        .ok_or_else(|| unavailable("The Conversation is being prepared on the computer."))?;
    let generation = generation.unwrap_or_default();
    let session_id = active.get("piSessionId").and_then(Value::as_str).unwrap_or_default();
    let session_file = active.get("piSessionFile").and_then(Value::as_str).unwrap_or_default();
    // A thread whose session holds nothing yet: no message was ever sent.
    if session_file.is_empty() || !Path::new(session_file).exists() {
        return Ok(Some(Vec::new()));
    }
    check_session(session_id, session_file).map_err(ReadRefusal::Unavailable)?;
    let branch = crate::read_light_active_pi_branch(Path::new(session_file)).map_err(ReadRefusal::Unavailable)?;

    let attachments: HashMap<&str, usize> = branch
        .iter()
        .filter(|entry| entry.role.as_deref() == Some("user"))
        .map(|entry| (entry.id.as_str(), crate::selected_file_names(&entry.text).len()))
        .collect();
    let lines = crate::project_pi_transcript_entries(&branch)
        .into_iter()
        .map(|entry| TranscriptLine {
            attachments: attachments.get(entry.entry_id.as_str()).copied().unwrap_or_default(),
            id: entry.entry_id,
            role: entry.role,
            text: entry.visible_text,
            timestamp: entry.timestamp,
            stop_reason: entry.stop_reason,
            persona: entry.mirror_persona,
        })
        .collect::<Vec<_>>();
    // Where each chapter starts, placed as the window places it (`inspect_pi_branch`).
    let chapter_starts = branch
        .iter()
        .filter(|entry| entry.entry_type == "compaction")
        .filter_map(|entry| entry.first_kept_entry_id.as_deref())
        .map(|retained| crate::first_visible_entry_from(&branch, retained).unwrap_or_else(|| retained.to_string()))
        .collect::<HashSet<_>>();
    let corrections = match read_projection(app_data_dir, key, generation)? {
        Some(projection) => claimed_corrections(&projection),
        None => HashSet::new(),
    };
    Ok(Some(pocket_entries(&lines, &corrections, &chapter_starts, running)))
}

/// The window's stored projection of the generation, which holds the corrections; `None` before the
/// first turn saved one.
fn read_projection(app_data_dir: &Path, key: &str, generation: u64) -> Result<Option<Value>, ReadRefusal> {
    let invalid = || ReadRefusal::Unavailable("The Conversation's projection could not be read.".to_string());
    let path = crate::dedicated_journey_conversation_path_at(app_data_dir, key, generation).map_err(|_| invalid())?;
    let Ok(metadata) = std::fs::symlink_metadata(&path) else { return Ok(None) };
    if metadata.file_type().is_symlink() || !metadata.is_file() || metadata.len() > PROJECTION_MAX_BYTES {
        return Err(invalid());
    }
    let payload = std::fs::read_to_string(&path).map_err(|_| invalid())?;
    serde_json::from_str(&payload).map(Some).map_err(|_| invalid())
}

/// The app's reading: the bound home's files, under the window's command guard.
pub(crate) fn read_conversation(app: &tauri::AppHandle, key: &str, running: bool) -> Result<Option<Vec<PocketEntry>>, ReadRefusal> {
    let _serialized = crate::native_command_serialization::acquire();
    let app_data_dir = crate::home_state::home_state_dir(app)
        .map_err(|error| ReadRefusal::Unavailable(format!("Could not resolve app data directory: {error}")))?;
    read_conversation_at(&app_data_dir, key, &|session_id, session_file| crate::validate_pi_session_file(app, session_file, session_id), running)
}

#[cfg(test)]
mod tests {
    use super::*;
    use serde_json::json;

    fn table() -> Vec<Value> {
        let table: Value = serde_json::from_str(include_str!("../../src/domain/pocketConversation.cases.json")).unwrap();
        table["cases"].as_array().unwrap().clone()
    }

    /// The stored projection a case's turns and corrections stand for.
    fn projection_of(case: &Value) -> Value {
        let turns = case["turns"].as_array().cloned().unwrap_or_default().into_iter()
            .map(|turn| json!({ "turnId": turn["turnId"], "pi": { "userEntryId": turn["userEntryId"] } }))
            .collect::<Vec<_>>();
        json!({ "schemaVersion": "0.9.0", "conversation": {
            "reconciliation": { "turns": turns },
            "steeringEvidence": case["steering"].as_array().cloned().unwrap_or_default(),
        }})
    }

    fn shown_of(entries: &[PocketEntry]) -> Vec<Value> {
        entries.iter().map(|entry| {
            let mut shown = json!({ "role": entry.role, "text": entry.text });
            if let Some(persona) = &entry.persona { shown["persona"] = json!(persona); }
            if entry.chapter { shown["chapter"] = json!(true); }
            shown
        }).collect()
    }

    fn lines(values: Value) -> Vec<TranscriptLine> {
        serde_json::from_value(values).unwrap()
    }

    #[test]
    fn the_door_shows_what_the_window_shows_in_every_shared_case() {
        for case in table() {
            let lines: Vec<TranscriptLine> = serde_json::from_value(case["entries"].clone()).unwrap();
            let chapters = case["chapterClosures"].as_array().cloned().unwrap_or_default().iter()
                .map(|closure| closure["firstKeptEntryId"].as_str().unwrap().to_string())
                .collect::<HashSet<_>>();
            let entries = pocket_entries(&lines, &claimed_corrections(&projection_of(&case)), &chapters, false);
            assert_eq!(shown_of(&entries), case["shown"].as_array().unwrap().clone(), "{}", case["name"]);
        }
    }

    fn turn_that_stopped(reason: Option<&str>) -> Vec<TranscriptLine> {
        let mut answer = json!({ "entryId": "a1", "role": "assistant", "visibleText": "Halfway.", "timestamp": "t2" });
        if let Some(reason) = reason { answer["stopReason"] = json!(reason); }
        lines(json!([
            { "entryId": "u1", "role": "user", "visibleText": "Do it.", "timestamp": "t1" },
            answer,
            { "entryId": "u2", "role": "user", "visibleText": "Again.", "timestamp": "t3" },
            { "entryId": "a2", "role": "assistant", "visibleText": "Done.", "timestamp": "t4", "stopReason": "stop" },
        ]))
    }

    #[test]
    fn a_turn_that_did_not_finish_shows_its_place_and_not_its_last_note() {
        for reason in ["aborted", "error", "toolUse"] {
            let entries = pocket_entries(&turn_that_stopped(Some(reason)), &HashSet::new(), &HashSet::new(), false);
            assert_eq!(entries.len(), 4, "{reason}");
            assert_eq!(entries[1].id, "u1~unfinished");
            assert!(entries[1].unfinished && entries[1].text.is_empty(), "{reason}");
            assert_eq!(entries[1].created_at, "t2");
            assert_eq!(entries[3].text, "Done.");
        }
    }

    #[test]
    fn an_answer_without_a_recorded_stop_is_taken_as_finished() {
        let entries = pocket_entries(&turn_that_stopped(None), &HashSet::new(), &HashSet::new(), false);
        assert_eq!(entries[1].text, "Halfway.");
        assert!(!entries[1].unfinished);
    }

    #[test]
    fn a_request_with_no_answer_at_all_did_not_finish_unless_it_still_runs() {
        let asked = lines(json!([
            { "entryId": "u1", "role": "user", "visibleText": "Hello?", "timestamp": "t1" },
            { "entryId": "a1", "role": "assistant", "visibleText": "Looking.", "timestamp": "t2", "stopReason": "toolUse" },
        ]));
        let stopped = pocket_entries(&asked, &HashSet::new(), &HashSet::new(), false);
        assert_eq!(stopped.iter().map(|entry| entry.unfinished).collect::<Vec<_>>(), [false, true]);
        let running = pocket_entries(&asked, &HashSet::new(), &HashSet::new(), true);
        assert_eq!(running.len(), 1, "a running turn shows its request and nothing in place of the answer");
        let only_asked = lines(json!([{ "entryId": "u1", "role": "user", "visibleText": "Hello?", "timestamp": "t1" }]));
        assert!(pocket_entries(&only_asked, &HashSet::new(), &HashSet::new(), false)[1].unfinished);
    }

    #[test]
    fn a_request_of_files_alone_is_shown_with_their_count() {
        let entries = pocket_entries(
            &lines(json!([
                { "entryId": "u1", "role": "user", "visibleText": "", "timestamp": "t1", "attachments": 2 },
                { "entryId": "a1", "role": "assistant", "visibleText": "Read both.", "timestamp": "t2", "stopReason": "stop" },
            ])),
            &HashSet::new(),
            &HashSet::new(),
            false,
        );
        assert_eq!(entries[0].attachments, 2);
        assert_eq!(entries[0].text, "");
        let value = serde_json::to_value(&entries).unwrap();
        assert_eq!(value[0], json!({ "id": "u1", "role": "user", "text": "", "createdAt": "t1", "attachments": 2 }));
        assert_eq!(value[1], json!({ "id": "a1", "role": "assistant", "text": "Read both.", "createdAt": "t2" }), "absent fields are left out");
    }

    fn numbered(count: usize) -> Vec<PocketEntry> {
        (0..count).map(|index| PocketEntry {
            id: format!("e{index}"), role: "user", text: String::new(), created_at: String::new(),
            persona: None, attachments: 0, chapter: false, unfinished: false,
        }).collect()
    }

    fn ids(entries: &[PocketEntry]) -> Vec<&str> {
        entries.iter().map(|entry| entry.id.as_str()).collect()
    }

    #[test]
    fn pages_are_read_backwards_from_the_end() {
        let entries = numbered(7);
        let (last, before) = page(&entries, &PageRequest { before: None, limit: 3 }).unwrap();
        assert_eq!(ids(&last), ["e4", "e5", "e6"]);
        assert_eq!(before.as_deref(), Some("e4"));
        let (middle, before) = page(&entries, &PageRequest { before, limit: 3 }).unwrap();
        assert_eq!(ids(&middle), ["e1", "e2", "e3"]);
        let (first, before) = page(&entries, &PageRequest { before, limit: 3 }).unwrap();
        assert_eq!(ids(&first), ["e0"]);
        assert_eq!(before, None, "the beginning has no page before it");
        assert_eq!(page(&[], &PageRequest { before: None, limit: 3 }).unwrap(), (vec![], None));
        assert_eq!(page(&entries, &PageRequest { before: Some("gone".into()), limit: 3 }), Err(CursorStale));
    }

    #[test]
    fn the_page_request_takes_only_a_door_cursor_and_a_bounded_limit() {
        assert_eq!(parse_page_request(None), Ok(PageRequest { before: None, limit: PAGE_DEFAULT }));
        assert_eq!(
            parse_page_request(Some("before=u1~unfinished&limit=5&t=9")),
            Ok(PageRequest { before: Some("u1~unfinished".into()), limit: 5 }),
        );
        for bad in ["limit=0", "limit=101", "limit=x", "before=", "before=a%2Fb", "before=../x"] {
            assert!(parse_page_request(Some(bad)).is_err(), "{bad}");
        }
    }

    #[test]
    fn a_correction_claimed_by_a_record_of_another_turn_is_refused() {
        let projection = json!({ "conversation": {
            "reconciliation": { "turns": [{ "turnId": "turn-2", "pi": { "userEntryId": "corr-1" } }] },
            "steeringEvidence": [
                { "turnId": "turn-1", "piUserEntryId": "corr-1" },
                { "turnId": "turn-3", "piUserEntryId": "corr-3" },
                { "turnId": "turn-4" },
            ],
        }});
        assert_eq!(claimed_corrections(&projection), HashSet::from(["corr-3".to_string()]));
        assert!(claimed_corrections(&json!({})).is_empty());
    }

    // The reading from the files, on a throwaway app data folder laid out as the window lays it.
    struct Home(std::path::PathBuf);
    impl Drop for Home {
        fn drop(&mut self) { let _ = std::fs::remove_dir_all(&self.0); }
    }

    fn home() -> Home {
        let unique = std::time::SystemTime::now().duration_since(std::time::UNIX_EPOCH).unwrap().as_nanos();
        let path = std::env::temp_dir().join(format!("pocket-conversation-{}-{unique}", std::process::id()));
        std::fs::create_dir_all(path.join("journey-threads")).unwrap();
        std::fs::create_dir_all(path.join("pi-sessions")).unwrap();
        Home(path)
    }

    fn write_thread(home: &Path, key: &str, channel: &str, session_file: &Path) {
        let thread = json!({ "schemaVersion": "1.0.0", "thread": {
            "journeyId": key, "threadId": "thread-1", "runtimeChannel": channel, "activeGeneration": 1,
            "generations": [{ "generation": 1, "status": "ready", "piSessionId": "session-1", "piSessionFile": session_file }],
        }});
        std::fs::write(home.join("journey-threads").join(format!("{key}.json")), thread.to_string()).unwrap();
    }

    fn session_lines() -> String {
        let request = "[Nautilus Journey authority]\nThe selected Journey ID for this turn is exactly: work\n\nUser request:\nRead these\nFiles explicitly selected by the user\n```json\n[{\"displayName\":\"a.md\"},{\"displayName\":\"b.png\"}]\n```";
        [
            json!({ "type": "session", "id": "session-1" }),
            json!({ "type": "message", "id": "u1", "parentId": null, "timestamp": "t1", "message": { "role": "user", "content": request } }),
            json!({ "type": "custom_message", "id": "c1", "parentId": "u1", "customType": "mirror-context", "content": "=== mirror context delivered by the runtime for this turn: delta (persona: writer); answer as the mirror; sign \u{25c7} writer ===" }),
            json!({ "type": "message", "id": "a1", "parentId": "c1", "timestamp": "t2", "message": { "role": "assistant", "content": [{ "type": "text", "text": "Read." }], "stopReason": "stop" } }),
            json!({ "type": "compaction", "id": "k1", "parentId": "a1", "timestamp": "t3", "firstKeptEntryId": "u2", "summary": "Reading" }),
            json!({ "type": "message", "id": "u2", "parentId": "k1", "timestamp": "t4", "message": { "role": "user", "content": "[Nautilus Journey authority]\nx\n\nUser request:\nNext" } }),
            json!({ "type": "message", "id": "a2", "parentId": "u2", "timestamp": "t5", "message": { "role": "assistant", "content": [{ "type": "text", "text": "Done." }], "stopReason": "stop" } }),
        ].iter().map(Value::to_string).collect::<Vec<_>>().join("\n") + "\n"
    }

    fn accept(_: &str, _: &str) -> Result<(), String> {
        Ok(())
    }

    fn active() -> &'static str {
        crate::runtime_channel::RuntimeChannel::active().as_str()
    }

    #[test]
    fn the_reading_comes_from_the_thread_the_session_and_the_projection() {
        let home = home();
        let session = home.0.join("pi-sessions").join("session-1.jsonl");
        std::fs::write(&session, session_lines()).unwrap();
        write_thread(&home.0, "work", active(), &session);

        let entries = read_conversation_at(&home.0, "work", &accept, false).unwrap().unwrap();
        let value = serde_json::to_value(&entries).unwrap();
        assert_eq!(value, json!([
            { "id": "u1", "role": "user", "text": "Read these", "createdAt": "t1", "attachments": 2 },
            { "id": "a1", "role": "assistant", "text": "Read.", "createdAt": "t2", "persona": "writer" },
            { "id": "u2", "role": "user", "text": "Next", "createdAt": "t4", "chapter": true },
            { "id": "a2", "role": "assistant", "text": "Done.", "createdAt": "t5" },
        ]));

        // The window's projection says the second request was a correction.
        let projection = home.0.join("dedicated-journey-conversations").join("work");
        std::fs::create_dir_all(&projection).unwrap();
        std::fs::write(projection.join("generation-1.json"), json!({ "schemaVersion": "0.9.0", "conversation": {
            "reconciliation": { "turns": [{ "turnId": "turn-1", "pi": { "userEntryId": "u2" } }] },
            "steeringEvidence": [{ "turnId": "turn-1", "piUserEntryId": "u2" }],
        }}).to_string()).unwrap();
        let entries = read_conversation_at(&home.0, "work", &accept, false).unwrap().unwrap();
        assert_eq!(ids(&entries), ["u1", "a2"], "the correction is left out and its turn's last answer stands");
        assert!(entries[1].chapter, "the chapter mark moves to the next entry shown");
    }

    #[test]
    fn a_subject_without_a_thread_or_without_a_session_yet_has_nothing_to_read() {
        let home = home();
        assert_eq!(read_conversation_at(&home.0, "work", &accept, false), Ok(None));
        let writer = crate::conversation_subject::persona_subject_key("writer").unwrap();
        write_thread(&home.0, &writer, active(), &home.0.join("pi-sessions").join("never.jsonl"));
        assert_eq!(read_conversation_at(&home.0, &writer, &accept, false), Ok(Some(vec![])));
    }

    #[test]
    fn a_thread_of_another_build_or_a_refused_session_is_said_and_not_read() {
        let home = home();
        let session = home.0.join("pi-sessions").join("session-1.jsonl");
        std::fs::write(&session, session_lines()).unwrap();
        let other = if active() == "user" { "development" } else { "user" };
        write_thread(&home.0, "work", other, &session);
        assert!(matches!(read_conversation_at(&home.0, "work", &accept, false), Err(ReadRefusal::OtherBuild(message)) if message.contains("another Nautilus build")));

        write_thread(&home.0, "work", active(), &session);
        let refuse = |_: &str, _: &str| Err("outside the allowed Pi sessions roots".to_string());
        assert_eq!(
            read_conversation_at(&home.0, "work", &refuse, false),
            Err(ReadRefusal::Unavailable("outside the allowed Pi sessions roots".to_string())),
        );
        assert!(matches!(read_conversation_at(&home.0, "../work", &accept, false), Err(ReadRefusal::Unavailable(_))));
    }
}
