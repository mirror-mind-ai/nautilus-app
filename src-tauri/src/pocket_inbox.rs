//! CV-021.DS-005: the messages a phone sent, kept on the computer before the window runs them. The
//! window may be suspended, closed or slow when a message arrives; what the Door accepted waits here,
//! in the app's data folder and per home, never in the Mirror home, until the window takes it as a
//! turn, exactly once, inside the turn's own admission (`start_pi_invocation`).
//!
//! A message's text is kept only while it waits: once taken it is in the Pi session, and once
//! refused the phone still has it. Its SHA-256 stays, so a repeated send is still recognised.
//!
//! Times are milliseconds since the Unix epoch, passed in, so every rule is tested without waiting.

use crate::turn_journal::TurnPhase;
use serde::{Deserialize, Serialize};
use sha2::{Digest, Sha256};
use std::path::{Path, PathBuf};
use std::sync::Mutex;

pub(crate) const INBOX_FILE: &str = "pocket-inbox.v1.json";
/// The composer's own ceiling (`COMPOSER_DRAFT_MAX_CHARS`).
pub(crate) const MESSAGE_TEXT_MAX_CHARS: usize = 51_200;
/// A message pending this long is said to wait for the computer's window (decision d).
pub(crate) const WAITING_AFTER_MS: i64 = 20_000;
pub(crate) const REASON_MAX_CHARS: usize = 300;
/// Resolved messages kept so a repeated send is still answered; pending ones are never pruned.
const RESOLVED_KEPT: usize = 32;
const INBOX_SCHEMA_VERSION: u32 = 1;
const INBOX_MAX_BYTES: u64 = 4 * 1024 * 1024;
const MESSAGE_ID_PREFIX: &str = "pm-";
const MESSAGE_ID_HEX: usize = 24;

#[derive(Clone, Copy, Debug, PartialEq, Eq, Serialize, Deserialize)]
#[serde(rename_all = "snake_case")]
pub(crate) enum MessageState {
    Pending,
    Taken,
    Refused,
}

#[derive(Clone, Debug, PartialEq, Eq, Serialize, Deserialize)]
#[serde(rename_all = "camelCase", deny_unknown_fields)]
pub(crate) struct InboxMessage {
    pub message_id: String,
    pub device_id: String,
    pub client_message_id: String,
    pub subject_key: String,
    pub text_sha256: String,
    pub text: Option<String>,
    pub received_at: i64,
    pub state: MessageState,
    pub run_id: Option<String>,
    pub reason: Option<String>,
    pub resolved_at: Option<i64>,
}

/// A message waiting for the window, as the window reads it.
#[derive(Clone, Debug, PartialEq, Eq, Serialize)]
#[serde(rename_all = "camelCase")]
pub(crate) struct PendingMessage {
    pub message_id: String,
    pub subject_key: String,
    pub text: String,
    pub received_at: i64,
}

#[derive(Debug, PartialEq, Eq)]
pub(crate) enum SendRefusal {
    BadRequest(String),
    /// The same device sent this `clientMessageId` before with another text.
    Conflict,
    /// A turn runs in the subject, or a message of the Pocket waits for it.
    Busy,
}

/// What the phone is told about a message it sent.
#[derive(Clone, Copy, Debug, PartialEq, Eq, Serialize)]
#[serde(rename_all = "snake_case")]
pub(crate) enum SentState {
    Sent,
    Waiting,
    Running,
    Settled,
    Refused,
}

#[derive(Debug, Default, PartialEq, Eq, Serialize, Deserialize)]
#[serde(rename_all = "camelCase", deny_unknown_fields)]
pub(crate) struct Inbox {
    messages: Vec<InboxMessage>,
}

#[derive(Serialize, Deserialize)]
#[serde(rename_all = "camelCase", deny_unknown_fields)]
struct InboxFile {
    schema_version: u32,
    messages: Vec<InboxMessage>,
}

fn sha256_hex(text: &str) -> String {
    Sha256::digest(text.as_bytes()).iter().map(|byte| format!("{byte:02x}")).collect()
}

fn valid_client_message_id(id: &str) -> bool {
    (8..=64).contains(&id.len()) && id.bytes().all(|byte| byte.is_ascii_alphanumeric() || byte == b'_' || byte == b'-')
}

/// One id per device and `clientMessageId`, so a repeated send names the same message.
fn message_id_of(device_id: &str, client_message_id: &str) -> String {
    let digest = sha256_hex(&format!("{device_id}\n{client_message_id}"));
    format!("{MESSAGE_ID_PREFIX}{}", &digest[..MESSAGE_ID_HEX])
}

pub(crate) fn valid_message_id(id: &str) -> bool {
    id.strip_prefix(MESSAGE_ID_PREFIX)
        .is_some_and(|hex| hex.len() == MESSAGE_ID_HEX && hex.bytes().all(|byte| matches!(byte, b'0'..=b'9' | b'a'..=b'f')))
}

impl Inbox {
    /// Keeps a message a device sent, or recognises it again. `running` says whether a turn runs in
    /// the subject now; it is read by the caller before this, so no other lock is taken here.
    pub(crate) fn receive(
        &mut self,
        device_id: &str,
        client_message_id: &str,
        subject_key: &str,
        text: &str,
        now: i64,
        running: bool,
    ) -> Result<(InboxMessage, bool), SendRefusal> {
        if !valid_client_message_id(client_message_id) {
            return Err(SendRefusal::BadRequest("A message needs a clientMessageId of 8 to 64 letters, digits, - or _.".to_string()));
        }
        if text.trim().is_empty() {
            return Err(SendRefusal::BadRequest("A message needs some text.".to_string()));
        }
        if text.chars().count() > MESSAGE_TEXT_MAX_CHARS {
            return Err(SendRefusal::BadRequest(format!("A message has at most {MESSAGE_TEXT_MAX_CHARS} characters.")));
        }
        let text_sha256 = sha256_hex(text);
        if let Some(existing) = self
            .messages
            .iter()
            .find(|message| message.device_id == device_id && message.client_message_id == client_message_id)
        {
            return if existing.text_sha256 == text_sha256 && existing.subject_key == subject_key {
                Ok((existing.clone(), false))
            } else {
                Err(SendRefusal::Conflict)
            };
        }
        let waiting = self.messages.iter().any(|message| message.state == MessageState::Pending && message.subject_key == subject_key);
        if running || waiting {
            return Err(SendRefusal::Busy);
        }
        let message = InboxMessage {
            message_id: message_id_of(device_id, client_message_id),
            device_id: device_id.to_string(),
            client_message_id: client_message_id.to_string(),
            subject_key: subject_key.to_string(),
            text_sha256,
            text: Some(text.to_string()),
            received_at: now,
            state: MessageState::Pending,
            run_id: None,
            reason: None,
            resolved_at: None,
        };
        self.messages.push(message.clone());
        Ok((message, true))
    }

    /// Fails unless `message_id` waits for `subject_key`; the window's admission calls it first.
    pub(crate) fn expect_pending(&self, message_id: &str, subject_key: &str) -> Result<(), String> {
        match self.messages.iter().find(|message| message.message_id == message_id) {
            Some(message) if message.subject_key != subject_key => Err("This message of the phone belongs to another subject.".to_string()),
            Some(message) if message.state == MessageState::Pending => Ok(()),
            Some(_) => Err("This message of the phone was already taken or refused.".to_string()),
            None => Err("This message of the phone is not kept on the computer.".to_string()),
        }
    }

    /// Marks a pending message taken by `run_id`, and drops its text (decision b).
    pub(crate) fn take(&mut self, message_id: &str, subject_key: &str, run_id: &str, now: i64) -> Result<(), String> {
        self.expect_pending(message_id, subject_key)?;
        let message = self.messages.iter_mut().find(|message| message.message_id == message_id).expect("checked above");
        message.state = MessageState::Taken;
        message.run_id = Some(run_id.to_string());
        message.text = None;
        message.resolved_at = Some(now);
        self.prune();
        Ok(())
    }

    /// Refuses a pending message with the reason the phone will show; `false` when it was not pending.
    pub(crate) fn refuse(&mut self, message_id: &str, reason: &str, now: i64) -> bool {
        let Some(message) = self
            .messages
            .iter_mut()
            .find(|message| message.message_id == message_id && message.state == MessageState::Pending)
        else {
            return false;
        };
        let reason: String = reason.trim().chars().take(REASON_MAX_CHARS).collect();
        message.state = MessageState::Refused;
        message.reason = Some(if reason.is_empty() { "The computer could not run this message.".to_string() } else { reason });
        message.text = None;
        message.resolved_at = Some(now);
        self.prune();
        true
    }

    /// The messages waiting for the window, oldest first.
    pub(crate) fn pending(&self) -> Vec<PendingMessage> {
        let mut pending: Vec<PendingMessage> = self
            .messages
            .iter()
            .filter(|message| message.state == MessageState::Pending)
            .filter_map(|message| {
                Some(PendingMessage {
                    message_id: message.message_id.clone(),
                    subject_key: message.subject_key.clone(),
                    text: message.text.clone()?,
                    received_at: message.received_at,
                })
            })
            .collect();
        pending.sort_by(|left, right| left.received_at.cmp(&right.received_at).then_with(|| left.message_id.cmp(&right.message_id)));
        pending
    }

    /// A message as the device that sent it may see it; another device's message is not there.
    pub(crate) fn sent_by(&self, device_id: &str, message_id: &str) -> Option<&InboxMessage> {
        self.messages.iter().find(|message| message.message_id == message_id && message.device_id == device_id)
    }

    fn prune(&mut self) {
        let mut resolved: Vec<(i64, String)> = self
            .messages
            .iter()
            .filter(|message| message.state != MessageState::Pending)
            .map(|message| (message.resolved_at.unwrap_or(message.received_at), message.message_id.clone()))
            .collect();
        if resolved.len() <= RESOLVED_KEPT {
            return;
        }
        resolved.sort_by(|left, right| right.cmp(left));
        let dropped: Vec<String> = resolved.into_iter().skip(RESOLVED_KEPT).map(|(_, id)| id).collect();
        self.messages.retain(|message| !dropped.contains(&message.message_id));
    }
}

/// What the phone is told, from the message and, once taken, the phase of its turn in the journal.
pub(crate) fn sent_state(message: &InboxMessage, now: i64, turn_phase: Option<TurnPhase>) -> SentState {
    match message.state {
        MessageState::Pending if now - message.received_at >= WAITING_AFTER_MS => SentState::Waiting,
        MessageState::Pending => SentState::Sent,
        MessageState::Refused => SentState::Refused,
        MessageState::Taken => match turn_phase {
            Some(TurnPhase::Admitted | TurnPhase::Running) => SentState::Running,
            // A later phase, or a record the journal no longer keeps: the turn is over.
            _ => SentState::Settled,
        },
    }
}

fn read_inbox(path: &Path) -> Result<Inbox, String> {
    let metadata = match std::fs::symlink_metadata(path) {
        Ok(metadata) => metadata,
        Err(error) if error.kind() == std::io::ErrorKind::NotFound => return Ok(Inbox::default()),
        Err(error) => return Err(format!("Could not read the phone's messages: {error}")),
    };
    if !metadata.is_file() || metadata.len() > INBOX_MAX_BYTES {
        return Err("The phone's messages file is not a plain file of the expected size.".to_string());
    }
    let text = std::fs::read_to_string(path).map_err(|error| format!("Could not read the phone's messages: {error}"))?;
    let file: InboxFile = serde_json::from_str(&text).map_err(|_| "The phone's messages file is not one this app wrote.".to_string())?;
    if file.schema_version != INBOX_SCHEMA_VERSION {
        return Err("The phone's messages file is not one this app wrote.".to_string());
    }
    Ok(Inbox { messages: file.messages })
}

fn write_inbox(path: &Path, inbox: &Inbox) -> Result<(), String> {
    let file = InboxFile { schema_version: INBOX_SCHEMA_VERSION, messages: inbox.messages.clone() };
    let text = serde_json::to_string_pretty(&file).map_err(|error| format!("Could not write the phone's messages: {error}"))?;
    crate::pocket_access::write_privately(path, text.as_bytes()).map_err(|error| format!("Could not write the phone's messages: {error}"))
}

/// One lock for every reader and writer of every home's file, so the Door and the window never
/// write over each other. The file is small and read whole each time.
static INBOX_LOCK: Mutex<()> = Mutex::new(());

/// Reads the file, lets `act` change it, and writes it back when it changed. A change that could not
/// be written is an error, and the caller must take it as not done.
pub(crate) fn with_inbox<R>(path: &Path, act: impl FnOnce(&mut Inbox) -> R) -> Result<R, String> {
    let _guard = INBOX_LOCK.lock().map_err(|_| "The phone's messages could not be read.".to_string())?;
    let mut inbox = read_inbox(path)?;
    let before = Inbox { messages: inbox.messages.clone() };
    let outcome = act(&mut inbox);
    if inbox != before {
        write_inbox(path, &inbox)?;
    }
    Ok(outcome)
}

/// Takes a pending message as the turn `run_id`: it must still wait for the subject, then `admit`
/// runs (the turn journal's admission), then the message is marked taken, all under the lock, so two
/// windows or two triggers cannot make two turns of one message.
pub(crate) fn take_message<T>(
    path: &Path,
    message_id: &str,
    subject_key: &str,
    run_id: &str,
    now: i64,
    admit: impl FnOnce() -> Result<T, String>,
) -> Result<T, String> {
    let _guard = INBOX_LOCK.lock().map_err(|_| "The phone's messages could not be read.".to_string())?;
    let mut inbox = read_inbox(path)?;
    inbox.expect_pending(message_id, subject_key)?;
    let admitted = admit()?;
    inbox.take(message_id, subject_key, run_id, now)?;
    write_inbox(path, &inbox)?;
    Ok(admitted)
}

/// Where the bound home keeps its file, or why there is none.
pub(crate) type InboxPath = std::sync::Arc<dyn Fn() -> Result<PathBuf, String> + Send + Sync>;

/// The word the window hears when a message arrives; reading the pending messages is the recovery.
pub(crate) const POCKET_MESSAGE_EVENT: &str = "nautilus-pocket-message";

/// The bound home's file.
pub(crate) fn inbox_path(app: &tauri::AppHandle) -> Result<PathBuf, String> {
    Ok(crate::home_state::home_state_dir(app)?.join(INBOX_FILE))
}

/// The window reads the messages waiting for it: when it opens, when it is seen again, when it hears
/// `POCKET_MESSAGE_EVENT`, and when a turn ends.
#[tauri::command(async)]
pub(crate) fn pocket_pending_messages(app: tauri::AppHandle) -> Result<Vec<PendingMessage>, String> {
    with_inbox(&inbox_path(&app)?, |inbox| inbox.pending())
}

/// The window refuses a message it cannot run, with the reason the phone will show; `false` when the
/// message no longer waits.
#[tauri::command(async)]
pub(crate) fn pocket_refuse_message(app: tauri::AppHandle, message_id: String, reason: String) -> Result<bool, String> {
    let now = crate::pocket_door::now_ms();
    with_inbox(&inbox_path(&app)?, |inbox| inbox.refuse(&message_id, &reason, now))
}

#[cfg(test)]
mod tests {
    use super::*;

    const T0: i64 = 1_800_000_000_000;
    const ID: &str = "client-0001";

    fn received(inbox: &mut Inbox, device: &str, client: &str, subject: &str, text: &str) -> InboxMessage {
        let (message, new) = inbox.receive(device, client, subject, text, T0, false).expect("received");
        assert!(new);
        message
    }

    fn temp_file(name: &str) -> PathBuf {
        let dir = std::env::temp_dir().join(format!("pocket-inbox-{name}-{}", std::process::id()));
        let _ = std::fs::remove_dir_all(&dir);
        std::fs::create_dir_all(&dir).unwrap();
        dir.join(INBOX_FILE)
    }

    #[test]
    fn a_message_is_kept_pending_with_its_text_and_an_id_of_the_door() {
        let mut inbox = Inbox::default();
        let message = received(&mut inbox, "device-a", ID, "my-mirror", "hello");
        assert!(valid_message_id(&message.message_id), "{}", message.message_id);
        assert_eq!(message.state, MessageState::Pending);
        assert_eq!(message.text.as_deref(), Some("hello"));
        assert_eq!(
            inbox.pending(),
            vec![PendingMessage { message_id: message.message_id.clone(), subject_key: "my-mirror".to_string(), text: "hello".to_string(), received_at: T0 }],
        );
    }

    #[test]
    fn a_repeated_send_names_the_same_message_and_another_text_is_a_conflict() {
        let mut inbox = Inbox::default();
        let first = received(&mut inbox, "device-a", ID, "my-mirror", "hello");
        let (again, new) = inbox.receive("device-a", ID, "my-mirror", "hello", T0 + 5, false).unwrap();
        assert_eq!((again.message_id.as_str(), new), (first.message_id.as_str(), false));
        assert_eq!(inbox.pending().len(), 1, "one message, not two");
        assert_eq!(inbox.receive("device-a", ID, "my-mirror", "hello!", T0, false), Err(SendRefusal::Conflict));
        assert_eq!(inbox.receive("device-a", ID, "other", "hello", T0, false), Err(SendRefusal::Conflict));
        // Another device may use the same id: it is its own message.
        let theirs = received(&mut inbox, "device-b", ID, "other", "hello");
        assert_ne!(theirs.message_id, first.message_id);
    }

    #[test]
    fn a_repeat_is_recognised_after_the_message_was_taken_and_its_text_dropped() {
        let mut inbox = Inbox::default();
        let first = received(&mut inbox, "device-a", ID, "my-mirror", "hello");
        inbox.take(&first.message_id, "my-mirror", "run-1", T0 + 1).unwrap();
        // Its turn runs now, and a repeat is still the same message, not busy.
        let (again, new) = inbox.receive("device-a", ID, "my-mirror", "hello", T0 + 2, true).unwrap();
        assert_eq!((again.message_id, again.state, new), (first.message_id, MessageState::Taken, false));
        assert_eq!(inbox.receive("device-a", ID, "my-mirror", "other text", T0, true), Err(SendRefusal::Conflict));
    }

    #[test]
    fn a_subject_with_a_running_turn_or_a_waiting_message_is_busy() {
        let mut inbox = Inbox::default();
        assert_eq!(inbox.receive("device-a", ID, "my-mirror", "hello", T0, true), Err(SendRefusal::Busy));
        assert!(inbox.pending().is_empty(), "nothing kept");
        received(&mut inbox, "device-a", ID, "my-mirror", "hello");
        assert_eq!(inbox.receive("device-b", "client-0002", "my-mirror", "too", T0, false), Err(SendRefusal::Busy));
        // Another subject is free.
        received(&mut inbox, "device-b", "client-0002", "another-subject", "too");
    }

    #[test]
    fn a_bad_message_is_refused_before_anything_is_kept() {
        let mut inbox = Inbox::default();
        for client in ["short", "has space-1", &"x".repeat(65), "accent-é-0001"] {
            assert!(matches!(inbox.receive("device-a", client, "s", "hello", T0, false), Err(SendRefusal::BadRequest(_))), "{client}");
        }
        assert!(matches!(inbox.receive("device-a", ID, "s", "  \n ", T0, false), Err(SendRefusal::BadRequest(_))));
        let longest = "é".repeat(MESSAGE_TEXT_MAX_CHARS);
        assert!(inbox.receive("device-a", ID, "s", &longest, T0, false).is_ok(), "counted in characters, not bytes");
        assert!(matches!(
            inbox.receive("device-a", "client-0002", "t", &format!("{longest}é"), T0, false),
            Err(SendRefusal::BadRequest(_))
        ));
    }

    #[test]
    fn taking_needs_a_message_pending_for_that_subject_and_happens_once() {
        let mut inbox = Inbox::default();
        let message = received(&mut inbox, "device-a", ID, "my-mirror", "hello");
        assert!(inbox.take(&message.message_id, "another-subject", "run-1", T0).is_err(), "another subject");
        assert!(inbox.take("pm-000000000000000000000000", "my-mirror", "run-1", T0).is_err(), "no such message");
        inbox.take(&message.message_id, "my-mirror", "run-1", T0 + 1).unwrap();
        assert!(inbox.take(&message.message_id, "my-mirror", "run-2", T0 + 2).is_err(), "taken once");
        let taken = inbox.sent_by("device-a", &message.message_id).unwrap();
        assert_eq!((taken.state, taken.run_id.as_deref(), taken.text.as_deref()), (MessageState::Taken, Some("run-1"), None));
        assert!(inbox.pending().is_empty());
    }

    #[test]
    fn a_refused_message_keeps_its_reason_bounded_and_drops_its_text() {
        let mut inbox = Inbox::default();
        let message = received(&mut inbox, "device-a", ID, "my-mirror", "hello");
        assert!(inbox.refuse(&message.message_id, &"r".repeat(REASON_MAX_CHARS + 50), T0 + 1));
        let refused = inbox.sent_by("device-a", &message.message_id).unwrap();
        assert_eq!((refused.state, refused.text.as_deref()), (MessageState::Refused, None));
        assert_eq!(refused.reason.as_ref().unwrap().chars().count(), REASON_MAX_CHARS);
        assert!(!inbox.refuse(&message.message_id, "again", T0 + 2), "only a pending message is refused");
        // A refused message frees the subject.
        received(&mut inbox, "device-a", "client-0002", "my-mirror", "hello again");
    }

    #[test]
    fn a_message_is_seen_only_by_the_device_that_sent_it() {
        let mut inbox = Inbox::default();
        let message = received(&mut inbox, "device-a", ID, "my-mirror", "hello");
        assert!(inbox.sent_by("device-a", &message.message_id).is_some());
        assert!(inbox.sent_by("device-b", &message.message_id).is_none());
    }

    #[test]
    fn resolved_messages_are_pruned_and_pending_ones_never() {
        let mut inbox = Inbox::default();
        let waiting = received(&mut inbox, "device-a", "client-waiting", "subject-waiting", "wait");
        for index in 0..(RESOLVED_KEPT + 5) {
            let message = received(&mut inbox, "device-a", &format!("client-{index:04}"), &format!("subject-{index}"), "x");
            inbox.take(&message.message_id, &format!("subject-{index}"), &format!("run-{index}"), T0 + index as i64).unwrap();
        }
        assert!(inbox.sent_by("device-a", &waiting.message_id).is_some(), "the pending one stays");
        assert!(inbox.sent_by("device-a", &message_id_of("device-a", "client-0000")).is_none(), "the oldest resolved went");
        let last = format!("client-{:04}", RESOLVED_KEPT + 4);
        assert!(inbox.sent_by("device-a", &message_id_of("device-a", &last)).is_some(), "the newest resolved stays");
        assert_eq!(inbox.messages.len(), RESOLVED_KEPT + 1);
    }

    #[test]
    fn the_phone_is_told_only_what_is_known() {
        let mut inbox = Inbox::default();
        let message = received(&mut inbox, "device-a", ID, "my-mirror", "hello");
        assert_eq!(sent_state(&message, T0 + WAITING_AFTER_MS - 1, None), SentState::Sent);
        assert_eq!(sent_state(&message, T0 + WAITING_AFTER_MS, None), SentState::Waiting);
        // A phase the journal holds never makes a pending message running.
        assert_eq!(sent_state(&message, T0, Some(TurnPhase::Running)), SentState::Sent);
        inbox.take(&message.message_id, "my-mirror", "run-1", T0 + 1).unwrap();
        let taken = inbox.sent_by("device-a", &message.message_id).unwrap().clone();
        assert_eq!(sent_state(&taken, T0, Some(TurnPhase::Admitted)), SentState::Running);
        assert_eq!(sent_state(&taken, T0, Some(TurnPhase::Running)), SentState::Running);
        for over in [TurnPhase::TerminalDurable, TurnPhase::Projected, TurnPhase::OutboxEnqueued, TurnPhase::Settled, TurnPhase::Interrupted] {
            assert_eq!(sent_state(&taken, T0, Some(over)), SentState::Settled, "{over:?}");
        }
        assert_eq!(sent_state(&taken, T0, None), SentState::Settled, "a record the journal pruned");
        let refused = received(&mut inbox, "device-a", "client-0002", "other", "x");
        inbox.refuse(&refused.message_id, "no", T0);
        assert_eq!(sent_state(inbox.sent_by("device-a", &refused.message_id).unwrap(), T0, None), SentState::Refused);
    }

    #[test]
    fn the_file_survives_a_restart_and_holds_text_only_while_pending() {
        let path = temp_file("restart");
        let (message, _) = with_inbox(&path, |inbox| inbox.receive("device-a", ID, "my-mirror", "a private line", T0, false)).unwrap().unwrap();
        assert!(std::fs::read_to_string(&path).unwrap().contains("a private line"));
        assert_eq!(with_inbox(&path, |inbox| inbox.pending()).unwrap()[0].text, "a private line");
        let taken = take_message(&path, &message.message_id, "my-mirror", "run-1", T0 + 1, || Ok("admitted")).unwrap();
        assert_eq!(taken, "admitted");
        let written = std::fs::read_to_string(&path).unwrap();
        assert!(!written.contains("a private line"), "{written}");
        assert!(written.contains("run-1"));
        #[cfg(unix)]
        {
            use std::os::unix::fs::PermissionsExt;
            assert_eq!(std::fs::metadata(&path).unwrap().permissions().mode() & 0o777, 0o600);
        }
    }

    #[test]
    fn taking_admits_only_a_pending_message_and_a_failed_admission_leaves_it_pending() {
        let path = temp_file("take");
        let (message, _) = with_inbox(&path, |inbox| inbox.receive("device-a", ID, "my-mirror", "hello", T0, false)).unwrap().unwrap();
        let refused = take_message(&path, &message.message_id, "my-mirror", "run-1", T0, || Err::<(), _>("journal full".to_string()));
        assert_eq!(refused, Err("journal full".to_string()));
        assert_eq!(with_inbox(&path, |inbox| inbox.pending().len()).unwrap(), 1, "still waiting");
        let mut admitted = 0;
        take_message(&path, &message.message_id, "my-mirror", "run-1", T0, || { admitted += 1; Ok(()) }).unwrap();
        let again = take_message(&path, &message.message_id, "my-mirror", "run-2", T0, || { admitted += 1; Ok(()) });
        assert!(again.is_err());
        assert_eq!(admitted, 1, "the second taking never reaches the admission");
    }

    #[test]
    fn a_file_that_is_not_ours_is_an_error_not_an_empty_inbox() {
        let path = temp_file("foreign");
        std::fs::write(&path, "{\"schemaVersion\":9,\"messages\":[]}").unwrap();
        assert!(with_inbox(&path, |inbox| inbox.pending()).is_err());
        std::fs::write(&path, "not json").unwrap();
        assert!(with_inbox(&path, |inbox| inbox.pending()).is_err());
        assert_eq!(with_inbox(&temp_file("missing"), |inbox| inbox.pending().len()), Ok(0));
    }
}
