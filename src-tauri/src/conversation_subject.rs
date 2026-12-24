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
//! here instead. The Core itself holds the real subject (TS-8: C1 to C3): a persona key is sent to
//! the Core as `personaId`, never as a Journey, and there is no fixture.

pub(crate) const PERSONA_SUBJECT_PREFIX: &str = "persona--";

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

    #[test]
    fn a_key_reads_as_a_journey_or_a_persona_and_never_both() {
        assert_eq!(read_subject("mirror-desktop"), Ok(ConversationSubject::Journey("mirror-desktop".to_string())));
        assert_eq!(
            read_subject("persona--estrategista"),
            Ok(ConversationSubject::Persona("estrategista".to_string()))
        );
        // A key with the prefix but no persona is refused, never taken for a Journey.
        assert!(read_subject(PERSONA_SUBJECT_PREFIX).is_err());
        assert!(read_subject("persona--Estrategista").is_err());
    }
}
