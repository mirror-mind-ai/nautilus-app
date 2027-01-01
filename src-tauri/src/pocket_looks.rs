//! CV-021.DS-008: how each subject looks on the phone's list, from what the window already keeps.
//! The Journey preferences hold when each subject's last turn was, the phrase the app's own model
//! wrote for it (CR431) and each Journey's chosen appearance; the pictures are the files the window
//! shows (`journey_appearance`). Nothing here is a new record: an entry that cannot be read is left
//! out alone, and a preferences file that cannot be read leaves the list as it was.

use crate::conversation_subject::persona_subject_key;
use crate::pocket_door::{Subject, SubjectList};
use serde_json::Value;

/// The window's ceiling for a turn's phrase (`turnPhrase.ts`).
const PHRASE_MAX_CHARS: usize = 160;
const ICON_MAX_CHARS: usize = 24;

/// A picture the phone asks for by route.
#[derive(Clone, Debug, PartialEq, Eq)]
pub(crate) enum PictureOf {
    Me,
    Journey(String),
    Persona(String),
}

/// The list with each subject's last turn, phrase, picture and icon, and the person's photo.
/// `preferences` is the Journey preferences file as the window saved it; `tag` says the tag of a
/// stored picture, or none.
pub(crate) fn dress(list: SubjectList, preferences: Option<&str>, tag: &dyn Fn(&PictureOf) -> Option<String>) -> SubjectList {
    let kept = Preferences::read(preferences);
    let journeys = list
        .journeys
        .into_iter()
        .map(|journey| {
            let (picture, icon) = match kept.appearance(&journey.id) {
                Some(Appearance::Custom) => (tag(&PictureOf::Journey(journey.id.clone())), None),
                Some(Appearance::System(icon)) => (None, Some(icon)),
                None => (None, None),
            };
            let key = journey.id.clone();
            Subject { picture, icon, ..kept.with_last_turn(journey, &key) }
        })
        .collect();
    let personas = list
        .personas
        .into_iter()
        .map(|persona| {
            let picture = tag(&PictureOf::Persona(persona.id.clone()));
            match persona_subject_key(&persona.id) {
                Ok(key) => Subject { picture, ..kept.with_last_turn(persona, &key) },
                Err(_) => Subject { picture, ..persona },
            }
        })
        .collect();
    SubjectList { journeys, personas, me: tag(&PictureOf::Me) }
}

/// Whether the window shows a Journey's custom image, which it does only while that is the
/// appearance chosen for it: a file left behind by another choice is not shown.
pub(crate) fn journey_shows_picture(preferences: Option<&str>, id: &str) -> bool {
    matches!(Preferences::read(preferences).appearance(id), Some(Appearance::Custom))
}

enum Appearance {
    Custom,
    System(String),
}

/// The part of the Journey preferences the phone's list reads; empty when the file cannot be read.
struct Preferences(Value);

impl Preferences {
    fn read(file: Option<&str>) -> Self {
        let inner = file
            .and_then(|file| serde_json::from_str::<Value>(file).ok())
            .and_then(|value| value.get("preferences").filter(|inner| inner.is_object()).cloned());
        Self(inner.unwrap_or(Value::Null))
    }

    fn entry(&self, map: &str, key: &str) -> Option<&Value> {
        self.0.get(map)?.get(key)
    }

    fn last_turn_at(&self, key: &str) -> Option<String> {
        let at = self.entry("lastWorkedAtByJourneyId", key)?.as_str()?;
        chrono::DateTime::parse_from_rfc3339(at).is_ok().then(|| at.to_string())
    }

    /// The phrase of the subject's last turn, only while that turn is still the last one sent.
    fn phrase(&self, key: &str, last_turn_at: &str) -> Option<String> {
        let entry = self.entry("turnPhrases", key)?;
        let phrase = entry.get("phrase")?.as_str()?;
        let readable = !phrase.trim().is_empty() && phrase.chars().count() <= PHRASE_MAX_CHARS;
        (readable && entry.get("turnAt")?.as_str()? == last_turn_at).then(|| phrase.to_string())
    }

    fn with_last_turn(&self, subject: Subject, key: &str) -> Subject {
        let last_turn_at = self.last_turn_at(key);
        let phrase = last_turn_at.as_deref().and_then(|at| self.phrase(key, at));
        Subject { last_turn_at, phrase, ..subject }
    }

    fn appearance(&self, journey_id: &str) -> Option<Appearance> {
        let entry = self.entry("journeyAppearanceById", journey_id)?;
        match entry.get("kind")?.as_str()? {
            "custom" => Some(Appearance::Custom),
            "system" => {
                let icon = entry.get("icon")?.as_str()?;
                let plain = !icon.is_empty()
                    && icon.chars().count() <= ICON_MAX_CHARS
                    && icon.chars().all(|c| c.is_ascii_lowercase() || c.is_ascii_digit() || c == '-');
                plain.then(|| Appearance::System(icon.to_string()))
            }
            _ => None,
        }
    }
}

#[cfg(test)]
mod tests {
    use super::*;
    use crate::conversation_subject::persona_subject_key;
    use crate::pocket_door::Subject;
    use serde_json::{json, Value};

    const T1: &str = "2027-01-01T15:11:05.171Z";
    const T0: &str = "2026-12-31T23:04:38.115Z";

    fn subject(id: &str, name: &str) -> Subject {
        Subject { id: id.into(), name: name.into(), ..Subject::default() }
    }

    fn list() -> SubjectList {
        SubjectList {
            journeys: vec![subject("my-mirror", "Meu Mirror"), subject("work", "Work"), subject("doctor", "Doctor's Journey")],
            personas: vec![subject("doctor", "Doctor"), subject("writer", "Writer")],
            me: None,
        }
    }

    fn preferences(inner: Value) -> String {
        json!({ "schemaVersion": "0.1.0", "preferences": inner, "savedAt": T1 }).to_string()
    }

    fn doctor() -> String {
        persona_subject_key("doctor").unwrap()
    }

    fn no_pictures(_: &PictureOf) -> Option<String> {
        None
    }

    #[test]
    fn each_subject_carries_its_last_turn_and_that_turn_s_phrase_by_the_window_s_rule() {
        let file = preferences(json!({
            "lastWorkedAtByJourneyId": { "my-mirror": T1, "work": T1, doctor(): T0 },
            "turnPhrases": {
                "my-mirror": { "phrase": "Explained Montaigne's gesture", "turnAt": T1 },
                // A phrase of an earlier turn is not the last turn's: the window shows none.
                "work": { "phrase": "An older phrase", "turnAt": T0 },
                doctor(): { "phrase": "Explained how to keep a habit", "turnAt": T0 }
            }
        }));
        let dressed = dress(list(), Some(&file), &no_pictures);
        let mirror = &dressed.journeys[0];
        assert_eq!((mirror.last_turn_at.as_deref(), mirror.phrase.as_deref()), (Some(T1), Some("Explained Montaigne's gesture")));
        let work = &dressed.journeys[1];
        assert_eq!((work.last_turn_at.as_deref(), work.phrase.as_deref()), (Some(T1), None));
        let persona = &dressed.personas[0];
        assert_eq!((persona.last_turn_at.as_deref(), persona.phrase.as_deref()), (Some(T0), Some("Explained how to keep a habit")));
        // A persona's key does not dress the Journey of the same id, nor the other way round.
        assert_eq!((dressed.journeys[2].last_turn_at.as_deref(), dressed.journeys[2].phrase.as_deref()), (None, None));
        assert_eq!(dressed.personas[1].last_turn_at, None);
    }

    #[test]
    fn a_journey_shows_its_custom_picture_or_its_system_icon_as_the_window_does() {
        let file = preferences(json!({
            "journeyAppearanceById": {
                "my-mirror": { "kind": "custom" },
                "work": { "kind": "system", "icon": "compass" },
                "doctor": { "kind": "custom" }
            }
        }));
        let tag = |which: &PictureOf| match which {
            PictureOf::Me => Some("me-1".to_string()),
            PictureOf::Journey(id) if id == "my-mirror" || id == "work" => Some(format!("journey-{id}")),
            PictureOf::Persona(id) if id == "doctor" => Some("persona-doctor".to_string()),
            _ => None,
        };
        let dressed = dress(list(), Some(&file), &tag);
        assert_eq!((dressed.journeys[0].picture.as_deref(), dressed.journeys[0].icon.as_deref()), (Some("journey-my-mirror"), None));
        // A file left from an earlier custom choice is not shown under a system icon.
        assert_eq!((dressed.journeys[1].picture.as_deref(), dressed.journeys[1].icon.as_deref()), (None, Some("compass")));
        // Custom chosen, but no picture stored: nothing to show.
        assert_eq!((dressed.journeys[2].picture.as_deref(), dressed.journeys[2].icon.as_deref()), (None, None));
        assert_eq!(dressed.personas[0].picture.as_deref(), Some("persona-doctor"));
        assert_eq!(dressed.personas[1].picture, None);
        assert_eq!(dressed.me.as_deref(), Some("me-1"));
        assert!(journey_shows_picture(Some(&file), "my-mirror"));
        assert!(!journey_shows_picture(Some(&file), "work"));
        assert!(!journey_shows_picture(Some(&file), "nowhere"));
        assert!(!journey_shows_picture(None, "my-mirror"));
    }

    #[test]
    fn an_entry_that_cannot_be_read_is_left_out_alone() {
        let file = preferences(json!({
            "lastWorkedAtByJourneyId": { "my-mirror": "yesterday", "work": T1 },
            "turnPhrases": {
                "work": { "phrase": "   ", "turnAt": T1 },
                doctor(): { "phrase": "x".repeat(161), "turnAt": T0 }
            },
            "journeyAppearanceById": { "my-mirror": { "kind": "system", "icon": "../compass" }, "work": "custom" }
        }));
        let dressed = dress(list(), Some(&file), &no_pictures);
        assert_eq!(dressed.journeys[0].last_turn_at, None);
        assert_eq!(dressed.journeys[0].icon, None);
        assert_eq!((dressed.journeys[1].last_turn_at.as_deref(), dressed.journeys[1].phrase.as_deref()), (Some(T1), None));
        assert_eq!(dressed.personas[0].phrase, None);
    }

    #[test]
    fn preferences_that_cannot_be_read_leave_the_list_with_its_pictures_only() {
        let tag = |which: &PictureOf| matches!(which, PictureOf::Me | PictureOf::Persona(_)).then(|| "t".to_string());
        for file in [None, Some("not json"), Some(r#"{"preferences": 3}"#), Some("[]")] {
            let dressed = dress(list(), file, &tag);
            assert!(dressed.journeys.iter().all(|s| s.last_turn_at.is_none() && s.phrase.is_none() && s.picture.is_none() && s.icon.is_none()));
            assert!(dressed.personas.iter().all(|s| s.picture.as_deref() == Some("t")), "a persona's picture needs no preference");
            assert_eq!(dressed.me.as_deref(), Some("t"));
            assert_eq!(dressed.journeys.len(), 3);
        }
    }

    #[test]
    fn the_dressed_list_serialises_as_the_route_promises() {
        let file = preferences(json!({
            "lastWorkedAtByJourneyId": { "work": T1 },
            "turnPhrases": { "work": { "phrase": "Fixed the build", "turnAt": T1 } },
            "journeyAppearanceById": { "work": { "kind": "system", "icon": "code" } }
        }));
        let tag = |which: &PictureOf| matches!(which, PictureOf::Persona(id) if id == "writer").then(|| "ab-12".to_string());
        let value = serde_json::to_value(dress(list(), Some(&file), &tag)).unwrap();
        assert_eq!(value["journeys"][1], json!({ "id": "work", "name": "Work", "running": false, "lastTurnAt": T1, "phrase": "Fixed the build", "icon": "code" }));
        assert_eq!(value["journeys"][0], json!({ "id": "my-mirror", "name": "Meu Mirror", "running": false }));
        assert_eq!(value["personas"][1], json!({ "id": "writer", "name": "Writer", "running": false, "picture": "ab-12" }));
        assert!(value.get("me").is_none(), "no photo, no field");
    }
}
