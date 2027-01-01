//! CV-021.DS-002: the Door, the small HTTP server through which the Mirror Pocket on a phone reads
//! this app. It runs inside the app, on the Development channel only, listens on loopback only, and
//! answers one route: the list of subjects of the bound home. The phone reaches it through the
//! private network's own "serve", which the person sets up; the app runs no network command.
//!
//! CV-021.DS-003 guards it: a request must name this computer as its `Host`, carry no foreign
//! `Origin`, and, for any API route but pairing, a paired device's token (`pocket_access`). The
//! Pocket's own files stay open, since the phone must load the pairing screen before it has a token.
//!
//! CV-021.DS-004 adds the second read: a subject's Conversation, a page at a time from its end, read
//! straight from the files the window reads (`pocket_conversation`).
//!
//! CV-021.DS-005 adds the first write: a message to a subject, kept on the computer before the
//! window is told (`pocket_inbox`), and its state, which the phone follows.

use crate::runtime_channel::RuntimeChannel;
use axum::extract::{ConnectInfo, Request, State};
use axum::http::{header, HeaderMap, Method, StatusCode, Uri};
use axum::middleware::{self, Next};
use axum::response::{IntoResponse, Response};
use axum::body::Bytes;
use axum::extract::DefaultBodyLimit;
use axum::routing::{get, post};
use axum::{Json, Router};
use serde::{Deserialize, Serialize};
use serde_json::{json, Value};
use tauri::{AppHandle, Manager};
use std::collections::HashSet;
use std::net::{IpAddr, Ipv4Addr, SocketAddr};
use std::path::{Path, PathBuf};
use std::collections::VecDeque;
use std::sync::{Arc, Mutex, RwLock};
use crate::pocket_access::{Admitted, HomeAccess, Permission, Refusal};
use crate::conversation_subject::{persona_subject_key, read_subject, ConversationSubject};
use crate::pocket_conversation::{page, parse_page_request, CursorStale, PocketEntry, ReadRefusal};
use crate::pocket_inbox::{sent_state, with_inbox, InboxMessage, InboxPath, SendRefusal, SentState};
use crate::turn_journal::TurnPhase;
use crate::pocket_relay::{Frame, Live};
use crate::pocket_looks::PictureOf;
use tokio::sync::broadcast::error::RecvError;
use axum::extract::Path as RoutePath;
use axum::Extension;

/// A fixed port, so the address the phone keeps does not change between launches.
pub(crate) const POCKET_DOOR_PORT: u16 = 47615;
pub(crate) const SUBJECTS_ROUTE: &str = "/pocket/api/v1/subjects";
pub(crate) const PAIR_ROUTE: &str = "/pocket/api/v1/pair";
/// `kind` is `journey` or `persona`; `id` is the Journey's or the persona's own id.
pub(crate) const CONVERSATION_ROUTE: &str = "/pocket/api/v1/subjects/{kind}/{id}/conversation";
pub(crate) const MESSAGES_ROUTE: &str = "/pocket/api/v1/subjects/{kind}/{id}/messages";
pub(crate) const MESSAGE_ROUTE: &str = "/pocket/api/v1/subjects/{kind}/{id}/messages/{message_id}";
/// CV-021.DS-006: the subject's turns as server-sent events.
pub(crate) const EVENTS_ROUTE: &str = "/pocket/api/v1/subjects/{kind}/{id}/events";
/// CV-021.DS-007: a phone allowed to write stops a subject's running turn.
pub(crate) const STOP_ROUTE: &str = "/pocket/api/v1/subjects/{kind}/{id}/turns/{run_id}/cancel";
const RUN_ID_MAX_CHARS: usize = 128;
/// CV-021.DS-008: a subject's picture and the person's photo, by the tag the list carries.
pub(crate) const PICTURE_ROUTE: &str = "/pocket/api/v1/pictures/{kind}/{id}";
pub(crate) const PICTURE_ME_ROUTE: &str = "/pocket/api/v1/pictures/me";
const API_PREFIX: &str = "/pocket/api/";
/// A pairing request is a code and a device name; nothing larger is read.
const PAIR_BODY_LIMIT: usize = 4 * 1024;
/// A message of the composer's ceiling, four bytes a character at worst, and its id.
const MESSAGE_BODY_LIMIT: usize = 256 * 1024;

#[derive(Clone, Debug, Default, PartialEq, Eq, Serialize)]
#[serde(rename_all = "camelCase")]
pub(crate) struct Subject {
    pub id: String,
    pub name: String,
    pub running: bool,
    /// CV-021.DS-008: how the subject looks on the phone (`pocket_looks`); each is absent when the
    /// window keeps nothing for it.
    #[serde(skip_serializing_if = "Option::is_none")]
    pub last_turn_at: Option<String>,
    #[serde(skip_serializing_if = "Option::is_none")]
    pub phrase: Option<String>,
    /// The tag of the subject's picture, served by `PICTURE_ROUTE`.
    #[serde(skip_serializing_if = "Option::is_none")]
    pub picture: Option<String>,
    /// A Journey's system icon, by the id the window keeps.
    #[serde(skip_serializing_if = "Option::is_none")]
    pub icon: Option<String>,
}

#[derive(Clone, Debug, Default, PartialEq, Eq, Serialize)]
pub(crate) struct SubjectList {
    pub journeys: Vec<Subject>,
    pub personas: Vec<Subject>,
    /// CV-021.DS-008: the tag of the person's own photo, served by `PICTURE_ME_ROUTE`.
    #[serde(skip_serializing_if = "Option::is_none")]
    pub me: Option<String>,
}

/// Where the Door listens, or `None` on a channel that has no Door. The development channel has it
/// everywhere; the user build has it on macOS only (CV-021.DS-009: the first version ships there,
/// and Windows and Linux carry neither the Door nor its tab). The evaluation channel never has it.
pub(crate) fn door_address(channel: RuntimeChannel) -> Option<SocketAddr> {
    let has_door = match channel {
        RuntimeChannel::Development => true,
        RuntimeChannel::User => cfg!(target_os = "macos"),
        RuntimeChannel::Evaluation => false,
    };
    has_door.then(|| SocketAddr::new(IpAddr::V4(Ipv4Addr::LOCALHOST), POCKET_DOOR_PORT))
}

/// CV-021.DS-009: where the Pocket's pages are read from. A packaged app carries them in its
/// resources (`pocket/`, put there when the macOS build is bundled); a run from the repository has
/// no such folder yet and reads the build beside the sources.
pub(crate) fn pocket_root_from(resources: Option<PathBuf>, repository_build: PathBuf) -> PathBuf {
    match resources.map(|dir| dir.join("pocket")) {
        Some(bundled) if bundled.join("index.html").is_file() => bundled,
        _ => repository_build,
    }
}

/// Only a peer on this machine is answered. The private network's "serve" connects from loopback.
pub(crate) fn admits_peer(peer: &SocketAddr) -> bool {
    peer.ip().is_loopback()
}

/// The list the phone shows: the Journey tree flattened in its order, then the personas, each marked
/// when a turn runs on it. `running` holds subject keys: a Journey's id, or a persona's subject key.
pub(crate) fn subject_list(registry: Option<&str>, personas: &Value, running: &HashSet<String>) -> Result<SubjectList, String> {
    let mut journeys = Vec::new();
    if let Some(registry) = registry {
        let value: Value = serde_json::from_str(registry).map_err(|_| "The Journey registry is not valid JSON.".to_string())?;
        let roots = value.get("roots").and_then(Value::as_array).ok_or_else(|| "The Journey registry has no roots.".to_string())?;
        flatten_journeys(roots, running, &mut journeys)?;
    }
    let personas = personas
        .as_array()
        .ok_or_else(|| "The persona list is not a list.".to_string())?
        .iter()
        .map(|entry| {
            let id = entry.get("id").and_then(Value::as_str).ok_or_else(|| "A persona has no id.".to_string())?;
            let running = crate::conversation_subject::persona_subject_key(id).is_ok_and(|key| running.contains(&key));
            Ok(Subject { id: id.to_string(), name: name_or_id(entry, id), running, ..Subject::default() })
        })
        .collect::<Result<_, String>>()?;
    Ok(SubjectList { journeys, personas, me: None })
}

fn flatten_journeys(nodes: &[Value], running: &HashSet<String>, journeys: &mut Vec<Subject>) -> Result<(), String> {
    for node in nodes {
        let id = node.get("id").and_then(Value::as_str).ok_or_else(|| "A Journey has no id.".to_string())?;
        journeys.push(Subject { id: id.to_string(), name: name_or_id(node, id), running: running.contains(id), ..Subject::default() });
        if let Some(children) = node.get("children") {
            let children = children.as_array().ok_or_else(|| "A Journey's children are not a list.".to_string())?;
            flatten_journeys(children, running, journeys)?;
        }
    }
    Ok(())
}

fn name_or_id(entry: &Value, id: &str) -> String {
    entry.get("name").and_then(Value::as_str).filter(|name| !name.trim().is_empty()).unwrap_or(id).to_string()
}

/// The file of the Pocket's build a request asks for, and its content type; `None` when the path
/// leaves the build or names nothing in it. Vite names every file plainly, so a segment with
/// anything else (`..`, an escape, a hidden file) is refused rather than decoded.
pub(crate) fn pocket_asset(root: &Path, request_path: &str) -> Option<(PathBuf, &'static str)> {
    let relative = match request_path {
        "/pocket" | "/pocket/" => "index.html",
        path => path.strip_prefix("/pocket/")?,
    };
    let plain = |segment: &str| {
        !segment.is_empty()
            && !segment.starts_with('.')
            && segment.chars().all(|c| c.is_ascii_alphanumeric() || matches!(c, '.' | '-' | '_'))
    };
    if !relative.split('/').all(plain) {
        return None;
    }
    let file = root.join(relative);
    let inside = file.canonicalize().ok()?.starts_with(root.canonicalize().ok()?);
    if !inside || !file.is_file() {
        return None;
    }
    Some((file, content_type(relative)))
}

fn content_type(file: &str) -> &'static str {
    match file.rsplit_once('.').map(|(_, extension)| extension) {
        Some("html") => "text/html; charset=utf-8",
        Some("js" | "mjs") => "text/javascript; charset=utf-8",
        Some("css") => "text/css; charset=utf-8",
        Some("json") => "application/json",
        Some("webmanifest") => "application/manifest+json",
        Some("svg") => "image/svg+xml",
        Some("png") => "image/png",
        Some("ico") => "image/x-icon",
        Some("woff2") => "font/woff2",
        _ => "application/octet-stream",
    }
}

pub(crate) type SubjectSource = Arc<dyn Fn() -> Result<SubjectList, String> + Send + Sync>;

/// A subject's Conversation, whole and oldest first, and whether a turn runs on it now.
pub(crate) struct ConversationReading {
    pub entries: Vec<PocketEntry>,
    pub running: bool,
}

/// Reads the Conversation of a subject key; `None` when the subject has no thread yet.
pub(crate) type ConversationSource = Arc<dyn Fn(&str) -> Result<Option<ConversationReading>, ReadRefusal> + Send + Sync>;
/// Milliseconds since the Unix epoch; a test moves it by hand.
pub(crate) type Clock = Arc<dyn Fn() -> i64 + Send + Sync>;
/// Whether a turn runs in a subject now, by its key.
pub(crate) type RunningSource = Arc<dyn Fn(&str) -> Result<bool, String> + Send + Sync>;
/// The phase of a run in a subject's turn journal; `None` when the journal does not hold it.
pub(crate) type TurnPhaseSource = Arc<dyn Fn(&str, &str) -> Result<Option<TurnPhase>, String> + Send + Sync>;

/// A stored picture and its tag.
#[derive(Clone, Debug, PartialEq, Eq)]
pub(crate) struct Picture {
    pub tag: String,
    pub bytes: Vec<u8>,
}

/// Reads a picture the window shows; `None` when it keeps none.
pub(crate) type PictureSource = Arc<dyn Fn(&PictureOf) -> Result<Option<Picture>, String> + Send + Sync>;

/// Stops a run of a subject, by its key and the run id, through the window's own rule.
pub(crate) type StopSource = Arc<dyn Fn(&str, &str) -> Result<crate::RunStop, String> + Send + Sync>;

/// What sending is made of: where messages are kept, what runs, what the journal says, how the
/// window is told that a message arrived, and how a running turn is stopped.
#[derive(Clone)]
pub(crate) struct Sending {
    pub inbox: InboxPath,
    pub running: RunningSource,
    pub turn_phase: TurnPhaseSource,
    pub notify: Arc<dyn Fn() + Send + Sync>,
    pub stop: StopSource,
}

/// What the Door is made of: where the list comes from, where the Pocket's build is, who is paired,
/// what time it is, and the names the person gave this computer in their private network.
#[derive(Clone)]
pub(crate) struct DoorParts {
    pub source: SubjectSource,
    pub conversations: ConversationSource,
    pub pictures: PictureSource,
    pub pocket_root: PathBuf,
    pub access: Arc<HomeAccess>,
    pub clock: Clock,
    /// Changed by the app while the Door is open, so a name given in Settings applies at once.
    pub private_names: Arc<RwLock<Vec<String>>>,
    pub log: Arc<RequestLog>,
    pub sending: Sending,
    pub following: Following,
}

/// CV-021.DS-006: what a phone following a subject's turns is fed from, and how often the Door
/// shows it is alive when nothing happens.
#[derive(Clone)]
pub(crate) struct Following {
    pub relay: Arc<crate::pocket_relay::PocketRelay>,
    pub heartbeat: std::time::Duration,
}

/// The sign of life of a stream with nothing to say (choice d).
pub(crate) const FOLLOW_HEARTBEAT: std::time::Duration = std::time::Duration::from_secs(15);

impl Following {
    pub(crate) fn new(heartbeat: std::time::Duration) -> Self {
        Self { relay: Arc::new(crate::pocket_relay::PocketRelay::default()), heartbeat }
    }
}

pub(crate) const REQUEST_LOG_CAPACITY: usize = 200;
const LOGGED_ROUTE_MAX_CHARS: usize = 200;

/// One request the Door answered: when, from which device, which route and how. Never a body, a
/// query or a header, so no message and no token is ever kept.
#[derive(Clone, Debug, PartialEq, Eq, Serialize)]
#[serde(rename_all = "camelCase")]
pub(crate) struct RequestRecord {
    pub at: i64,
    pub device_id: Option<String>,
    pub method: String,
    pub route: String,
    pub status: u16,
}

/// The last requests, newest first, kept in memory while the app runs.
#[derive(Default)]
pub(crate) struct RequestLog {
    records: Mutex<VecDeque<RequestRecord>>,
}

impl RequestLog {
    pub(crate) fn record(&self, mut record: RequestRecord) {
        if record.route.chars().count() > LOGGED_ROUTE_MAX_CHARS {
            record.route = record.route.chars().take(LOGGED_ROUTE_MAX_CHARS).collect();
        }
        let Ok(mut records) = self.records.lock() else { return };
        records.push_front(record);
        records.truncate(REQUEST_LOG_CAPACITY);
    }

    pub(crate) fn records(&self) -> Vec<RequestRecord> {
        self.records.lock().map(|records| records.iter().cloned().collect()).unwrap_or_default()
    }
}

#[derive(Clone)]
struct DoorState {
    source: SubjectSource,
    conversations: ConversationSource,
    pictures: PictureSource,
    pocket_root: Arc<PathBuf>,
    access: Arc<HomeAccess>,
    clock: Clock,
    private_names: Arc<RwLock<Vec<String>>>,
    log: Arc<RequestLog>,
    sending: Sending,
    following: Following,
}

fn door_error(status: StatusCode, error: &str, message: &str) -> Response {
    (status, Json(json!({ "error": error, "message": message }))).into_response()
}

pub(crate) fn router(parts: DoorParts) -> Router {
    let state = DoorState {
        source: parts.source,
        conversations: parts.conversations,
        pictures: parts.pictures,
        pocket_root: Arc::new(parts.pocket_root),
        access: parts.access,
        clock: parts.clock,
        private_names: parts.private_names,
        log: parts.log,
        sending: parts.sending,
        following: parts.following,
    };
    // The last layer added runs first: the log sees every answer, then loopback, Host and Origin,
    // and the device.
    Router::new()
        .route(SUBJECTS_ROUTE, get(subjects))
        .route(CONVERSATION_ROUTE, get(conversation))
        .route(MESSAGES_ROUTE, post(send_message).layer(DefaultBodyLimit::max(MESSAGE_BODY_LIMIT)))
        .route(MESSAGE_ROUTE, get(message_state))
        .route(EVENTS_ROUTE, get(follow))
        .route(STOP_ROUTE, post(stop_turn))
        .route(PICTURE_ROUTE, get(subject_picture))
        .route(PICTURE_ME_ROUTE, get(my_picture))
        .route(PAIR_ROUTE, post(pair).layer(DefaultBodyLimit::max(PAIR_BODY_LIMIT)))
        .fallback(pocket_files)
        .layer(middleware::from_fn_with_state(state.clone(), paired_device_only))
        .layer(middleware::from_fn_with_state(state.clone(), own_host_and_origin_only))
        .layer(middleware::from_fn(loopback_only))
        .layer(middleware::from_fn_with_state(state.clone(), record_request))
        .with_state(state)
}

async fn record_request(State(state): State<DoorState>, request: Request, next: Next) -> Response {
    let method = request.method().to_string();
    let route = request.uri().path().to_string();
    let response = next.run(request).await;
    let device_id = response.extensions().get::<Admitted>().map(|admitted| admitted.device_id.clone());
    state.log.record(RequestRecord { at: (state.clock)(), device_id, method, route, status: response.status().as_u16() });
    response
}

async fn loopback_only(ConnectInfo(peer): ConnectInfo<SocketAddr>, request: Request, next: Next) -> Response {
    if !admits_peer(&peer) {
        return door_error(StatusCode::FORBIDDEN, "loopback_only", "The Door answers this computer only.");
    }
    next.run(request).await
}

async fn own_host_and_origin_only(State(state): State<DoorState>, request: Request, next: Next) -> Response {
    let headers = request.headers();
    let host = headers.get(header::HOST).and_then(|value| value.to_str().ok());
    let names = state.private_names.read().map(|names| names.clone()).unwrap_or_default();
    if !crate::pocket_access::admits_host(host, &names) {
        return door_error(StatusCode::FORBIDDEN, "host_refused", "The Door answers only under this computer's own names.");
    }
    let origin = match headers.get(header::ORIGIN).map(|value| value.to_str()) {
        None => None,
        Some(Ok(origin)) => Some(origin),
        Some(Err(_)) => return door_error(StatusCode::FORBIDDEN, "origin_refused", "The Door answers only its own page."),
    };
    if !crate::pocket_access::admits_origin(origin, host.unwrap_or_default()) {
        return door_error(StatusCode::FORBIDDEN, "origin_refused", "The Door answers only its own page.");
    }
    next.run(request).await
}

/// The token from `Authorization: Bearer <token>`, the only place the Door reads one.
fn bearer_token(request: &Request) -> Option<String> {
    let value = request.headers().get(header::AUTHORIZATION)?.to_str().ok()?;
    let (scheme, token) = value.split_once(' ')?;
    (scheme.eq_ignore_ascii_case("bearer") && !token.trim().is_empty()).then(|| token.trim().to_string())
}

fn locked_out(retry_after_ms: i64) -> Response {
    let seconds = ((retry_after_ms + 999) / 1000).max(1).to_string();
    let mut response = door_error(StatusCode::TOO_MANY_REQUESTS, "locked_out", "Too many wrong attempts. Try again later.");
    if let Ok(value) = header::HeaderValue::from_str(&seconds) {
        response.headers_mut().insert(header::RETRY_AFTER, value);
    }
    response
}

async fn paired_device_only(State(state): State<DoorState>, mut request: Request, next: Next) -> Response {
    let path = request.uri().path();
    if !path.starts_with(API_PREFIX) || path == PAIR_ROUTE {
        return next.run(request).await;
    }
    let token = bearer_token(&request);
    let now = (state.clock)();
    let verdict = match state.access.with(|access| access.admit(token.as_deref(), now)) {
        Ok(verdict) => verdict,
        Err(message) => return door_error(StatusCode::SERVICE_UNAVAILABLE, "access_unavailable", &message),
    };
    let admitted = match verdict {
        Ok(admitted) => admitted,
        Err(Refusal::LockedOut { retry_after_ms }) => return locked_out(retry_after_ms),
        Err(_) => {
            let mut response = door_error(StatusCode::UNAUTHORIZED, "unauthenticated", "This device is not paired with the computer.");
            response.headers_mut().insert(header::WWW_AUTHENTICATE, header::HeaderValue::from_static("Bearer"));
            return response;
        }
    };
    let reads = matches!(*request.method(), Method::GET | Method::HEAD);
    if !reads && admitted.permission == Permission::Read {
        return door_error(StatusCode::FORBIDDEN, "read_only", "This device can only read. Allow it to write in the app on the computer.");
    }
    request.extensions_mut().insert::<Admitted>(admitted.clone());
    let mut response = next.run(request).await;
    // Carried back out, so the log can say which device it answered.
    response.extensions_mut().insert::<Admitted>(admitted);
    response
}

#[derive(Deserialize)]
#[serde(rename_all = "camelCase", deny_unknown_fields)]
struct PairRequest {
    code: String,
    device_name: String,
}

async fn pair(State(state): State<DoorState>, body: Bytes) -> Response {
    let Ok(request) = serde_json::from_slice::<PairRequest>(&body) else {
        return door_error(StatusCode::BAD_REQUEST, "bad_request", "A pairing is a code and a device name.");
    };
    let now = (state.clock)();
    let access = state.access.clone();
    // Pairing writes the devices file: off the async threads.
    let outcome = tokio::task::spawn_blocking(move || {
        access.with(|access| access.pair(&request.code, &request.device_name, now)).unwrap_or_else(|message| Err(Refusal::Unavailable(message)))
    })
    .await
    .unwrap_or_else(|_| Err(Refusal::Unavailable("The pairing stopped.".to_string())));
    match outcome {
        Ok(paired) => (
            [(header::CACHE_CONTROL, "no-store")],
            Json(json!({ "token": paired.token, "device": paired.device })),
        )
            .into_response(),
        Err(Refusal::CodeRefused) => {
            door_error(StatusCode::UNAUTHORIZED, "code_refused", "The code is not valid. Ask the computer for a new one.")
        }
        Err(Refusal::BadDeviceName) => door_error(
            StatusCode::BAD_REQUEST,
            "bad_device_name",
            &format!("Name this device in 1 to {} characters.", crate::pocket_access::DEVICE_NAME_MAX_CHARS),
        ),
        Err(Refusal::LockedOut { retry_after_ms }) => locked_out(retry_after_ms),
        Err(Refusal::Unavailable(message)) => door_error(StatusCode::SERVICE_UNAVAILABLE, "pairing_unavailable", &message),
        Err(Refusal::Unauthenticated) => door_error(StatusCode::UNAUTHORIZED, "code_refused", "The code is not valid."),
    }
}

async fn subjects(State(state): State<DoorState>) -> Response {
    // The reads take the app's command guard and may wait on the Mirror host: off the async threads.
    let source = state.source.clone();
    match tokio::task::spawn_blocking(move || source()).await {
        Ok(Ok(list)) => Json(list).into_response(),
        Ok(Err(message)) => door_error(StatusCode::SERVICE_UNAVAILABLE, "subjects_unavailable", &message),
        Err(_) => door_error(StatusCode::INTERNAL_SERVER_ERROR, "subjects_unavailable", "The subject list could not be read."),
    }
}

/// CV-021.DS-008: a subject's picture, named as its Conversation is.
async fn subject_picture(State(state): State<DoorState>, RoutePath((kind, id)): RoutePath<(String, String)>, headers: HeaderMap) -> Response {
    let which = match kind.as_str() {
        _ if !crate::journey_appearance::is_picture_id(&id) => None,
        "journey" => Some(PictureOf::Journey(id)),
        "persona" => Some(PictureOf::Persona(id)),
        _ => None,
    };
    let Some(which) = which else {
        return door_error(StatusCode::BAD_REQUEST, "bad_request", "A picture is named by a Journey's or a persona's id.");
    };
    picture(state, which, &headers).await
}

async fn my_picture(State(state): State<DoorState>, headers: HeaderMap) -> Response {
    picture(state, PictureOf::Me, &headers).await
}

/// The picture with its tag as `ETag`: the phone keeps it and asks again each time, and gets it
/// again only when the tag changed.
async fn picture(state: DoorState, which: PictureOf, headers: &HeaderMap) -> Response {
    let source = state.pictures.clone();
    let picture = match tokio::task::spawn_blocking(move || source(&which)).await {
        Ok(Ok(Some(picture))) => picture,
        Ok(Ok(None)) => return door_error(StatusCode::NOT_FOUND, "no_picture", "The computer keeps no picture for this."),
        Ok(Err(message)) => return door_error(StatusCode::SERVICE_UNAVAILABLE, "pictures_unavailable", &message),
        Err(_) => return door_error(StatusCode::SERVICE_UNAVAILABLE, "pictures_unavailable", "The picture could not be read."),
    };
    let etag = format!("\"{}\"", picture.tag);
    let kept = headers.get(header::IF_NONE_MATCH).and_then(|value| value.to_str().ok()).is_some_and(|value| value == etag);
    let cache = [(header::ETAG, etag), (header::CACHE_CONTROL, "private, no-cache".to_string())];
    if kept {
        return (StatusCode::NOT_MODIFIED, cache).into_response();
    }
    (cache, [(header::CONTENT_TYPE, "image/png")], picture.bytes).into_response()
}

fn unknown_subject() -> Response {
    door_error(StatusCode::NOT_FOUND, "unknown_subject", "This Mirror has no such Journey or persona.")
}

/// The subject key a route names, by the one table that knows the persona prefix; `None` for a kind
/// or an id no conversation can be held to.
fn subject_key(kind: &str, id: &str) -> Option<String> {
    match kind {
        "journey" => matches!(read_subject(id), Ok(ConversationSubject::Journey(_))).then(|| id.to_string()),
        "persona" => persona_subject_key(id).ok(),
        _ => None,
    }
}

/// Whether the subject list of this Mirror has the subject a route names.
async fn subject_known(state: &DoorState, kind: &str, id: &str) -> Result<bool, String> {
    let list = state.source.clone();
    let list = tokio::task::spawn_blocking(move || list())
        .await
        .map_err(|_| "The subject list could not be read.".to_string())??;
    let subjects = if kind == "journey" { list.journeys } else { list.personas };
    Ok(subjects.iter().any(|subject| subject.id == id))
}

async fn conversation(
    State(state): State<DoorState>,
    RoutePath((kind, id)): RoutePath<(String, String)>,
    Extension(admitted): Extension<Admitted>,
    uri: Uri,
) -> Response {
    let Some(key) = subject_key(&kind, &id) else { return unknown_subject() };
    let request = match parse_page_request(uri.query()) {
        Ok(request) => request,
        Err(message) => return door_error(StatusCode::BAD_REQUEST, "bad_request", &message),
    };
    let unavailable = |message: &str| door_error(StatusCode::SERVICE_UNAVAILABLE, "conversation_unavailable", message);
    // The reading takes the app's command guard and reads whole files: off the async threads.
    let source = state.conversations.clone();
    let reading = match tokio::task::spawn_blocking(move || source(&key)).await {
        Ok(Ok(Some(reading))) => reading,
        // No thread yet: an empty Conversation for a subject this Mirror has, and unknown otherwise.
        Ok(Ok(None)) => match subject_known(&state, &kind, &id).await {
            Ok(true) => ConversationReading { entries: Vec::new(), running: false },
            Ok(false) => return unknown_subject(),
            Err(message) => return unavailable(&message),
        },
        Ok(Err(ReadRefusal::OtherBuild(message))) => return door_error(StatusCode::CONFLICT, "other_build", &message),
        Ok(Err(ReadRefusal::Unavailable(message))) => return unavailable(&message),
        Err(_) => return unavailable("The Conversation could not be read."),
    };
    let mut entries = reading.entries;
    // In a persona's own Conversation every answer is the persona's; only another one is signed.
    if kind == "persona" {
        for entry in entries.iter_mut().filter(|entry| entry.persona.as_deref() == Some(id.as_str())) {
            entry.persona = None;
        }
    }
    match page(&entries, &request) {
        Ok((entries, before)) => (
            [(header::CACHE_CONTROL, "no-store")],
            // CV-021.DS-007: the phone offers Stop only to a device allowed to write.
            Json(json!({ "entries": entries, "before": before, "running": reading.running, "permission": admitted.permission })),
        )
            .into_response(),
        Err(CursorStale) => door_error(StatusCode::CONFLICT, "cursor_stale", "The Conversation changed on the computer. Read it again from the end."),
    }
}

#[derive(Deserialize)]
#[serde(rename_all = "camelCase", deny_unknown_fields)]
struct SendRequest {
    client_message_id: String,
    text: String,
}

fn sending_unavailable(message: &str) -> Response {
    door_error(StatusCode::SERVICE_UNAVAILABLE, "sending_unavailable", message)
}

/// A message as its device sees it: its id, what the phone is told, and the run or the reason.
fn message_view(sending: &Sending, message: &InboxMessage, now: i64) -> Result<Value, String> {
    let phase = match &message.run_id {
        Some(run_id) => (sending.turn_phase)(&message.subject_key, run_id)?,
        None => None,
    };
    let state = sent_state(message, now, phase);
    let mut view = json!({ "messageId": message.message_id, "state": state });
    if let Some(run_id) = message.run_id.as_ref().filter(|_| state != SentState::Sent && state != SentState::Waiting) {
        view["runId"] = json!(run_id);
    }
    if let Some(reason) = message.reason.as_ref().filter(|_| state == SentState::Refused) {
        view["reason"] = json!(reason);
    }
    Ok(view)
}

async fn send_message(
    State(state): State<DoorState>,
    RoutePath((kind, id)): RoutePath<(String, String)>,
    Extension(admitted): Extension<Admitted>,
    body: Bytes,
) -> Response {
    let Some(key) = subject_key(&kind, &id) else { return unknown_subject() };
    match subject_known(&state, &kind, &id).await {
        Ok(true) => {}
        Ok(false) => return unknown_subject(),
        Err(message) => return sending_unavailable(&message),
    }
    let Ok(request) = serde_json::from_slice::<SendRequest>(&body) else {
        return door_error(StatusCode::BAD_REQUEST, "bad_request", "A message is a clientMessageId and a text.");
    };
    let now = (state.clock)();
    let sending = state.sending.clone();
    // The registry is read before the inbox's lock is taken, and the file is written: off the async threads.
    let outcome = tokio::task::spawn_blocking(move || {
        let running = (sending.running)(&key)?;
        let path = (sending.inbox)()?;
        let received = with_inbox(&path, |inbox| {
            inbox.receive(&admitted.device_id, &request.client_message_id, &key, &request.text, now, running)
        })?;
        let (message, new) = match received {
            Ok(received) => received,
            Err(refusal) => return Ok(Err(refusal)),
        };
        if new {
            (sending.notify)();
        }
        message_view(&sending, &message, now).map(Ok)
    })
    .await;
    match outcome {
        Ok(Ok(Ok(view))) => (StatusCode::ACCEPTED, [(header::CACHE_CONTROL, "no-store")], Json(view)).into_response(),
        Ok(Ok(Err(SendRefusal::Busy))) => door_error(
            StatusCode::CONFLICT,
            "busy",
            "A turn is running in this conversation, or a message waits for it. Send when it ends.",
        ),
        Ok(Ok(Err(SendRefusal::Conflict))) => door_error(
            StatusCode::CONFLICT,
            "client_message_conflict",
            "This phone already sent another message under this id.",
        ),
        Ok(Ok(Err(SendRefusal::BadRequest(message)))) => door_error(StatusCode::BAD_REQUEST, "bad_request", &message),
        Ok(Err(message)) => sending_unavailable(&message),
        Err(_) => sending_unavailable("The message could not be kept."),
    }
}

fn unknown_message() -> Response {
    door_error(StatusCode::NOT_FOUND, "unknown_message", "The computer keeps no such message from this phone.")
}

async fn message_state(
    State(state): State<DoorState>,
    RoutePath((kind, id, message_id)): RoutePath<(String, String, String)>,
    Extension(admitted): Extension<Admitted>,
) -> Response {
    let Some(key) = subject_key(&kind, &id) else { return unknown_subject() };
    if !crate::pocket_inbox::valid_message_id(&message_id) {
        return unknown_message();
    }
    let now = (state.clock)();
    let sending = state.sending.clone();
    let outcome = tokio::task::spawn_blocking(move || {
        let path = (sending.inbox)()?;
        let message = with_inbox(&path, |inbox| inbox.sent_by(&admitted.device_id, &message_id).cloned())?;
        match message.filter(|message| message.subject_key == key) {
            Some(message) => message_view(&sending, &message, now).map(Some),
            None => Ok(None),
        }
    })
    .await;
    match outcome {
        Ok(Ok(Some(view))) => ([(header::CACHE_CONTROL, "no-store")], Json(view)).into_response(),
        Ok(Ok(None)) => unknown_message(),
        Ok(Err(message)) => sending_unavailable(&message),
        Err(_) => sending_unavailable("The message could not be read."),
    }
}

/// A run id as the window makes them (`agent-run-` and a time): letters, digits and `-`, `.`, `:`, `_`.
fn valid_run_id(run_id: &str) -> bool {
    !run_id.is_empty()
        && run_id.chars().count() <= RUN_ID_MAX_CHARS
        && run_id.chars().all(|c| c.is_ascii_alphanumeric() || matches!(c, '-' | '.' | ':' | '_'))
}

fn stop_unavailable(message: &str) -> Response {
    door_error(StatusCode::SERVICE_UNAVAILABLE, "stop_unavailable", message)
}

/// CV-021.DS-007: stops the subject's running turn through the window's own rule. The end reaches the
/// phone on the stream as `turn_cancelled`; this only says the stop was asked.
async fn stop_turn(
    State(state): State<DoorState>,
    RoutePath((kind, id, run_id)): RoutePath<(String, String, String)>,
) -> Response {
    let Some(key) = subject_key(&kind, &id) else { return unknown_subject() };
    if !valid_run_id(&run_id) {
        return door_error(StatusCode::BAD_REQUEST, "bad_request", "A turn is named by its run id.");
    }
    match subject_known(&state, &kind, &id).await {
        Ok(true) => {}
        Ok(false) => return unknown_subject(),
        Err(message) => return stop_unavailable(&message),
    }
    let stop = state.sending.stop.clone();
    let asked = run_id.clone();
    // The stop takes the app's command guard and kills a process: off the async threads.
    match tokio::task::spawn_blocking(move || stop(&key, &asked)).await {
        Ok(Ok(crate::RunStop::Requested | crate::RunStop::AlreadyRequested)) => (
            StatusCode::ACCEPTED,
            [(header::CACHE_CONTROL, "no-store")],
            Json(json!({ "runId": run_id, "state": "cancelling" })),
        )
            .into_response(),
        Ok(Ok(crate::RunStop::NotRunning(_))) => door_error(StatusCode::CONFLICT, "turn_ended", "The turn had already ended."),
        Ok(Err(message)) => stop_unavailable(&message),
        Err(_) => stop_unavailable("The turn could not be stopped."),
    }
}

async fn follow(
    State(state): State<DoorState>,
    RoutePath((kind, id)): RoutePath<(String, String)>,
    Extension(admitted): Extension<Admitted>,
    headers: axum::http::HeaderMap,
) -> Response {
    let Some(key) = subject_key(&kind, &id) else { return unknown_subject() };
    match subject_known(&state, &kind, &id).await {
        Ok(true) => {}
        Ok(false) => return unknown_subject(),
        Err(message) => return door_error(StatusCode::SERVICE_UNAVAILABLE, "subjects_unavailable", &message),
    }
    let relay = state.following.relay.clone();
    // Subscribed before catching up, so nothing that happens in between is lost; what both carry
    // is told apart by its sequence.
    let live = relay.subscribe();
    let last_event_id = headers.get("last-event-id").and_then(|value| value.to_str().ok());
    let Some(caught) = relay.catch_up(&key, last_event_id) else {
        return door_error(StatusCode::SERVICE_UNAVAILABLE, "door_closing", "The Door is closing.");
    };
    let access = state.access.clone();
    let clock = state.clock.clone();
    let device_id = admitted.device_id;
    let follow = Follow {
        relay,
        subject: key,
        live,
        queue: caught.frames.into(),
        delivered: caught.through,
        alive: Arc::new(move || access.with(|access| access.device_live(&device_id, clock())).unwrap_or(false)),
        heartbeat: state.following.heartbeat,
        quiet_since: tokio::time::Instant::now(),
    };
    let mut response = axum::response::sse::Sse::new(follow_stream(follow)).into_response();
    // A proxy that buffers would hold the text back until the turn ends.
    response.headers_mut().insert("x-accel-buffering", header::HeaderValue::from_static("no"));
    response
}

/// One phone's stream: what is still to send, the last sequence sent, and whether its device still may read.
struct Follow {
    relay: Arc<crate::pocket_relay::PocketRelay>,
    subject: String,
    live: tokio::sync::broadcast::Receiver<Live>,
    queue: VecDeque<Frame>,
    delivered: u64,
    alive: Arc<dyn Fn() -> bool + Send + Sync>,
    heartbeat: std::time::Duration,
    quiet_since: tokio::time::Instant,
}

type SseEvent = axum::response::sse::Event;

/// What a stream sends next.
#[derive(Debug, PartialEq)]
enum FollowItem {
    Frame(Frame),
    Alive,
}

/// The next thing to send, or `None` when the stream ends: when the Door closes, or when the device
/// is revoked or expires (checked at each event and sign of life, so within one heartbeat).
async fn next_item(follow: &mut Follow) -> Option<FollowItem> {
    loop {
        if let Some(frame) = follow.queue.pop_front() {
            if !(follow.alive)() {
                return None;
            }
            follow.quiet_since = tokio::time::Instant::now();
            return Some(FollowItem::Frame(frame));
        }
        let wait = follow.heartbeat.saturating_sub(follow.quiet_since.elapsed());
        match tokio::time::timeout(wait, follow.live.recv()).await {
            Err(_) => {
                if !(follow.alive)() {
                    return None;
                }
                follow.quiet_since = tokio::time::Instant::now();
                return Some(FollowItem::Alive);
            }
            Ok(Ok(Live::Closed)) | Ok(Err(RecvError::Closed)) => return None,
            Ok(Ok(Live::Event(stored))) => {
                if stored.subject == follow.subject && stored.seq > follow.delivered {
                    follow.delivered = stored.seq;
                    follow.queue.push_back(Frame::of(&stored));
                }
            }
            // Fell behind the live channel: what was missed is caught up from the subject's log.
            Ok(Err(RecvError::Lagged(_))) => {
                let last = follow.relay.id_of(follow.delivered);
                let caught = follow.relay.catch_up(&follow.subject, last.as_deref())?;
                follow.delivered = caught.through;
                follow.queue.extend(caught.frames);
            }
        }
    }
}

/// The stream as server-sent events; it also ends when the phone goes away and the body is dropped.
fn follow_stream(follow: Follow) -> impl futures_util::Stream<Item = Result<SseEvent, std::convert::Infallible>> {
    futures_util::stream::unfold(follow, |mut follow| async move {
        let event = match next_item(&mut follow).await? {
            FollowItem::Frame(frame) => SseEvent::default().id(frame.id).event(frame.name).data(frame.data.to_string()),
            FollowItem::Alive => SseEvent::default().comment("alive"),
        };
        Some((Ok(event), follow))
    })
}

async fn pocket_files(State(state): State<DoorState>, method: Method, uri: Uri) -> Response {
    let path = uri.path();
    if path.starts_with(API_PREFIX) || !(path == "/pocket" || path.starts_with("/pocket/")) {
        return door_error(StatusCode::NOT_FOUND, "not_found", "The Door has no such route.");
    }
    if method != Method::GET && method != Method::HEAD {
        return door_error(StatusCode::METHOD_NOT_ALLOWED, "method_not_allowed", "The Pocket's files are only read.");
    }
    if !state.pocket_root.join("index.html").is_file() {
        return door_error(StatusCode::NOT_FOUND, "pocket_not_built", "The Pocket is not built. In the repository, run: npm run pocket:build");
    }
    let Some((file, content_type)) = pocket_asset(&state.pocket_root, path) else {
        return door_error(StatusCode::NOT_FOUND, "not_found", "The Pocket has no such file.");
    };
    match tokio::fs::read(&file).await {
        Ok(bytes) => ([(header::CONTENT_TYPE, content_type), (header::CACHE_CONTROL, "no-cache")], bytes).into_response(),
        Err(_) => door_error(StatusCode::NOT_FOUND, "not_found", "The Pocket has no such file."),
    }
}

/// A Door listening; closing it stops the listener and lets each open request end.
pub(crate) struct OpenDoor {
    pub address: SocketAddr,
    shutdown: tokio::sync::oneshot::Sender<()>,
    server: tokio::task::JoinHandle<()>,
}

/// Binds `address` and serves the Door on it. A port already taken is the error, said in words.
pub(crate) async fn open_door(address: SocketAddr, parts: DoorParts) -> Result<OpenDoor, String> {
    let listener = tokio::net::TcpListener::bind(address)
        .await
        .map_err(|error| format!("The Door could not listen on port {}: {error}", address.port()))?;
    let address = listener.local_addr().map_err(|error| format!("The Door could not read its address: {error}"))?;
    let (shutdown, closed) = tokio::sync::oneshot::channel::<()>();
    let service = router(parts).into_make_service_with_connect_info::<SocketAddr>();
    let server = tokio::spawn(async move {
        let serving = axum::serve(listener, service).with_graceful_shutdown(async move {
            let _ = closed.await;
        });
        if let Err(error) = serving.await {
            eprintln!("Mirror Pocket: the Door stopped: {error}");
        }
    });
    Ok(OpenDoor { address, shutdown, server })
}

/// How long a request still running may hold the Door open after it is closed.
const CLOSE_GRACE: std::time::Duration = std::time::Duration::from_secs(3);

impl OpenDoor {
    pub(crate) async fn close(self) {
        let _ = self.shutdown.send(());
        let abort = self.server.abort_handle();
        if tokio::time::timeout(CLOSE_GRACE, self.server).await.is_err() {
            abort.abort();
        }
    }
}

/// The Door's parts for this app: the bound home's list and devices, the Pocket's pages (from the
/// app bundle, or from the repository when the app runs from it), and the names the person gave.
pub(crate) fn app_door_parts(app: &AppHandle, private_names: Arc<RwLock<Vec<String>>>, log: Arc<RequestLog>) -> DoorParts {
    let subjects_of = app.clone();
    let conversations_of = app.clone();
    let pictures_of = app.clone();
    let devices_of = app.clone();
    let inbox_of = app.clone();
    let running_of = app.clone();
    let journal_of = app.clone();
    let told = app.clone();
    let stopping = app.clone();
    DoorParts {
        source: Arc::new(move || read_subjects(&subjects_of)),
        conversations: Arc::new(move |key| read_conversation(&conversations_of, key)),
        pictures: Arc::new(move |which| read_picture(&pictures_of, which)),
        pocket_root: pocket_root_from(
            app.path().resource_dir().ok(),
            Path::new(env!("CARGO_MANIFEST_DIR")).join("..").join("dist-pocket"),
        ),
        access: Arc::new(HomeAccess::per_home(
            Box::new(move || Ok(crate::home_state::home_state_dir(&devices_of)?.join(crate::pocket_access::DEVICES_FILE))),
            crate::pocket_access::system_random,
        )),
        clock: Arc::new(now_ms),
        private_names,
        log,
        sending: Sending {
            inbox: Arc::new(move || Ok(crate::home_state::home_state_dir(&inbox_of)?.join(crate::pocket_inbox::INBOX_FILE))),
            running: Arc::new(move |key| Ok(running_subject_keys(&running_of)?.contains(key))),
            turn_phase: Arc::new(move |key, run_id| crate::turn_phase_of(&journal_of, key, run_id)),
            notify: Arc::new(move || {
                use tauri::Emitter;
                let _ = told.emit(crate::pocket_inbox::POCKET_MESSAGE_EVENT, ());
            }),
            stop: Arc::new(move |key, run_id| crate::cancel_run(&stopping, &stopping.state::<crate::PiProcessState>(), crate::RunTarget::new(key.to_string(), run_id.to_string()))),
        },
        following: Following::new(FOLLOW_HEARTBEAT),
    }
}

pub(crate) fn now_ms() -> i64 {
    std::time::SystemTime::now().duration_since(std::time::UNIX_EPOCH).map(|elapsed| elapsed.as_millis() as i64).unwrap_or(0)
}

fn read_subjects(app: &AppHandle) -> Result<SubjectList, String> {
    let registry = crate::load_journey_registry(app.clone())?;
    let personas = crate::persona_admin::list_personas(app.clone())?;
    let running = running_subject_keys(app)?;
    let list = subject_list(registry.as_deref(), &personas, &running)?;
    // CV-021.DS-008: how each subject looks is a nicety; a file that cannot be read leaves it out, not the list.
    let preferences = crate::load_journey_preferences(app.clone()).ok().flatten();
    let places = picture_places(app).ok();
    Ok(crate::pocket_looks::dress(list, preferences.as_deref(), &|which| {
        let (app_data_dir, home_state_dir) = places.as_ref()?;
        crate::journey_appearance::stored_picture_tag(app_data_dir, home_state_dir, stored_picture(which))
    }))
}

/// Where the window keeps the person's photo (per app) and the Journeys' and personas' pictures (per home).
fn picture_places(app: &AppHandle) -> Result<(PathBuf, PathBuf), String> {
    let app_data_dir = app.path().app_data_dir().map_err(|error| format!("Could not resolve the app's data folder: {error}"))?;
    Ok((app_data_dir, crate::home_state::home_state_dir(app)?))
}

fn stored_picture(which: &PictureOf) -> crate::journey_appearance::StoredPicture<'_> {
    use crate::journey_appearance::StoredPicture;
    match which {
        PictureOf::Me => StoredPicture::UserAvatar,
        PictureOf::Journey(id) => StoredPicture::Journey(id),
        PictureOf::Persona(id) => StoredPicture::Persona(id),
    }
}

/// A picture the window shows: a Journey's only while its custom image is the appearance chosen.
fn read_picture(app: &AppHandle, which: &PictureOf) -> Result<Option<Picture>, String> {
    if let PictureOf::Journey(id) = which {
        let preferences = crate::load_journey_preferences(app.clone())?;
        if !crate::pocket_looks::journey_shows_picture(preferences.as_deref(), id) {
            return Ok(None);
        }
    }
    let (app_data_dir, home_state_dir) = picture_places(app)?;
    let stored = stored_picture(which);
    let tag = crate::journey_appearance::stored_picture_tag(&app_data_dir, &home_state_dir, stored);
    let bytes = crate::journey_appearance::stored_picture_bytes(&app_data_dir, &home_state_dir, stored);
    Ok(tag.zip(bytes).map(|(tag, bytes)| Picture { tag, bytes }))
}

fn read_conversation(app: &AppHandle, key: &str) -> Result<Option<ConversationReading>, ReadRefusal> {
    let running = running_subject_keys(app).map_err(ReadRefusal::Unavailable)?.contains(key);
    Ok(crate::pocket_conversation::read_conversation(app, key, running)?.map(|entries| ConversationReading { entries, running }))
}

/// The subjects with a turn the process registry holds open, by the key the turn was started with.
fn running_subject_keys(app: &AppHandle) -> Result<HashSet<String>, String> {
    let state = app.state::<crate::PiProcessState>();
    let inspection = state.registry.lock().map_err(|_| "Could not read the running turns.".to_string())?.inspect();
    Ok(inspection
        .entries
        .into_iter()
        .filter(|entry| entry.is_active_execution())
        .map(|entry| entry.authority.journey_id)
        .collect())
}

#[cfg(test)]
mod tests {
    use super::*;
    use crate::RunStop;
    use std::io::{Read, Write};

    #[test]
    fn the_door_opens_on_the_development_channel_and_on_the_macos_user_build() {
        let here = Some(SocketAddr::new(IpAddr::V4(Ipv4Addr::LOCALHOST), POCKET_DOOR_PORT));
        assert_eq!(door_address(RuntimeChannel::Development), here);
        // CV-021.DS-009: the first version ships on macOS only; Windows and Linux have no Door.
        assert_eq!(door_address(RuntimeChannel::User), if cfg!(target_os = "macos") { here } else { None });
        assert_eq!(door_address(RuntimeChannel::Evaluation), None);
    }

    #[test]
    fn the_pocket_build_is_read_from_the_app_bundle_and_falls_back_to_the_repository() {
        let bundled = std::env::temp_dir().join(format!("pocket-bundled-{}", std::process::id()));
        let repository = PathBuf::from("/repo/dist-pocket");
        std::fs::create_dir_all(bundled.join("pocket")).unwrap();
        assert_eq!(pocket_root_from(Some(bundled.clone()), repository.clone()), repository, "no index.html in the bundle yet");
        std::fs::write(bundled.join("pocket").join("index.html"), "<!doctype html>").unwrap();
        assert_eq!(pocket_root_from(Some(bundled.clone()), repository.clone()), bundled.join("pocket"));
        assert_eq!(pocket_root_from(None, repository.clone()), repository, "a run with no resource directory");
        let _ = std::fs::remove_dir_all(&bundled);
    }

    #[test]
    fn only_a_peer_on_this_machine_is_answered() {
        assert!(admits_peer(&"127.0.0.1:50000".parse().unwrap()));
        assert!(admits_peer(&"[::1]:50000".parse().unwrap()));
        assert!(!admits_peer(&"192.168.0.12:50000".parse().unwrap()));
        assert!(!admits_peer(&"100.64.0.7:50000".parse().unwrap()));
        assert!(!admits_peer(&"0.0.0.0:50000".parse().unwrap()));
    }

    fn registry() -> String {
        json!({
            "schemaVersion": "0.1.0", "source": "mirror", "syncedAt": "2026-12-31T00:00:00Z",
            "roots": [
                { "id": "work", "name": "Work", "children": [
                    { "id": "work-app", "name": "The App" },
                    { "id": "work-site", "name": "The Site", "children": [{ "id": "work-site-copy", "name": "Copy" }] }
                ]},
                { "id": "my-mirror", "name": "Meu Mirror" }
            ]
        })
        .to_string()
    }

    fn persona_key(id: &str) -> String {
        crate::conversation_subject::persona_subject_key(id).unwrap()
    }

    fn personas() -> Value {
        json!([
            { "id": "mirror-guide", "name": "Mirror Guide", "description": null },
            { "id": "strategist", "name": null, "description": "Plans." }
        ])
    }

    #[test]
    fn the_list_flattens_the_journey_tree_in_order_and_marks_running_subjects() {
        let running: HashSet<String> = ["work-site".to_string(), persona_key("strategist")].into();
        let list = subject_list(Some(&registry()), &personas(), &running).unwrap();
        let ids: Vec<&str> = list.journeys.iter().map(|subject| subject.id.as_str()).collect();
        assert_eq!(ids, ["work", "work-app", "work-site", "work-site-copy", "my-mirror"]);
        let running_journeys: Vec<&str> = list.journeys.iter().filter(|s| s.running).map(|s| s.id.as_str()).collect();
        assert_eq!(running_journeys, ["work-site"]);
        assert_eq!(
            list.personas,
            [
                Subject { id: "mirror-guide".into(), name: "Mirror Guide".into(), running: false, ..Subject::default() },
                // A persona with no name is shown by its id.
                Subject { id: "strategist".into(), name: "strategist".into(), running: true, ..Subject::default() },
            ],
        );
    }

    #[test]
    fn a_persona_key_does_not_mark_a_journey_of_the_same_id() {
        let running: HashSet<String> = [persona_key("work"), "mirror-guide".to_string()].into();
        let list = subject_list(Some(&registry()), &personas(), &running).unwrap();
        assert!(list.journeys.iter().all(|subject| !subject.running));
        assert!(list.personas.iter().all(|subject| !subject.running));
    }

    #[test]
    fn the_list_serialises_as_the_route_promises() {
        let list = subject_list(Some(&registry()), &json!([{ "id": "mirror-guide", "name": "Mirror Guide" }]), &HashSet::new()).unwrap();
        let value = serde_json::to_value(&list).unwrap();
        assert_eq!(value["journeys"][0], json!({ "id": "work", "name": "Work", "running": false }));
        assert_eq!(value["personas"], json!([{ "id": "mirror-guide", "name": "Mirror Guide", "running": false }]));
        assert_eq!(value.as_object().unwrap().len(), 2);
    }

    #[test]
    fn a_home_with_no_registry_yet_has_no_journeys() {
        let list = subject_list(None, &json!([]), &HashSet::new()).unwrap();
        assert_eq!(list, SubjectList::default());
    }

    #[test]
    fn an_unreadable_registry_or_persona_list_is_an_error() {
        assert!(subject_list(Some("not json"), &json!([]), &HashSet::new()).is_err());
        assert!(subject_list(Some(r#"{"roots": 3}"#), &json!([]), &HashSet::new()).is_err());
        assert!(subject_list(None, &json!({ "personas": [] }), &HashSet::new()).is_err());
    }

    fn pocket_build() -> tempfile_dir::Dir {
        let dir = tempfile_dir::Dir::new("pocket-door-assets");
        std::fs::create_dir_all(dir.path().join("assets")).unwrap();
        std::fs::write(dir.path().join("index.html"), "<!doctype html><title>Pocket</title>").unwrap();
        std::fs::write(dir.path().join("assets").join("main.js"), "console.log(1)").unwrap();
        std::fs::write(dir.path().join("assets").join("main.css"), "body{}").unwrap();
        dir
    }

    #[test]
    fn the_pocket_is_served_from_its_build_and_nowhere_else() {
        let build = pocket_build();
        let root = build.path();
        assert_eq!(pocket_asset(root, "/pocket"), Some((root.join("index.html"), "text/html; charset=utf-8")));
        assert_eq!(pocket_asset(root, "/pocket/"), Some((root.join("index.html"), "text/html; charset=utf-8")));
        assert_eq!(pocket_asset(root, "/pocket/assets/main.js"), Some((root.join("assets/main.js"), "text/javascript; charset=utf-8")));
        assert_eq!(pocket_asset(root, "/pocket/assets/main.css"), Some((root.join("assets/main.css"), "text/css; charset=utf-8")));
        assert_eq!(pocket_asset(root, "/pocket/assets/missing.js"), None);
        assert_eq!(pocket_asset(root, "/pocket/../Cargo.toml"), None);
        assert_eq!(pocket_asset(root, "/pocket/assets/%2e%2e/index.html"), None);
        assert_eq!(pocket_asset(root, "/pocket/assets"), None, "a folder is not a file");
        assert_eq!(pocket_asset(root, "/elsewhere/index.html"), None);
    }

    /// One plain HTTP/1.1 exchange, so the test reads exactly what a client would.
    fn exchange(address: SocketAddr, request: &str) -> (u16, String, String) {
        let mut stream = std::net::TcpStream::connect(address).unwrap();
        stream.write_all(request.as_bytes()).unwrap();
        let mut answer = String::new();
        stream.read_to_string(&mut answer).unwrap();
        let status = answer.split(' ').nth(1).unwrap().parse().unwrap();
        let (head, body) = answer.split_once("\r\n\r\n").map(|(head, body)| (head.to_string(), body.to_string())).unwrap_or_default();
        (status, head.to_ascii_lowercase(), body)
    }

    /// A request with the given extra header lines (each ending in `\r\n`).
    fn send(address: SocketAddr, method: &str, path: &str, headers: &str, body: &str) -> (u16, String, String) {
        exchange(
            address,
            &format!("{method} {path} HTTP/1.1\r\n{headers}Content-Length: {}\r\nConnection: close\r\n\r\n{body}", body.len()),
        )
    }

    const LOCAL: &str = "Host: 127.0.0.1:47615\r\n";

    fn get(address: SocketAddr, path: &str) -> (u16, String) {
        let (status, _, body) = send(address, "GET", path, LOCAL, "");
        (status, body)
    }

    fn get_with(address: SocketAddr, path: &str, token: &str) -> (u16, String) {
        let (status, _, body) = send(address, "GET", path, &format!("{LOCAL}Authorization: Bearer {token}\r\n"), "");
        (status, body)
    }

    fn error_of(body: &str) -> String {
        serde_json::from_str::<Value>(body).unwrap()["error"].as_str().unwrap_or_default().to_string()
    }

    const T0: i64 = 1_798_675_200_000;

    struct TestDoor {
        address: SocketAddr,
        access: Arc<HomeAccess>,
        time: Arc<std::sync::atomic::AtomicI64>,
        log: Arc<RequestLog>,
        /// Open from the start, at epoch `700`, as the switch leaves it.
        relay: Arc<crate::pocket_relay::PocketRelay>,
    }

    impl TestDoor {
        /// A device paired through the app's side, as the switch and the code screen will do.
        fn token(&self) -> String {
            self.access
                .with(|access| {
                    let code = access.issue_code(T0);
                    access.pair(&code, "Test phone", T0).unwrap().token
                })
                .unwrap()
        }

        /// A device the person allowed to write.
        fn write_token(&self) -> String {
            self.access
                .with(|access| {
                    let code = access.issue_code(T0);
                    let paired = access.pair(&code, "Writing phone", T0).unwrap();
                    access.set_permission(&paired.device.id, Permission::Write).unwrap();
                    paired.token
                })
                .unwrap()
        }
    }

    fn serve_door(source: SubjectSource, root: PathBuf, check: impl FnOnce(&TestDoor) + Send + 'static) {
        serve_door_reading(source, no_conversations(), root, check)
    }

    fn no_conversations() -> ConversationSource {
        Arc::new(|_| Ok(None))
    }

    fn serve_door_reading(
        source: SubjectSource,
        conversations: ConversationSource,
        root: PathBuf,
        check: impl FnOnce(&TestDoor) + Send + 'static,
    ) {
        serve_parts(source, conversations, no_pictures(), sending_for("idle").0, root, check)
    }

    fn serve_door_sending(sending: Sending, check: impl FnOnce(&TestDoor) + Send + 'static) {
        serve_parts(listing(), no_conversations(), no_pictures(), sending, std::env::temp_dir().join("pocket-door-no-build"), check)
    }

    fn no_pictures() -> PictureSource {
        Arc::new(|_| Ok(None))
    }

    fn serve_pictures(pictures: PictureSource, check: impl FnOnce(&TestDoor) + Send + 'static) {
        serve_parts(listing(), no_conversations(), pictures, sending_for("idle").0, std::env::temp_dir().join("pocket-door-no-build"), check)
    }

    fn serve_parts(
        source: SubjectSource,
        conversations: ConversationSource,
        pictures: PictureSource,
        sending: Sending,
        root: PathBuf,
        check: impl FnOnce(&TestDoor) + Send + 'static,
    ) {
        let access = Arc::new(HomeAccess::in_memory(crate::pocket_access::system_random));
        let time = Arc::new(std::sync::atomic::AtomicI64::new(T0));
        let clock_time = time.clone();
        let log = Arc::new(RequestLog::default());
        let following = Following::new(std::time::Duration::from_millis(50));
        following.relay.begin("700");
        let relay = following.relay.clone();
        let parts = DoorParts {
            source,
            conversations,
            pictures,
            pocket_root: root,
            access: access.clone(),
            clock: Arc::new(move || clock_time.load(std::sync::atomic::Ordering::SeqCst)),
            private_names: Arc::new(RwLock::new(vec!["computer.example-net.ts.net".to_string()])),
            log: log.clone(),
            sending,
            following: following.clone(),
        };
        tauri::async_runtime::block_on(async move {
            let listener = tokio::net::TcpListener::bind((Ipv4Addr::LOCALHOST, 0)).await.unwrap();
            let address = listener.local_addr().unwrap();
            let server = tokio::spawn(async move {
                axum::serve(listener, router(parts).into_make_service_with_connect_info::<SocketAddr>()).await
            });
            let door = TestDoor { address, access, time, log, relay };
            tokio::task::spawn_blocking(move || check(&door)).await.unwrap();
            server.abort();
        });
    }

    fn serve_following(check: impl FnOnce(&TestDoor) + Send + 'static) {
        serve_parts(listing(), no_conversations(), no_pictures(), sending_for("idle").0, std::env::temp_dir().join("pocket-door-no-build"), check)
    }

    const WORK_EVENTS: &str = "/pocket/api/v1/subjects/journey/work/events";

    /// An open stream, read as it arrives: each `until` reads until the text so far satisfies it.
    struct Stream {
        socket: std::net::TcpStream,
        read: String,
        ended: bool,
    }

    impl Stream {
        fn open(address: SocketAddr, path: &str, headers: &str) -> Stream {
            let mut socket = std::net::TcpStream::connect(address).unwrap();
            socket.set_read_timeout(Some(std::time::Duration::from_millis(100))).unwrap();
            socket
                .write_all(format!("GET {path} HTTP/1.1\r\n{LOCAL}{headers}Connection: close\r\n\r\n").as_bytes())
                .unwrap();
            Stream { socket, read: String::new(), ended: false }
        }

        /// Reads until `wanted` holds or two seconds pass; says whether it held.
        fn until(&mut self, wanted: impl Fn(&str) -> bool) -> bool {
            let deadline = std::time::Instant::now() + std::time::Duration::from_secs(2);
            let mut buffer = [0u8; 4096];
            while !wanted(&self.read) && !self.ended && std::time::Instant::now() < deadline {
                match self.socket.read(&mut buffer) {
                    Ok(0) => self.ended = true,
                    Ok(read) => self.read.push_str(&String::from_utf8_lossy(&buffer[..read])),
                    Err(_) => {}
                }
            }
            wanted(&self.read)
        }

        fn ends(&mut self) -> bool {
            self.until(|_| false);
            self.ended
        }
    }

    fn bearer(token: &str) -> String {
        format!("Authorization: Bearer {token}\r\n")
    }

    fn feed_work(relay: &crate::pocket_relay::PocketRelay, run: &str, text: &str) {
        use crate::pocket_relay::PiEventKind;
        relay.observe("work", run, PiEventKind::Started, "", || None);
        relay.observe("work", run, PiEventKind::Stdout, "{\"type\":\"message_start\",\"message\":{\"role\":\"assistant\"}}\n", || None);
        let delta = json!({ "type": "message_update", "assistantMessageEvent": { "type": "text_delta", "delta": text } });
        relay.observe("work", run, PiEventKind::Stdout, &format!("{delta}\n"), || None);
    }

    #[test]
    fn a_read_only_phone_follows_a_subjects_turn_as_it_happens() {
        serve_following(|door| {
            let token = door.token();
            let mut stream = Stream::open(door.address, WORK_EVENTS, &bearer(&token));
            assert!(stream.until(|read| read.contains("event: turn_snapshot")), "{}", stream.read);
            let head = stream.read.to_ascii_lowercase();
            assert!(head.starts_with("http/1.1 200"), "{head}");
            assert!(head.contains("content-type: text/event-stream"), "{head}");
            assert!(head.contains("x-accel-buffering: no"), "{head}");
            assert!(stream.read.contains("id: 700-0"));
            assert!(stream.read.contains(r#"data: {"state":"idle"}"#), "{}", stream.read);

            door.relay.observe("work-app", "elsewhere", crate::pocket_relay::PiEventKind::Started, "", || None);
            feed_work(&door.relay, "r1", "olá");
            assert!(stream.until(|read| read.contains("event: text_delta")), "{}", stream.read);
            assert!(stream.read.contains("id: 700-2\nevent: turn_started\n"), "{}", stream.read);
            assert!(stream.read.contains(r#"data: {"part":1,"runId":"r1","text":"olá"}"#), "{}", stream.read);
            assert!(!stream.read.contains("elsewhere"), "another subject's turn is not in this stream");
        });
    }

    #[test]
    fn a_phone_that_drops_resumes_from_its_last_event_without_repeating_it() {
        serve_following(|door| {
            let token = door.token();
            feed_work(&door.relay, "r1", "um");
            let mut resumed = Stream::open(door.address, WORK_EVENTS, &format!("{}Last-Event-ID: 700-1\r\n", bearer(&token)));
            assert!(resumed.until(|read| read.contains("event: text_delta")), "{}", resumed.read);
            assert!(!resumed.read.contains("turn_snapshot"), "{}", resumed.read);
            assert!(!resumed.read.contains("turn_started"), "the event it had is not repeated");

            let mut stale = Stream::open(door.address, WORK_EVENTS, &format!("{}Last-Event-ID: 699-1\r\n", bearer(&token)));
            assert!(stale.until(|read| read.contains("event: turn_snapshot")), "{}", stale.read);
            assert!(stale.read.contains(r#""state":"running""#) && stale.read.contains(r#""text":"um""#), "{}", stale.read);
        });
    }

    #[test]
    fn the_stream_says_it_is_alive_when_nothing_happens() {
        serve_following(|door| {
            let token = door.token();
            let mut stream = Stream::open(door.address, WORK_EVENTS, &bearer(&token));
            assert!(stream.until(|read| read.matches(": alive").count() >= 2), "{}", stream.read);
        });
    }

    #[test]
    fn an_unknown_subject_or_a_stranger_gets_no_stream() {
        serve_following(|door| {
            let token = door.token();
            let (status, body) = get_with(door.address, "/pocket/api/v1/subjects/journey/nowhere/events", &token);
            assert_eq!((status, error_of(&body).as_str()), (404, "unknown_subject"));
            let (status, body) = get_with(door.address, "/pocket/api/v1/subjects/kind/work/events", &token);
            assert_eq!((status, error_of(&body).as_str()), (404, "unknown_subject"));
            let (status, body) = get(door.address, WORK_EVENTS);
            assert_eq!((status, error_of(&body).as_str()), (401, "unauthenticated"));
        });
    }

    #[test]
    fn revoking_the_device_ends_its_stream_and_not_another() {
        serve_following(|door| {
            let token = door.token();
            let other = door.write_token();
            let mut revoked = Stream::open(door.address, WORK_EVENTS, &bearer(&token));
            let mut kept = Stream::open(door.address, WORK_EVENTS, &bearer(&other));
            assert!(revoked.until(|read| read.contains("turn_snapshot")));
            assert!(kept.until(|read| read.contains("turn_snapshot")));
            let device = door.access.with(|access| access.devices(T0)).unwrap().into_iter().find(|device| device.name == "Test phone").unwrap();
            door.access.with(|access| access.revoke(&device.id)).unwrap().unwrap();
            assert!(revoked.ends(), "{}", revoked.read);
            assert!(kept.until(|read| read.contains(": alive")), "{}", kept.read);
            assert!(!kept.ended);
        });
    }

    fn follow_of(relay: &Arc<crate::pocket_relay::PocketRelay>, live: tokio::sync::broadcast::Receiver<Live>, last: Option<&str>) -> Follow {
        let caught = relay.catch_up("work", last).unwrap();
        Follow {
            relay: relay.clone(),
            subject: "work".to_string(),
            live,
            queue: caught.frames.into(),
            delivered: caught.through,
            alive: Arc::new(|| true),
            heartbeat: std::time::Duration::from_millis(30),
            quiet_since: tokio::time::Instant::now(),
        }
    }

    fn named(item: Option<FollowItem>) -> String {
        match item {
            Some(FollowItem::Frame(frame)) => format!("{} {}", frame.id, frame.name),
            Some(FollowItem::Alive) => "alive".to_string(),
            None => "end".to_string(),
        }
    }

    #[test]
    fn an_event_both_caught_up_and_live_is_sent_once() {
        tauri::async_runtime::block_on(async {
            let relay = Arc::new(crate::pocket_relay::PocketRelay::default());
            relay.begin("700");
            // Subscribed first, as the route does: these events are in the live channel and in the log.
            let live = relay.subscribe();
            feed_work(&relay, "r1", "um");
            let mut follow = follow_of(&relay, live, Some("700-0"));
            let mut sent = Vec::new();
            for _ in 0..3 {
                sent.push(named(next_item(&mut follow).await));
            }
            assert_eq!(sent, ["700-1 turn_started", "700-2 text_delta", "alive"]);
        });
    }

    #[test]
    fn a_stream_that_falls_behind_catches_up_from_the_log() {
        tauri::async_runtime::block_on(async {
            let relay = Arc::new(crate::pocket_relay::PocketRelay::default());
            relay.begin("700");
            let live = relay.subscribe();
            let mut follow = follow_of(&relay, live, None);
            assert_eq!(named(next_item(&mut follow).await), "700-0 turn_snapshot");
            relay.observe("work", "r1", crate::pocket_relay::PiEventKind::Started, "", || None);
            for index in 0..1100 {
                relay.observe("other", &format!("o{index}"), crate::pocket_relay::PiEventKind::Started, "", || None);
            }
            assert_eq!(named(next_item(&mut follow).await), "700-1 turn_started", "the live channel lagged; the log had it");
            assert_eq!(named(next_item(&mut follow).await), "alive");
        });
    }

    #[test]
    fn closing_the_door_ends_every_stream() {
        serve_following(|door| {
            let token = door.token();
            let mut stream = Stream::open(door.address, WORK_EVENTS, &bearer(&token));
            assert!(stream.until(|read| read.contains("turn_snapshot")));
            door.relay.end();
            assert!(stream.ends(), "{}", stream.read);
            let (status, body) = get_with(door.address, WORK_EVENTS, &token);
            assert_eq!((status, error_of(&body).as_str()), (503, "door_closing"), "a closed relay opens no stream");
        });
    }

    fn pictures() -> PictureSource {
        Arc::new(|which| {
            Ok(match which {
                PictureOf::Me => Some(Picture { tag: "me-1".into(), bytes: b"me-png".to_vec() }),
                PictureOf::Persona(id) if id == "doctor" => Some(Picture { tag: "p-2".into(), bytes: b"doctor-png".to_vec() }),
                PictureOf::Journey(id) if id == "broken" => return Err("The picture could not be read.".to_string()),
                _ => None,
            })
        })
    }

    #[test]
    fn a_paired_device_gets_a_picture_with_its_tag_and_keeps_it_until_the_tag_changes() {
        serve_pictures(pictures(), |door| {
            // Reading is enough: the pictures are shown to a device that can only read the list.
            let auth = bearer(&door.token());
            let (status, head, body) = send(door.address, "GET", "/pocket/api/v1/pictures/persona/doctor", &format!("{LOCAL}{auth}"), "");
            assert_eq!((status, body.as_str()), (200, "doctor-png"));
            assert!(head.contains("content-type: image/png"), "{head}");
            assert!(head.contains("etag: \"p-2\""), "{head}");
            assert!(head.contains("cache-control: private, no-cache"), "{head}");
            let (status, _, body) = send(door.address, "GET", PICTURE_ME_ROUTE, &format!("{LOCAL}{auth}"), "");
            assert_eq!((status, body.as_str()), (200, "me-png"));
            let (status, _, body) = send(door.address, "GET", "/pocket/api/v1/pictures/persona/doctor", &format!("{LOCAL}{auth}If-None-Match: \"p-2\"\r\n"), "");
            assert_eq!((status, body.as_str()), (304, ""), "the phone keeps what it has");
            let (status, _, body) = send(door.address, "GET", "/pocket/api/v1/pictures/persona/doctor", &format!("{LOCAL}{auth}If-None-Match: \"p-1\"\r\n"), "");
            assert_eq!((status, body.as_str()), (200, "doctor-png"), "a changed picture is sent again");
        });
    }

    #[test]
    fn a_picture_not_kept_not_nameable_or_not_readable_is_refused() {
        serve_pictures(pictures(), |door| {
            let token = door.token();
            let (status, body) = get_with(door.address, "/pocket/api/v1/pictures/journey/work", &token);
            assert_eq!((status, error_of(&body).as_str()), (404, "no_picture"));
            for path in ["/pocket/api/v1/pictures/elsewhere/work", "/pocket/api/v1/pictures/journey/Work%20Site", "/pocket/api/v1/pictures/persona/..%2Fdoctor"] {
                let (status, body) = get_with(door.address, path, &token);
                assert_eq!((status, error_of(&body).as_str()), (400, "bad_request"), "{path}");
            }
            let (status, body) = get_with(door.address, "/pocket/api/v1/pictures/journey/broken", &token);
            assert_eq!((status, error_of(&body).as_str()), (503, "pictures_unavailable"));
            let (status, body) = get(door.address, "/pocket/api/v1/pictures/persona/doctor");
            assert_eq!((status, error_of(&body).as_str()), (401, "unauthenticated"));
            let (status, body) = get(door.address, PICTURE_ME_ROUTE);
            assert_eq!((status, error_of(&body).as_str()), (401, "unauthenticated"));
        });
    }

    #[test]
    fn the_app_s_list_is_dressed_from_the_window_s_records_and_its_pictures_read_by_the_window_s_rule() {
        let source = include_str!("pocket_door.rs");
        let app_parts = &source[source.find("pub(crate) fn app_door_parts").unwrap()..source.find("fn read_conversation(app").unwrap()];
        assert!(app_parts.contains("pictures: Arc::new(move |which| read_picture(&pictures_of, which)),"));
        assert!(app_parts.contains("crate::pocket_looks::dress(list, preferences.as_deref(), &|which| {"));
        assert!(app_parts.contains("crate::journey_appearance::stored_picture_tag(app_data_dir, home_state_dir, stored_picture(which))"));
        assert!(app_parts.contains("if !crate::pocket_looks::journey_shows_picture(preferences.as_deref(), id) {"));
    }

    fn listing() -> SubjectSource {
        Arc::new(|| subject_list(Some(&registry()), &personas(), &["work".to_string()].into()))
    }

    #[test]
    fn the_door_answers_the_subject_list_and_nothing_else() {
        let build = pocket_build();
        serve_door(listing(), build.path().to_path_buf(), |door| {
            let token = door.token();
            let (status, body) = get_with(door.address, SUBJECTS_ROUTE, &token);
            assert_eq!(status, 200);
            let value: Value = serde_json::from_str(&body).unwrap();
            assert_eq!(value["journeys"][0], json!({ "id": "work", "name": "Work", "running": true }));
            assert_eq!(value["personas"].as_array().unwrap().len(), 2);

            let (status, body) = get_with(door.address, "/pocket/api/v1/subjects/journey/work/cancel", &token);
            assert_eq!(status, 404);
            assert_eq!(error_of(&body), "not_found");

            let (status, _) = get(door.address, "/");
            assert_eq!(status, 404);

            let (status, body) = get(door.address, "/pocket/");
            assert_eq!(status, 200, "the Pocket's files need no token: the phone pairs from them");
            assert!(body.contains("<title>Pocket</title>"));
        });
    }

    fn said(id: &str, role: &'static str, persona: Option<&str>) -> PocketEntry {
        PocketEntry {
            id: id.to_string(), role, text: format!("text of {id}"), created_at: "t".to_string(),
            persona: persona.map(str::to_string), attachments: 0, chapter: false, unfinished: false,
        }
    }

    /// A reading for `work` and the persona `strategist`, recording each key asked.
    fn readings(asked: Arc<Mutex<Vec<String>>>) -> ConversationSource {
        Arc::new(move |key: &str| {
            asked.lock().unwrap().push(key.to_string());
            match key {
                "work" => Ok(Some(ConversationReading {
                    entries: vec![said("u1", "user", None), said("a1", "assistant", Some("writer")), said("u2", "user", None), said("a2", "assistant", None)],
                    running: true,
                })),
                key if key == persona_key("strategist") => Ok(Some(ConversationReading {
                    entries: vec![said("u1", "user", None), said("a1", "assistant", Some("strategist")), said("a2", "assistant", Some("writer"))],
                    running: false,
                })),
                "work-app" => Err(ReadRefusal::OtherBuild("This conversation belongs to another Nautilus build.".to_string())),
                "work-site" => Err(ReadRefusal::Unavailable("The Conversation's thread could not be read.".to_string())),
                _ => Ok(None),
            }
        })
    }

    fn conversation_path(kind: &str, id: &str, query: &str) -> String {
        format!("/pocket/api/v1/subjects/{kind}/{id}/conversation{query}")
    }

    fn entry_ids(body: &str) -> Vec<String> {
        serde_json::from_str::<Value>(body).unwrap()["entries"].as_array().unwrap().iter()
            .map(|entry| entry["id"].as_str().unwrap().to_string()).collect()
    }

    #[test]
    fn the_conversation_says_whether_this_device_may_write_so_the_phone_offers_stop_only_then() {
        let build = pocket_build();
        let asked = Arc::new(Mutex::new(Vec::new()));
        serve_door_reading(listing(), readings(asked), build.path().to_path_buf(), |door| {
            let path = conversation_path("journey", "work", "");
            let (_, body) = get_with(door.address, &path, &door.token());
            assert_eq!(serde_json::from_str::<Value>(&body).unwrap()["permission"], "read");
            let (_, body) = get_with(door.address, &path, &door.write_token());
            assert_eq!(serde_json::from_str::<Value>(&body).unwrap()["permission"], "write");
            // A subject with no thread yet says it too.
            let (_, body) = get_with(door.address, &conversation_path("journey", "my-mirror", ""), &door.write_token());
            assert_eq!(serde_json::from_str::<Value>(&body).unwrap()["permission"], "write");
        });
    }

    #[test]
    fn a_paired_device_reads_a_journeys_conversation_from_its_end() {
        let build = pocket_build();
        let asked = Arc::new(Mutex::new(Vec::new()));
        serve_door_reading(listing(), readings(asked.clone()), build.path().to_path_buf(), move |door| {
            let token = door.token();
            let (status, head, body) = send(door.address, "GET", &conversation_path("journey", "work", ""), &format!("{LOCAL}Authorization: Bearer {token}\r\n"), "");
            assert_eq!(status, 200);
            assert!(head.contains("cache-control: no-store"), "{head}");
            let value: Value = serde_json::from_str(&body).unwrap();
            assert_eq!(value["running"], true);
            assert_eq!(value["before"], Value::Null);
            assert_eq!(value["entries"][1], json!({ "id": "a1", "role": "assistant", "text": "text of a1", "createdAt": "t", "persona": "writer" }));

            let (status, body) = get_with(door.address, &conversation_path("journey", "work", "?limit=2"), &token);
            assert_eq!(status, 200);
            assert_eq!(entry_ids(&body), ["u2", "a2"]);
            let before = serde_json::from_str::<Value>(&body).unwrap()["before"].as_str().unwrap().to_string();
            let (_, body) = get_with(door.address, &conversation_path("journey", "work", &format!("?limit=2&before={before}")), &token);
            assert_eq!(entry_ids(&body), ["u1", "a1"]);
            assert_eq!(serde_json::from_str::<Value>(&body).unwrap()["before"], Value::Null);
            assert_eq!(asked.lock().unwrap().as_slice(), ["work", "work", "work"]);
        });
    }

    #[test]
    fn a_personas_conversation_is_read_by_its_key_and_its_own_signature_is_left_out() {
        let build = pocket_build();
        let asked = Arc::new(Mutex::new(Vec::new()));
        serve_door_reading(listing(), readings(asked.clone()), build.path().to_path_buf(), move |door| {
            let (status, body) = get_with(door.address, &conversation_path("persona", "strategist", ""), &door.token());
            assert_eq!(status, 200);
            let value: Value = serde_json::from_str(&body).unwrap();
            assert!(value["entries"][1].get("persona").is_none(), "the persona's own answers need no signature");
            assert_eq!(value["entries"][2]["persona"], "writer");
            assert_eq!(asked.lock().unwrap().as_slice(), [persona_key("strategist")]);
        });
    }

    #[test]
    fn a_subject_the_door_cannot_name_is_unknown_and_is_never_read() {
        let build = pocket_build();
        let asked = Arc::new(Mutex::new(Vec::new()));
        serve_door_reading(listing(), readings(asked.clone()), build.path().to_path_buf(), move |door| {
            let token = door.token();
            for path in [
                conversation_path("folder", "work", ""),
                conversation_path("persona", "Not_An_Id", ""),
                conversation_path("journey", &persona_key("strategist"), ""),
            ] {
                let (status, body) = get_with(door.address, &path, &token);
                assert_eq!((status, error_of(&body).as_str()), (404, "unknown_subject"), "{path}");
            }
            assert!(asked.lock().unwrap().is_empty());
        });
    }

    #[test]
    fn a_subject_with_no_thread_yet_is_empty_when_the_list_knows_it_and_unknown_otherwise() {
        let build = pocket_build();
        serve_door_reading(listing(), readings(Arc::new(Mutex::new(Vec::new()))), build.path().to_path_buf(), |door| {
            let token = door.token();
            let (status, body) = get_with(door.address, &conversation_path("journey", "my-mirror", ""), &token);
            assert_eq!(status, 200);
            assert_eq!(serde_json::from_str::<Value>(&body).unwrap(), json!({ "entries": [], "before": null, "running": false, "permission": "read" }));
            let (status, _) = get_with(door.address, &conversation_path("persona", "mirror-guide", ""), &token);
            assert_eq!(status, 200);
            let (status, body) = get_with(door.address, &conversation_path("journey", "nowhere", ""), &token);
            assert_eq!((status, error_of(&body).as_str()), (404, "unknown_subject"));
        });
    }

    #[test]
    fn a_refused_reading_a_stale_cursor_and_a_bad_page_are_said_in_the_door_error_shape() {
        let build = pocket_build();
        serve_door_reading(listing(), readings(Arc::new(Mutex::new(Vec::new()))), build.path().to_path_buf(), |door| {
            let token = door.token();
            let cases = [
                (conversation_path("journey", "work-app", ""), 409, "other_build"),
                (conversation_path("journey", "work-site", ""), 503, "conversation_unavailable"),
                (conversation_path("journey", "work", "?before=gone"), 409, "cursor_stale"),
                (conversation_path("journey", "work", "?limit=0"), 400, "bad_request"),
            ];
            for (path, status, error) in cases {
                let (answered, body) = get_with(door.address, &path, &token);
                assert_eq!((answered, error_of(&body).as_str()), (status, error), "{path}");
                assert!(!serde_json::from_str::<Value>(&body).unwrap()["message"].as_str().unwrap().is_empty());
            }
        });
    }

    #[test]
    fn without_a_live_token_every_api_route_answers_401() {
        let build = pocket_build();
        serve_door(listing(), build.path().to_path_buf(), |door| {
            for path in [
                SUBJECTS_ROUTE,
                "/pocket/api/v1/subjects/journey/work/conversation",
                "/pocket/api/v1/subjects/journey/work/messages/pm-000000000000000000000000",
                "/pocket/api/v1/anything",
            ] {
                let (status, head, body) = send(door.address, "GET", path, LOCAL, "");
                assert_eq!(status, 401, "{path}");
                assert_eq!(error_of(&body), "unauthenticated");
                assert!(head.contains("www-authenticate: bearer"), "{head}");
            }
            let (status, _) = get_with(door.address, SUBJECTS_ROUTE, "not-a-token");
            assert_eq!(status, 401);
            let (status, _, _) = send(door.address, "GET", SUBJECTS_ROUTE, &format!("{LOCAL}Authorization: Basic abc\r\n"), "");
            assert_eq!(status, 401);
            let (status, _) = get(door.address, &format!("{SUBJECTS_ROUTE}?token={}", door.token()));
            assert_eq!(status, 401, "a token in the URL is not read");
        });
    }

    fn pair_request(address: SocketAddr, body: &str) -> (u16, String, String) {
        send(address, "POST", PAIR_ROUTE, &format!("{LOCAL}Content-Type: application/json\r\n"), body)
    }

    #[test]
    fn the_right_code_trades_for_a_token_that_reads_the_list() {
        let build = pocket_build();
        serve_door(listing(), build.path().to_path_buf(), |door| {
            let code = door.access.with(|access| access.issue_code(T0)).unwrap();
            let (status, head, body) = pair_request(door.address, &json!({ "code": code, "deviceName": "My phone" }).to_string());
            assert_eq!(status, 200, "{body}");
            assert!(head.contains("cache-control: no-store"), "{head}");
            let value: Value = serde_json::from_str(&body).unwrap();
            assert_eq!(value["device"]["name"], "My phone");
            assert_eq!(value["device"]["permission"], "read");
            assert!(value["device"].get("tokenHash").is_none());
            let token = value["token"].as_str().unwrap();
            assert_eq!(get_with(door.address, SUBJECTS_ROUTE, token).0, 200);

            let (status, _, body) = pair_request(door.address, &json!({ "code": code, "deviceName": "Again" }).to_string());
            assert_eq!(status, 401, "a used code");
            assert_eq!(error_of(&body), "code_refused");
        });
    }

    #[test]
    fn a_malformed_pairing_is_a_bad_request_and_the_fifth_wrong_code_locks_out() {
        let build = pocket_build();
        serve_door(listing(), build.path().to_path_buf(), |door| {
            let (status, _, body) = pair_request(door.address, "not json");
            assert_eq!((status, error_of(&body).as_str()), (400, "bad_request"));
            let (status, _, body) = pair_request(door.address, &json!({ "code": "ABCDEFGH" }).to_string());
            assert_eq!((status, error_of(&body).as_str()), (400, "bad_request"));
            let code = door.access.with(|access| access.issue_code(T0)).unwrap();
            let (status, _, body) = pair_request(door.address, &json!({ "code": code, "deviceName": "  " }).to_string());
            assert_eq!((status, error_of(&body).as_str()), (400, "bad_device_name"));
            let (status, _, _) = pair_request(door.address, &json!({ "code": code, "deviceName": "x".repeat(5000) }).to_string());
            assert_eq!(status, 413, "a body past the limit is not read");

            for _ in 0..crate::pocket_access::ATTEMPTS_BEFORE_LOCKOUT {
                let (status, _, _) = pair_request(door.address, &json!({ "code": "WRONGXXX", "deviceName": "Thief" }).to_string());
                assert_eq!(status, 401);
            }
            let (status, head, body) = pair_request(door.address, &json!({ "code": code, "deviceName": "Phone" }).to_string());
            assert_eq!((status, error_of(&body).as_str()), (429, "locked_out"));
            assert!(head.contains("retry-after: 900"), "{head}");
        });
    }

    #[test]
    fn a_read_only_device_is_refused_any_write() {
        let build = pocket_build();
        serve_door(listing(), build.path().to_path_buf(), |door| {
            let token = door.token();
            for method in ["POST", "PUT", "DELETE"] {
                let (status, _, body) = send(door.address, method, SUBJECTS_ROUTE, &format!("{LOCAL}Authorization: Bearer {token}\r\n"), "");
                assert_eq!((status, error_of(&body).as_str()), (403, "read_only"), "{method}");
            }
        });
    }

    #[test]
    fn a_revoked_or_expired_token_is_refused_at_once() {
        let build = pocket_build();
        serve_door(listing(), build.path().to_path_buf(), |door| {
            let revoked = door.token();
            let expiring = door.token();
            assert_eq!(get_with(door.address, SUBJECTS_ROUTE, &revoked).0, 200);
            let id = door.access.with(|access| access.admit(Some(&revoked), T0)).unwrap().unwrap().device_id;
            assert_eq!(door.access.with(|access| access.revoke(&id)).unwrap(), Ok(true));
            assert_eq!(get_with(door.address, SUBJECTS_ROUTE, &revoked).0, 401);

            door.time.store(T0 + crate::pocket_access::DEVICE_LIFETIME_MS, std::sync::atomic::Ordering::SeqCst);
            assert_eq!(get_with(door.address, SUBJECTS_ROUTE, &expiring).0, 401);
        });
    }

    #[test]
    fn a_foreign_host_or_origin_is_refused_before_anything_else() {
        let build = pocket_build();
        serve_door(listing(), build.path().to_path_buf(), |door| {
            let token = door.token();
            let bearer = format!("Authorization: Bearer {token}\r\n");
            let (status, _, body) = send(door.address, "GET", SUBJECTS_ROUTE, &format!("Host: evil.example\r\n{bearer}"), "");
            assert_eq!((status, error_of(&body).as_str()), (403, "host_refused"));
            let (status, _, body) = send(door.address, "GET", "/pocket/", "Host: evil.example\r\n", "");
            assert_eq!((status, error_of(&body).as_str()), (403, "host_refused"), "the files too");
            let (status, _, body) = send(door.address, "GET", SUBJECTS_ROUTE, &format!("{LOCAL}Origin: https://evil.example\r\n{bearer}"), "");
            assert_eq!((status, error_of(&body).as_str()), (403, "origin_refused"));
            let (status, _, body) = pair_request(door.address, "{}");
            assert_eq!(status, 400, "{body}");
            let (status, _, body) = send(door.address, "POST", PAIR_ROUTE, &format!("{LOCAL}Origin: https://evil.example\r\nContent-Type: application/json\r\n"), "{}");
            assert_eq!((status, error_of(&body).as_str()), (403, "origin_refused"), "pairing too");

            let named = format!("Host: computer.example-net.ts.net\r\nOrigin: https://computer.example-net.ts.net\r\n{bearer}");
            let (status, _, _) = send(door.address, "GET", SUBJECTS_ROUTE, &named, "");
            assert_eq!(status, 200, "the private network's name, from the Door's own page");
        });
    }

    #[test]
    fn every_answer_is_logged_with_its_device_route_and_status_and_nothing_else() {
        let build = pocket_build();
        serve_door(listing(), build.path().to_path_buf(), |door| {
            let token = door.token();
            let device = door.access.with(|access| access.admit(Some(&token), T0)).unwrap().unwrap().device_id;
            door.time.store(T0 + 5, std::sync::atomic::Ordering::SeqCst);
            get_with(door.address, &format!("{SUBJECTS_ROUTE}?secret=words"), &token);
            get(door.address, SUBJECTS_ROUTE);
            send(door.address, "GET", "/pocket/", "Host: evil.example\r\n", "");
            pair_request(door.address, &json!({ "code": "WRONGXXX", "deviceName": "Phone" }).to_string());
            let records = door.log.records();
            assert_eq!(
                records,
                vec![
                    RequestRecord { at: T0 + 5, device_id: None, method: "POST".into(), route: PAIR_ROUTE.into(), status: 401 },
                    RequestRecord { at: T0 + 5, device_id: None, method: "GET".into(), route: "/pocket/".into(), status: 403 },
                    RequestRecord { at: T0 + 5, device_id: None, method: "GET".into(), route: SUBJECTS_ROUTE.into(), status: 401 },
                    RequestRecord { at: T0 + 5, device_id: Some(device), method: "GET".into(), route: SUBJECTS_ROUTE.into(), status: 200 },
                ],
                "newest first; the query is not kept",
            );
        });
    }

    #[test]
    fn the_log_keeps_the_last_requests_and_cuts_long_routes() {
        let log = RequestLog::default();
        for at in 0..(REQUEST_LOG_CAPACITY as i64 + 5) {
            log.record(RequestRecord { at, device_id: None, method: "GET".into(), route: "/x".into(), status: 200 });
        }
        let records = log.records();
        assert_eq!(records.len(), REQUEST_LOG_CAPACITY);
        assert_eq!(records[0].at, REQUEST_LOG_CAPACITY as i64 + 4);
        log.record(RequestRecord { at: 0, device_id: None, method: "GET".into(), route: "/".repeat(500), status: 404 });
        assert_eq!(log.records()[0].route.chars().count(), LOGGED_ROUTE_MAX_CHARS);
    }

    fn parts_for_test(root: PathBuf) -> DoorParts {
        DoorParts {
            source: listing(),
            conversations: no_conversations(),
            pictures: no_pictures(),
            pocket_root: root,
            access: Arc::new(HomeAccess::in_memory(crate::pocket_access::system_random)),
            clock: Arc::new(|| T0),
            private_names: Arc::new(RwLock::new(Vec::new())),
            log: Arc::new(RequestLog::default()),
            sending: sending_for("parts").0,
            following: Following::new(std::time::Duration::from_millis(50)),
        }
    }

    /// What a test sees of the sending side: the inbox file, the subjects running, the phase of
    /// each run in the journal, and how many times the window was told.
    struct Sent {
        inbox: PathBuf,
        running: Arc<Mutex<HashSet<String>>>,
        phases: Arc<Mutex<std::collections::HashMap<String, TurnPhase>>>,
        told: Arc<std::sync::atomic::AtomicUsize>,
        /// Each stop asked of the native side, as (subject key, run id).
        stops: Arc<Mutex<Vec<(String, String)>>>,
        /// What the native side answers the next stop.
        answer: Arc<Mutex<Result<RunStop, String>>>,
    }

    impl Sent {
        fn stops(&self) -> Vec<(String, String)> {
            self.stops.lock().unwrap().clone()
        }

        fn answers(&self, answer: Result<RunStop, String>) {
            *self.answer.lock().unwrap() = answer;
        }

        fn pending(&self) -> Vec<crate::pocket_inbox::PendingMessage> {
            crate::pocket_inbox::with_inbox(&self.inbox, |inbox| inbox.pending()).unwrap()
        }

        fn told(&self) -> usize {
            self.told.load(std::sync::atomic::Ordering::SeqCst)
        }
    }

    fn sending_for(name: &str) -> (Sending, Sent) {
        static NEXT: std::sync::atomic::AtomicUsize = std::sync::atomic::AtomicUsize::new(0);
        let unique = NEXT.fetch_add(1, std::sync::atomic::Ordering::SeqCst);
        let dir = std::env::temp_dir().join(format!("pocket-door-inbox-{name}-{}-{unique}", std::process::id()));
        let _ = std::fs::remove_dir_all(&dir);
        let inbox = dir.join(crate::pocket_inbox::INBOX_FILE);
        let running = Arc::new(Mutex::new(HashSet::new()));
        let phases = Arc::new(Mutex::new(std::collections::HashMap::new()));
        let told = Arc::new(std::sync::atomic::AtomicUsize::new(0));
        let stops = Arc::new(Mutex::new(Vec::new()));
        let answer = Arc::new(Mutex::new(Ok(RunStop::Requested)));
        let (inbox_path, running_of, phases_of, told_by) = (inbox.clone(), running.clone(), phases.clone(), told.clone());
        let (stops_of, answer_of) = (stops.clone(), answer.clone());
        let sending = Sending {
            inbox: Arc::new(move || Ok(inbox_path.clone())),
            running: Arc::new(move |key: &str| Ok(running_of.lock().unwrap().contains(key))),
            turn_phase: Arc::new(move |_key: &str, run_id: &str| Ok(phases_of.lock().unwrap().get(run_id).copied())),
            notify: Arc::new(move || {
                told_by.fetch_add(1, std::sync::atomic::Ordering::SeqCst);
            }),
            stop: Arc::new(move |key: &str, run_id: &str| {
                stops_of.lock().unwrap().push((key.to_string(), run_id.to_string()));
                answer_of.lock().unwrap().clone()
            }),
        };
        (sending, Sent { inbox, running, phases, told, stops, answer })
    }

    fn messages_path(kind: &str, id: &str) -> String {
        format!("/pocket/api/v1/subjects/{kind}/{id}/messages")
    }

    fn post_message(address: SocketAddr, path: &str, token: &str, body: &str) -> (u16, Value) {
        let (status, _, body) = send(address, "POST", path, &format!("{LOCAL}Authorization: Bearer {token}\r\nContent-Type: application/json\r\n"), body);
        (status, serde_json::from_str(&body).unwrap_or(Value::Null))
    }

    fn message(client: &str, text: &str) -> String {
        json!({ "clientMessageId": client, "text": text }).to_string()
    }

    fn read_state(address: SocketAddr, kind: &str, id: &str, message_id: &str, token: &str) -> (u16, Value) {
        let (status, body) = get_with(address, &format!("{}/{message_id}", messages_path(kind, id)), token);
        (status, serde_json::from_str(&body).unwrap_or(Value::Null))
    }

    #[test]
    fn a_write_device_sends_a_message_that_waits_on_the_computer_and_the_window_is_told() {
        let (sending, sent) = sending_for("send");
        serve_door_sending(sending, move |door| {
            let token = door.write_token();
            let (status, body) = post_message(door.address, &messages_path("journey", "my-mirror"), &token, &message("client-0001", "Hello from the phone"));
            assert_eq!(status, 202, "{body}");
            assert_eq!(body["state"], "sent");
            let message_id = body["messageId"].as_str().unwrap().to_string();
            assert!(crate::pocket_inbox::valid_message_id(&message_id), "{message_id}");
            let pending = sent.pending();
            assert_eq!(pending.len(), 1);
            assert_eq!((pending[0].subject_key.as_str(), pending[0].text.as_str()), ("my-mirror", "Hello from the phone"));
            assert_eq!(pending[0].message_id, message_id);
            assert_eq!(sent.told(), 1);

            let (status, body) = post_message(door.address, &messages_path("persona", "strategist"), &token, &message("client-0002", "To a persona"));
            assert_eq!(status, 202, "{body}");
            // Both arrived at the same instant; which comes first is not the point.
            assert!(sent.pending().iter().any(|pending| pending.subject_key == persona_key("strategist") && pending.text == "To a persona"));
        });
    }

    #[test]
    fn the_same_client_message_id_twice_is_one_message_and_another_text_a_conflict() {
        let (sending, sent) = sending_for("again");
        serve_door_sending(sending, move |door| {
            let token = door.write_token();
            let path = messages_path("journey", "my-mirror");
            let (_, first) = post_message(door.address, &path, &token, &message("client-0001", "Hello"));
            let (status, again) = post_message(door.address, &path, &token, &message("client-0001", "Hello"));
            assert_eq!((status, &again["messageId"]), (202, &first["messageId"]));
            assert_eq!((sent.pending().len(), sent.told()), (1, 1), "one message, the window told once");
            let (status, body) = post_message(door.address, &path, &token, &message("client-0001", "Hello, changed"));
            assert_eq!((status, body["error"].as_str()), (409, Some("client_message_conflict")));
        });
    }

    #[test]
    fn a_busy_subject_is_refused_and_nothing_is_kept() {
        let (sending, sent) = sending_for("busy");
        sent.running.lock().unwrap().insert("my-mirror".to_string());
        serve_door_sending(sending, move |door| {
            let token = door.write_token();
            let (status, body) = post_message(door.address, &messages_path("journey", "my-mirror"), &token, &message("client-0001", "Hello"));
            assert_eq!((status, body["error"].as_str()), (409, Some("busy")));
            assert_eq!((sent.pending().len(), sent.told()), (0, 0));
            // A message waiting for the window keeps its subject busy for the next one.
            let (status, _) = post_message(door.address, &messages_path("journey", "work"), &token, &message("client-0002", "One"));
            assert_eq!(status, 202);
            let (status, body) = post_message(door.address, &messages_path("journey", "work"), &token, &message("client-0003", "Two"));
            assert_eq!((status, body["error"].as_str()), (409, Some("busy")));
        });
    }

    #[test]
    fn a_read_only_device_cannot_send_a_message() {
        let (sending, sent) = sending_for("read-only");
        serve_door_sending(sending, move |door| {
            let token = door.token();
            let (status, body) = post_message(door.address, &messages_path("journey", "my-mirror"), &token, &message("client-0001", "Hello"));
            assert_eq!((status, body["error"].as_str()), (403, Some("read_only")));
            assert_eq!(sent.pending().len(), 0);
        });
    }

    #[test]
    fn a_bad_message_or_a_subject_the_list_does_not_have_is_refused() {
        let (sending, sent) = sending_for("bad");
        serve_door_sending(sending, move |door| {
            let token = door.write_token();
            let path = messages_path("journey", "my-mirror");
            for (body, error) in [
                ("not json".to_string(), "bad_request"),
                (json!({ "clientMessageId": "client-0001" }).to_string(), "bad_request"),
                (json!({ "clientMessageId": "client-0001", "text": "x", "extra": 1 }).to_string(), "bad_request"),
                (message("client-0001", "   "), "bad_request"),
                (message("short", "Hello"), "bad_request"),
            ] {
                let (status, answer) = post_message(door.address, &path, &token, &body);
                assert_eq!((status, answer["error"].as_str()), (400, Some(error)), "{body}");
            }
            for path in [messages_path("journey", "no-such-journey"), messages_path("persona", "no-such-persona"), messages_path("team", "work"), messages_path("journey", &persona_key("strategist"))] {
                let (status, answer) = post_message(door.address, &path, &token, &message("client-0001", "Hello"));
                assert_eq!((status, answer["error"].as_str()), (404, Some("unknown_subject")), "{path}");
            }
            assert_eq!((sent.pending().len(), sent.told()), (0, 0));
        });
    }

    const RUN: &str = "agent-run-2027-01-01T12:43:51.270Z";

    fn stop_path(kind: &str, id: &str, run_id: &str) -> String {
        format!("/pocket/api/v1/subjects/{kind}/{id}/turns/{run_id}/cancel")
    }

    fn post_stop(address: SocketAddr, path: &str, token: &str) -> (u16, Value) {
        let (status, _, body) = send(address, "POST", path, &format!("{LOCAL}Authorization: Bearer {token}\r\n"), "");
        (status, serde_json::from_str(&body).unwrap_or(Value::Null))
    }

    #[test]
    fn a_write_device_stops_the_running_turn_of_its_subject_through_the_native_path() {
        let (sending, sent) = sending_for("stop");
        let stops = sent.stops.clone();
        serve_door_sending(sending, move |door| {
            let token = door.write_token();
            let (status, body) = post_stop(door.address, &stop_path("journey", "my-mirror", RUN), &token);
            assert_eq!((status, body), (202, json!({ "runId": RUN, "state": "cancelling" })));
            let (status, _) = post_stop(door.address, &stop_path("persona", "strategist", RUN), &token);
            assert_eq!(status, 202);
            // The run is looked up only inside the subject the route names.
            assert_eq!(
                stops.lock().unwrap().clone(),
                vec![("my-mirror".to_string(), RUN.to_string()), (persona_key("strategist"), RUN.to_string())]
            );
        });
    }

    #[test]
    fn a_second_stop_is_harmless_and_a_turn_that_ended_is_said_plainly() {
        let (sending, sent) = sending_for("stop-again");
        serve_door_sending(sending, move |door| {
            let token = door.write_token();
            let path = stop_path("journey", "my-mirror", RUN);
            sent.answers(Ok(RunStop::AlreadyRequested));
            assert_eq!(post_stop(door.address, &path, &token).0, 202);
            sent.answers(Ok(RunStop::NotRunning("The targeted Pi invocation is not running.".to_string())));
            let (status, body) = post_stop(door.address, &path, &token);
            assert_eq!((status, body["error"].as_str()), (409, Some("turn_ended")));
            assert!(!body["message"].as_str().unwrap().is_empty());
            sent.answers(Err("Could not access the Pi process registry.".to_string()));
            let (status, body) = post_stop(door.address, &path, &token);
            assert_eq!((status, body["error"].as_str()), (503, Some("stop_unavailable")));
        });
    }

    #[test]
    fn a_read_only_or_unpaired_device_cannot_stop_a_turn_and_nothing_is_asked() {
        let (sending, sent) = sending_for("stop-read-only");
        serve_door_sending(sending, move |door| {
            let path = stop_path("journey", "my-mirror", RUN);
            let (status, body) = post_stop(door.address, &path, &door.token());
            assert_eq!((status, body["error"].as_str()), (403, Some("read_only")));
            let (status, _, _) = send(door.address, "POST", &path, LOCAL, "");
            assert_eq!(status, 401);
            assert!(sent.stops().is_empty());
        });
    }

    #[test]
    fn a_stop_for_a_subject_the_list_does_not_have_or_a_malformed_run_asks_nothing() {
        let (sending, sent) = sending_for("stop-bad");
        serve_door_sending(sending, move |door| {
            let token = door.write_token();
            for path in [stop_path("journey", "no-such-journey", RUN), stop_path("persona", "no-such-persona", RUN), stop_path("team", "work", RUN)] {
                let (status, body) = post_stop(door.address, &path, &token);
                assert_eq!((status, body["error"].as_str()), (404, Some("unknown_subject")), "{path}");
            }
            for run in ["has%20space", "semi;colon", &"r".repeat(129)] {
                let (status, body) = post_stop(door.address, &stop_path("journey", "my-mirror", run), &token);
                assert_eq!((status, body["error"].as_str()), (400, Some("bad_request")), "{run}");
            }
            assert!(sent.stops().is_empty());
        });
    }

    #[test]
    fn a_run_id_is_letters_digits_and_the_marks_of_a_time() {
        assert!(valid_run_id(RUN));
        assert!(valid_run_id("run-1"));
        for bad in ["", "a b", "a/b", "a;b", &"r".repeat(129)] {
            assert!(!valid_run_id(bad), "{bad}");
        }
        assert!(valid_run_id(&"r".repeat(128)));
    }

    #[test]
    fn the_phone_follows_its_message_from_sent_to_settled() {
        let (sending, sent) = sending_for("follow");
        let inbox = sent.inbox.clone();
        let phases = sent.phases.clone();
        serve_door_sending(sending, move |door| {
            let token = door.write_token();
            let (_, body) = post_message(door.address, &messages_path("journey", "my-mirror"), &token, &message("client-0001", "Hello"));
            let message_id = body["messageId"].as_str().unwrap().to_string();
            assert_eq!(read_state(door.address, "journey", "my-mirror", &message_id, &token), (200, json!({ "messageId": message_id, "state": "sent" })));
            door.time.store(T0 + crate::pocket_inbox::WAITING_AFTER_MS, std::sync::atomic::Ordering::SeqCst);
            assert_eq!(read_state(door.address, "journey", "my-mirror", &message_id, &token).1["state"], "waiting");

            // The window takes it as run-1.
            crate::pocket_inbox::take_message(&inbox, &message_id, "my-mirror", "run-1", T0, || Ok(())).unwrap();
            phases.lock().unwrap().insert("run-1".to_string(), TurnPhase::Running);
            assert_eq!(
                read_state(door.address, "journey", "my-mirror", &message_id, &token),
                (200, json!({ "messageId": message_id, "state": "running", "runId": "run-1" })),
            );
            phases.lock().unwrap().insert("run-1".to_string(), TurnPhase::Settled);
            assert_eq!(read_state(door.address, "journey", "my-mirror", &message_id, &token).1["state"], "settled");
            // A repeated send after the turn is the same message, answered with what it is now.
            let (status, again) = post_message(door.address, &messages_path("journey", "my-mirror"), &token, &message("client-0001", "Hello"));
            assert_eq!((status, again["messageId"].as_str(), again["state"].as_str()), (202, Some(message_id.as_str()), Some("settled")));

            // Another device, another subject or an id that is not the Door's: no such message.
            let other = door.write_token();
            for (kind, id, asked, token) in [
                ("journey", "my-mirror", message_id.as_str(), other.as_str()),
                ("journey", "work", message_id.as_str(), token.as_str()),
                ("journey", "my-mirror", "not-an-id-of-the-door", token.as_str()),
            ] {
                let (status, body) = read_state(door.address, kind, id, asked, token);
                assert_eq!((status, body["error"].as_str()), (404, Some("unknown_message")), "{kind}/{id}/{asked}");
            }
        });
    }

    #[test]
    fn a_refused_message_is_said_with_its_reason() {
        let (sending, sent) = sending_for("refused");
        let inbox = sent.inbox.clone();
        serve_door_sending(sending, move |door| {
            let token = door.write_token();
            let (_, body) = post_message(door.address, &messages_path("persona", "strategist"), &token, &message("client-0001", "Hello"));
            let message_id = body["messageId"].as_str().unwrap().to_string();
            crate::pocket_inbox::with_inbox(&inbox, |inbox| inbox.refuse(&message_id, "The model is not available.", T0)).unwrap();
            assert_eq!(
                read_state(door.address, "persona", "strategist", &message_id, &token),
                (200, json!({ "messageId": message_id, "state": "refused", "reason": "The model is not available." })),
            );
        });
    }

    #[test]
    fn a_closed_door_leaves_its_port_free_and_can_open_again() {
        let build = pocket_build();
        let root = build.path().to_path_buf();
        tauri::async_runtime::block_on(async move {
            let door = open_door(SocketAddr::new(IpAddr::V4(Ipv4Addr::LOCALHOST), 0), parts_for_test(root.clone())).await.unwrap();
            let address = door.address;
            let answer = tokio::task::spawn_blocking(move || get(address, "/pocket/").0).await.unwrap();
            assert_eq!(answer, 200);
            door.close().await;
            assert!(std::net::TcpStream::connect(address).is_err(), "nothing listens after closing");

            let again = open_door(address, parts_for_test(root.clone())).await.unwrap();
            assert_eq!(again.address, address, "the same port opens again");
            let taken = open_door(address, parts_for_test(root)).await;
            assert!(taken.err().unwrap().contains(&address.port().to_string()), "a taken port is said with its number");
            again.close().await;
        });
    }

    #[test]
    fn a_failing_source_is_said_in_the_door_error_shape() {
        let build = pocket_build();
        let source: SubjectSource = Arc::new(|| Err("Mirror did not answer.".to_string()));
        serve_door(source, build.path().to_path_buf(), |door| {
            let (status, body) = get_with(door.address, SUBJECTS_ROUTE, &door.token());
            assert_eq!(status, 503);
            assert_eq!(
                serde_json::from_str::<Value>(&body).unwrap(),
                json!({ "error": "subjects_unavailable", "message": "Mirror did not answer." }),
            );
        });
    }

    #[test]
    fn a_missing_pocket_build_says_how_to_make_it() {
        let empty = tempfile_dir::Dir::new("pocket-door-unbuilt");
        let source: SubjectSource = Arc::new(|| Ok(SubjectList::default()));
        serve_door(source, empty.path().to_path_buf(), |door| {
            let (status, body) = get(door.address, "/pocket/");
            assert_eq!(status, 404);
            let value: Value = serde_json::from_str(&body).unwrap();
            assert_eq!(value["error"], "pocket_not_built");
            assert!(value["message"].as_str().unwrap().contains("npm run pocket:build"));
        });
    }

    /// A throwaway folder removed when the test ends, without a crate for it.
    mod tempfile_dir {
        use std::path::{Path, PathBuf};
        pub struct Dir(PathBuf);
        impl Dir {
            pub fn new(name: &str) -> Self {
                let unique = std::time::SystemTime::now().duration_since(std::time::UNIX_EPOCH).unwrap().as_nanos();
                let path = std::env::temp_dir().join(format!("{name}-{}-{unique}", std::process::id()));
                std::fs::create_dir_all(&path).unwrap();
                Self(path)
            }
            pub fn path(&self) -> &Path {
                &self.0
            }
        }
        impl Drop for Dir {
            fn drop(&mut self) {
                let _ = std::fs::remove_dir_all(&self.0);
            }
        }
    }
}
