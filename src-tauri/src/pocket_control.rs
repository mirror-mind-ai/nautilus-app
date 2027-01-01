//! CV-021.DS-003 slice 2: the app's side of the Door. Settings › Pocket turns it on and off (each
//! launch starts with it off), keeps the computer's name in the private network and the optional
//! timer, shows the one-time code, lists the bound home's paired devices with revoke and promotion,
//! and reads the request log. The Door exists on the Development channel only, for now.

use crate::pocket_access::{DeviceView, Permission};
use crate::pocket_door::{open_door, DoorParts, OpenDoor, RequestLog, RequestRecord};
use serde::{Deserialize, Serialize};
use std::net::SocketAddr;
use std::path::PathBuf;
use std::sync::atomic::{AtomicU64, Ordering};
use std::sync::{Arc, Mutex, RwLock};
use std::time::Duration;
use tauri::{AppHandle, Manager, State};

/// The timer's periods, in minutes. Off is the default and is not one of them.
pub(crate) const AUTO_OFF_CHOICES: [u32; 3] = [15, 60, 240];
pub(crate) const SETTINGS_FILE: &str = "pocket-settings.v1.json";
const SETTINGS_MAX_BYTES: u64 = 16 * 1024;
const DNS_NAME_MAX_CHARS: usize = 253;
const DNS_LABEL_MAX_CHARS: usize = 63;

#[derive(Clone, Debug, Default, PartialEq, Eq, Serialize, Deserialize)]
#[serde(rename_all = "camelCase", deny_unknown_fields)]
pub(crate) struct PocketSettings {
    pub private_name: Option<String>,
    pub auto_off_minutes: Option<u32>,
}

#[derive(Clone, Debug, PartialEq, Eq, Serialize)]
#[serde(rename_all = "camelCase")]
pub(crate) struct PocketStatus {
    pub available: bool,
    pub open: bool,
    pub address: Option<String>,
    pub private_name: Option<String>,
    pub auto_off_minutes: Option<u32>,
    pub closes_at: Option<i64>,
    pub devices: Vec<DeviceView>,
    pub devices_error: Option<String>,
}

#[derive(Clone, Debug, PartialEq, Eq, Serialize)]
#[serde(rename_all = "camelCase")]
pub(crate) struct IssuedCode {
    pub code: String,
    pub expires_at: i64,
}

const NAME_HINT: &str = "Paste the computer's name in your private network, or the address it printed, such as https://name/.";

/// The computer's name as the person pasted it: a bare name, or the address their private network
/// printed (`https://name/`), from which only the name is kept. Empty means no name.
pub(crate) fn private_name_from(typed: &str) -> Result<Option<String>, String> {
    let text = typed.trim();
    if text.is_empty() {
        return Ok(None);
    }
    let rest = match text.split_once("://") {
        Some((scheme, rest)) if scheme.eq_ignore_ascii_case("http") || scheme.eq_ignore_ascii_case("https") => rest,
        Some(_) => return Err(NAME_HINT.to_string()),
        None => text,
    };
    let authority = rest.split('/').next().unwrap_or_default();
    let name = match authority.rsplit_once(':') {
        Some((name, port)) if !port.is_empty() && port.bytes().all(|c| c.is_ascii_digit()) => name,
        Some(_) => return Err(NAME_HINT.to_string()),
        None => authority,
    };
    let name = name.to_ascii_lowercase();
    let label_sound = |label: &str| {
        (1..=DNS_LABEL_MAX_CHARS).contains(&label.len())
            && label.bytes().all(|c| c.is_ascii_lowercase() || c.is_ascii_digit() || c == b'-')
            && !label.starts_with('-')
            && !label.ends_with('-')
    };
    if name.is_empty() || name.len() > DNS_NAME_MAX_CHARS || !name.split('.').all(label_sound) {
        return Err(NAME_HINT.to_string());
    }
    Ok(Some(name))
}

fn settings_sound(settings: &PocketSettings) -> bool {
    let name_sound = settings.private_name.as_deref().is_none_or(|name| private_name_from(name).ok().flatten().as_deref() == Some(name));
    let timer_sound = settings.auto_off_minutes.is_none_or(|minutes| AUTO_OFF_CHOICES.contains(&minutes));
    name_sound && timer_sound
}

pub(crate) fn load_settings_at(path: &std::path::Path) -> Result<PocketSettings, String> {
    let metadata = match std::fs::symlink_metadata(path) {
        Ok(metadata) => metadata,
        Err(error) if error.kind() == std::io::ErrorKind::NotFound => return Ok(PocketSettings::default()),
        Err(error) => return Err(format!("Could not read the Pocket settings: {error}")),
    };
    if !metadata.is_file() || metadata.len() > SETTINGS_MAX_BYTES {
        return Err("The Pocket settings file is not a plain file of the expected size.".to_string());
    }
    let text = std::fs::read_to_string(path).map_err(|error| format!("Could not read the Pocket settings: {error}"))?;
    let settings: PocketSettings = serde_json::from_str(&text).map_err(|_| "The Pocket settings file is not one this app wrote.".to_string())?;
    if !settings_sound(&settings) {
        return Err("The Pocket settings file is not one this app wrote.".to_string());
    }
    Ok(settings)
}

pub(crate) fn save_settings_at(path: &std::path::Path, settings: &PocketSettings) -> Result<(), String> {
    let text = serde_json::to_string_pretty(settings).map_err(|error| format!("Could not write the Pocket settings: {error}"))?;
    crate::pocket_access::write_privately(path, text.as_bytes()).map_err(|error| format!("Could not write the Pocket settings: {error}"))
}

struct OpenState {
    door: OpenDoor,
    closes_at: Option<i64>,
    generation: u64,
}

pub(crate) struct PocketControl {
    address: Option<SocketAddr>,
    parts: DoorParts,
    settings_path: Option<PathBuf>,
    settings: Mutex<PocketSettings>,
    /// How long a timer minute lasts: a minute in the app, a few milliseconds in a test.
    minute: Duration,
    open: tokio::sync::Mutex<Option<OpenState>>,
    generation: AtomicU64,
}

const UNAVAILABLE: &str = "The Mirror Pocket is not available in this build.";

impl PocketControl {
    /// `address` is `None` on a channel with no Door. The saved settings are read once, here.
    pub(crate) fn new(address: Option<SocketAddr>, parts: DoorParts, settings_path: Option<PathBuf>, minute: Duration) -> Arc<Self> {
        let settings = match settings_path.as_deref().map(load_settings_at).transpose() {
            Ok(settings) => settings.unwrap_or_default(),
            Err(message) => {
                eprintln!("Mirror Pocket: {message} Starting from the defaults.");
                PocketSettings::default()
            }
        };
        if let Ok(mut names) = parts.private_names.write() {
            *names = settings.private_name.iter().cloned().collect();
        }
        Arc::new(Self {
            address,
            parts,
            settings_path,
            settings: Mutex::new(settings),
            minute,
            open: tokio::sync::Mutex::new(None),
            generation: AtomicU64::new(0),
        })
    }

    /// What `emit` hands each Pi event to; it records only while the Door is open.
    pub(crate) fn relay(&self) -> &Arc<crate::pocket_relay::PocketRelay> {
        &self.parts.following.relay
    }

    fn settings(&self) -> PocketSettings {
        self.settings.lock().map(|settings| settings.clone()).unwrap_or_default()
    }

    pub(crate) async fn open(self: &Arc<Self>) -> Result<(), String> {
        let address = self.address.ok_or_else(|| UNAVAILABLE.to_string())?;
        let mut open = self.open.lock().await;
        if open.is_some() {
            return Ok(());
        }
        let door = open_door(address, self.parts.clone()).await?;
        let generation = self.generation.fetch_add(1, Ordering::SeqCst) + 1;
        let minutes = self.settings().auto_off_minutes;
        let closes_at = minutes.map(|minutes| (self.parts.clock)() + i64::from(minutes) * 60 * 1000);
        *open = Some(OpenState { door, closes_at, generation });
        // The generation keeps two openings in the same millisecond apart.
        self.parts.following.relay.begin(&format!("{}.{generation}", (self.parts.clock)()));
        if let Some(minutes) = minutes {
            let control = Arc::clone(self);
            let period = self.minute * minutes;
            tauri::async_runtime::spawn(async move {
                tokio::time::sleep(period).await;
                control.close_opening(Some(generation)).await;
            });
        }
        Ok(())
    }

    pub(crate) async fn close(&self) {
        self.close_opening(None).await;
    }

    /// Closes the Door if it is open, or only if it is still the opening `generation` names.
    async fn close_opening(&self, generation: Option<u64>) {
        let mut open = self.open.lock().await;
        if open.as_ref().is_none_or(|state| generation.is_some_and(|generation| state.generation != generation)) {
            return;
        }
        if let Some(state) = open.take() {
            // First, so every stream ends and the Door's graceful close has nothing left to wait for.
            self.parts.following.relay.end();
            state.door.close().await;
        }
        let _ = self.parts.access.with(|access| access.forget_code());
    }

    pub(crate) async fn status(&self) -> PocketStatus {
        let (closes_at, listening) = match self.open.lock().await.as_ref() {
            Some(state) => (Some(state.closes_at), Some(state.door.address)),
            None => (None, None),
        };
        let settings = self.settings();
        let now = (self.parts.clock)();
        let (devices, devices_error) = match self.parts.access.with(|access| access.devices(now)) {
            Ok(devices) => (devices, None),
            Err(message) => (Vec::new(), Some(message)),
        };
        PocketStatus {
            available: self.address.is_some(),
            open: closes_at.is_some(),
            address: listening.or(self.address).map(|address| address.to_string()),
            private_name: settings.private_name,
            auto_off_minutes: settings.auto_off_minutes,
            closes_at: closes_at.flatten(),
            devices,
            devices_error,
        }
    }

    pub(crate) async fn issue_code(&self) -> Result<IssuedCode, String> {
        if self.open.lock().await.is_none() {
            return Err("Turn the Mirror Pocket on to get a code.".to_string());
        }
        let now = (self.parts.clock)();
        let code = self.parts.access.with(|access| access.issue_code(now))?;
        Ok(IssuedCode { code, expires_at: now + crate::pocket_access::CODE_LIFETIME_MS })
    }

    /// The timer applies from the next time the Door opens; the name applies at once.
    pub(crate) fn save_settings(&self, private_name: &str, auto_off_minutes: Option<u32>) -> Result<(), String> {
        let private_name = private_name_from(private_name)?;
        if auto_off_minutes.is_some_and(|minutes| !AUTO_OFF_CHOICES.contains(&minutes)) {
            return Err("Choose one of the offered periods, or none.".to_string());
        }
        let settings = PocketSettings { private_name, auto_off_minutes };
        if let Some(path) = &self.settings_path {
            save_settings_at(path, &settings)?;
        }
        if let Ok(mut names) = self.parts.private_names.write() {
            *names = settings.private_name.iter().cloned().collect();
        }
        if let Ok(mut kept) = self.settings.lock() {
            *kept = settings;
        }
        Ok(())
    }

    pub(crate) fn revoke(&self, device_id: &str) -> Result<bool, String> {
        self.parts.access.with(|access| access.revoke(device_id))?
    }

    pub(crate) fn set_permission(&self, device_id: &str, permission: Permission) -> Result<bool, String> {
        self.parts.access.with(|access| access.set_permission(device_id, permission))?
    }

    pub(crate) fn requests(&self) -> Vec<RequestRecord> {
        self.parts.log.records()
    }
}

/// The settings are the app's, kept for every home: the computer's name does not change with the
/// Mirror it serves. The paired devices are the home's (`pocket_access`).
fn pocket_settings_path(app: &AppHandle) -> Option<PathBuf> {
    app.path().app_data_dir().ok().map(|folder| folder.join(SETTINGS_FILE))
}

/// The app's control, made once at launch with the Door off.
pub(crate) fn for_app(app: &AppHandle) -> Arc<PocketControl> {
    let parts = crate::pocket_door::app_door_parts(app, Arc::new(RwLock::new(Vec::new())), Arc::new(RequestLog::default()));
    let address = crate::pocket_door::door_address(crate::runtime_channel::RuntimeChannel::active());
    PocketControl::new(address, parts, pocket_settings_path(app), Duration::from_secs(60))
}

type Control<'a> = State<'a, Arc<PocketControl>>;

#[tauri::command]
pub(crate) async fn pocket_status(control: Control<'_>) -> Result<PocketStatus, String> {
    Ok(control.status().await)
}

#[tauri::command]
pub(crate) async fn pocket_set_open(open: bool, control: Control<'_>) -> Result<PocketStatus, String> {
    if open {
        control.open().await?;
    } else {
        control.close().await;
    }
    Ok(control.status().await)
}

#[tauri::command]
pub(crate) async fn pocket_issue_code(control: Control<'_>) -> Result<IssuedCode, String> {
    control.issue_code().await
}

#[tauri::command]
pub(crate) async fn pocket_save_settings(private_name: String, auto_off_minutes: Option<u32>, control: Control<'_>) -> Result<PocketStatus, String> {
    control.save_settings(&private_name, auto_off_minutes)?;
    Ok(control.status().await)
}

#[tauri::command]
pub(crate) async fn pocket_revoke_device(device_id: String, control: Control<'_>) -> Result<PocketStatus, String> {
    control.revoke(&device_id)?;
    Ok(control.status().await)
}

#[tauri::command]
pub(crate) async fn pocket_set_device_permission(device_id: String, permission: Permission, control: Control<'_>) -> Result<PocketStatus, String> {
    control.set_permission(&device_id, permission)?;
    Ok(control.status().await)
}

#[tauri::command]
pub(crate) fn pocket_requests(control: Control<'_>) -> Vec<RequestRecord> {
    control.requests()
}

#[cfg(test)]
mod tests {
    use super::*;
    use crate::pocket_access::HomeAccess;
    use crate::pocket_door::SubjectList;
    use std::net::Ipv4Addr;

    const T0: i64 = 1_798_675_200_000;
    const NAME: &str = "computer.example-net.ts.net";

    #[test]
    fn a_pasted_address_keeps_only_the_computers_name() {
        assert_eq!(private_name_from(""), Ok(None));
        assert_eq!(private_name_from("   "), Ok(None));
        assert_eq!(private_name_from(NAME), Ok(Some(NAME.to_string())));
        assert_eq!(private_name_from(&format!(" https://{NAME}/ ")), Ok(Some(NAME.to_string())));
        assert_eq!(private_name_from("http://Computer.Example-Net.ts.net:8443/pocket/"), Ok(Some(NAME.to_string())));
        assert_eq!(private_name_from("computer"), Ok(Some("computer".to_string())), "a one-label name is a name");
        for typed in ["ftp://computer.example", "two words", "a..b.example", "-bad.example", "bad-.example", "under_score.example", "https://", "user@computer.example", &format!("{}.example", "a".repeat(64))] {
            assert!(private_name_from(typed).is_err(), "{typed}");
        }
    }

    fn temp_dir(name: &str) -> PathBuf {
        let unique = std::time::SystemTime::now().duration_since(std::time::UNIX_EPOCH).unwrap().as_nanos();
        let path = std::env::temp_dir().join(format!("{name}-{}-{unique}", std::process::id()));
        std::fs::create_dir_all(&path).unwrap();
        path
    }

    #[test]
    fn settings_are_kept_and_a_missing_file_is_the_default() {
        let dir = temp_dir("pocket-settings");
        let path = dir.join(SETTINGS_FILE);
        assert_eq!(load_settings_at(&path), Ok(PocketSettings::default()));
        let settings = PocketSettings { private_name: Some(NAME.to_string()), auto_off_minutes: Some(60) };
        save_settings_at(&path, &settings).unwrap();
        assert_eq!(load_settings_at(&path), Ok(settings));
        std::fs::write(&path, r#"{"privateName":"x","extra":1}"#).unwrap();
        assert!(load_settings_at(&path).is_err());
        let _ = std::fs::remove_dir_all(dir);
    }

    fn free_port() -> SocketAddr {
        let probe = std::net::TcpListener::bind((Ipv4Addr::LOCALHOST, 0)).unwrap();
        probe.local_addr().unwrap()
    }

    fn parts() -> DoorParts {
        DoorParts {
            source: Arc::new(|| Ok(SubjectList::default())),
            conversations: Arc::new(|_| Ok(None)),
            pictures: Arc::new(|_| Ok(None)),
            pocket_root: std::env::temp_dir().join("pocket-control-no-build"),
            access: Arc::new(HomeAccess::in_memory(crate::pocket_access::system_random)),
            clock: Arc::new(|| T0),
            private_names: Arc::new(RwLock::new(Vec::new())),
            log: Arc::new(RequestLog::default()),
            sending: crate::pocket_door::Sending {
                inbox: Arc::new(|| Err("no inbox in this test".to_string())),
                running: Arc::new(|_| Ok(false)),
                turn_phase: Arc::new(|_, _| Ok(None)),
                notify: Arc::new(|| {}),
                stop: Arc::new(|_, _| Err("no turns in this test".to_string())),
            },
            following: crate::pocket_door::Following::new(Duration::from_millis(50)),
        }
    }

    fn control(address: Option<SocketAddr>, settings_path: Option<PathBuf>) -> Arc<PocketControl> {
        PocketControl::new(address, parts(), settings_path, Duration::from_millis(2))
    }

    fn listens(address: SocketAddr) -> bool {
        std::net::TcpStream::connect(address).is_ok()
    }

    #[test]
    fn the_door_starts_closed_and_gives_no_code_while_closed() {
        let address = free_port();
        let control = control(Some(address), None);
        tauri::async_runtime::block_on(async move {
            let status = control.status().await;
            assert!(status.available);
            assert!(!status.open);
            assert_eq!(status.address, Some(address.to_string()));
            assert!(!listens(address));
            assert!(control.issue_code().await.is_err());
        });
    }

    #[test]
    fn the_switch_opens_and_closes_the_port() {
        let address = free_port();
        let control = control(Some(address), None);
        tauri::async_runtime::block_on(async move {
            control.open().await.unwrap();
            assert!(control.status().await.open);
            assert!(listens(address));
            control.open().await.unwrap();
            assert!(listens(address), "turning it on twice is still on");
            control.close().await;
            assert!(!control.status().await.open);
            assert!(!listens(address), "off leaves the port closed");
            control.close().await;
        });
    }

    #[test]
    fn a_channel_without_a_door_cannot_open_it() {
        let control = control(None, None);
        tauri::async_runtime::block_on(async move {
            let status = control.status().await;
            assert!(!status.available);
            assert_eq!(status.address, None);
            assert!(control.open().await.is_err());
            assert!(!control.status().await.open);
        });
    }

    #[test]
    fn the_timer_turns_the_door_off_after_its_period() {
        let address = free_port();
        let control = control(Some(address), None);
        control.save_settings("", Some(15)).unwrap();
        tauri::async_runtime::block_on(async move {
            control.open().await.unwrap();
            assert_eq!(control.status().await.closes_at, Some(T0 + 15 * 60 * 1000));
            tokio::time::sleep(Duration::from_millis(400)).await;
            assert!(!control.status().await.open);
            assert!(!listens(address));
        });
    }

    #[test]
    fn without_the_timer_the_door_stays_open() {
        let address = free_port();
        let control = control(Some(address), None);
        tauri::async_runtime::block_on(async move {
            control.open().await.unwrap();
            assert_eq!(control.status().await.closes_at, None);
            tokio::time::sleep(Duration::from_millis(200)).await;
            assert!(control.status().await.open);
            control.close().await;
        });
    }

    #[test]
    fn a_timer_from_an_earlier_opening_does_not_close_a_later_one() {
        let address = free_port();
        let control = control(Some(address), None);
        control.save_settings("", Some(15)).unwrap();
        tauri::async_runtime::block_on(async move {
            control.open().await.unwrap();
            control.close().await;
            control.save_settings("", None).unwrap();
            control.open().await.unwrap();
            tokio::time::sleep(Duration::from_millis(400)).await;
            assert!(control.status().await.open, "the old timer belonged to the closed opening");
            control.close().await;
        });
    }

    #[test]
    fn the_name_applies_at_once_and_bad_settings_change_nothing() {
        let dir = temp_dir("pocket-control-settings");
        let path = dir.join(SETTINGS_FILE);
        let control = control(Some(free_port()), Some(path.clone()));
        control.save_settings(&format!("https://{NAME}/"), Some(60)).unwrap();
        assert_eq!(*control.parts.private_names.read().unwrap(), vec![NAME.to_string()]);
        assert!(control.save_settings("two words", None).is_err());
        assert!(control.save_settings(NAME, Some(7)).is_err(), "only the offered periods");
        let reopened = PocketControl::new(Some(free_port()), parts(), Some(path), Duration::from_millis(2));
        assert_eq!(*reopened.parts.private_names.read().unwrap(), vec![NAME.to_string()], "read back at launch");
        tauri::async_runtime::block_on(async move {
            let status = reopened.status().await;
            assert_eq!(status.private_name.as_deref(), Some(NAME));
            assert_eq!(status.auto_off_minutes, Some(60));
            assert!(!status.open, "each launch starts with the Door off");
        });
        control.save_settings("", None).unwrap();
        assert!(control.parts.private_names.read().unwrap().is_empty());
        let _ = std::fs::remove_dir_all(dir);
    }

    #[test]
    fn the_relay_records_only_while_the_door_is_open_and_each_opening_is_its_own() {
        let control = control(Some(free_port()), None);
        let relay = control.relay().clone();
        assert_eq!(relay.catch_up("work", None), None, "closed at launch");
        tauri::async_runtime::block_on(async {
            control.open().await.unwrap();
            relay.observe("work", "r1", crate::pocket_relay::PiEventKind::Started, "", || None);
            let first = relay.catch_up("work", None).unwrap();
            let first_id = first.frames[0].id.clone();
            assert!(first_id.ends_with("-1"), "{first_id}");
            control.close().await;
            assert_eq!(relay.catch_up("work", None), None, "closing forgets");
            control.open().await.unwrap();
            relay.observe("work", "r2", crate::pocket_relay::PiEventKind::Started, "", || None);
            let again = relay.catch_up("work", Some(&first_id)).unwrap();
            assert_eq!(again.frames.len(), 1);
            assert_eq!(again.frames[0].name, "turn_snapshot", "an id of the last opening is not resumed, even at the same instant");
            assert_eq!(again.frames[0].data["runId"], "r2");
            control.close().await;
        });
    }

    #[test]
    fn closing_the_door_forgets_the_pending_code() {
        let control = control(Some(free_port()), None);
        tauri::async_runtime::block_on(async move {
            control.open().await.unwrap();
            let issued = control.issue_code().await.unwrap();
            assert_eq!(issued.code.len(), crate::pocket_access::CODE_LENGTH);
            assert_eq!(issued.expires_at, T0 + crate::pocket_access::CODE_LIFETIME_MS);
            control.close().await;
            control.open().await.unwrap();
            let refused = control.parts.access.with(|access| access.pair(&issued.code, "Phone", T0)).unwrap();
            assert_eq!(refused, Err(crate::pocket_access::Refusal::CodeRefused));
            control.close().await;
        });
    }

    #[test]
    fn the_status_lists_the_devices_and_the_person_promotes_and_revokes() {
        let control = control(Some(free_port()), None);
        tauri::async_runtime::block_on(async move {
            control.open().await.unwrap();
            let issued = control.issue_code().await.unwrap();
            let paired = control.parts.access.with(|access| access.pair(&issued.code, "Phone", T0)).unwrap().unwrap();
            let status = control.status().await;
            assert_eq!(status.devices, vec![paired.device.clone()]);
            assert_eq!(status.devices_error, None);

            assert_eq!(control.set_permission(&paired.device.id, Permission::Write), Ok(true));
            assert_eq!(control.status().await.devices[0].permission, Permission::Write);
            assert_eq!(control.revoke(&paired.device.id), Ok(true));
            assert!(control.status().await.devices.is_empty());
            control.close().await;
        });
    }

    #[test]
    fn the_request_log_is_the_doors() {
        let control = control(Some(free_port()), None);
        control.parts.log.record(RequestRecord { at: T0, device_id: None, method: "GET".into(), route: "/pocket/".into(), status: 200 });
        assert_eq!(control.requests().len(), 1);
    }

    #[test]
    fn a_home_that_cannot_be_read_is_said_beside_an_empty_list() {
        let mut broken = parts();
        broken.access = Arc::new(HomeAccess::per_home(Box::new(|| Err("No Mirror home is bound.".to_string())), crate::pocket_access::system_random));
        let control = PocketControl::new(Some(free_port()), broken, None, Duration::from_millis(2));
        tauri::async_runtime::block_on(async move {
            let status = control.status().await;
            assert!(status.devices.is_empty());
            assert_eq!(status.devices_error.as_deref(), Some("No Mirror home is bound."));
        });
    }
}
