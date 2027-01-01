//! CV-021.DS-006: what the Door tells a phone following a subject's turns.
//!
//! Every Pi event leaves Rust through `emit`, for turns started in the window and turns sent from
//! the phone alike. While the Door is open, `emit` hands the relay a copy. The relay reads from it
//! only the text of the answer and where a turn starts and ends; nothing the agent thought or did,
//! nothing from stderr and no error's words reach the phone. Each event gets an id
//! `<Door epoch>-<sequence>`, and a subject keeps its recent events so a phone that drops resumes
//! from the last one it had; when those are gone it gets a snapshot of the turn instead.

use serde_json::{json, Value};
use std::collections::{HashMap, VecDeque};
use std::sync::{Arc, Mutex};
use tokio::sync::broadcast;

/// What a subject keeps of its recent events, measured in the text they carry.
pub(crate) const SUBJECT_KEPT_BYTES: usize = 256 * 1024;
/// What an event costs besides its text, so a turn of empty events is bounded too.
const EVENT_OVERHEAD_BYTES: usize = 64;
/// Runs of a subject remembered as finished, so a late event of one does not start it again.
const RETIRED_RUNS_KEPT: usize = 8;
const LIVE_CAPACITY: usize = 1024;

/// The kind of a Pi event, as `emit` names it.
#[derive(Clone, Copy, Debug, PartialEq, Eq)]
pub(crate) enum PiEventKind {
    Started,
    Stdout,
    Stderr,
    Error,
    Cancelled,
    Done,
}

/// How the turn journal recorded the end of a turn.
#[derive(Clone, Copy, Debug, PartialEq, Eq)]
pub(crate) enum EndOutcome {
    Completed,
    Cancelled,
    Failed,
}

#[derive(Clone, Copy, Debug, PartialEq, Eq)]
pub(crate) enum TurnState {
    Running,
    Settled,
    Failed,
    Cancelled,
}

impl TurnState {
    fn word(self) -> &'static str {
        match self {
            TurnState::Running => "running",
            TurnState::Settled => "settled",
            TurnState::Failed => "failed",
            TurnState::Cancelled => "cancelled",
        }
    }
}

/// An event as the phone reads it.
#[derive(Clone, Debug, PartialEq, Eq)]
pub(crate) enum PocketEvent {
    TurnStarted { run_id: String },
    TextDelta { run_id: String, part: u32, text: String },
    TurnSettled { run_id: String },
    TurnFailed { run_id: String },
    TurnCancelled { run_id: String },
}

impl PocketEvent {
    pub(crate) fn name(&self) -> &'static str {
        match self {
            PocketEvent::TurnStarted { .. } => "turn_started",
            PocketEvent::TextDelta { .. } => "text_delta",
            PocketEvent::TurnSettled { .. } => "turn_settled",
            PocketEvent::TurnFailed { .. } => "turn_failed",
            PocketEvent::TurnCancelled { .. } => "turn_cancelled",
        }
    }

    pub(crate) fn data(&self) -> Value {
        match self {
            PocketEvent::TextDelta { run_id, part, text } => json!({ "runId": run_id, "part": part, "text": text }),
            PocketEvent::TurnStarted { run_id }
            | PocketEvent::TurnSettled { run_id }
            | PocketEvent::TurnFailed { run_id }
            | PocketEvent::TurnCancelled { run_id } => json!({ "runId": run_id }),
        }
    }

    fn size(&self) -> usize {
        EVENT_OVERHEAD_BYTES + match self {
            PocketEvent::TextDelta { text, .. } => text.len(),
            _ => 0,
        }
    }
}

/// One turn as the relay follows it: which agent message is showing and its text so far.
#[derive(Clone, Debug, PartialEq, Eq)]
pub(crate) struct TurnTrack {
    pub run_id: String,
    pub part: u32,
    pub text: String,
    pub state: TurnState,
    in_message: bool,
    awaiting_text: bool,
}

impl TurnTrack {
    pub(crate) fn new(run_id: &str) -> Self {
        Self { run_id: run_id.to_string(), part: 0, text: String::new(), state: TurnState::Running, in_message: false, awaiting_text: false }
    }
}

/// What one Pi event means for the phone. `outcome` is asked only at the end of the turn.
pub(crate) fn translate(
    track: &mut TurnTrack,
    kind: PiEventKind,
    content: &str,
    outcome: impl FnOnce() -> Option<EndOutcome>,
) -> Vec<PocketEvent> {
    if track.state != TurnState::Running {
        return Vec::new();
    }
    let run_id = track.run_id.clone();
    match kind {
        PiEventKind::Started => vec![PocketEvent::TurnStarted { run_id }],
        PiEventKind::Stdout => content.lines().filter_map(|line| read_line(track, line)).collect(),
        PiEventKind::Stderr | PiEventKind::Error => Vec::new(),
        PiEventKind::Cancelled => {
            track.state = TurnState::Cancelled;
            vec![PocketEvent::TurnCancelled { run_id }]
        }
        PiEventKind::Done => match outcome() {
            Some(EndOutcome::Completed) => {
                track.state = TurnState::Settled;
                vec![PocketEvent::TurnSettled { run_id }]
            }
            Some(EndOutcome::Cancelled) => {
                track.state = TurnState::Cancelled;
                vec![PocketEvent::TurnCancelled { run_id }]
            }
            Some(EndOutcome::Failed) | None => {
                track.state = TurnState::Failed;
                vec![PocketEvent::TurnFailed { run_id }]
            }
        },
    }
}

fn is_assistant(line: &Value) -> bool {
    line.pointer("/message/role").and_then(Value::as_str) == Some("assistant")
}

/// One line of Pi's output: only an agent message's start, its text and its end mean anything here.
/// A part begins at the first text of a message, so a message with only a tool leaves the last text showing.
fn read_line(track: &mut TurnTrack, line: &str) -> Option<PocketEvent> {
    let line: Value = serde_json::from_str(line.trim()).ok()?;
    match line.get("type").and_then(Value::as_str)? {
        "message_start" if is_assistant(&line) => {
            track.in_message = true;
            track.awaiting_text = true;
            None
        }
        "message_end" if is_assistant(&line) => {
            track.in_message = false;
            track.awaiting_text = false;
            None
        }
        "message_update" if track.in_message => {
            let event = line.get("assistantMessageEvent")?;
            if event.get("type").and_then(Value::as_str) != Some("text_delta") {
                return None;
            }
            let delta = event.get("delta").and_then(Value::as_str).filter(|delta| !delta.is_empty())?;
            if track.awaiting_text {
                track.awaiting_text = false;
                track.part += 1;
                track.text.clear();
            }
            track.text.push_str(delta);
            Some(PocketEvent::TextDelta { run_id: track.run_id.clone(), part: track.part, text: delta.to_string() })
        }
        _ => None,
    }
}

/// An event with its id, as kept and as sent.
#[derive(Debug, PartialEq, Eq)]
pub(crate) struct Stored {
    pub seq: u64,
    pub id: String,
    pub subject: String,
    pub event: PocketEvent,
}

/// What a stream sends: an event with its id and name, or the snapshot of the subject's turn.
#[derive(Clone, Debug, PartialEq)]
pub(crate) struct Frame {
    pub id: String,
    pub name: &'static str,
    pub data: Value,
}

impl Frame {
    pub(crate) fn of(stored: &Stored) -> Self {
        Frame { id: stored.id.clone(), name: stored.event.name(), data: stored.event.data() }
    }
}

/// Where a stream starts: the frames to send first, and the sequence after which live events follow.
#[derive(Debug, PartialEq)]
pub(crate) struct CatchUp {
    pub frames: Vec<Frame>,
    pub through: u64,
}

#[derive(Clone, Debug)]
pub(crate) enum Live {
    Event(Arc<Stored>),
    /// The Door closed: every stream ends.
    Closed,
}

#[derive(Default)]
struct SubjectLog {
    events: VecDeque<Arc<Stored>>,
    bytes: usize,
    /// The highest sequence this subject dropped for the size limit; a resume before it cannot be repeated.
    dropped_through: u64,
    turn: Option<TurnTrack>,
    retired: VecDeque<String>,
}

#[derive(Default)]
struct RelayState {
    epoch: Option<String>,
    seq: u64,
    subjects: HashMap<String, SubjectLog>,
}

/// The relay of one app: recording only while the Door is open.
pub(crate) struct PocketRelay {
    state: Mutex<RelayState>,
    live: broadcast::Sender<Live>,
}

impl Default for PocketRelay {
    fn default() -> Self {
        Self { state: Mutex::new(RelayState::default()), live: broadcast::channel(LIVE_CAPACITY).0 }
    }
}

impl PocketRelay {
    /// The Door opened at `epoch`: start recording from nothing.
    pub(crate) fn begin(&self, epoch: &str) {
        if let Ok(mut state) = self.state.lock() {
            *state = RelayState { epoch: Some(epoch.to_string()), ..RelayState::default() };
        }
    }

    /// The Door closed: forget everything and end every stream.
    pub(crate) fn end(&self) {
        if let Ok(mut state) = self.state.lock() {
            *state = RelayState::default();
        }
        let _ = self.live.send(Live::Closed);
    }

    pub(crate) fn subscribe(&self) -> broadcast::Receiver<Live> {
        self.live.subscribe()
    }

    /// A Pi event of `run_id` in `subject`, handed over by `emit`. Nothing happens while the Door is closed.
    pub(crate) fn observe(
        &self,
        subject: &str,
        run_id: &str,
        kind: PiEventKind,
        content: &str,
        outcome: impl FnOnce() -> Option<EndOutcome>,
    ) {
        let Ok(mut state) = self.state.lock() else { return };
        let Some(epoch) = state.epoch.clone() else { return };
        let log = state.subjects.entry(subject.to_string()).or_default();
        if log.retired.iter().any(|retired| retired == run_id) {
            return;
        }
        let fresh = log.turn.as_ref().is_none_or(|turn| turn.run_id != run_id);
        if fresh {
            if let Some(last) = log.turn.take() {
                log.retired.push_back(last.run_id);
                if log.retired.len() > RETIRED_RUNS_KEPT {
                    log.retired.pop_front();
                }
            }
        }
        let track = log.turn.get_or_insert_with(|| TurnTrack::new(run_id));
        let mut events = Vec::new();
        // The Door opened in the middle of this turn: the phone still learns that it runs.
        if fresh && kind != PiEventKind::Started {
            events.push(PocketEvent::TurnStarted { run_id: run_id.to_string() });
        }
        events.extend(translate(track, kind, content, outcome));
        for event in events {
            state.seq += 1;
            let seq = state.seq;
            let stored = Arc::new(Stored { seq, id: format!("{epoch}-{seq}"), subject: subject.to_string(), event });
            let log = state.subjects.get_mut(subject).expect("the subject's log was made above");
            log.bytes += stored.event.size();
            log.events.push_back(stored.clone());
            while log.bytes > SUBJECT_KEPT_BYTES {
                let Some(dropped) = log.events.pop_front() else { break };
                log.bytes -= dropped.event.size();
                log.dropped_through = dropped.seq;
            }
            let _ = self.live.send(Live::Event(stored));
        }
    }

    /// The id of `seq` in this opening of the Door.
    pub(crate) fn id_of(&self, seq: u64) -> Option<String> {
        let state = self.state.lock().ok()?;
        state.epoch.as_ref().map(|epoch| format!("{epoch}-{seq}"))
    }

    /// Where a stream of `subject` starts, given the last event id the phone had. `None` while the Door is closed.
    pub(crate) fn catch_up(&self, subject: &str, last_event_id: Option<&str>) -> Option<CatchUp> {
        let state = self.state.lock().ok()?;
        let epoch = state.epoch.as_deref()?;
        let log = state.subjects.get(subject);
        let kept_after = log.map_or(0, |log| log.dropped_through);
        let resumed = last_event_id
            .and_then(|id| sequence_of(id, epoch))
            .filter(|&last| last <= state.seq && last >= kept_after);
        let frames = match resumed {
            Some(last) => log
                .map(|log| log.events.iter().filter(|stored| stored.seq > last).map(|stored| Frame::of(stored)).collect())
                .unwrap_or_default(),
            None => vec![Frame { id: format!("{epoch}-{}", state.seq), name: "turn_snapshot", data: snapshot(log.and_then(|log| log.turn.as_ref())) }],
        };
        Some(CatchUp { frames, through: state.seq })
    }
}

/// The sequence an event id names, if it is of this opening of the Door.
fn sequence_of(id: &str, epoch: &str) -> Option<u64> {
    let (id_epoch, seq) = id.rsplit_once('-')?;
    if id_epoch != epoch {
        return None;
    }
    seq.parse().ok()
}

fn snapshot(turn: Option<&TurnTrack>) -> Value {
    match turn {
        Some(turn) => json!({ "runId": turn.run_id, "part": turn.part, "text": turn.text, "state": turn.state.word() }),
        None => json!({ "state": "idle" }),
    }
}

#[cfg(test)]
mod tests {
    use super::*;

    const CASES: &str = include_str!("pocket_relay.cases.json");
    const RUN: &str = "run-1";

    fn kind_of(word: &str) -> PiEventKind {
        match word {
            "started" => PiEventKind::Started,
            "stdout" => PiEventKind::Stdout,
            "stderr" => PiEventKind::Stderr,
            "error" => PiEventKind::Error,
            "cancelled" => PiEventKind::Cancelled,
            "done" => PiEventKind::Done,
            other => panic!("unknown kind {other}"),
        }
    }

    fn outcome_of(value: &Value) -> Option<EndOutcome> {
        match value.as_str() {
            Some("completed") => Some(EndOutcome::Completed),
            Some("cancelled") => Some(EndOutcome::Cancelled),
            Some(_) => Some(EndOutcome::Failed),
            None => None,
        }
    }

    /// The content `emit` would carry: one line, several lines, or raw text, each ending in a newline.
    fn content_of(step: &Value) -> String {
        if let Some(line) = step.get("line") {
            return format!("{line}\n");
        }
        if let Some(lines) = step.get("lines") {
            return lines.as_array().unwrap().iter().map(|line| format!("{line}\n")).collect();
        }
        if let Some(raw) = step.get("raw") {
            return format!("{}\n", raw.as_str().unwrap());
        }
        step.get("content").and_then(Value::as_str).unwrap_or("").to_string()
    }

    fn feed(relay: &PocketRelay, subject: &str, run: &str, step: &Value) {
        let kind = kind_of(step["kind"].as_str().unwrap());
        let outcome = step.get("outcome").map(outcome_of).unwrap_or(None);
        relay.observe(subject, run, kind, &content_of(step), || outcome);
    }

    fn expected(value: &Value) -> PocketEvent {
        let run_id = RUN.to_string();
        match value["event"].as_str().unwrap() {
            "turn_started" => PocketEvent::TurnStarted { run_id },
            "text_delta" => PocketEvent::TextDelta {
                run_id,
                part: value["part"].as_u64().unwrap() as u32,
                text: value["text"].as_str().unwrap().to_string(),
            },
            "turn_settled" => PocketEvent::TurnSettled { run_id },
            "turn_failed" => PocketEvent::TurnFailed { run_id },
            "turn_cancelled" => PocketEvent::TurnCancelled { run_id },
            other => panic!("unknown event {other}"),
        }
    }

    #[test]
    fn each_case_of_the_table_becomes_the_events_it_names() {
        let cases: Vec<Value> = serde_json::from_str(CASES).unwrap();
        assert!(cases.len() >= 8);
        for case in cases {
            let name = case["name"].as_str().unwrap();
            let mut track: Option<TurnTrack> = None;
            let mut events = Vec::new();
            for step in case["feed"].as_array().unwrap() {
                let kind = kind_of(step["kind"].as_str().unwrap());
                let outcome = step.get("outcome").map(outcome_of).unwrap_or(None);
                let track = track.get_or_insert_with(|| TurnTrack::new(RUN));
                events.extend(translate(track, kind, &content_of(step), || outcome));
            }
            // The relay announces a turn it first sees in its middle; the translation alone does not.
            if case["feed"][0]["kind"] != "started" {
                events.insert(0, PocketEvent::TurnStarted { run_id: RUN.to_string() });
            }
            let wanted: Vec<PocketEvent> = case["expect"].as_array().unwrap().iter().map(expected).collect();
            assert_eq!(events, wanted, "case: {name}");
        }
    }

    #[test]
    fn no_event_of_the_table_carries_a_private_word() {
        let cases: Vec<Value> = serde_json::from_str(CASES).unwrap();
        let relay = PocketRelay::default();
        relay.begin("1");
        for (index, case) in cases.iter().enumerate() {
            let run = format!("run-{index}");
            for step in case["feed"].as_array().unwrap() {
                feed(&relay, "work", &run, step);
            }
        }
        let caught = relay.catch_up("work", Some("1-0")).unwrap();
        assert!(caught.frames.len() > 10);
        for frame in caught.frames {
            let text = frame.data.to_string();
            assert!(!text.contains("private"), "{} carried {text}", frame.name);
            assert!(!text.contains("secret"), "{} carried {text}", frame.name);
        }
    }

    fn step(kind: &str) -> Value {
        json!({ "kind": kind })
    }

    fn started(relay: &PocketRelay, subject: &str, run: &str) {
        feed(relay, subject, run, &step("started"));
    }

    fn message(relay: &PocketRelay, subject: &str, run: &str) {
        feed(relay, subject, run, &json!({ "kind": "stdout", "line": { "type": "message_start", "message": { "role": "assistant" } } }));
    }

    fn says(relay: &PocketRelay, subject: &str, run: &str, text: &str) {
        feed(relay, subject, run, &json!({ "kind": "stdout", "line": { "type": "message_update", "assistantMessageEvent": { "type": "text_delta", "delta": text } } }));
    }

    fn ends(relay: &PocketRelay, subject: &str, run: &str) {
        feed(relay, subject, run, &json!({ "kind": "done", "outcome": "completed" }));
    }

    fn ids(caught: &CatchUp) -> Vec<String> {
        caught.frames.iter().map(|frame| frame.id.clone()).collect()
    }

    fn names(caught: &CatchUp) -> Vec<&'static str> {
        caught.frames.iter().map(|frame| frame.name).collect()
    }

    #[test]
    fn a_closed_door_records_nothing_and_has_nothing_to_catch_up() {
        let relay = PocketRelay::default();
        started(&relay, "work", "r1");
        assert_eq!(relay.catch_up("work", None), None);
        relay.begin("100");
        let caught = relay.catch_up("work", None).unwrap();
        assert_eq!(caught.frames, vec![Frame { id: "100-0".into(), name: "turn_snapshot", data: json!({ "state": "idle" }) }]);
        assert_eq!(caught.through, 0);
    }

    #[test]
    fn ids_carry_the_door_epoch_and_one_sequence_across_subjects() {
        let relay = PocketRelay::default();
        relay.begin("100");
        started(&relay, "work", "r1");
        started(&relay, "other", "r2");
        message(&relay, "work", "r1");
        says(&relay, "work", "r1", "um");
        let work = relay.catch_up("work", Some("100-0")).unwrap();
        assert_eq!(ids(&work), ["100-1", "100-3"]);
        assert_eq!(names(&work), ["turn_started", "text_delta"]);
        assert_eq!(work.through, 3);
        let other = relay.catch_up("other", Some("100-0")).unwrap();
        assert_eq!(ids(&other), ["100-2"]);
    }

    #[test]
    fn a_resume_repeats_only_what_came_after_the_last_id() {
        let relay = PocketRelay::default();
        relay.begin("100");
        started(&relay, "work", "r1");
        message(&relay, "work", "r1");
        says(&relay, "work", "r1", "um");
        says(&relay, "work", "r1", " dois");
        ends(&relay, "work", "r1");
        let caught = relay.catch_up("work", Some("100-2")).unwrap();
        assert_eq!(names(&caught), ["text_delta", "turn_settled"]);
        assert_eq!(caught.frames[0].data, json!({ "runId": "r1", "part": 1, "text": " dois" }));
        assert_eq!(caught.through, 4);
        assert_eq!(relay.catch_up("work", Some("100-4")).unwrap().frames, vec![]);
    }

    #[test]
    fn a_first_connection_gets_the_snapshot_of_the_running_turn() {
        let relay = PocketRelay::default();
        relay.begin("100");
        started(&relay, "work", "r1");
        message(&relay, "work", "r1");
        says(&relay, "work", "r1", "Vou ler.");
        message(&relay, "work", "r1");
        says(&relay, "work", "r1", "Pro");
        says(&relay, "work", "r1", "nto");
        let caught = relay.catch_up("work", None).unwrap();
        assert_eq!(
            caught.frames,
            vec![Frame { id: "100-4".into(), name: "turn_snapshot", data: json!({ "runId": "r1", "part": 2, "text": "Pronto", "state": "running" }) }],
        );
        assert_eq!(caught.through, 4);
    }

    #[test]
    fn a_snapshot_says_how_the_last_turn_ended() {
        let relay = PocketRelay::default();
        relay.begin("100");
        started(&relay, "work", "r1");
        feed(&relay, "work", "r1", &json!({ "kind": "cancelled", "content": "Pi invocation cancelled." }));
        let caught = relay.catch_up("work", Some("99-1")).unwrap();
        assert_eq!(caught.frames[0].name, "turn_snapshot");
        assert_eq!(caught.frames[0].data, json!({ "runId": "r1", "part": 0, "text": "", "state": "cancelled" }));
    }

    #[test]
    fn an_id_of_another_opening_or_not_understood_gets_a_snapshot() {
        let relay = PocketRelay::default();
        relay.begin("100");
        started(&relay, "work", "r1");
        for last in ["99-1", "100-7", "garbage", "100-", "-1"] {
            let caught = relay.catch_up("work", Some(last)).unwrap();
            assert_eq!(names(&caught), ["turn_snapshot"], "last id {last}");
        }
    }

    #[test]
    fn a_resume_from_before_what_the_size_limit_dropped_gets_a_snapshot() {
        let relay = PocketRelay::default();
        relay.begin("100");
        started(&relay, "work", "r1");
        message(&relay, "work", "r1");
        let chunk = "x".repeat(32 * 1024);
        for _ in 0..12 {
            says(&relay, "work", "r1", &chunk);
        }
        let from_start = relay.catch_up("work", Some("100-1")).unwrap();
        assert_eq!(names(&from_start), ["turn_snapshot"]);
        assert_eq!(from_start.frames[0].data["text"].as_str().unwrap().len(), 12 * chunk.len(), "the snapshot has the whole part");
        // 256 KiB keep the last seven chunks: sequences 7 to 13.
        let recent = relay.catch_up("work", Some("100-11")).unwrap();
        assert_eq!(names(&recent), ["text_delta", "text_delta"]);
        assert_eq!(recent.through, 13);
    }

    #[test]
    fn closing_forgets_everything_and_tells_every_stream() {
        let relay = PocketRelay::default();
        relay.begin("100");
        let mut live = relay.subscribe();
        started(&relay, "work", "r1");
        assert!(matches!(live.try_recv(), Ok(Live::Event(stored)) if stored.id == "100-1" && stored.subject == "work"));
        relay.end();
        assert!(matches!(live.try_recv(), Ok(Live::Closed)));
        started(&relay, "work", "r2");
        assert_eq!(relay.catch_up("work", None), None);
        relay.begin("200");
        let caught = relay.catch_up("work", Some("100-1")).unwrap();
        assert_eq!(caught.frames, vec![Frame { id: "200-0".into(), name: "turn_snapshot", data: json!({ "state": "idle" }) }]);
    }

    #[test]
    fn a_new_turn_replaces_the_last_and_a_late_event_of_the_last_is_ignored() {
        let relay = PocketRelay::default();
        relay.begin("100");
        started(&relay, "work", "r1");
        ends(&relay, "work", "r1");
        started(&relay, "work", "r2");
        ends(&relay, "work", "r1");
        message(&relay, "work", "r1");
        says(&relay, "work", "r1", "tarde");
        let caught = relay.catch_up("work", Some("100-0")).unwrap();
        assert_eq!(names(&caught), ["turn_started", "turn_settled", "turn_started"]);
        assert_eq!(caught.frames[2].data, json!({ "runId": "r2" }));
        let snapshot = relay.catch_up("work", None).unwrap();
        assert_eq!(snapshot.frames[0].data, json!({ "runId": "r2", "part": 0, "text": "", "state": "running" }));
    }

    #[test]
    fn the_end_of_a_turn_reads_the_journal_once_and_only_at_the_end() {
        let relay = PocketRelay::default();
        relay.begin("100");
        let asked = std::cell::Cell::new(0);
        relay.observe("work", "r1", PiEventKind::Started, "", || { asked.set(asked.get() + 1); None });
        relay.observe("work", "r1", PiEventKind::Stdout, "{\"type\":\"agent_start\"}\n", || { asked.set(asked.get() + 1); None });
        assert_eq!(asked.get(), 0);
        relay.observe("work", "r1", PiEventKind::Done, "Pi invocation finished.", || { asked.set(asked.get() + 1); Some(EndOutcome::Completed) });
        assert_eq!(asked.get(), 1);
        let closed = PocketRelay::default();
        closed.observe("work", "r1", PiEventKind::Done, "", || { asked.set(asked.get() + 1); None });
        assert_eq!(asked.get(), 1, "a closed Door does not read the journal");
    }
}
