//! RS034 CR370: the Mirrors this app has opened, so the person can switch between them in Settings.
//!
//! A list of places, not a second store of anything: each entry is a home's path, the name shown (the
//! home's folder name) and when it was last used, in `mirrors.v1.json` in the channel's data folder.
//! The list therefore belongs to the channel, as the binding does, and a data folder moved aside whole
//! takes its list with it. A home is recorded when it is bound and on every start, so a Mirror bound
//! before this list existed appears by itself (the Navigator, 2026-12-28). A path inside WSL is never
//! recorded, because the app does not open a home across that bridge (CR364). Forgetting an entry
//! changes only this file; a home is never deleted from here.

use std::fs;
use std::path::{Path, PathBuf};

use serde::Serialize;
use serde_json::{json, Value};

use crate::mirror_home::MarkedHome;

pub(crate) const KNOWN_MIRRORS_FILE_NAME: &str = "mirrors.v1.json";
const SCHEMA: &str = "1.0.0";
const MAX_FILE_BYTES: u64 = 256 * 1024;
/// More Mirrors than anyone keeps; the oldest entries go first.
const MAX_ENTRIES: usize = 64;

#[derive(Clone, Debug, PartialEq)]
struct Entry {
    home_path: String,
    name: String,
    last_used_at: String,
}

/// One Mirror as Settings shows it.
#[derive(Clone, Debug, PartialEq, Serialize)]
#[serde(rename_all = "camelCase")]
pub(crate) struct KnownMirror {
    pub home_path: String,
    pub name: String,
    pub last_used_at: String,
    /// The Mirror this app is bound to now.
    pub open: bool,
    /// Whether the path still holds a home made for Nautilus; one that does not is never opened.
    pub available: bool,
}

/// Record `home` as used at `now`, replacing its earlier entry. A path inside WSL is not recorded.
pub(crate) fn record_mirror(app_data_root: &Path, home: &MarkedHome, now: &str) -> Result<(), String> {
    let home_path = home.home_path.to_string_lossy().into_owned();
    if !recordable(&home_path) {
        return Ok(());
    }
    let name = home.home_path.file_name().map(|name| name.to_string_lossy().into_owned()).unwrap_or_else(|| home_path.clone());
    let mut entries: Vec<Entry> = read_entries(app_data_root).into_iter().filter(|entry| entry.home_path != home_path).collect();
    entries.push(Entry { home_path, name, last_used_at: now.to_string() });
    sort_recent_first(&mut entries);
    entries.truncate(MAX_ENTRIES);
    write_entries(app_data_root, &entries)
}

/// The Mirrors recorded, the most recently used first, each marked open and available or not.
pub(crate) fn list_mirrors(app_data_root: &Path, bound: Option<&Path>) -> Vec<KnownMirror> {
    let mut entries = read_entries(app_data_root);
    sort_recent_first(&mut entries);
    entries
        .into_iter()
        .map(|entry| {
            let path = PathBuf::from(&entry.home_path);
            KnownMirror {
                open: bound == Some(path.as_path()),
                available: MarkedHome::open(&path).is_ok(),
                home_path: entry.home_path,
                name: entry.name,
                last_used_at: entry.last_used_at,
            }
        })
        .collect()
}

/// Take `home_path` out of the list. The Mirror that is open is never taken out; nothing on disk
/// but the list itself changes.
pub(crate) fn forget_mirror(app_data_root: &Path, home_path: &str, bound: Option<&Path>) -> Result<(), String> {
    if bound == Some(Path::new(home_path)) {
        return Err("This Mirror is open, so it stays in the list.".to_string());
    }
    let entries = read_entries(app_data_root);
    let kept: Vec<Entry> = entries.iter().filter(|entry| entry.home_path != home_path).cloned().collect();
    if kept.len() == entries.len() {
        return Ok(());
    }
    write_entries(app_data_root, &kept)
}

/// A home is opened only on this computer's own disk; a path on the share Windows gives to WSL is not.
fn recordable(home_path: &str) -> bool {
    crate::wsl_home::wsl_location(home_path).is_none()
}

/// The entries that can be read; a missing, oversized or malformed file reads as an empty list, which
/// the next record starts again. It is a list of places, and losing it loses no Mirror.
fn read_entries(app_data_root: &Path) -> Vec<Entry> {
    let path = app_data_root.join(KNOWN_MIRRORS_FILE_NAME);
    let Ok(metadata) = fs::symlink_metadata(&path) else { return Vec::new() };
    if !metadata.is_file() || metadata.len() > MAX_FILE_BYTES {
        return Vec::new();
    }
    let Some(value) = fs::read(&path).ok().and_then(|bytes| serde_json::from_slice::<Value>(&bytes).ok()) else { return Vec::new() };
    if value.get("schemaVersion").and_then(Value::as_str) != Some(SCHEMA) {
        return Vec::new();
    }
    value
        .get("mirrors")
        .and_then(Value::as_array)
        .map(|mirrors| mirrors.iter().filter_map(parse_entry).collect())
        .unwrap_or_default()
}

fn parse_entry(value: &Value) -> Option<Entry> {
    let home_path = value.get("homePath")?.as_str()?;
    let name = value.get("name")?.as_str()?;
    let last_used_at = value.get("lastUsedAt")?.as_str()?;
    let absolute = Path::new(home_path).is_absolute();
    (absolute && !name.is_empty() && !last_used_at.is_empty()).then(|| Entry {
        home_path: home_path.to_string(),
        name: name.to_string(),
        last_used_at: last_used_at.to_string(),
    })
}

/// Timestamps are RFC 3339 in UTC, written by this module, so their text orders as their time does.
fn sort_recent_first(entries: &mut [Entry]) {
    entries.sort_by(|left, right| right.last_used_at.cmp(&left.last_used_at));
}

fn write_entries(app_data_root: &Path, entries: &[Entry]) -> Result<(), String> {
    use std::io::Write;
    let target = app_data_root.join(KNOWN_MIRRORS_FILE_NAME);
    let staging = app_data_root.join(format!("{KNOWN_MIRRORS_FILE_NAME}.{}.staging", std::process::id()));
    let mirrors: Vec<Value> = entries
        .iter()
        .map(|entry| json!({"homePath": entry.home_path, "name": entry.name, "lastUsedAt": entry.last_used_at}))
        .collect();
    let body = serde_json::to_vec_pretty(&json!({"schemaVersion": SCHEMA, "mirrors": mirrors})).map_err(|error| error.to_string())?;
    let _ = fs::remove_file(&staging);
    let written = crate::platform::create_private_file(&staging)
        .and_then(|mut file| file.write_all(&body).and_then(|()| file.sync_all()))
        .and_then(|()| fs::rename(&staging, &target));
    if written.is_err() {
        let _ = fs::remove_file(&staging);
    }
    written.map_err(|error| format!("Could not save the list of Mirrors: {error}"))
}

#[cfg(test)]
mod tests {
    use super::*;
    use crate::mirror_home::{MARKER_DIR, MARKER_FILE};

    fn scratch(label: &str) -> PathBuf {
        let root = std::env::temp_dir().join(format!(
            "known-mirrors-{label}-{}-{}",
            std::process::id(),
            std::time::SystemTime::now().duration_since(std::time::UNIX_EPOCH).unwrap().as_nanos()
        ));
        fs::create_dir_all(&root).unwrap();
        crate::platform::canonicalize(&root).unwrap()
    }

    fn marked_home(parent: &Path, name: &str) -> MarkedHome {
        let home = parent.join(name);
        fs::create_dir_all(home.join(MARKER_DIR)).unwrap();
        fs::write(
            home.join(MARKER_DIR).join(MARKER_FILE),
            json!({"line": "0.3", "homeId": format!("home-{name}-0001"), "createdAt": "2026-12-28T10:00:00Z"}).to_string(),
        )
        .unwrap();
        MarkedHome::open(&home).unwrap()
    }

    fn paths(list: &[KnownMirror]) -> Vec<String> {
        list.iter().map(|mirror| mirror.name.clone()).collect()
    }

    #[test]
    fn an_app_with_no_list_lists_nothing() {
        let data = scratch("empty");
        assert_eq!(list_mirrors(&data, None), vec![]);
    }

    #[test]
    fn a_bound_home_is_recorded_with_its_folder_name_and_listed_open() {
        let data = scratch("record");
        let homes = scratch("record-homes");
        let ana = marked_home(&homes, "ana");
        record_mirror(&data, &ana, "2026-12-28T10:00:00.000Z").unwrap();
        assert_eq!(list_mirrors(&data, Some(&ana.home_path)), vec![KnownMirror {
            home_path: ana.home_path.to_string_lossy().into_owned(),
            name: "ana".to_string(),
            last_used_at: "2026-12-28T10:00:00.000Z".to_string(),
            open: true,
            available: true,
        }]);
        let written: Value = serde_json::from_slice(&fs::read(data.join(KNOWN_MIRRORS_FILE_NAME)).unwrap()).unwrap();
        assert_eq!(written["schemaVersion"], SCHEMA);
    }

    #[test]
    fn recording_again_moves_a_home_to_the_top_without_a_second_entry() {
        let data = scratch("again");
        let homes = scratch("again-homes");
        let ana = marked_home(&homes, "ana");
        let rehearsal = marked_home(&homes, "rehearsal");
        record_mirror(&data, &ana, "2026-12-28T10:00:00.000Z").unwrap();
        record_mirror(&data, &rehearsal, "2026-12-28T11:00:00.000Z").unwrap();
        assert_eq!(paths(&list_mirrors(&data, Some(&rehearsal.home_path))), vec!["rehearsal", "ana"]);
        record_mirror(&data, &ana, "2026-12-28T12:00:00.000Z").unwrap();
        let list = list_mirrors(&data, Some(&ana.home_path));
        assert_eq!(paths(&list), vec!["ana", "rehearsal"]);
        assert_eq!(list.iter().map(|mirror| mirror.open).collect::<Vec<_>>(), vec![true, false]);
    }

    #[test]
    fn a_home_gone_from_the_disk_or_unmarked_is_listed_unavailable() {
        let data = scratch("gone");
        let homes = scratch("gone-homes");
        let ana = marked_home(&homes, "ana");
        let old = marked_home(&homes, "old");
        let unmarked = marked_home(&homes, "unmarked");
        for (home, at) in [(&old, "2026-12-28T09:00:00.000Z"), (&unmarked, "2026-12-28T09:30:00.000Z"), (&ana, "2026-12-28T10:00:00.000Z")] {
            record_mirror(&data, home, at).unwrap();
        }
        fs::remove_dir_all(&old.home_path).unwrap();
        fs::remove_file(unmarked.home_path.join(MARKER_DIR).join(MARKER_FILE)).unwrap();
        let list = list_mirrors(&data, Some(&ana.home_path));
        assert_eq!(list.iter().map(|mirror| (mirror.name.as_str(), mirror.available)).collect::<Vec<_>>(), vec![
            ("ana", true),
            ("unmarked", false),
            ("old", false),
        ]);
    }

    #[test]
    fn forgetting_takes_an_entry_out_of_the_list_and_nothing_off_the_disk() {
        let data = scratch("forget");
        let homes = scratch("forget-homes");
        let ana = marked_home(&homes, "ana");
        let rehearsal = marked_home(&homes, "rehearsal");
        record_mirror(&data, &ana, "2026-12-28T10:00:00.000Z").unwrap();
        record_mirror(&data, &rehearsal, "2026-12-28T11:00:00.000Z").unwrap();
        forget_mirror(&data, &rehearsal.home_path.to_string_lossy(), Some(&ana.home_path)).unwrap();
        assert_eq!(paths(&list_mirrors(&data, Some(&ana.home_path))), vec!["ana"]);
        assert!(rehearsal.home_path.join(MARKER_DIR).join(MARKER_FILE).is_file(), "the home itself stays");
    }

    #[test]
    fn the_mirror_that_is_open_is_never_forgotten() {
        let data = scratch("forget-open");
        let homes = scratch("forget-open-homes");
        let ana = marked_home(&homes, "ana");
        record_mirror(&data, &ana, "2026-12-28T10:00:00.000Z").unwrap();
        let refused = forget_mirror(&data, &ana.home_path.to_string_lossy(), Some(&ana.home_path)).unwrap_err();
        assert_eq!(refused, "This Mirror is open, so it stays in the list.");
        assert_eq!(paths(&list_mirrors(&data, Some(&ana.home_path))), vec!["ana"]);
    }

    #[test]
    fn a_list_that_cannot_be_read_lists_nothing_and_the_next_record_starts_it_again() {
        let data = scratch("broken");
        let homes = scratch("broken-homes");
        fs::write(data.join(KNOWN_MIRRORS_FILE_NAME), "not json").unwrap();
        assert_eq!(list_mirrors(&data, None), vec![]);
        let ana = marked_home(&homes, "ana");
        record_mirror(&data, &ana, "2026-12-28T10:00:00.000Z").unwrap();
        assert_eq!(paths(&list_mirrors(&data, Some(&ana.home_path))), vec!["ana"]);
    }

    #[test]
    fn entries_that_are_not_well_formed_are_left_out() {
        let data = scratch("shape");
        let homes = scratch("shape-homes");
        let ana = marked_home(&homes, "ana");
        fs::write(data.join(KNOWN_MIRRORS_FILE_NAME), json!({
            "schemaVersion": SCHEMA,
            "mirrors": [
                {"homePath": ana.home_path.to_string_lossy(), "name": "ana", "lastUsedAt": "2026-12-28T10:00:00.000Z"},
                {"homePath": "relative/home", "name": "relative", "lastUsedAt": "2026-12-28T10:00:00.000Z"},
                {"homePath": 7},
            ],
        }).to_string()).unwrap();
        assert_eq!(paths(&list_mirrors(&data, None)), vec!["ana"]);
    }

    #[test]
    fn the_list_keeps_the_most_recent_entries_only() {
        let data = scratch("cap");
        let homes = scratch("cap-homes");
        for index in 0..(MAX_ENTRIES + 2) {
            let home = marked_home(&homes, &format!("home{index:03}"));
            record_mirror(&data, &home, &format!("2026-12-28T10:{:02}:{:02}.000Z", index / 60, index % 60)).unwrap();
        }
        let list = list_mirrors(&data, None);
        assert_eq!(list.len(), MAX_ENTRIES);
        assert_eq!(list.first().unwrap().name, format!("home{:03}", MAX_ENTRIES + 1));
        assert!(!paths(&list).contains(&"home000".to_string()));
    }

    #[test]
    fn a_path_inside_wsl_is_never_recorded() {
        assert!(!recordable(r"\\wsl.localhost\Ubuntu\home\ana\.mirror-minds\ana"));
        assert!(!recordable(r"\\wsl$\Ubuntu\home\ana\.mirror-minds\ana"));
        assert!(recordable(r"C:\Users\ana\Mirror Homes\ana"));
        assert!(recordable("/Users/ana/Mirror Homes/ana"));
    }
}
