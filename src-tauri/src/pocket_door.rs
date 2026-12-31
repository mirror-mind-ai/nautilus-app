//! CV-021.DS-002: the Door, the small HTTP server through which the Mirror Pocket on a phone reads
//! this app. It runs inside the app, on the Development channel only, listens on loopback only, and
//! answers one route: the list of subjects of the bound home. The phone reaches it through the
//! private network's own "serve", which the person sets up; the app runs no network command.
//!
//! There is no security yet: that is DS-003, and until it lands this story never ships alone.

use crate::runtime_channel::RuntimeChannel;
use axum::extract::{ConnectInfo, Request, State};
use axum::http::{header, Method, StatusCode, Uri};
use axum::middleware::{self, Next};
use axum::response::{IntoResponse, Response};
use axum::routing::get;
use axum::{Json, Router};
use serde::Serialize;
use serde_json::{json, Value};
use tauri::{AppHandle, Manager};
use std::collections::HashSet;
use std::net::{IpAddr, Ipv4Addr, SocketAddr};
use std::path::{Path, PathBuf};
use std::sync::Arc;

/// A fixed port, so the address the phone keeps does not change between launches.
pub(crate) const POCKET_DOOR_PORT: u16 = 47615;
pub(crate) const SUBJECTS_ROUTE: &str = "/pocket/api/v1/subjects";

#[derive(Clone, Debug, PartialEq, Eq, Serialize)]
pub(crate) struct Subject {
    pub id: String,
    pub name: String,
    pub running: bool,
}

#[derive(Clone, Debug, PartialEq, Eq, Serialize)]
pub(crate) struct SubjectList {
    pub journeys: Vec<Subject>,
    pub personas: Vec<Subject>,
}

/// Where the Door listens, or `None` on a channel that has no Door.
pub(crate) fn door_address(channel: RuntimeChannel) -> Option<SocketAddr> {
    (channel == RuntimeChannel::Development).then(|| SocketAddr::new(IpAddr::V4(Ipv4Addr::LOCALHOST), POCKET_DOOR_PORT))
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
            Ok(Subject { id: id.to_string(), name: name_or_id(entry, id), running })
        })
        .collect::<Result<_, String>>()?;
    Ok(SubjectList { journeys, personas })
}

fn flatten_journeys(nodes: &[Value], running: &HashSet<String>, journeys: &mut Vec<Subject>) -> Result<(), String> {
    for node in nodes {
        let id = node.get("id").and_then(Value::as_str).ok_or_else(|| "A Journey has no id.".to_string())?;
        journeys.push(Subject { id: id.to_string(), name: name_or_id(node, id), running: running.contains(id) });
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

#[derive(Clone)]
struct DoorState {
    source: SubjectSource,
    pocket_root: Arc<PathBuf>,
}

fn door_error(status: StatusCode, error: &str, message: &str) -> Response {
    (status, Json(json!({ "error": error, "message": message }))).into_response()
}

pub(crate) fn router(source: SubjectSource, pocket_root: PathBuf) -> Router {
    Router::new()
        .route(SUBJECTS_ROUTE, get(subjects))
        .fallback(pocket_files)
        .layer(middleware::from_fn(loopback_only))
        .with_state(DoorState { source, pocket_root: Arc::new(pocket_root) })
}

async fn loopback_only(ConnectInfo(peer): ConnectInfo<SocketAddr>, request: Request, next: Next) -> Response {
    if !admits_peer(&peer) {
        return door_error(StatusCode::FORBIDDEN, "loopback_only", "The Door answers this computer only.");
    }
    next.run(request).await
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

async fn pocket_files(State(state): State<DoorState>, method: Method, uri: Uri) -> Response {
    let path = uri.path();
    if path.starts_with("/pocket/api/") || !(path == "/pocket" || path.starts_with("/pocket/")) {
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

/// Opens the Door when this channel has one. A port already taken is said on stderr; the app runs on.
pub(crate) fn start(app: AppHandle) {
    let Some(address) = door_address(RuntimeChannel::active()) else { return };
    let source: SubjectSource = Arc::new(move || read_subjects(&app));
    // The Development channel runs from the repository, so the Pocket's build is beside it.
    let pocket_root = Path::new(env!("CARGO_MANIFEST_DIR")).join("..").join("dist-pocket");
    tauri::async_runtime::spawn(async move {
        let listener = match tokio::net::TcpListener::bind(address).await {
            Ok(listener) => listener,
            Err(error) => {
                eprintln!("Mirror Pocket: the Door could not listen on {address}: {error}");
                return;
            }
        };
        let service = router(source, pocket_root).into_make_service_with_connect_info::<SocketAddr>();
        if let Err(error) = axum::serve(listener, service).await {
            eprintln!("Mirror Pocket: the Door stopped: {error}");
        }
    });
}

fn read_subjects(app: &AppHandle) -> Result<SubjectList, String> {
    let registry = crate::load_journey_registry(app.clone())?;
    let personas = crate::persona_admin::list_personas(app.clone())?;
    let running = running_subject_keys(app)?;
    subject_list(registry.as_deref(), &personas, &running)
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
    use std::io::{Read, Write};

    #[test]
    fn the_door_opens_on_the_development_channel_only() {
        assert_eq!(
            door_address(RuntimeChannel::Development),
            Some(SocketAddr::new(IpAddr::V4(Ipv4Addr::LOCALHOST), POCKET_DOOR_PORT)),
        );
        assert_eq!(door_address(RuntimeChannel::User), None);
        assert_eq!(door_address(RuntimeChannel::Evaluation), None);
    }

    #[test]
    fn a_build_without_the_development_feature_has_no_door() {
        // The user build passes no `--features`; what it runs is `RuntimeChannel::active()`.
        if !cfg!(feature = "development-channel") {
            assert_eq!(door_address(RuntimeChannel::active()), None);
        }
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
                Subject { id: "mirror-guide".into(), name: "Mirror Guide".into(), running: false },
                // A persona with no name is shown by its id.
                Subject { id: "strategist".into(), name: "strategist".into(), running: true },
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
        assert_eq!(list, SubjectList { journeys: vec![], personas: vec![] });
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
    fn exchange(address: SocketAddr, request: &str) -> (u16, String) {
        let mut stream = std::net::TcpStream::connect(address).unwrap();
        stream.write_all(request.as_bytes()).unwrap();
        let mut answer = String::new();
        stream.read_to_string(&mut answer).unwrap();
        let status = answer.split(' ').nth(1).unwrap().parse().unwrap();
        let body = answer.split_once("\r\n\r\n").map(|(_, body)| body.to_string()).unwrap_or_default();
        (status, body)
    }

    fn get(address: SocketAddr, path: &str) -> (u16, String) {
        exchange(address, &format!("GET {path} HTTP/1.1\r\nHost: localhost\r\nConnection: close\r\n\r\n"))
    }

    fn serve(source: SubjectSource, root: PathBuf, check: impl FnOnce(SocketAddr) + Send + 'static) {
        tauri::async_runtime::block_on(async move {
            let listener = tokio::net::TcpListener::bind((Ipv4Addr::LOCALHOST, 0)).await.unwrap();
            let address = listener.local_addr().unwrap();
            let server = tokio::spawn(async move {
                axum::serve(listener, router(source, root).into_make_service_with_connect_info::<SocketAddr>()).await
            });
            tokio::task::spawn_blocking(move || check(address)).await.unwrap();
            server.abort();
        });
    }

    #[test]
    fn the_door_answers_the_subject_list_and_nothing_else() {
        let build = pocket_build();
        let source: SubjectSource = Arc::new(|| subject_list(Some(&registry()), &personas(), &["work".to_string()].into()));
        serve(source, build.path().to_path_buf(), |address| {
            let (status, body) = get(address, SUBJECTS_ROUTE);
            assert_eq!(status, 200);
            let value: Value = serde_json::from_str(&body).unwrap();
            assert_eq!(value["journeys"][0], json!({ "id": "work", "name": "Work", "running": true }));
            assert_eq!(value["personas"].as_array().unwrap().len(), 2);

            let (status, body) = exchange(address, &format!("POST {SUBJECTS_ROUTE} HTTP/1.1\r\nHost: localhost\r\nContent-Length: 0\r\nConnection: close\r\n\r\n"));
            assert_eq!(status, 405, "{body}");

            let (status, body) = get(address, "/pocket/api/v1/subjects/journey/work/conversation");
            assert_eq!(status, 404);
            assert_eq!(serde_json::from_str::<Value>(&body).unwrap()["error"], "not_found");

            let (status, _) = get(address, "/");
            assert_eq!(status, 404);

            let (status, body) = get(address, "/pocket/");
            assert_eq!(status, 200);
            assert!(body.contains("<title>Pocket</title>"));
        });
    }

    #[test]
    fn a_failing_source_is_said_in_the_door_error_shape() {
        let build = pocket_build();
        let source: SubjectSource = Arc::new(|| Err("Mirror did not answer.".to_string()));
        serve(source, build.path().to_path_buf(), |address| {
            let (status, body) = get(address, SUBJECTS_ROUTE);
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
        let source: SubjectSource = Arc::new(|| Ok(SubjectList { journeys: vec![], personas: vec![] }));
        serve(source, empty.path().to_path_buf(), |address| {
            let (status, body) = get(address, "/pocket/");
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
