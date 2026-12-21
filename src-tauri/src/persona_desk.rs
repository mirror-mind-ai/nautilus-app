//! CV-015.DS-001.TS-3: what a persona's conversation needs before it is provisioned, and nothing for
//! a Journey's. For a persona key: the Core keeps the persona, and its desk exists, bare, inside the
//! bound Mirror home. The persona is read before the desk is made, so a refusal leaves nothing behind.
//! TS-8 removed the fixture fence: a persona conversation works in any home bound to a Core with
//! C1 to C3.
//!
//! The desk is `<home>/personas/<persona-id>/`; where desks finally live, and what a desk is set up
//! with, is DS-002's.

use std::path::{Path, PathBuf};

use serde_json::Value;

use crate::conversation_subject::{read_subject, ConversationSubject};

/// The folder of the bound Mirror home that holds the desks.
pub(crate) const DESKS_FOLDER: &str = "personas";
const DESK_UNSAFE: &str = "The persona's desk could not be made inside the Mirror home.";
const PERSONA_UNKNOWN: &str = "Mirror does not keep this persona, so its conversation was not opened.";

/// Prepares the subject of `key` in `home`: `None` for a Journey, untouched; for a persona, the
/// Core's reading of the persona (which refuses an unknown one) and then its desk.
pub(crate) fn prepare_subject_using(
    key: &str,
    home: &Path,
    read_persona: impl FnOnce(&str) -> Result<Value, String>,
) -> Result<Option<PathBuf>, String> {
    let persona_id = match read_subject(key)? {
        ConversationSubject::Journey(_) => return Ok(None),
        ConversationSubject::Persona(persona_id) => persona_id,
    };
    let persona = read_persona(&persona_id)?;
    if persona.get("id").and_then(Value::as_str) != Some(persona_id.as_str()) {
        return Err(PERSONA_UNKNOWN.to_string());
    }
    ensure_desk(home, &persona_id).map(Some)
}

/// `<home>/personas/<persona_id>/`, made empty if missing and left as it is if present. Refuses a
/// link or a file where a folder should be, so a desk never lands outside the home.
pub(crate) fn ensure_desk(home: &Path, persona_id: &str) -> Result<PathBuf, String> {
    match read_subject(&crate::conversation_subject::persona_subject_key(persona_id)?)? {
        ConversationSubject::Persona(id) if id == persona_id => {}
        _ => return Err(DESK_UNSAFE.to_string()),
    }
    let home = home.canonicalize().map_err(|_| DESK_UNSAFE.to_string())?;
    let desks = home.join(DESKS_FOLDER);
    let desk = desks.join(persona_id);
    for folder in [&desks, &desk] {
        match std::fs::symlink_metadata(folder) {
            Ok(metadata) if metadata.file_type().is_dir() => {}
            Ok(_) => return Err(DESK_UNSAFE.to_string()),
            Err(error) if error.kind() == std::io::ErrorKind::NotFound => {
                std::fs::create_dir(folder).map_err(|_| DESK_UNSAFE.to_string())?;
            }
            Err(_) => return Err(DESK_UNSAFE.to_string()),
        }
    }
    Ok(desk)
}

/// CV-015.DS-001.TS-4: the folder a persona's turn works in, its desk; `None` for a Journey. Made
/// only when a turn is about to use it (`ensure`); a preview names it and makes nothing.
pub(crate) fn desk_workspace(key: &str, home: &Path, ensure: bool) -> Result<Option<crate::journey_workspace::JourneyWorkspace>, String> {
    desk_workspace_using(key, home, ensure)
}

fn desk_workspace_using(
    key: &str,
    home: &Path,
    ensure: bool,
) -> Result<Option<crate::journey_workspace::JourneyWorkspace>, String> {
    let persona_id = match read_subject(key)? {
        ConversationSubject::Journey(_) => return Ok(None),
        ConversationSubject::Persona(persona_id) => persona_id,
    };
    let path = if ensure {
        ensure_desk(home, &persona_id)?
    } else {
        home.canonicalize().unwrap_or_else(|_| home.to_path_buf()).join(DESKS_FOLDER).join(&persona_id)
    };
    Ok(Some(crate::journey_workspace::JourneyWorkspace { path, note: None }))
}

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
    use crate::conversation_subject::persona_subject_key;
    use serde_json::json;
    use std::cell::RefCell;

    fn home() -> PathBuf {
        let unique = std::time::SystemTime::now().duration_since(std::time::UNIX_EPOCH).unwrap().as_nanos();
        let path = std::env::temp_dir().join(format!("persona-desk-{}-{unique}", std::process::id()));
        std::fs::create_dir_all(&path).unwrap();
        path.canonicalize().unwrap()
    }

    fn entries(path: &Path) -> Vec<String> {
        let mut names: Vec<String> = std::fs::read_dir(path).unwrap()
            .map(|entry| entry.unwrap().file_name().to_string_lossy().into_owned()).collect();
        names.sort();
        names
    }

    #[test]
    fn a_desk_is_made_empty_inside_the_home_and_left_as_it_is_the_next_time() {
        let home = home();
        let desk = ensure_desk(&home, "estrategista").unwrap();
        assert_eq!(desk, home.join("personas").join("estrategista"));
        assert!(entries(&desk).is_empty());
        std::fs::write(desk.join("notes.md"), "kept").unwrap();
        assert_eq!(ensure_desk(&home, "estrategista").unwrap(), desk);
        assert_eq!(entries(&desk), vec!["notes.md"]);
        assert_eq!(entries(&home), vec!["personas"]);
    }

    #[cfg(unix)]
    #[test]
    fn a_desk_is_never_made_through_a_link() {
        let outside = home();
        let linked = home();
        std::os::unix::fs::symlink(&outside, linked.join("personas")).unwrap();
        assert_eq!(ensure_desk(&linked, "estrategista"), Err(DESK_UNSAFE.to_string()));
        assert!(entries(&outside).is_empty(), "nothing made outside the home");

        let desk_linked = home();
        std::fs::create_dir(desk_linked.join("personas")).unwrap();
        std::os::unix::fs::symlink(&outside, desk_linked.join("personas").join("estrategista")).unwrap();
        assert_eq!(ensure_desk(&desk_linked, "estrategista"), Err(DESK_UNSAFE.to_string()));
    }

    #[test]
    fn a_desk_is_never_made_over_a_file_or_from_a_bad_id() {
        let filed = home();
        std::fs::write(filed.join("personas"), "").unwrap();
        assert_eq!(ensure_desk(&filed, "estrategista"), Err(DESK_UNSAFE.to_string()));

        let clean = home();
        for bad in ["", "..", "../estrategista", "Estrategista", "a/b", "a--b"] {
            assert!(ensure_desk(&clean, bad).is_err(), "{bad:?}");
        }
        assert!(entries(&clean).is_empty());
        assert!(ensure_desk(&clean.join("missing"), "estrategista").is_err(), "no home, no desk");
    }

    #[test]
    fn a_journey_is_prepared_by_doing_nothing() {
        let home = home();
        let prepared = prepare_subject_using("mirror-desktop", &home,
            |_| panic!("a Journey reads no persona"));
        assert_eq!(prepared, Ok(None));
        assert!(entries(&home).is_empty());
    }

    #[test]
    fn a_persona_is_read_then_gets_its_desk() {
        let home = home();
        let key = persona_subject_key("estrategista").unwrap();
        let order = RefCell::new(Vec::new());
        let prepared = prepare_subject_using(&key, &home,
            |persona| { order.borrow_mut().push(format!("read {persona}")); Ok(json!({"id": "estrategista", "prompt": "p", "updatedAt": "t"})) });
        assert_eq!(prepared, Ok(Some(home.join("personas").join("estrategista"))));
        assert_eq!(order.into_inner(), vec!["read estrategista"]);
    }

    #[test]
    fn a_refused_persona_leaves_nothing_behind() {
        let key = persona_subject_key("estrategista").unwrap();
        let unknown = home();
        assert_eq!(prepare_subject_using(&key, &unknown, |_| Err(PERSONA_UNKNOWN.to_string())),
            Err(PERSONA_UNKNOWN.to_string()));
        assert!(entries(&unknown).is_empty());

        let other = home();
        assert_eq!(prepare_subject_using(&key, &other, |_| Ok(json!({"id": "coach"}))),
            Err(PERSONA_UNKNOWN.to_string()));
        assert!(entries(&other).is_empty());

        let malformed = home();
        assert!(prepare_subject_using(crate::conversation_subject::PERSONA_SUBJECT_PREFIX, &malformed,
            |_| panic!("read")).is_err());
        assert!(entries(&malformed).is_empty());
    }

    #[test]
    fn a_journey_has_no_desk_to_work_at() {
        let home = home();
        assert_eq!(desk_workspace_using("mirror-desktop", &home, true), Ok(None));
        assert!(entries(&home).is_empty());
    }

    #[test]
    fn a_persona_turn_works_at_its_desk_made_only_when_a_turn_is_about_to_use_it() {
        let home = home();
        let key = persona_subject_key("estrategista").unwrap();
        let desk = home.join("personas").join("estrategista");
        let previewed = desk_workspace_using(&key, &home, false).unwrap().unwrap();
        assert_eq!((previewed.path.as_path(), previewed.note), (desk.as_path(), None));
        assert!(entries(&home).is_empty(), "a preview makes nothing");
        let used = desk_workspace_using(&key, &home, true).unwrap().unwrap();
        assert_eq!(used.path, desk);
        assert!(desk.is_dir());
    }

    #[test]
    fn a_malformed_key_makes_no_desk() {
        let home = home();
        assert!(desk_workspace_using(crate::conversation_subject::PERSONA_SUBJECT_PREFIX, &home, true).is_err());
        assert!(entries(&home).is_empty());
    }

    #[test]
    fn the_cores_unknown_persona_reads_as_a_conversation_not_opened() {
        let refusal = crate::mirror_host::MirrorHostError::Rejected {
            name: "PersonaCallRejectedError".to_string(), reason: "unknown_persona".to_string(), message: String::new(),
        };
        assert_eq!(describe_unread_persona(refusal), PERSONA_UNKNOWN);
    }

    /// Against the real Core (C1 to C3), no rehearsal marker:
    /// `MIRROR_HOST_RUNTIME=<runtime> cargo test -- --ignored real_host_prepares`.
    #[test]
    #[ignore]
    fn real_host_prepares_a_known_persona_and_refuses_an_unknown_one() {
        use crate::mirror_home::MarkedHome;
        use crate::mirror_host::{MirrorHost, MirrorHostConfig};
        let runtime = PathBuf::from(std::env::var("MIRROR_HOST_RUNTIME").expect("MIRROR_HOST_RUNTIME"));
        let parent = home();
        let mut host = MirrorHost::new(MirrorHostConfig::for_runtime(runtime));
        host.request("createMarkedHome", json!({"request": {"homePath": parent.join("ana"), "userName": "ana"}})).unwrap();
        let home = MarkedHome::open(&parent.join("ana")).unwrap();
        let mut prepare = |persona: &str| {
            let key = persona_subject_key(persona).unwrap();
            prepare_subject_using(&key, &home.home_path,
                |persona| host.request_for_home(&home, "readPersona",
                    json!({"request": crate::persona_admin::persona_read_call(persona).unwrap()})).map_err(describe_unread_persona))
        };
        assert_eq!(prepare("nobody-here"), Err(PERSONA_UNKNOWN.to_string()));
        assert!(!home.home_path.join(DESKS_FOLDER).exists(), "no desk for an unknown persona");
        assert_eq!(prepare("coach"), Ok(Some(home.home_path.join(DESKS_FOLDER).join("coach"))));
        assert!(entries(&home.home_path.join(DESKS_FOLDER).join("coach")).is_empty());
        let _ = std::fs::remove_dir_all(&parent);
    }
}
