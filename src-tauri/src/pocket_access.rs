//! CV-021.DS-003: who may pass the Door. A phone pairs by trading a one-time code, shown in the app,
//! for a token; the app keeps only the token's SHA-256, in its own data folder, never in the Mirror
//! home. A paired device is read-only until the person promotes it. Wrong codes and wrong tokens
//! count together; the fifth locks pairing and unknown tokens out for fifteen minutes.
//!
//! Times are milliseconds since the Unix epoch, passed in, so every rule is tested without waiting.

use base64::engine::general_purpose::URL_SAFE_NO_PAD;
use base64::Engine;
use serde::{Deserialize, Serialize};
use sha2::{Digest, Sha256};
use std::collections::HashMap;
use std::fs;
use std::io::Write;
use std::path::{Path, PathBuf};
use std::sync::Mutex;

pub(crate) const CODE_LENGTH: usize = 8;
pub(crate) const CODE_LIFETIME_MS: i64 = 5 * 60 * 1000;
pub(crate) const DEVICE_LIFETIME_MS: i64 = 30 * 24 * 60 * 60 * 1000;
pub(crate) const ATTEMPTS_BEFORE_LOCKOUT: u32 = 5;
pub(crate) const LOCKOUT_MS: i64 = 15 * 60 * 1000;
pub(crate) const DEVICE_NAME_MAX_CHARS: usize = 60;
pub(crate) const DEVICES_FILE: &str = "pocket-devices.v1.json";
/// No 0/O, 1/I/L: the code is read off one screen and typed on another.
const CODE_ALPHABET: &[u8] = b"ABCDEFGHJKMNPQRSTUVWXYZ23456789";
const TOKEN_BYTES: usize = 32;
/// A device's last use is written at most this often; it is kept in memory between writes.
const LAST_USE_WRITE_INTERVAL_MS: i64 = 60 * 1000;

#[derive(Clone, Copy, Debug, PartialEq, Eq, Serialize, Deserialize)]
#[serde(rename_all = "lowercase")]
pub(crate) enum Permission {
    Read,
    Write,
}

#[derive(Clone, Debug, PartialEq, Eq, Serialize, Deserialize)]
#[serde(rename_all = "camelCase", deny_unknown_fields)]
pub(crate) struct Device {
    pub id: String,
    pub name: String,
    pub token_hash: String,
    pub created_at: i64,
    pub last_used_at: Option<i64>,
    pub expires_at: i64,
    pub permission: Permission,
}

/// A device as the app and the phone may see it: everything but the hash.
#[derive(Clone, Debug, PartialEq, Eq, Serialize)]
#[serde(rename_all = "camelCase")]
pub(crate) struct DeviceView {
    pub id: String,
    pub name: String,
    pub created_at: i64,
    pub last_used_at: Option<i64>,
    pub expires_at: i64,
    pub permission: Permission,
}

#[derive(Debug, PartialEq, Eq)]
pub(crate) struct Paired {
    pub token: String,
    pub device: DeviceView,
}

#[derive(Clone, Debug, PartialEq, Eq)]
pub(crate) struct Admitted {
    pub device_id: String,
    pub permission: Permission,
}

#[derive(Debug, PartialEq, Eq)]
pub(crate) enum Refusal {
    /// No token, or one that names no live device.
    Unauthenticated,
    /// The code is wrong, expired or already used; which one is not said.
    CodeRefused,
    /// The device name is empty, too long or has control characters. Not counted as an attempt.
    BadDeviceName,
    LockedOut { retry_after_ms: i64 },
    /// The pairing could not be written; the device was not added.
    Unavailable(String),
}

const LEDGER_SCHEMA_VERSION: u32 = 1;
const LEDGER_MAX_BYTES: u64 = 256 * 1024;

#[derive(Debug, PartialEq, Eq, Serialize, Deserialize)]
#[serde(rename_all = "camelCase", deny_unknown_fields)]
struct Ledger {
    schema_version: u32,
    devices: Vec<Device>,
}

struct PendingCode {
    code: String,
    expires_at: i64,
}

pub(crate) type RandomSource = Box<dyn FnMut(&mut [u8]) + Send>;

pub(crate) struct Access {
    devices: Vec<Device>,
    /// When each device's last use was last written, to write it at most once a minute.
    use_written_at: HashMap<String, i64>,
    code: Option<PendingCode>,
    failures: u32,
    locked_until: Option<i64>,
    random: RandomSource,
    store: Option<PathBuf>,
}

/// The operating system's random source, which every platform the app runs on provides.
pub(crate) fn system_random() -> RandomSource {
    Box::new(|bytes: &mut [u8]| getrandom::fill(bytes).expect("the operating system's random source failed"))
}

pub(crate) fn token_hash(token: &str) -> String {
    Sha256::digest(token.as_bytes()).iter().map(|byte| format!("{byte:02x}")).collect()
}

fn same_text(left: &str, right: &str) -> bool {
    // Every byte is compared, so the time taken does not say how much of a guess was right.
    left.len() == right.len() && left.bytes().zip(right.bytes()).fold(0u8, |diff, (a, b)| diff | (a ^ b)) == 0
}

fn normalise_code(typed: &str) -> String {
    typed.chars().filter(|c| !c.is_whitespace() && *c != '-').map(|c| c.to_ascii_uppercase()).collect()
}

fn device_name(typed: &str) -> Option<String> {
    let name = typed.trim();
    let fits = !name.is_empty() && name.chars().count() <= DEVICE_NAME_MAX_CHARS && !name.chars().any(char::is_control);
    fits.then(|| name.to_string())
}

impl Access {
    /// An access with no store, for tests and for a Door that cannot write its folder.
    pub(crate) fn in_memory(random: RandomSource) -> Self {
        Self { devices: Vec::new(), use_written_at: HashMap::new(), code: None, failures: 0, locked_until: None, random, store: None }
    }

    /// The devices kept in `store`, or none when the file does not exist yet.
    pub(crate) fn load(store: PathBuf, random: RandomSource) -> Result<Self, String> {
        let devices = read_ledger(&store)?;
        Ok(Self { devices, store: Some(store), ..Self::in_memory(random) })
    }

    /// A new one-time code; it replaces any code still pending.
    pub(crate) fn issue_code(&mut self, now: i64) -> String {
        let mut code = String::with_capacity(CODE_LENGTH);
        let fair_limit = (256 / CODE_ALPHABET.len() * CODE_ALPHABET.len()) as u8;
        while code.len() < CODE_LENGTH {
            let mut byte = [0u8; 1];
            (self.random)(&mut byte);
            // Bytes past the last whole round of the alphabet are drawn again, so no letter is likelier.
            if byte[0] < fair_limit {
                code.push(CODE_ALPHABET[byte[0] as usize % CODE_ALPHABET.len()] as char);
            }
        }
        self.code = Some(PendingCode { code: code.clone(), expires_at: now + CODE_LIFETIME_MS });
        code
    }

    /// A closed Door keeps no code waiting.
    pub(crate) fn forget_code(&mut self) {
        self.code = None;
    }

    pub(crate) fn pair(&mut self, code: &str, device_name_typed: &str, now: i64) -> Result<Paired, Refusal> {
        let name = device_name(device_name_typed).ok_or(Refusal::BadDeviceName)?;
        self.refuse_while_locked(now)?;
        if self.code.as_ref().is_some_and(|pending| now >= pending.expires_at) {
            self.code = None;
        }
        let matches = self.code.as_ref().is_some_and(|pending| same_text(&pending.code, &normalise_code(code)));
        if !matches {
            self.count_failure(now);
            return Err(Refusal::CodeRefused);
        }
        self.code = None;
        self.failures = 0;
        let mut token = [0u8; TOKEN_BYTES];
        (self.random)(&mut token);
        let token = URL_SAFE_NO_PAD.encode(token);
        let mut id = [0u8; 9];
        (self.random)(&mut id);
        let device = Device {
            id: URL_SAFE_NO_PAD.encode(id),
            name,
            token_hash: token_hash(&token),
            created_at: now,
            last_used_at: None,
            expires_at: now + DEVICE_LIFETIME_MS,
            permission: Permission::Read,
        };
        self.devices.push(device.clone());
        if let Err(message) = self.save() {
            self.devices.pop();
            return Err(Refusal::Unavailable(message));
        }
        Ok(Paired { token, device: view(&device) })
    }

    /// Who the bearer token belongs to. A missing token is not an attempt; a wrong one is.
    /// During a lockout a live token still passes, so the person's own phone keeps working.
    pub(crate) fn admit(&mut self, bearer: Option<&str>, now: i64) -> Result<Admitted, Refusal> {
        let Some(token) = bearer else { return Err(Refusal::Unauthenticated) };
        self.devices.retain(|device| device.expires_at > now);
        let hash = token_hash(token);
        let Some(device) = self.devices.iter_mut().find(|device| same_text(&device.token_hash, &hash)) else {
            self.refuse_while_locked(now)?;
            self.count_failure(now);
            return Err(Refusal::Unauthenticated);
        };
        device.last_used_at = Some(now);
        let admitted = Admitted { device_id: device.id.clone(), permission: device.permission };
        let written = self.use_written_at.get(&admitted.device_id).copied();
        if self.store.is_some() && written.is_none_or(|at| now - at >= LAST_USE_WRITE_INTERVAL_MS) {
            match self.save() {
                Ok(()) => {
                    self.use_written_at.insert(admitted.device_id.clone(), now);
                }
                // A last use that could not be written does not refuse the device.
                Err(message) => eprintln!("Mirror Pocket: {message}"),
            }
        }
        Ok(admitted)
    }

    pub(crate) fn revoke(&mut self, device_id: &str) -> Result<bool, String> {
        let before = self.devices.len();
        // Removed in memory first: the token is refused from now on even if the file cannot be written.
        self.devices.retain(|device| device.id != device_id);
        if self.devices.len() == before {
            return Ok(false);
        }
        self.use_written_at.remove(device_id);
        self.save().map(|()| true)
    }

    /// The person's conscious gesture in the app: a device may write, or only read again.
    pub(crate) fn set_permission(&mut self, device_id: &str, permission: Permission) -> Result<bool, String> {
        let Some(device) = self.devices.iter_mut().find(|device| device.id == device_id) else { return Ok(false) };
        let before = device.permission;
        device.permission = permission;
        if let Err(message) = self.save() {
            if let Some(device) = self.devices.iter_mut().find(|device| device.id == device_id) {
                device.permission = before;
            }
            return Err(message);
        }
        Ok(true)
    }

    /// Whether a device admitted earlier still is: a stream asks at each event and sign of life.
    pub(crate) fn device_live(&self, device_id: &str, now: i64) -> bool {
        self.devices.iter().any(|device| device.id == device_id && device.expires_at > now)
    }

    pub(crate) fn devices(&self, now: i64) -> Vec<DeviceView> {
        self.devices.iter().filter(|device| device.expires_at > now).map(view).collect()
    }

    fn refuse_while_locked(&mut self, now: i64) -> Result<(), Refusal> {
        match self.locked_until {
            Some(until) if now < until => Err(Refusal::LockedOut { retry_after_ms: until - now }),
            Some(_) => {
                self.locked_until = None;
                Ok(())
            }
            None => Ok(()),
        }
    }

    fn count_failure(&mut self, now: i64) {
        self.failures += 1;
        if self.failures >= ATTEMPTS_BEFORE_LOCKOUT {
            self.failures = 0;
            self.locked_until = Some(now + LOCKOUT_MS);
        }
    }

    fn save(&self) -> Result<(), String> {
        let Some(store) = &self.store else { return Ok(()) };
        let ledger = Ledger { schema_version: LEDGER_SCHEMA_VERSION, devices: self.devices.clone() };
        let text = serde_json::to_string_pretty(&ledger).map_err(|error| format!("Could not write the paired devices: {error}"))?;
        write_privately(store, text.as_bytes()).map_err(|error| format!("Could not write the paired devices: {error}"))
    }
}

pub(crate) type StorePath = Box<dyn Fn() -> Result<PathBuf, String> + Send + Sync>;

/// The paired devices of the home the app is bound to now. The app binds another home without
/// relaunching, and each home keeps its own file, so a phone paired with one person's Mirror is
/// never admitted to the next one's. A pending code and a lockout stay with the home they began in.
pub(crate) struct HomeAccess {
    store: Option<StorePath>,
    current: Mutex<Option<(Option<PathBuf>, Access)>>,
    random: fn() -> RandomSource,
}

impl HomeAccess {
    #[cfg(test)]
    pub(crate) fn in_memory(random: fn() -> RandomSource) -> Self {
        Self { store: None, current: Mutex::new(None), random }
    }

    /// `store` names the devices file of the home bound now, or why there is none.
    pub(crate) fn per_home(store: StorePath, random: fn() -> RandomSource) -> Self {
        Self { store: Some(store), current: Mutex::new(None), random }
    }

    pub(crate) fn with<R>(&self, act: impl FnOnce(&mut Access) -> R) -> Result<R, String> {
        let path = self.store.as_ref().map(|store| store()).transpose()?;
        let mut current = self.current.lock().map_err(|_| "The paired devices could not be read.".to_string())?;
        if current.as_ref().is_none_or(|(loaded, _)| *loaded != path) {
            let access = match &path {
                Some(path) => Access::load(path.clone(), (self.random)())?,
                None => Access::in_memory((self.random)()),
            };
            *current = Some((path, access));
        }
        let (_, access) = current.as_mut().expect("loaded above");
        Ok(act(access))
    }
}

fn view(device: &Device) -> DeviceView {
    DeviceView {
        id: device.id.clone(),
        name: device.name.clone(),
        created_at: device.created_at,
        last_used_at: device.last_used_at,
        expires_at: device.expires_at,
        permission: device.permission,
    }
}

fn read_ledger(store: &Path) -> Result<Vec<Device>, String> {
    let metadata = match fs::symlink_metadata(store) {
        Ok(metadata) => metadata,
        Err(error) if error.kind() == std::io::ErrorKind::NotFound => return Ok(Vec::new()),
        Err(error) => return Err(format!("Could not read the paired devices: {error}")),
    };
    if !metadata.is_file() || metadata.len() > LEDGER_MAX_BYTES {
        return Err("The paired devices file is not a plain file of the expected size.".to_string());
    }
    let text = fs::read_to_string(store).map_err(|error| format!("Could not read the paired devices: {error}"))?;
    let ledger: Ledger = serde_json::from_str(&text).map_err(|_| "The paired devices file is not one this app wrote.".to_string())?;
    let sound = ledger.schema_version == LEDGER_SCHEMA_VERSION
        && ledger.devices.iter().all(|device| device.token_hash.len() == 64 && device.token_hash.bytes().all(|c| c.is_ascii_hexdigit()));
    if !sound {
        return Err("The paired devices file is not one this app wrote.".to_string());
    }
    Ok(ledger.devices)
}

/// Written beside, then moved over, so a crash never leaves half a file; readable by the owner only.
pub(crate) fn write_privately(path: &Path, bytes: &[u8]) -> std::io::Result<()> {
    if let Some(parent) = path.parent() {
        fs::create_dir_all(parent)?;
    }
    let staged = path.with_extension("json.tmp");
    if fs::symlink_metadata(&staged).is_ok() {
        fs::remove_file(&staged)?;
    }
    let mut file = crate::platform::create_private_file(&staged)?;
    file.write_all(bytes)?;
    file.sync_all()?;
    fs::rename(&staged, path)
}

/// The name in a `Host` value, lowercased, with its port (if any) checked and dropped.
fn host_name(authority: &str) -> Option<String> {
    let (name, port) = match authority.strip_prefix('[') {
        Some(rest) => {
            let (inside, after) = rest.split_once(']')?;
            let port = if after.is_empty() { None } else { Some(after.strip_prefix(':')?) };
            (inside, port)
        }
        None => match authority.rsplit_once(':') {
            Some((name, port)) => (name, Some(port)),
            None => (authority, None),
        },
    };
    let port_sound = port.is_none_or(|port| !port.is_empty() && port.bytes().all(|c| c.is_ascii_digit()));
    (!name.is_empty() && port_sound).then(|| name.to_ascii_lowercase())
}

/// The `Host` a request names must be this computer's loopback address or one of the names the
/// person gave the computer in their private network. It keeps a rebinding page from reaching
/// the Door under a name of its own.
pub(crate) fn admits_host(host: Option<&str>, private_names: &[String]) -> bool {
    let Some(name) = host.and_then(host_name) else { return false };
    matches!(name.as_str(), "127.0.0.1" | "localhost" | "::1") || private_names.iter().any(|given| given.eq_ignore_ascii_case(&name))
}

/// An `Origin`, when present, must be the Door's own: the same host the request names.
pub(crate) fn admits_origin(origin: Option<&str>, host: &str) -> bool {
    let Some(origin) = origin else { return true };
    let Some((scheme, authority)) = origin.split_once("://") else { return false };
    matches!(scheme, "http" | "https")
        && !authority.is_empty()
        && !authority.contains(['/', '?', '#', '@'])
        && authority.eq_ignore_ascii_case(host)
}

#[cfg(test)]
mod tests {
    use super::*;

    const T0: i64 = 1_798_675_200_000; // 2027-01-01T00:00:00Z

    /// A deterministic source: each call fills with the next counter byte.
    fn counting_random() -> RandomSource {
        let mut next = 0u8;
        Box::new(move |bytes: &mut [u8]| {
            for byte in bytes.iter_mut() {
                *byte = next;
                next = next.wrapping_add(37);
            }
        })
    }

    fn access() -> Access {
        Access::in_memory(counting_random())
    }

    fn paired(access: &mut Access, name: &str) -> Paired {
        let code = access.issue_code(T0);
        access.pair(&code, name, T0).unwrap()
    }

    #[test]
    fn a_code_is_eight_unambiguous_characters() {
        let mut access = Access::in_memory(system_random());
        for _ in 0..50 {
            let code = access.issue_code(T0);
            assert_eq!(code.len(), CODE_LENGTH);
            assert!(code.bytes().all(|c| CODE_ALPHABET.contains(&c)), "{code}");
        }
    }

    #[test]
    fn the_right_code_pairs_a_read_only_device_for_thirty_days() {
        let mut access = access();
        let code = access.issue_code(T0);
        let paired = access.pair(&code, "  My phone ", T0 + 1000).unwrap();
        assert_eq!(paired.device.name, "My phone");
        assert_eq!(paired.device.permission, Permission::Read);
        assert_eq!(paired.device.created_at, T0 + 1000);
        assert_eq!(paired.device.expires_at, T0 + 1000 + DEVICE_LIFETIME_MS);
        assert_eq!(paired.device.last_used_at, None);
        assert_eq!(access.devices(T0 + 2000), vec![paired.device.clone()]);
    }

    #[test]
    fn the_token_is_thirty_two_random_bytes_in_base64url_and_only_its_hash_is_kept() {
        let mut access = Access::in_memory(system_random());
        let paired = paired(&mut access, "Phone");
        assert_eq!(paired.token.len(), 43);
        assert!(paired.token.bytes().all(|c| c.is_ascii_alphanumeric() || c == b'-' || c == b'_'));
        assert_eq!(access.devices[0].token_hash, token_hash(&paired.token));
        assert_eq!(access.devices[0].token_hash.len(), 64);
        assert_ne!(access.devices[0].token_hash, paired.token);
    }

    #[test]
    fn the_code_is_read_without_case_spaces_or_dashes() {
        let mut access = access();
        let code = access.issue_code(T0);
        let typed = format!(" {}-{} ", code[..4].to_lowercase(), &code[4..]);
        assert!(access.pair(&typed, "Phone", T0).is_ok());
    }

    #[test]
    fn a_used_an_expired_or_a_wrong_code_is_refused() {
        let mut access = access();
        let code = access.issue_code(T0);
        access.pair(&code, "Phone", T0).unwrap();
        assert_eq!(access.pair(&code, "Other", T0), Err(Refusal::CodeRefused), "used");

        let code = access.issue_code(T0);
        assert_eq!(access.pair(&code, "Phone", T0 + CODE_LIFETIME_MS), Err(Refusal::CodeRefused), "expired");

        let code = access.issue_code(T0);
        let wrong = if code.starts_with('A') { "BBBBBBBB" } else { "AAAAAAAA" };
        assert_eq!(access.pair(wrong, "Phone", T0), Err(Refusal::CodeRefused), "wrong");
        assert_eq!(access.pair("", "Phone", T0), Err(Refusal::CodeRefused), "empty");
        assert_eq!(access.devices(T0).len(), 1);
    }

    #[test]
    fn a_new_code_replaces_the_pending_one() {
        let mut access = access();
        let first = access.issue_code(T0);
        let second = access.issue_code(T0);
        assert_ne!(first, second);
        assert_eq!(access.pair(&first, "Phone", T0), Err(Refusal::CodeRefused));
        assert!(access.pair(&second, "Phone", T0).is_ok());
    }

    #[test]
    fn a_bad_device_name_is_refused_without_spending_the_code_or_an_attempt() {
        let mut access = access();
        let code = access.issue_code(T0);
        for name in ["", "   ", "tab\there", &"x".repeat(DEVICE_NAME_MAX_CHARS + 1)] {
            assert_eq!(access.pair(&code, name, T0), Err(Refusal::BadDeviceName), "{name:?}");
        }
        assert_eq!(access.failures, 0);
        assert!(access.pair(&code, &"é".repeat(DEVICE_NAME_MAX_CHARS), T0).is_ok());
    }

    #[test]
    fn the_fifth_wrong_attempt_locks_pairing_for_fifteen_minutes() {
        let mut access = access();
        let code = access.issue_code(T0);
        for _ in 0..ATTEMPTS_BEFORE_LOCKOUT - 1 {
            assert_eq!(access.pair("WRONGXXX", "Phone", T0), Err(Refusal::CodeRefused));
        }
        assert_eq!(access.pair("WRONGXXX", "Phone", T0 + 10), Err(Refusal::CodeRefused), "the fifth is still refused as wrong");
        assert_eq!(access.pair(&code, "Phone", T0 + 20), Err(Refusal::LockedOut { retry_after_ms: LOCKOUT_MS - 10 }), "even the right code");
        let code = access.issue_code(T0 + 10 + LOCKOUT_MS);
        assert!(access.pair(&code, "Phone", T0 + 10 + LOCKOUT_MS).is_ok(), "the lockout ends");
    }

    #[test]
    fn wrong_tokens_and_wrong_codes_count_together() {
        let mut access = access();
        for _ in 0..3 {
            assert_eq!(access.admit(Some("not-a-token"), T0), Err(Refusal::Unauthenticated));
        }
        let code = access.issue_code(T0);
        assert_eq!(access.pair("WRONGXXX", "Phone", T0), Err(Refusal::CodeRefused));
        assert_eq!(access.admit(Some(&"A".repeat(43)), T0), Err(Refusal::Unauthenticated));
        assert!(matches!(access.pair(&code, "Phone", T0), Err(Refusal::LockedOut { .. })));
        assert!(matches!(access.admit(Some("not-a-token"), T0), Err(Refusal::LockedOut { .. })));
    }

    #[test]
    fn a_missing_token_is_refused_and_not_counted() {
        let mut access = access();
        for _ in 0..ATTEMPTS_BEFORE_LOCKOUT + 2 {
            assert_eq!(access.admit(None, T0), Err(Refusal::Unauthenticated));
        }
        assert_eq!(access.failures, 0);
    }

    #[test]
    fn a_live_token_is_admitted_with_its_permission_and_its_use_is_kept() {
        let mut access = access();
        let paired = paired(&mut access, "Phone");
        let admitted = access.admit(Some(&paired.token), T0 + 5000).unwrap();
        assert_eq!(admitted, Admitted { device_id: paired.device.id.clone(), permission: Permission::Read });
        assert_eq!(access.devices(T0 + 5000)[0].last_used_at, Some(T0 + 5000));
    }

    #[test]
    fn a_live_token_passes_during_a_lockout() {
        let mut access = access();
        let paired = paired(&mut access, "Phone");
        for _ in 0..ATTEMPTS_BEFORE_LOCKOUT {
            let _ = access.pair("WRONGXXX", "Thief", T0);
        }
        assert!(access.admit(Some(&paired.token), T0 + 1).is_ok());
    }

    #[test]
    fn an_expired_token_is_refused_and_its_device_leaves_the_list() {
        let mut access = access();
        let paired = paired(&mut access, "Phone");
        let expiry = paired.device.expires_at;
        assert!(access.admit(Some(&paired.token), expiry - 1).is_ok());
        assert_eq!(access.admit(Some(&paired.token), expiry), Err(Refusal::Unauthenticated));
        assert!(access.devices(expiry).is_empty());
    }

    #[test]
    fn revoking_a_device_refuses_its_token_at_once() {
        let mut access = access();
        let kept = paired(&mut access, "Tablet");
        let revoked = paired(&mut access, "Phone");
        assert_eq!(access.revoke(&revoked.device.id), Ok(true));
        assert_eq!(access.admit(Some(&revoked.token), T0), Err(Refusal::Unauthenticated));
        assert!(access.admit(Some(&kept.token), T0).is_ok());
        assert_eq!(access.revoke(&revoked.device.id), Ok(false), "already gone");
    }

    #[test]
    fn a_device_is_live_until_it_is_revoked_or_expires() {
        let mut access = access();
        let phone = paired(&mut access, "Phone");
        let tablet = paired(&mut access, "Tablet");
        assert!(access.device_live(&phone.device.id, T0));
        assert!(!access.device_live(&phone.device.id, phone.device.expires_at), "expired");
        access.revoke(&phone.device.id).unwrap();
        assert!(!access.device_live(&phone.device.id, T0), "revoked");
        assert!(access.device_live(&tablet.device.id, T0));
        assert!(!access.device_live("no-such-device", T0));
    }

    #[test]
    fn a_device_is_promoted_to_write_and_back_and_the_change_is_written() {
        let dir = temp_dir("pocket-access-permission");
        let store = dir.join(DEVICES_FILE);
        let mut access = Access::load(store.clone(), system_random()).unwrap();
        let code = access.issue_code(T0);
        let paired = access.pair(&code, "Phone", T0).unwrap();
        assert_eq!(access.set_permission(&paired.device.id, Permission::Write), Ok(true));
        assert_eq!(access.admit(Some(&paired.token), T0).unwrap().permission, Permission::Write);
        let mut reloaded = Access::load(store.clone(), system_random()).unwrap();
        assert_eq!(reloaded.devices(T0)[0].permission, Permission::Write);
        assert_eq!(reloaded.set_permission(&paired.device.id, Permission::Read), Ok(true));
        assert_eq!(reloaded.admit(Some(&paired.token), T0).unwrap().permission, Permission::Read);
        assert_eq!(reloaded.set_permission("no-such-device", Permission::Write), Ok(false));
        let _ = std::fs::remove_dir_all(dir);
    }

    #[test]
    fn the_devices_survive_a_restart_with_only_the_hash_on_disk() {
        let dir = temp_dir("pocket-access-store");
        let store = dir.join(DEVICES_FILE);
        let token = {
            let mut access = Access::load(store.clone(), system_random()).unwrap();
            let code = access.issue_code(T0);
            access.pair(&code, "Phone", T0).unwrap().token
        };
        let text = std::fs::read_to_string(&store).unwrap();
        assert!(!text.contains(&token), "the token is never written");
        assert!(text.contains(&token_hash(&token)));
        #[cfg(unix)]
        {
            use std::os::unix::fs::PermissionsExt;
            assert_eq!(std::fs::metadata(&store).unwrap().permissions().mode() & 0o777, 0o600);
        }

        let mut access = Access::load(store.clone(), system_random()).unwrap();
        let admitted = access.admit(Some(&token), T0 + 1).unwrap();
        assert_eq!(access.revoke(&admitted.device_id), Ok(true));
        let mut access = Access::load(store.clone(), system_random()).unwrap();
        assert_eq!(access.admit(Some(&token), T0 + 2), Err(Refusal::Unauthenticated), "a revocation is written at once");
        let _ = std::fs::remove_dir_all(dir);
    }

    #[test]
    fn a_device_file_that_is_not_ours_is_an_error_not_an_empty_list() {
        let dir = temp_dir("pocket-access-bad-store");
        let store = dir.join(DEVICES_FILE);
        std::fs::write(&store, r#"{"schemaVersion":1,"devices":[{"id":"x"}]}"#).unwrap();
        assert!(Access::load(store.clone(), system_random()).is_err());
        std::fs::write(&store, "not json").unwrap();
        assert!(Access::load(store, system_random()).is_err());
        let _ = std::fs::remove_dir_all(dir);
    }

    #[test]
    fn a_missing_device_file_is_an_empty_list() {
        let dir = temp_dir("pocket-access-no-store");
        let access = Access::load(dir.join(DEVICES_FILE), system_random()).unwrap();
        assert!(access.devices(T0).is_empty());
        assert!(!dir.join(DEVICES_FILE).exists(), "loading writes nothing");
        let _ = std::fs::remove_dir_all(dir);
    }

    fn temp_dir(name: &str) -> PathBuf {
        let unique = std::time::SystemTime::now().duration_since(std::time::UNIX_EPOCH).unwrap().as_nanos();
        let path = std::env::temp_dir().join(format!("{name}-{}-{unique}", std::process::id()));
        std::fs::create_dir_all(&path).unwrap();
        path
    }

    #[test]
    fn a_device_paired_with_one_home_is_refused_after_the_app_binds_another() {
        use std::sync::atomic::{AtomicBool, Ordering};
        use std::sync::Arc;
        let dir = temp_dir("pocket-access-homes");
        let (first, second) = (dir.join("home-a").join(DEVICES_FILE), dir.join("home-b").join(DEVICES_FILE));
        let on_second = Arc::new(AtomicBool::new(false));
        let bound = on_second.clone();
        let access = HomeAccess::per_home(
            Box::new(move || Ok(if bound.load(Ordering::SeqCst) { second.clone() } else { first.clone() })),
            system_random,
        );
        let token = access.with(|access| {
            let code = access.issue_code(T0);
            access.pair(&code, "Phone", T0).unwrap().token
        }).unwrap();
        let code = access.with(|access| access.issue_code(T0)).unwrap();

        on_second.store(true, Ordering::SeqCst);
        assert_eq!(access.with(|access| access.admit(Some(&token), T0)).unwrap(), Err(Refusal::Unauthenticated));
        assert_eq!(access.with(|access| access.pair(&code, "Phone", T0)).unwrap(), Err(Refusal::CodeRefused), "the code was the first home's");
        assert!(access.with(|access| access.devices(T0)).unwrap().is_empty());

        on_second.store(false, Ordering::SeqCst);
        assert!(access.with(|access| access.admit(Some(&token), T0)).unwrap().is_ok());
        let _ = std::fs::remove_dir_all(dir);
    }

    #[test]
    fn no_bound_home_means_no_devices() {
        let access = HomeAccess::per_home(Box::new(|| Err("No Mirror home is bound.".to_string())), system_random);
        assert_eq!(access.with(|access| access.devices(T0)), Err("No Mirror home is bound.".to_string()));
    }

    #[test]
    fn the_host_is_loopback_or_a_name_the_person_gave() {
        let names = vec!["computer.example-net.ts.net".to_string()];
        for host in ["127.0.0.1:47615", "localhost:47615", "[::1]:47615", "127.0.0.1", "LOCALHOST", "computer.example-net.ts.net", "Computer.Example-Net.ts.net:443"] {
            assert!(admits_host(Some(host), &names), "{host}");
        }
        for host in ["evil.example", "computer.example-net.ts.net.evil.example", "127.0.0.1.evil.example", "192.168.0.22:47615", "", "localhost:abc"] {
            assert!(!admits_host(Some(host), &names), "{host}");
        }
        assert!(!admits_host(None, &names), "HTTP/1.1 always names a host");
        assert!(!admits_host(Some("computer.example-net.ts.net"), &[]), "no name given, loopback only");
    }

    #[test]
    fn an_origin_must_be_the_doors_own() {
        assert!(admits_origin(None, "127.0.0.1:47615"), "a request without an origin is not cross-site");
        assert!(admits_origin(Some("http://127.0.0.1:47615"), "127.0.0.1:47615"));
        assert!(admits_origin(Some("https://computer.example-net.ts.net"), "computer.example-net.ts.net"));
        assert!(admits_origin(Some("https://Computer.example-net.ts.net"), "computer.example-net.ts.net"));
        assert!(!admits_origin(Some("https://evil.example"), "computer.example-net.ts.net"));
        assert!(!admits_origin(Some("null"), "127.0.0.1:47615"));
        assert!(!admits_origin(Some("http://127.0.0.1:5173"), "127.0.0.1:47615"), "the dev server is another origin");
        assert!(!admits_origin(Some("file://127.0.0.1:47615"), "127.0.0.1:47615"));
        assert!(!admits_origin(Some("https://computer.example-net.ts.net/path"), "computer.example-net.ts.net"));
    }
}
