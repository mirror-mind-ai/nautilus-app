//! CV-015.DS-001.TS-1: what a conversation is about, a Journey or a persona.
//!
//! A persona's conversation travels the same machinery a Journey's does (thread, generations, run
//! authority, turn journal, outbox, provisioning leases), under a key that machinery treats as an
//! opaque Journey id. That key is the persona id behind a reserved prefix. This module and
//! `src/domain/conversationSubject.ts` are the only code that knows the prefix; both read the same
//! table of cases, `src/domain/conversationSubject.cases.json`, so the two sides cannot drift.
//!
//! The fields and folders that carry the key still say `journey` (`journeyId`,
//! `journey-threads/`): renaming them would touch every stabilised schema, so the debt stays named
//! here instead.
#![allow(dead_code)]

use std::path::Path;

pub(crate) const PERSONA_SUBJECT_PREFIX: &str = "persona--";
pub(crate) const PERSONA_NOT_AVAILABLE: &str = "A persona's conversation is not available in this build yet.";

/// The longest Journey id the frontend's patterns accept (`agentProfile.ts`, `journeyLanguages.ts`).
const MAX_KEY_LENGTH: usize = 80;

#[derive(Debug, PartialEq, Eq, Clone)]
pub(crate) enum ConversationSubject {
    Journey(String),
    Persona(String),
}

/// The Core's grammar for a new persona id (`isKebabSlug`): lowercase ASCII letters and digits in
/// runs joined by single hyphens, so a key is never made for an id the Core could not hold.
fn is_persona_id(persona_id: &str) -> bool {
    PERSONA_SUBJECT_PREFIX.len() + persona_id.len() <= MAX_KEY_LENGTH
        && persona_id.split('-').all(|run| {
            !run.is_empty() && run.bytes().all(|byte| byte.is_ascii_lowercase() || byte.is_ascii_digit())
        })
}

/// The key a persona's conversation uses wherever the machinery says `journey_id`.
pub(crate) fn persona_subject_key(persona_id: &str) -> Result<String, String> {
    if is_persona_id(persona_id) {
        Ok(format!("{PERSONA_SUBJECT_PREFIX}{persona_id}"))
    } else {
        Err("Persona id is not one a conversation can be held to.".to_string())
    }
}

/// Any key without the prefix is a Journey, read exactly as before. A key with the prefix is a
/// persona, or an error when what follows is not a persona id: it is never taken for a Journey.
pub(crate) fn read_subject(key: &str) -> Result<ConversationSubject, String> {
    match key.strip_prefix(PERSONA_SUBJECT_PREFIX) {
        None => Ok(ConversationSubject::Journey(key.to_string())),
        Some(persona_id) if is_persona_id(persona_id) => Ok(ConversationSubject::Persona(persona_id.to_string())),
        Some(_) => Err("Conversation key names no persona.".to_string()),
    }
}

/// CV-015.DS-001.TS-4: the Journey a turn's Mirror context is asked for: a Journey's own id, and
/// none for a persona, whose conversation belongs to no Journey. The Core accepts a null Journey
/// there today, so this is the same in Part 1 and Part 2.
pub(crate) fn context_journey(key: &str) -> Result<Option<String>, String> {
    Ok(match read_subject(key)? {
        ConversationSubject::Journey(journey_id) => Some(journey_id),
        ConversationSubject::Persona(_) => None,
    })
}

/// The Journey the Mirror Core is asked about for `key`: a Journey's own id; for a persona, nothing
/// in a release build, and its fixture Journey in a rehearsal home of a build with the skeleton.
pub(crate) fn core_journey_id(key: &str, home: &Path) -> Result<String, String> {
    match read_subject(key)? {
        ConversationSubject::Journey(journey_id) => Ok(journey_id),
        #[cfg(feature = "persona-skeleton")]
        ConversationSubject::Persona(persona_id) => fixture::journey_for(&persona_id, home),
        #[cfg(not(feature = "persona-skeleton"))]
        ConversationSubject::Persona(_) => {
            let _ = home;
            Err(PERSONA_NOT_AVAILABLE.to_string())
        }
    }
}

/// CV-015.DS-001.TS-2: until the Core holds a conversation with no Journey (C1 to C3), a persona's
/// conversation lives, in the Core only, under a Journey registered to stand in for it. Every app
/// file keeps the persona's key; the host bridge alone translates. Deleted by TS-8.
#[cfg(feature = "persona-skeleton")]
pub(crate) mod fixture {
    use serde_json::{json, Value};
    use std::path::Path;

    /// At the root of a Mirror home, written by a person or a script and never by the app.
    pub(crate) const REHEARSAL_MARKER: &str = "rehearsal-home.json";
    pub(crate) const NOT_A_REHEARSAL_HOME: &str = "A persona's conversation runs only in a rehearsal home for now.";
    const FIXTURE_PREFIX: &str = "fixture-persona-";
    /// The longest Journey slug the Core accepts (`isJourneySlug`).
    const MAX_SLUG_LENGTH: usize = 80;

    pub(crate) fn journey_for(persona_id: &str, home: &Path) -> Result<String, String> {
        if !is_rehearsal_home(home) {
            return Err(NOT_A_REHEARSAL_HOME.to_string());
        }
        let slug = format!("{FIXTURE_PREFIX}{persona_id}");
        if slug.len() > MAX_SLUG_LENGTH {
            return Err("This persona's id is too long for its fixture Journey.".to_string());
        }
        Ok(slug)
    }

    /// A regular file, not a link, holding `{"rehearsal": true}`.
    fn is_rehearsal_home(home: &Path) -> bool {
        let marker = home.join(REHEARSAL_MARKER);
        std::fs::symlink_metadata(&marker).is_ok_and(|metadata| metadata.file_type().is_file())
            && std::fs::read_to_string(&marker)
                .ok()
                .and_then(|text| serde_json::from_str::<Value>(&text).ok())
                .is_some_and(|marker| marker.get("rehearsal") == Some(&Value::Bool(true)))
    }

    pub(crate) fn is_fixture_journey(slug: &str) -> bool {
        slug.strip_prefix(FIXTURE_PREFIX).is_some_and(|persona_id| !persona_id.is_empty())
    }

    /// The Journey tree's roots without the fixtures, which are registered at the root.
    pub(crate) fn without_fixture_journeys(roots: Value) -> Value {
        match roots {
            Value::Array(nodes) => Value::Array(
                nodes
                    .into_iter()
                    .filter(|node| !node.get("id").and_then(Value::as_str).is_some_and(is_fixture_journey))
                    .collect(),
            ),
            other => other,
        }
    }

    /// `addJourney`'s request for a persona's fixture: at the root, with no folder.
    pub(crate) fn registration(slug: &str, persona_id: &str) -> Value {
        json!({"request": {
            "slug": slug,
            "name": format!("Fixture of persona {persona_id}"),
            "description": format!("Stands in for the persona {persona_id} in a rehearsal home, while the Mirror Core cannot yet hold a conversation with no Journey."),
            "parentId": null,
        }})
    }
}

#[cfg(test)]
mod tests {
    use super::*;
    use serde_json::Value;

    fn cases(side: &str) -> Vec<Value> {
        let table: Value = serde_json::from_str(include_str!("../../src/domain/conversationSubject.cases.json")).unwrap();
        table[side].as_array().unwrap().clone()
    }

    fn text<'a>(case: &'a Value, field: &str) -> Option<&'a str> {
        case.get(field).and_then(Value::as_str)
    }

    #[test]
    fn makes_each_persona_key_of_the_shared_table() {
        for case in cases("make") {
            let persona_id = text(&case, "personaId").unwrap();
            match text(&case, "key") {
                Some(key) => assert_eq!(persona_subject_key(persona_id).as_deref(), Ok(key), "{persona_id}"),
                None => assert!(persona_subject_key(persona_id).is_err(), "{persona_id} should be refused"),
            }
        }
    }

    #[test]
    fn reads_each_key_of_the_shared_table() {
        for case in cases("read") {
            let key = text(&case, "key").unwrap();
            let expected = match (text(&case, "journey"), text(&case, "persona")) {
                (Some(journey), _) => Some(ConversationSubject::Journey(journey.to_string())),
                (_, Some(persona)) => Some(ConversationSubject::Persona(persona.to_string())),
                _ => None,
            };
            match expected {
                Some(subject) => assert_eq!(read_subject(key), Ok(subject), "{key}"),
                None => assert!(read_subject(key).is_err(), "{key} should be refused"),
            }
        }
    }

    #[test]
    fn every_key_it_makes_passes_the_journey_id_sanitizer_and_reads_back() {
        let made: Vec<(String, String)> = cases("make")
            .iter()
            .filter_map(|case| Some((text(case, "personaId")?.to_string(), text(case, "key")?.to_string())))
            .collect();
        assert!(made.len() > 3);
        for (persona_id, key) in made {
            assert_eq!(crate::sanitize_journey_id(&key), Ok(key.clone()));
            assert_eq!(read_subject(&key), Ok(ConversationSubject::Persona(persona_id)));
        }
    }

    fn scratch_home(label: &str) -> std::path::PathBuf {
        let home = std::env::temp_dir().join(format!("cv015-subject-{label}-{}-{:?}", std::process::id(), std::thread::current().id()));
        let _ = std::fs::remove_dir_all(&home);
        std::fs::create_dir_all(&home).unwrap();
        home
    }

    #[test]
    fn a_journey_is_asked_about_as_itself_in_any_build_and_any_home() {
        let home = scratch_home("journey");
        assert_eq!(core_journey_id("mirror-desktop", &home), Ok("mirror-desktop".to_string()));
        assert!(core_journey_id("persona--", &home).is_err());
        let _ = std::fs::remove_dir_all(&home);
    }

    #[cfg(not(feature = "persona-skeleton"))]
    #[test]
    fn without_the_skeleton_a_persona_is_never_asked_about_even_in_a_rehearsal_home() {
        let home = scratch_home("no-skeleton");
        std::fs::write(home.join("rehearsal-home.json"), r#"{"rehearsal": true}"#).unwrap();
        assert_eq!(core_journey_id("persona--estrategista", &home), Err(PERSONA_NOT_AVAILABLE.to_string()));
        let _ = std::fs::remove_dir_all(&home);
    }

    #[cfg(feature = "persona-skeleton")]
    mod skeleton {
        use super::super::*;
        use super::scratch_home;
        use serde_json::json;

        #[test]
        fn in_a_rehearsal_home_a_persona_is_asked_about_as_its_fixture_journey() {
            let home = scratch_home("rehearsal");
            std::fs::write(home.join(fixture::REHEARSAL_MARKER), r#"{"rehearsal": true}"#).unwrap();
            assert_eq!(core_journey_id("persona--estrategista", &home), Ok("fixture-persona-estrategista".to_string()));
            assert_eq!(core_journey_id("mirror-desktop", &home), Ok("mirror-desktop".to_string()));
            let _ = std::fs::remove_dir_all(&home);
        }

        #[test]
        fn a_home_that_did_not_opt_in_refuses_a_persona() {
            let missing = scratch_home("unmarked");
            let declined = scratch_home("declined");
            std::fs::write(declined.join(fixture::REHEARSAL_MARKER), r#"{"rehearsal": false}"#).unwrap();
            let garbled = scratch_home("garbled");
            std::fs::write(garbled.join(fixture::REHEARSAL_MARKER), "rehearsal").unwrap();
            let folder = scratch_home("folder");
            std::fs::create_dir_all(folder.join(fixture::REHEARSAL_MARKER)).unwrap();
            for home in [&missing, &declined, &garbled, &folder] {
                assert_eq!(core_journey_id("persona--estrategista", home), Err(fixture::NOT_A_REHEARSAL_HOME.to_string()), "{}", home.display());
                let _ = std::fs::remove_dir_all(home);
            }
        }

        #[cfg(unix)]
        #[test]
        fn a_linked_marker_does_not_make_a_rehearsal_home() {
            let elsewhere = scratch_home("marker-target");
            std::fs::write(elsewhere.join("marker.json"), r#"{"rehearsal": true}"#).unwrap();
            let home = scratch_home("linked");
            std::os::unix::fs::symlink(elsewhere.join("marker.json"), home.join(fixture::REHEARSAL_MARKER)).unwrap();
            assert_eq!(core_journey_id("persona--estrategista", &home), Err(fixture::NOT_A_REHEARSAL_HOME.to_string()));
            let _ = std::fs::remove_dir_all(&home);
            let _ = std::fs::remove_dir_all(&elsewhere);
        }

        #[test]
        fn a_persona_whose_fixture_slug_the_core_would_refuse_is_refused_first() {
            let home = scratch_home("long");
            std::fs::write(home.join(fixture::REHEARSAL_MARKER), r#"{"rehearsal": true}"#).unwrap();
            let longest = "a".repeat(64);
            assert_eq!(core_journey_id(&format!("persona--{longest}"), &home), Ok(format!("fixture-persona-{longest}")));
            assert!(core_journey_id(&format!("persona--{longest}b"), &home).is_err());
            let _ = std::fs::remove_dir_all(&home);
        }

        #[test]
        fn a_fixture_journey_is_known_by_its_slug_and_left_out_of_the_roots() {
            assert!(fixture::is_fixture_journey("fixture-persona-estrategista"));
            assert!(!fixture::is_fixture_journey("mirror-desktop"));
            assert!(!fixture::is_fixture_journey("fixture-persona-"));
            let roots = json!([{"id": "mirror-desktop", "children": []}, {"id": "fixture-persona-estrategista", "children": []}]);
            assert_eq!(fixture::without_fixture_journeys(roots), json!([{"id": "mirror-desktop", "children": []}]));
        }

        #[test]
        fn a_fixture_journey_is_registered_at_the_root_with_no_folder_and_a_description_the_core_accepts() {
            let request = fixture::registration("fixture-persona-estrategista", "estrategista");
            assert_eq!(request["request"]["slug"], "fixture-persona-estrategista");
            assert_eq!(request["request"]["parentId"], serde_json::Value::Null);
            assert!(request["request"].get("projectPath").is_none());
            let description = request["request"]["description"].as_str().unwrap();
            assert!((20..=4000).contains(&description.len()), "{description}");
            assert!(description.contains("estrategista") && description.contains("rehearsal"));
            assert!(request["request"]["name"].as_str().unwrap().contains("estrategista"));
        }
    }
}
