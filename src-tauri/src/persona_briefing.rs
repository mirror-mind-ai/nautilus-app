//! CV-015.DS-002.TS-4: a persona's briefing, read and written whole through the Core's calls
//! `readPersonaBriefing` and `writePersonaBriefing` (C5).
//!
//! The briefing is the persona's `persona_briefing` identity row: how its desk works, delivered only on
//! a turn held to that persona. Unlike a Journey's (`journey_briefing.rs`), which goes through the
//! embedded `mirror identity set` command, the host library has a write for it, so no process is run.
//! The write is checked twice: before, that the briefing is still the one the text was composed from
//! (none, before the first write); after, that Mirror keeps the text that was written.

use serde_json::{json, Value};
use tauri::AppHandle;

pub(crate) const READ_PERSONA_BRIEFING_METHOD: &str = "readPersonaBriefing";
pub(crate) const WRITE_PERSONA_BRIEFING_METHOD: &str = "writePersonaBriefing";

const UNREADABLE: &str = "Mirror answered without this persona's briefing.";
const BRIEFING_CHANGED: &str = "The briefing changed after Nautilus read it, so nothing was written.";
const BRIEFING_NOT_KEPT: &str = "Mirror does not hold the briefing Nautilus wrote.";
const BRIEFING_EMPTY: &str = "A briefing cannot be empty.";

/// The Core's request for one persona's briefing, by its exact id.
pub(crate) fn read_call(persona: &str) -> Result<Value, String> {
    crate::persona_admin::persona_read_call(persona)
}

/// The Core's request for a write: the persona, the text whole, and the reading it was composed from.
pub(crate) fn write_call(persona: &str, content: &str, expected_updated_at: Option<&str>) -> Result<Value, String> {
    let mut call = read_call(persona)?;
    call["content"] = json!(content);
    call["expectedUpdatedAt"] = json!(expected_updated_at);
    Ok(call)
}

/// What the app reads of the Core's answer: the persona's id, its content (empty when none) and its
/// `updatedAt` (none before the first write).
pub(crate) fn briefing_answer(result: &Value) -> Result<Value, String> {
    let persona = result.get("persona").and_then(Value::as_str).filter(|id| !id.is_empty());
    let content = result.get("content").and_then(Value::as_str);
    let updated_at = result.get("updatedAt");
    match (persona, content, updated_at) {
        (Some(persona), Some(content), Some(updated_at)) if updated_at.is_null() || updated_at.is_string() => {
            Ok(json!({ "persona": persona, "content": content, "updatedAt": updated_at }))
        }
        _ => Err(UNREADABLE.to_string()),
    }
}

/// Write `content` by `run`, only if `read` still answers the `updatedAt` it was composed from. The answer
/// is the briefing as Mirror holds it afterwards, with `written`. A write that changes nothing is not sent.
pub(crate) fn write_with(
    mut read: impl FnMut() -> Result<Value, String>,
    run: impl FnOnce() -> Result<(), String>,
    content: &str,
    expected_updated_at: Option<&str>,
) -> Result<Value, String> {
    if content.trim().is_empty() {
        return Err(BRIEFING_EMPTY.to_string());
    }
    let current = read()?;
    if current["updatedAt"].as_str() != expected_updated_at {
        return Err(BRIEFING_CHANGED.to_string());
    }
    if current["content"].as_str() == Some(content) {
        let mut answer = current;
        answer["written"] = json!(false);
        return Ok(answer);
    }
    let ran = run();
    // Read back even when the run failed: a write stopped after Mirror committed it is a write.
    match read() {
        Ok(mut after) if after["content"].as_str() == Some(content) => {
            after["written"] = json!(true);
            Ok(after)
        }
        Ok(_) => Err(ran.err().unwrap_or_else(|| BRIEFING_NOT_KEPT.to_string())),
        Err(error) => Err(ran.err().unwrap_or(error)),
    }
}

fn read_in(app: &AppHandle, home: &crate::mirror_home::MarkedHome, persona: &str) -> Result<Value, String> {
    let result = crate::mirror_host_bridge::request_for(app, home, READ_PERSONA_BRIEFING_METHOD, json!({ "request": read_call(persona)? }))
        .map_err(crate::persona_admin::describe_persona_refusal)?;
    briefing_answer(&result)
}

#[tauri::command(async)]
pub(crate) fn read_persona_briefing(app: AppHandle, persona: String) -> Result<Value, String> {
    let _serialized = crate::native_command_serialization::acquire();
    let home = crate::mirror_host_bridge::active_home(&app)?;
    read_in(&app, &home, &persona)
}

/// Write one persona's briefing whole. The command guard is taken around each call to the Core.
#[tauri::command]
pub(crate) async fn write_persona_briefing(
    app: AppHandle,
    persona: String,
    content: String,
    expected_updated_at: Option<String>,
) -> Result<Value, String> {
    let call = write_call(&persona, &content, expected_updated_at.as_deref())?;
    let home = crate::mirror_host_bridge::active_home(&app)?;
    tauri::async_runtime::spawn_blocking(move || {
        let read = || {
            let _serialized = crate::native_command_serialization::acquire();
            read_in(&app, &home, &persona)
        };
        let run = || {
            let _serialized = crate::native_command_serialization::acquire();
            crate::mirror_host_bridge::request_for(&app, &home, WRITE_PERSONA_BRIEFING_METHOD, json!({ "request": call }))
                .map(|_| ())
                .map_err(crate::persona_admin::describe_persona_refusal)
        };
        write_with(read, run, &content, expected_updated_at.as_deref())
    })
    .await
    .map_err(|error| format!("The briefing write stopped: {error}"))?
}

#[cfg(test)]
mod tests {
    use super::*;
    use std::cell::RefCell;

    #[test]
    fn the_calls_name_one_persona_and_the_reading_a_write_comes_from() {
        assert_eq!(read_call("coach").unwrap(), json!({"persona": "coach"}));
        assert_eq!(write_call("coach", "text", Some("t1")).unwrap(), json!({"persona": "coach", "content": "text", "expectedUpdatedAt": "t1"}));
        assert_eq!(write_call("coach", "text", None).unwrap(), json!({"persona": "coach", "content": "text", "expectedUpdatedAt": null}));
        assert!(read_call("../coach").is_err());
        assert_eq!((READ_PERSONA_BRIEFING_METHOD, WRITE_PERSONA_BRIEFING_METHOD), ("readPersonaBriefing", "writePersonaBriefing"));
    }

    #[test]
    fn the_answer_keeps_the_content_whole_and_an_updated_at_that_may_be_none() {
        assert_eq!(briefing_answer(&json!({"persona": "coach", "content": "", "updatedAt": null, "extra": 1})).unwrap(),
            json!({"persona": "coach", "content": "", "updatedAt": null}));
        assert_eq!(briefing_answer(&json!({"persona": "coach", "content": "x", "updatedAt": "t"})).unwrap(),
            json!({"persona": "coach", "content": "x", "updatedAt": "t"}));
        for bad in [json!({}), json!({"persona": "coach", "content": "x"}), json!({"persona": "", "content": "", "updatedAt": null}),
                    json!({"persona": "coach", "content": 1, "updatedAt": null}), json!({"persona": "coach", "content": "", "updatedAt": 2})] {
            assert_eq!(briefing_answer(&bad).unwrap_err(), UNREADABLE, "{bad}");
        }
    }

    fn held(content: &str, updated_at: Option<&str>) -> Value {
        json!({"persona": "coach", "content": content, "updatedAt": updated_at})
    }

    #[test]
    fn a_first_write_comes_from_no_reading_and_is_read_back() {
        let stored = RefCell::new(held("", None));
        let answer = write_with(|| Ok(stored.borrow().clone()), || { *stored.borrow_mut() = held("new", Some("t1")); Ok(()) }, "new", None).unwrap();
        assert_eq!(answer, json!({"persona": "coach", "content": "new", "updatedAt": "t1", "written": true}));
    }

    #[test]
    fn a_briefing_that_changed_since_it_was_read_is_not_written() {
        let ran = RefCell::new(false);
        let refused = write_with(|| Ok(held("other", Some("t2"))), || { *ran.borrow_mut() = true; Ok(()) }, "new", Some("t1"));
        assert_eq!(refused.unwrap_err(), BRIEFING_CHANGED);
        let refused = write_with(|| Ok(held("other", Some("t2"))), || { *ran.borrow_mut() = true; Ok(()) }, "new", None);
        assert_eq!(refused.unwrap_err(), BRIEFING_CHANGED);
        assert!(!*ran.borrow());
    }

    #[test]
    fn an_empty_or_unchanged_text_sends_nothing() {
        assert_eq!(write_with(|| panic!("read"), || panic!("run"), "  \n", None).unwrap_err(), BRIEFING_EMPTY);
        let answer = write_with(|| Ok(held("same", Some("t1"))), || panic!("run"), "same", Some("t1")).unwrap();
        assert_eq!(answer["written"], json!(false));
    }

    #[test]
    fn a_write_the_core_did_not_keep_is_a_failure_in_its_own_words() {
        let refused = write_with(|| Ok(held("", None)), || Err("Mirror refused: persona_changed".to_string()), "new", None);
        assert_eq!(refused.unwrap_err(), "Mirror refused: persona_changed");
        let silent = write_with(|| Ok(held("", None)), || Ok(()), "new", None);
        assert_eq!(silent.unwrap_err(), BRIEFING_NOT_KEPT);
    }

    /// Against the real Core (C5, CR238): `MIRROR_HOST_RUNTIME=<runtime> cargo test -- --ignored real_host_writes_a_persona_briefing`.
    #[test]
    #[ignore]
    fn real_host_writes_a_persona_briefing_and_refuses_the_stale_and_the_unknown() {
        use crate::mirror_home::MarkedHome;
        use crate::mirror_host::{MirrorHost, MirrorHostConfig};
        use std::cell::RefCell;
        let runtime = std::path::PathBuf::from(std::env::var("MIRROR_HOST_RUNTIME").expect("MIRROR_HOST_RUNTIME"));
        let parent = std::env::temp_dir().join(format!("persona-briefing-{}", std::process::id()));
        let _ = std::fs::remove_dir_all(&parent);
        std::fs::create_dir_all(&parent).unwrap();
        let parent = parent.canonicalize().unwrap();
        let host = RefCell::new(MirrorHost::new(MirrorHostConfig::for_runtime(runtime)));
        host.borrow_mut().request("createMarkedHome", json!({"request": {"homePath": parent.join("ana"), "userName": "ana"}})).unwrap();
        let home = MarkedHome::open(&parent.join("ana")).unwrap();
        let read = |persona: &str| -> Result<Value, String> {
            let result = host.borrow_mut().request_for_home(&home, READ_PERSONA_BRIEFING_METHOD, json!({"request": read_call(persona)?}))
                .map_err(crate::persona_admin::describe_persona_refusal)?;
            briefing_answer(&result)
        };
        let write = |persona: &str, content: &str, expected: Option<&str>| -> Result<Value, String> {
            let call = write_call(persona, content, expected)?;
            write_with(|| read(persona), || host.borrow_mut().request_for_home(&home, WRITE_PERSONA_BRIEFING_METHOD, json!({"request": call}))
                .map(|_| ()).map_err(crate::persona_admin::describe_persona_refusal), content, expected)
        };

        let none = read("coach").unwrap();
        assert_eq!((none["content"].as_str(), none["updatedAt"].is_null()), (Some(""), true));
        let first = write("coach", "## Language\n\nOne.", None).unwrap();
        assert_eq!((first["content"].as_str(), first["written"].as_bool()), (Some("## Language\n\nOne."), Some(true)));
        let t1 = first["updatedAt"].as_str().unwrap().to_string();
        let second = write("coach", "## Language\n\nTwo.", Some(&t1)).unwrap();
        let t2 = second["updatedAt"].as_str().unwrap().to_string();
        assert_ne!(t1, t2, "the stamp moves on every write");
        assert_eq!(write("coach", "## Language\n\nTwo.", Some(&t2)).unwrap()["written"], json!(false));

        // A third write from the first reading is refused and changes nothing, by the app's check and by the Core's.
        assert_eq!(write("coach", "stale", Some(&t1)).unwrap_err(), BRIEFING_CHANGED);
        let direct = host.borrow_mut().request_for_home(&home, WRITE_PERSONA_BRIEFING_METHOD, json!({"request": write_call("coach", "stale", Some(&t1)).unwrap()}));
        match direct.unwrap_err() {
            crate::mirror_host::MirrorHostError::Rejected { reason, .. } => assert_eq!(reason, "persona_changed"),
            other => panic!("not a refusal: {other:?}"),
        }
        assert_eq!(read("coach").unwrap()["content"], json!("## Language\n\nTwo."));

        // An unknown persona and an empty text are refused; nothing is written.
        assert!(read("nobody-here").is_err());
        assert!(write("nobody-here", "text", None).is_err());
        assert_eq!(write("coach", " \n", Some(&t2)).unwrap_err(), BRIEFING_EMPTY);
        let _ = std::fs::remove_dir_all(&parent);
    }
}
