//! CR364: a Mirror home that lives inside WSL.
//!
//! Windows shows a WSL distribution's files as the share `\\wsl.localhost\<distro>\...` (or the
//! older `\\wsl$\<distro>\...`). Nautilus runs on Windows and does not open a Mirror database
//! through that bridge, where SQLite's file locking is not to be trusted. It copies the home into
//! the Windows user's `Mirror Homes` instead, and the copy is then reviewed as any chosen home.
//!
//! The copy only reads the home in WSL. It leaves out the home's `backups` folder, which stays in
//! WSL, and the `.mirror-desktop` marker, so a copy is never taken for a home Nautilus already
//! knows. Every file is hashed as it is read and again once written; the database files are hashed
//! once more at the end, so a Mirror still writing in WSL is caught rather than copied half way.
//! The copy is made under a hidden name beside the target and renamed into place, so it appears
//! whole or not at all.

use sha2::{Digest, Sha256};
use std::fs::{self, File};
use std::io::{self, Read, Write};
use std::path::{Path, PathBuf};

#[derive(Clone, Debug, PartialEq, Eq)]
pub(crate) struct WslLocation {
    pub distro: String,
    pub linux_path: String,
}

#[derive(Clone, Debug, PartialEq, Eq)]
pub(crate) struct CopySummary {
    pub files: usize,
    pub bytes: u64,
}

/// What is not carried into the copy, at the top of the home.
const LEFT_IN_WSL: [&str; 2] = ["backups", crate::mirror_home::MARKER_DIR];

/// Where in WSL `path` is, or None for a path that is not on the share Windows gives to WSL.
pub(crate) fn wsl_location(path: &str) -> Option<WslLocation> {
    let rest = path.strip_prefix(r"\\").or_else(|| path.strip_prefix("//"))?;
    let mut parts = rest.split(['\\', '/']);
    let host = parts.next()?;
    if !host.eq_ignore_ascii_case("wsl$") && !host.eq_ignore_ascii_case("wsl.localhost") {
        return None;
    }
    let distro = parts.next().filter(|distro| !distro.is_empty())?;
    let below: Vec<&str> = parts.filter(|part| !part.is_empty()).collect();
    Some(WslLocation { distro: distro.to_string(), linux_path: format!("/{}", below.join("/")) })
}

/// The first free folder in `homes` for a copy of `source`: its own name, then `<name>-wsl`, then
/// `<name>-wsl-2` up to `<name>-wsl-9`. None when all are taken or the source has no name.
pub(crate) fn copy_target(homes: &Path, source: &Path) -> Option<PathBuf> {
    let name = source.file_name()?.to_str()?;
    let mut names = vec![name.to_string(), format!("{name}-wsl")];
    names.extend((2..=9).map(|n| format!("{name}-wsl-{n}")));
    names.into_iter().map(|candidate| homes.join(candidate)).find(|path| fs::symlink_metadata(path).is_err())
}

/// Copy the home at `source` to `target`, which must not exist, checking every file.
pub(crate) fn copy_home(source: &Path, target: &Path) -> Result<CopySummary, String> {
    let metadata = fs::symlink_metadata(source).map_err(|_| format!("There is no folder at {}.", source.display()))?;
    if !metadata.is_dir() {
        return Err(format!("{} is not a folder.", source.display()));
    }
    match fs::symlink_metadata(source.join("memory.db")) {
        Ok(database) if database.is_file() => {}
        _ => return Err(format!("{} holds no Mirror database (memory.db).", source.display())),
    }
    if fs::symlink_metadata(target).is_ok() {
        return Err(format!("{} already exists, so nothing was copied.", target.display()));
    }
    let parent = target.parent().ok_or_else(|| format!("{} has no parent folder.", target.display()))?;
    let name = target.file_name().and_then(|name| name.to_str()).ok_or_else(|| format!("{} has no name.", target.display()))?;
    let stamp = std::time::SystemTime::now().duration_since(std::time::UNIX_EPOCH).map(|d| d.as_nanos()).unwrap_or(0);
    let staging = parent.join(format!(".{name}.copying-{}-{stamp}", std::process::id()));
    fs::create_dir(&staging).map_err(|error| format!("Could not start the copy in {}: {error}", parent.display()))?;
    let copied = copy_tree(source, &staging, true).and_then(|(summary, database)| {
        unchanged_since_read(&database)?;
        Ok(summary)
    });
    let result = copied.and_then(|summary| {
        fs::rename(&staging, target).map_err(|error| format!("Could not put the copy at {}: {error}", target.display()))?;
        Ok(summary)
    });
    if result.is_err() {
        let _ = fs::remove_dir_all(&staging);
    }
    result
}

type DatabaseDigests = Vec<(PathBuf, [u8; 32])>;

/// The database files read again: a Mirror still writing in WSL makes them differ from the copy.
fn unchanged_since_read(database: &DatabaseDigests) -> Result<(), String> {
    for (path, digest) in database {
        if hash_file(path).map_err(|error| read_error(path, error))? != *digest {
            return Err(
                "The home in WSL changed while it was being copied, so the copy was dropped. Close the Mirror in WSL and try again."
                    .to_string(),
            );
        }
    }
    Ok(())
}

fn copy_tree(source: &Path, target: &Path, top: bool) -> Result<(CopySummary, DatabaseDigests), String> {
    let mut summary = CopySummary { files: 0, bytes: 0 };
    let mut database = Vec::new();
    let entries = fs::read_dir(source).map_err(|error| read_error(source, error))?;
    let mut entries: Vec<_> = entries.collect::<Result<_, _>>().map_err(|error| read_error(source, error))?;
    entries.sort_by_key(|entry| entry.file_name());
    for entry in entries {
        let name = entry.file_name();
        if top && LEFT_IN_WSL.iter().any(|left| name.to_str() == Some(*left)) {
            continue;
        }
        let from = entry.path();
        let to = target.join(&name);
        let kind = fs::symlink_metadata(&from).map_err(|error| read_error(&from, error))?.file_type();
        if kind.is_symlink() {
            return Err(format!(
                "{} is a link. Nautilus copies only real files and folders; copy this home by hand.",
                from.display()
            ));
        } else if kind.is_dir() {
            fs::create_dir(&to).map_err(|error| write_error(&to, error))?;
            let (inner, _) = copy_tree(&from, &to, false)?;
            summary.files += inner.files;
            summary.bytes += inner.bytes;
        } else if kind.is_file() {
            let (bytes, digest) = copy_file(&from, &to)?;
            if hash_file(&to).map_err(|error| read_error(&to, error))? != digest {
                return Err(format!("The copy of {} does not match it, so the copy was dropped.", from.display()));
            }
            if top && name.to_str().is_some_and(|name| name == "memory.db" || name == "memory.db-wal") {
                database.push((from.clone(), digest));
            }
            summary.files += 1;
            summary.bytes += bytes;
        } else {
            return Err(format!("{} is neither a file nor a folder; copy this home by hand.", from.display()));
        }
    }
    Ok((summary, database))
}

fn copy_file(from: &Path, to: &Path) -> Result<(u64, [u8; 32]), String> {
    let mut reader = File::open(from).map_err(|error| read_error(from, error))?;
    let mut writer = File::create_new(to).map_err(|error| write_error(to, error))?;
    let mut hasher = Sha256::new();
    let mut buffer = vec![0u8; 1 << 20];
    let mut bytes = 0u64;
    loop {
        let read = reader.read(&mut buffer).map_err(|error| read_error(from, error))?;
        if read == 0 {
            break;
        }
        hasher.update(&buffer[..read]);
        writer.write_all(&buffer[..read]).map_err(|error| write_error(to, error))?;
        bytes += read as u64;
    }
    writer.sync_all().map_err(|error| write_error(to, error))?;
    Ok((bytes, hasher.finalize().into()))
}

fn hash_file(path: &Path) -> io::Result<[u8; 32]> {
    let mut reader = File::open(path)?;
    let mut hasher = Sha256::new();
    io::copy(&mut reader, &mut hasher)?;
    Ok(hasher.finalize().into())
}

fn read_error(path: &Path, error: io::Error) -> String {
    format!("Could not read {}: {error}", path.display())
}

fn write_error(path: &Path, error: io::Error) -> String {
    format!("Could not write {}: {error}", path.display())
}

#[cfg(test)]
mod tests {
    use super::*;

    fn scratch(label: &str) -> PathBuf {
        let stamp = std::time::SystemTime::now().duration_since(std::time::UNIX_EPOCH).unwrap().as_nanos();
        let dir = std::env::temp_dir().join(format!("cr364-{label}-{}-{stamp}", std::process::id()));
        fs::create_dir_all(&dir).unwrap();
        dir
    }

    fn wsl_home(root: &Path) -> PathBuf {
        let home = root.join("wsl").join("ana");
        fs::create_dir_all(home.join("backups")).unwrap();
        fs::create_dir_all(home.join("extensions").join("finances")).unwrap();
        fs::create_dir_all(home.join(crate::mirror_home::MARKER_DIR)).unwrap();
        fs::write(home.join("memory.db"), b"SQLite format 3\0 the database").unwrap();
        fs::write(home.join("memory.db-wal"), b"the write-ahead log").unwrap();
        fs::write(home.join("backups").join("memory_20261201.zip"), b"an old backup").unwrap();
        fs::write(home.join("extensions").join("finances").join("manifest.json"), b"{}").unwrap();
        fs::write(home.join(crate::mirror_home::MARKER_DIR).join("home.json"), b"{}").unwrap();
        home
    }

    #[test]
    fn a_path_on_the_wsl_share_is_recognised_in_either_form_and_any_case() {
        let location = wsl_location(r"\\wsl.localhost\Ubuntu\home\ana\.mirror-minds\ana").unwrap();
        assert_eq!(location, WslLocation { distro: "Ubuntu".into(), linux_path: "/home/ana/.mirror-minds/ana".into() });
        assert_eq!(wsl_location(r"\\wsl$\Ubuntu-22.04\home\ana").unwrap().distro, "Ubuntu-22.04");
        assert_eq!(wsl_location(r"\\WSL.LOCALHOST\Debian\home\bo").unwrap().linux_path, "/home/bo");
        assert_eq!(wsl_location("//wsl.localhost/Ubuntu/home/ana").unwrap().linux_path, "/home/ana");
        assert_eq!(wsl_location(r"\\wsl.localhost\Ubuntu").unwrap().linux_path, "/");
    }

    #[test]
    fn a_windows_folder_a_share_or_a_posix_path_is_not_wsl() {
        for path in [r"C:\Users\ana\Mirror Homes\ana", r"\\server\share\ana", r"\\wslserver\share", "/Users/ana/.mirror-minds/ana", "", r"\\wsl.localhost\\"] {
            assert_eq!(wsl_location(path), None, "{path}");
        }
    }

    #[test]
    fn the_copy_takes_the_homes_name_or_the_first_free_wsl_name() {
        let root = scratch("target");
        let homes = root.join("Mirror Homes");
        fs::create_dir_all(&homes).unwrap();
        let source = PathBuf::from("/home/ana/.mirror-minds/ana");
        assert_eq!(copy_target(&homes, &source), Some(homes.join("ana")));
        fs::create_dir(homes.join("ana")).unwrap();
        assert_eq!(copy_target(&homes, &source), Some(homes.join("ana-wsl")));
        fs::create_dir(homes.join("ana-wsl")).unwrap();
        assert_eq!(copy_target(&homes, &source), Some(homes.join("ana-wsl-2")));
        for n in 2..=9 {
            fs::create_dir(homes.join(format!("ana-wsl-{n}"))).unwrap();
        }
        assert_eq!(copy_target(&homes, &source), None);
        fs::remove_dir_all(root).unwrap();
    }

    #[test]
    fn the_copy_carries_the_home_but_not_its_backups_or_marker_and_leaves_the_source_as_it_was() {
        let root = scratch("copy");
        let source = wsl_home(&root);
        let target = root.join("Mirror Homes").join("ana");
        fs::create_dir_all(target.parent().unwrap()).unwrap();
        let summary = copy_home(&source, &target).unwrap();
        assert_eq!(summary.files, 3);
        assert_eq!(fs::read(target.join("memory.db")).unwrap(), b"SQLite format 3\0 the database");
        assert_eq!(fs::read(target.join("memory.db-wal")).unwrap(), b"the write-ahead log");
        assert_eq!(fs::read(target.join("extensions").join("finances").join("manifest.json")).unwrap(), b"{}");
        assert!(!target.join("backups").exists());
        assert!(!target.join(crate::mirror_home::MARKER_DIR).exists());
        assert!(source.join("backups").join("memory_20261201.zip").exists());
        assert!(source.join(crate::mirror_home::MARKER_DIR).join("home.json").exists());
        let leftovers: Vec<_> = fs::read_dir(target.parent().unwrap()).unwrap().map(|e| e.unwrap().file_name()).collect();
        assert_eq!(leftovers, vec![std::ffi::OsString::from("ana")]);
        fs::remove_dir_all(root).unwrap();
    }

    #[test]
    fn a_taken_target_or_a_folder_without_a_database_is_refused_and_nothing_is_left() {
        let root = scratch("refuse");
        let source = wsl_home(&root);
        let homes = root.join("Mirror Homes");
        fs::create_dir_all(homes.join("ana")).unwrap();
        assert!(copy_home(&source, &homes.join("ana")).unwrap_err().contains("already exists"));
        let empty = root.join("wsl").join("empty");
        fs::create_dir_all(&empty).unwrap();
        assert!(copy_home(&empty, &homes.join("empty")).unwrap_err().contains("no Mirror database"));
        let names: Vec<_> = fs::read_dir(&homes).unwrap().map(|e| e.unwrap().file_name()).collect();
        assert_eq!(names, vec![std::ffi::OsString::from("ana")]);
        fs::remove_dir_all(root).unwrap();
    }

    #[test]
    fn a_database_written_to_after_it_was_read_drops_the_copy() {
        let root = scratch("changed");
        let source = wsl_home(&root);
        let (_, database) = copy_tree(&source, &{ let t = root.join("t"); fs::create_dir(&t).unwrap(); t }, true).unwrap();
        assert_eq!(database.len(), 2);
        assert_eq!(unchanged_since_read(&database), Ok(()));
        fs::write(source.join("memory.db-wal"), b"a Mirror still writing").unwrap();
        assert!(unchanged_since_read(&database).unwrap_err().contains("Close the Mirror in WSL"));
        fs::remove_dir_all(root).unwrap();
    }

    #[cfg(unix)]
    #[test]
    fn a_link_inside_the_home_stops_the_copy_and_drops_what_was_copied() {
        let root = scratch("link");
        let source = wsl_home(&root);
        std::os::unix::fs::symlink("/etc", source.join("zz-link")).unwrap();
        let homes = root.join("Mirror Homes");
        fs::create_dir_all(&homes).unwrap();
        assert!(copy_home(&source, &homes.join("ana")).unwrap_err().contains("is a link"));
        assert_eq!(fs::read_dir(&homes).unwrap().count(), 0);
        fs::remove_dir_all(root).unwrap();
    }
}
