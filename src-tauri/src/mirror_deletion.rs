//! RS034 CR437: deleting a Mirror home on purpose, from Settings' list of Mirrors.
//!
//! Slice 1 holds what is refused, and what a deletion would name outside the home. Slice 2 is the act,
//! and the act deletes nothing (the Navigator, 2026-12-29): the home, the app's own state for it
//! (`<app data>/homes/<homeId>/`) and, when the person checks it, the folders outside it are moved whole
//! into `~/Mirror Backups/<name>-<date>/`. A move on one disk keeps the database with its write-ahead log
//! as it was, and leaves a folder Add a Mirror opens again; freeing the space is the person's act. A move
//! that fails puts back every move made before it, so a deletion happens whole or not at all.
//!
//! A Mirror is refused when it is not in the list, when it is open here or in another channel of the app,
//! when its folder is not a home made for Nautilus (a link, an unmarked folder, a missing one), when it
//! holds the person's own home folder or another Mirror, and when the name typed is not its name.
//! Outside the home a Mirror names two folders after its home's folder name, its desks under
//! `~/Mirror Personas/<name>` and its Journeys under `~/Mirror Journeys/<name>`; one that is a link, or
//! that another Mirror in the list would name too, is shown and never offered.
use std::fs;
use std::path::{Component, Path, PathBuf};

use crate::journey_workspace::NEUTRAL_FOLDER;
use serde_json::{json, Value};

use crate::home_state::home_state_dir_at;
use crate::mirror_home::{bound_home_path, outside_folder_name, MarkedHome};
use crate::persona_desk::DESKS_ROOT;

/// What the person asked to delete, and what the app knows around it.
pub(crate) struct DeletionRequest<'a> {
    /// The home as the list records it.
    pub home_path: &'a Path,
    /// What the person typed to confirm.
    pub typed_name: &'a str,
    /// Every home in the list.
    pub known: &'a [String],
    /// The home this app has open.
    pub bound: Option<&'a Path>,
    /// The homes the app's other channels on this computer have open.
    pub bound_elsewhere: &'a [PathBuf],
    /// The person's own home folder.
    pub user_home: &'a Path,
}

/// A folder outside the home that the Mirror names, and why it cannot go with it, when it cannot.
#[derive(Debug, PartialEq)]
pub(crate) struct OutsideFolder {
    pub path: PathBuf,
    pub problem: Option<String>,
}

/// The name the list shows for a home, which the person types to confirm.
pub(crate) fn mirror_name(home: &Path) -> String {
    home.file_name().map(|name| name.to_string_lossy().into_owned()).unwrap_or_else(|| home.to_string_lossy().into_owned())
}

/// Why this Mirror is not deleted, or `None` when every refusal has passed. Reads the disk, never writes it.
pub(crate) fn deletion_refusal(request: &DeletionRequest<'_>) -> Option<String> {
    let home = request.home_path;
    if !request.known.iter().any(|known| Path::new(known) == home) {
        return Some("Only a Mirror in this list can be deleted here.".to_string());
    }
    if request.bound == Some(home) {
        return Some("This Mirror is open. Switch to another Mirror first, then delete it.".to_string());
    }
    if request.bound_elsewhere.iter().any(|bound| bound == home) {
        return Some("Another Nautilus on this computer has this Mirror open, so it is not deleted.".to_string());
    }
    if MarkedHome::open(home).is_err() {
        return Some("This folder is not a Mirror home made for Nautilus, so Nautilus does not delete it.".to_string());
    }
    if request.user_home.starts_with(home) || normal_components(home) < 2 {
        return Some("This Mirror's folder holds your home folder, so Nautilus does not delete it.".to_string());
    }
    let others = request.known.iter().map(PathBuf::from).chain(request.bound.map(Path::to_path_buf)).chain(request.bound_elsewhere.iter().cloned());
    if let Some(inner) = others.filter(|other| other != home).find(|other| other.starts_with(home)) {
        return Some(format!("This Mirror's folder holds another Mirror, {}, so Nautilus does not delete it.", inner.display()));
    }
    let name = mirror_name(home);
    if request.typed_name.trim() != name {
        return Some(format!("Type the Mirror's name, {name}, to delete it."));
    }
    None
}

/// The folders outside the home this Mirror names and that exist, each offered or with its problem.
pub(crate) fn outside_folders(home: &Path, user_home: &Path, known: &[String]) -> Vec<OutsideFolder> {
    let name = outside_folder_name(home);
    if name.is_empty() {
        return Vec::new();
    }
    let twin = known.iter().find(|other| Path::new(other) != home && outside_folder_name(Path::new(other)) == name);
    [DESKS_ROOT, NEUTRAL_FOLDER]
        .into_iter()
        .filter_map(|root| {
            let root = user_home.join(root);
            let path = root.join(&name);
            let metadata = fs::symlink_metadata(&path).ok()?;
            let linked_root = fs::symlink_metadata(&root).is_ok_and(|root| root.file_type().is_symlink());
            let problem = if linked_root || metadata.file_type().is_symlink() {
                Some(format!("{} is reached through a link, so it is not deleted.", path.display()))
            } else if !metadata.is_dir() {
                Some(format!("{} is not a folder, so it is not deleted.", path.display()))
            } else {
                twin.map(|twin| format!("{} is named after the Mirror at {twin} too, so it is not deleted.", path.display()))
            };
            Some(OutsideFolder { path, problem })
        })
        .collect()
}

/// Where a deletion's backup goes, beside the person's other backups.
pub(crate) const BACKUPS_ROOT: &str = "Mirror Backups";
/// The folder inside a backup that holds the app's own state for the home.
pub(crate) const APP_STATE_FOLDER: &str = "Nautilus state";

/// What a deletion would move, and where; what it keeps, and why.
#[derive(Debug, PartialEq)]
pub(crate) struct DeletionPlan {
    /// `~/Mirror Backups/<name>-<date>`, which does not exist yet.
    pub backup: PathBuf,
    /// Each source and the place it goes inside `backup`, the home first.
    pub moves: Vec<(PathBuf, PathBuf)>,
    /// The folders outside the home that stay: not asked for, or with a problem.
    pub kept: Vec<OutsideFolder>,
}

/// The homes bound by the app's other channels on this computer, read from their data folders beside
/// `app_data_root`. A channel with no binding, or one that cannot be read, names none.
pub(crate) fn homes_bound_elsewhere(app_data_root: &Path, identifiers: &[&str]) -> Vec<PathBuf> {
    let Some(parent) = app_data_root.parent() else { return Vec::new() };
    let mut bound: Vec<PathBuf> = Vec::new();
    for identifier in identifiers {
        let root = parent.join(identifier);
        if root == app_data_root {
            continue;
        }
        if let Some(home) = bound_home_path(&root).filter(|home| !bound.contains(home)) {
            bound.push(home);
        }
    }
    bound
}

/// The deletion of `home`, planned and not carried out. `date` is the day, `YYYY-MM-DD`.
pub(crate) fn plan_deletion(
    home: &MarkedHome,
    app_data_root: &Path,
    user_home: &Path,
    known: &[String],
    take_outside: bool,
    date: &str,
) -> Result<DeletionPlan, String> {
    let backups_root = user_home.join(BACKUPS_ROOT);
    match fs::symlink_metadata(&backups_root) {
        Ok(metadata) if metadata.file_type().is_symlink() => {
            return Err(format!("{} is a link, so the backup is not put there.", backups_root.display()));
        }
        Ok(metadata) if !metadata.is_dir() => {
            return Err(format!("{} is not a folder, so the backup cannot be put there.", backups_root.display()));
        }
        _ => {}
    }
    let name = Some(outside_folder_name(&home.home_path)).filter(|name| !name.is_empty()).unwrap_or_else(|| "mirror".to_string());
    let backup = (1..1000)
        .map(|n| backups_root.join(if n == 1 { format!("{name}-{date}") } else { format!("{name}-{date}-{n}") }))
        .find(|candidate| fs::symlink_metadata(candidate).is_err())
        .ok_or_else(|| format!("{} holds too many backups named {name}-{date}.", backups_root.display()))?;

    let mut moves = vec![(home.home_path.clone(), backup.join(&name))];
    let mut kept = Vec::new();
    let state = home_state_dir_at(app_data_root, home);
    match fs::symlink_metadata(&state) {
        Ok(metadata) if metadata.is_dir() => moves.push((state, backup.join(APP_STATE_FOLDER))),
        Ok(_) => kept.push(OutsideFolder { problem: Some(format!("{} is not a folder, so it is not moved.", state.display())), path: state }),
        Err(_) => {}
    }
    for folder in outside_folders(&home.home_path, user_home, known) {
        let root = folder.path.parent().and_then(Path::file_name).map(PathBuf::from);
        match root {
            Some(root) if take_outside && folder.problem.is_none() => moves.push((folder.path, backup.join(root))),
            _ => kept.push(folder),
        }
    }
    Ok(DeletionPlan { backup, moves, kept })
}

/// Make the backup folder and move everything into it, in order. A move that fails puts the earlier
/// ones back and removes the backup folder it made, and the error says so.
pub(crate) fn carry_out(plan: &DeletionPlan) -> Result<(), String> {
    let root = plan.backup.parent().ok_or_else(|| "The backup folder has no parent.".to_string())?;
    fs::create_dir_all(root).map_err(|error| format!("Could not make {}: {error}. Nothing was moved.", root.display()))?;
    if fs::symlink_metadata(root).map(|metadata| metadata.file_type().is_symlink()).unwrap_or(true) {
        return Err(format!("{} is a link, so the backup is not put there. Nothing was moved.", root.display()));
    }
    // `create_dir`, never `create_dir_all`: a folder that appeared since the plan is someone else's.
    fs::create_dir(&plan.backup)
        .map_err(|error| format!("Could not make the backup folder {}: {error}. Nothing was moved.", plan.backup.display()))?;
    let mut done: Vec<&(PathBuf, PathBuf)> = Vec::new();
    for step in &plan.moves {
        let (from, to) = step;
        if let Err(error) = fs::rename(from, to) {
            let stranded: Vec<String> =
                done.iter().rev().filter(|(back, here)| fs::rename(here, back).is_err()).map(|(_, here)| here.display().to_string()).collect();
            if stranded.is_empty() {
                let _ = fs::remove_dir(&plan.backup);
                return Err(format!("Could not move {}: {error}. Nothing was moved.", from.display()));
            }
            return Err(format!(
                "Could not move {}: {error}. These could not be put back and are in the backup: {}.",
                from.display(),
                stranded.join(", ")
            ));
        }
        done.push(step);
    }
    Ok(())
}

/// What Settings shows before the person is asked: the name to type, why it would be refused, where the
/// backup would go, and what would move. Reads the disk, never writes it.
pub(crate) fn preview(app_data_root: &Path, user_home: &Path, home_path: &Path, identifiers: &[&str], date: &str) -> Value {
    let around = Around::read(app_data_root, identifiers);
    let name = mirror_name(home_path);
    let mut refusal = deletion_refusal(&around.request(home_path, &name, user_home));
    let mut plan = None;
    if refusal.is_none() {
        match MarkedHome::open(home_path).and_then(|home| plan_deletion(&home, app_data_root, user_home, &around.known, true, date).map(|plan| (home, plan))) {
            Ok(planned) => plan = Some(planned),
            Err(problem) => refusal = Some(problem),
        }
    }
    let Some((home, plan)) = plan else {
        return json!({ "name": name, "refusal": refusal, "backup": null, "appState": null, "outside": [] });
    };
    let state = home_state_dir_at(app_data_root, &home);
    let outside: Vec<Value> = outside_folders(home_path, user_home, &around.known).iter().map(folder_json).collect();
    json!({
        "name": name,
        "refusal": null,
        "backup": plan.backup,
        "appState": plan.moves.iter().any(|(from, _)| *from == state).then_some(state),
        "outside": outside,
    })
}

/// Delete `home_path` as the person asked: every refusal again, then the plan, then the move, then the
/// list. Returns where the backup is, what moved and what stayed.
pub(crate) fn delete(
    app_data_root: &Path,
    user_home: &Path,
    home_path: &Path,
    typed_name: &str,
    take_outside: bool,
    identifiers: &[&str],
    date: &str,
) -> Result<Value, String> {
    let around = Around::read(app_data_root, identifiers);
    if let Some(refusal) = deletion_refusal(&around.request(home_path, typed_name, user_home)) {
        return Err(refusal);
    }
    let home = MarkedHome::open(home_path)?;
    let plan = plan_deletion(&home, app_data_root, user_home, &around.known, take_outside, date)?;
    carry_out(&plan)?;
    // The Mirror is in the backup now; an entry left in the list would show it as gone, never lose it.
    let list_problem = crate::known_mirrors::forget_mirror(app_data_root, &home_path.to_string_lossy(), around.bound.as_deref()).err();
    Ok(json!({
        "backup": plan.backup,
        "moved": plan.moves.iter().map(|(from, to)| json!({ "from": from, "to": to })).collect::<Vec<_>>(),
        "kept": plan.kept.iter().map(folder_json).collect::<Vec<_>>(),
        "listProblem": list_problem,
    }))
}

/// The list, the home open here and the homes open in the app's other channels.
struct Around {
    known: Vec<String>,
    bound: Option<PathBuf>,
    elsewhere: Vec<PathBuf>,
}

impl Around {
    fn read(app_data_root: &Path, identifiers: &[&str]) -> Self {
        let bound = bound_home_path(app_data_root);
        let known = crate::known_mirrors::list_mirrors(app_data_root, bound.as_deref()).into_iter().map(|known| known.home_path).collect();
        Self { known, bound, elsewhere: homes_bound_elsewhere(app_data_root, identifiers) }
    }

    fn request<'a>(&'a self, home_path: &'a Path, typed_name: &'a str, user_home: &'a Path) -> DeletionRequest<'a> {
        DeletionRequest { home_path, typed_name, known: &self.known, bound: self.bound.as_deref(), bound_elsewhere: &self.elsewhere, user_home }
    }
}

fn folder_json(folder: &OutsideFolder) -> Value {
    json!({ "path": folder.path, "problem": folder.problem })
}

fn normal_components(path: &Path) -> usize {
    path.components().filter(|component| matches!(component, Component::Normal(_))).count()
}

#[cfg(test)]
mod tests {
    use super::*;
    use crate::mirror_home::{MARKER_DIR, MARKER_FILE};
    use std::collections::BTreeSet;
    use std::time::{SystemTime, UNIX_EPOCH};

    const MARKER: &str = r#"{"line":"0.3","homeId":"home-1234-abcd","createdAt":"2026-10-29T00:00:00Z"}"#;

    fn scratch(label: &str) -> PathBuf {
        let root = std::env::temp_dir().join(format!(
            "nautilus-cr437-{label}-{}",
            SystemTime::now().duration_since(UNIX_EPOCH).unwrap().as_nanos()
        ));
        fs::create_dir_all(&root).unwrap();
        crate::platform::canonicalize(&root).unwrap()
    }

    fn marked(home: &Path) -> PathBuf {
        fs::create_dir_all(home.join(MARKER_DIR)).unwrap();
        fs::write(home.join(MARKER_DIR).join(MARKER_FILE), MARKER).unwrap();
        fs::write(home.join("memory.db"), b"SQLite format 3\0").unwrap();
        home.to_path_buf()
    }

    fn tree(root: &Path) -> BTreeSet<PathBuf> {
        let mut seen = BTreeSet::new();
        let mut stack = vec![root.to_path_buf()];
        while let Some(at) = stack.pop() {
            for entry in fs::read_dir(&at).unwrap().flatten() {
                let path = entry.path();
                if fs::symlink_metadata(&path).unwrap().is_dir() {
                    stack.push(path.clone());
                }
                seen.insert(path);
            }
        }
        seen
    }

    struct Ground {
        root: PathBuf,
        user_home: PathBuf,
        home: PathBuf,
        other: PathBuf,
        known: Vec<String>,
    }

    fn ground(label: &str) -> Ground {
        let root = scratch(label);
        let user_home = root.join("person");
        let home = marked(&user_home.join("Mirrors").join("rehearsal"));
        let other = marked(&user_home.join("Mirrors").join("daily"));
        let known = vec![home.to_string_lossy().into_owned(), other.to_string_lossy().into_owned()];
        Ground { root, user_home, home, other, known }
    }

    fn ask<'a>(g: &'a Ground, typed: &'a str, bound: Option<&'a Path>, elsewhere: &'a [PathBuf]) -> DeletionRequest<'a> {
        DeletionRequest { home_path: &g.home, typed_name: typed, known: &g.known, bound, bound_elsewhere: elsewhere, user_home: &g.user_home }
    }

    #[test]
    fn a_mirror_not_open_named_by_its_name_passes_and_nothing_on_disk_changes() {
        let g = ground("passes");
        let before = tree(&g.root);
        assert_eq!(mirror_name(&g.home), "rehearsal");
        assert_eq!(deletion_refusal(&ask(&g, "rehearsal", Some(&g.other), &[])), None);
        assert_eq!(tree(&g.root), before, "a check never touches a file");
        let _ = fs::remove_dir_all(&g.root);
    }

    #[test]
    fn the_open_mirror_is_never_deleted_here_or_in_another_channel() {
        let g = ground("open");
        let open = deletion_refusal(&ask(&g, "rehearsal", Some(&g.home), &[])).unwrap();
        assert!(open.contains("Switch to another Mirror first"), "{open}");
        let elsewhere = [g.home.clone()];
        let other_channel = deletion_refusal(&ask(&g, "rehearsal", Some(&g.other), &elsewhere)).unwrap();
        assert!(other_channel.contains("Another Nautilus"), "{other_channel}");
        let _ = fs::remove_dir_all(&g.root);
    }

    #[test]
    fn nothing_is_deleted_without_the_name_typed_exactly() {
        let g = ground("name");
        for typed in ["", "Rehearsal", "rehearsa", "daily", g.home.to_str().unwrap()] {
            let refused = deletion_refusal(&ask(&g, typed, None, &[])).unwrap();
            assert!(refused.contains("Type the Mirror's name, rehearsal"), "{typed}: {refused}");
        }
        // Spaces around the name are what a person types by accident, not another name.
        assert_eq!(deletion_refusal(&ask(&g, " rehearsal ", None, &[])), None);
        let _ = fs::remove_dir_all(&g.root);
    }

    #[test]
    fn only_a_mirror_in_the_list_is_deleted() {
        let mut g = ground("unlisted");
        g.known.retain(|known| Path::new(known) != g.home);
        let refused = deletion_refusal(&ask(&g, "rehearsal", None, &[])).unwrap();
        assert!(refused.contains("Only a Mirror in this list"), "{refused}");
        let _ = fs::remove_dir_all(&g.root);
    }

    #[test]
    fn a_folder_the_app_did_not_make_is_never_deleted() {
        let g = ground("unmarked");
        // The production home's shape: a Mirror with its database and no Nautilus marker.
        fs::remove_dir_all(g.home.join(MARKER_DIR)).unwrap();
        let refused = deletion_refusal(&ask(&g, "rehearsal", None, &[])).unwrap();
        assert!(refused.contains("not a Mirror home made for Nautilus"), "{refused}");
        // A marker that is not the app's own reads the same.
        fs::create_dir_all(g.home.join(MARKER_DIR)).unwrap();
        fs::write(g.home.join(MARKER_DIR).join(MARKER_FILE), "{}").unwrap();
        assert!(deletion_refusal(&ask(&g, "rehearsal", None, &[])).unwrap().contains("not a Mirror home made for Nautilus"));
        // A folder that is gone is left to Remove from list.
        fs::remove_dir_all(&g.home).unwrap();
        assert!(deletion_refusal(&ask(&g, "rehearsal", None, &[])).unwrap().contains("not a Mirror home made for Nautilus"));
        let _ = fs::remove_dir_all(&g.root);
    }

    #[cfg(unix)]
    #[test]
    fn a_link_is_never_followed() {
        let g = ground("link");
        let link = g.user_home.join("Mirrors").join("linked");
        std::os::unix::fs::symlink(&g.home, &link).unwrap();
        let known = vec![link.to_string_lossy().into_owned()];
        let request = DeletionRequest { home_path: &link, typed_name: "linked", known: &known, bound: None, bound_elsewhere: &[], user_home: &g.user_home };
        assert!(deletion_refusal(&request).unwrap().contains("not a Mirror home made for Nautilus"));
        // A home reached through a linked parent is refused too.
        let parent_link = g.user_home.join("ViaLink");
        std::os::unix::fs::symlink(g.user_home.join("Mirrors"), &parent_link).unwrap();
        let through = parent_link.join("rehearsal");
        let known = vec![through.to_string_lossy().into_owned()];
        let request = DeletionRequest { home_path: &through, typed_name: "rehearsal", known: &known, bound: None, bound_elsewhere: &[], user_home: &g.user_home };
        assert!(deletion_refusal(&request).unwrap().contains("not a Mirror home made for Nautilus"));
        assert!(g.home.join("memory.db").is_file());
        let _ = fs::remove_dir_all(&g.root);
    }

    #[test]
    fn a_mirror_that_holds_the_persons_home_or_another_mirror_is_refused() {
        let g = ground("holds");
        // A marker put in the person's own home folder makes it look like a Mirror.
        marked(&g.user_home);
        let known = vec![g.user_home.to_string_lossy().into_owned(), g.home.to_string_lossy().into_owned()];
        let name = mirror_name(&g.user_home);
        let request = DeletionRequest { home_path: &g.user_home, typed_name: &name, known: &known, bound: None, bound_elsewhere: &[], user_home: &g.user_home };
        assert!(deletion_refusal(&request).unwrap().contains("holds your home folder"));
        // A Mirror with another Mirror inside it: deleting the outer would delete the inner.
        let outer = marked(&g.user_home.join("Outer"));
        let inner = marked(&outer.join("inner"));
        let known = vec![outer.to_string_lossy().into_owned(), inner.to_string_lossy().into_owned()];
        let request = DeletionRequest { home_path: &outer, typed_name: "Outer", known: &known, bound: None, bound_elsewhere: &[], user_home: &g.user_home };
        assert!(deletion_refusal(&request).unwrap().contains("holds another Mirror"));
        // The same when the inner one is open, here or elsewhere, and not in the list.
        let only = vec![outer.to_string_lossy().into_owned()];
        let request = DeletionRequest { home_path: &outer, typed_name: "Outer", known: &only, bound: Some(&inner), bound_elsewhere: &[], user_home: &g.user_home };
        assert!(deletion_refusal(&request).unwrap().contains("holds another Mirror"));
        let _ = fs::remove_dir_all(&g.root);
    }

    #[test]
    fn the_folders_outside_are_named_only_when_they_exist_and_are_the_mirrors_own() {
        let g = ground("outside");
        assert_eq!(outside_folders(&g.home, &g.user_home, &g.known), Vec::new(), "none exist yet");
        let desks = g.user_home.join("Mirror Personas").join("rehearsal");
        let journeys = g.user_home.join("Mirror Journeys").join("rehearsal");
        fs::create_dir_all(desks.join("coach")).unwrap();
        fs::create_dir_all(&journeys).unwrap();
        let before = tree(&g.root);
        assert_eq!(
            outside_folders(&g.home, &g.user_home, &g.known),
            vec![OutsideFolder { path: desks.clone(), problem: None }, OutsideFolder { path: journeys.clone(), problem: None }]
        );
        assert_eq!(tree(&g.root), before, "naming them touches nothing");
        let _ = fs::remove_dir_all(&g.root);
    }

    #[test]
    fn a_folder_another_mirror_would_name_too_is_never_offered() {
        let g = ground("shared");
        // A second Mirror with the same folder name elsewhere names the same desks folder.
        let twin = marked(&g.user_home.join("Elsewhere").join("rehearsal"));
        let known = vec![g.home.to_string_lossy().into_owned(), twin.to_string_lossy().into_owned()];
        fs::create_dir_all(g.user_home.join("Mirror Personas").join("rehearsal")).unwrap();
        let named = outside_folders(&g.home, &g.user_home, &known);
        assert_eq!(named.len(), 1);
        let problem = named[0].problem.as_deref().unwrap();
        assert!(problem.contains(twin.to_str().unwrap()), "{problem}");
        // A hidden home names the visible folder: `.rehearsal` and `rehearsal` share it.
        let hidden = marked(&g.user_home.join("Hidden").join(".rehearsal"));
        let known = vec![g.home.to_string_lossy().into_owned(), hidden.to_string_lossy().into_owned()];
        assert!(outside_folders(&g.home, &g.user_home, &known)[0].problem.is_some());
        let _ = fs::remove_dir_all(&g.root);
    }

    #[cfg(unix)]
    #[test]
    fn a_folder_outside_that_is_a_link_or_under_one_is_never_offered() {
        let g = ground("outside-link");
        let elsewhere = g.root.join("elsewhere");
        fs::create_dir_all(&elsewhere).unwrap();
        fs::create_dir_all(g.user_home.join("Mirror Personas")).unwrap();
        std::os::unix::fs::symlink(&elsewhere, g.user_home.join("Mirror Personas").join("rehearsal")).unwrap();
        std::os::unix::fs::symlink(&elsewhere, g.user_home.join("Mirror Journeys")).unwrap();
        fs::create_dir_all(elsewhere.join("rehearsal")).unwrap();
        let named = outside_folders(&g.home, &g.user_home, &g.known);
        assert_eq!(named.len(), 2);
        assert!(named.iter().all(|folder| folder.problem.as_deref().is_some_and(|problem| problem.contains("link"))), "{named:?}");
        let _ = fs::remove_dir_all(&g.root);
    }

    const DATE: &str = "2026-12-29";

    fn app_state(g: &Ground) -> (PathBuf, PathBuf) {
        let app_data = g.root.join("app-data");
        let state = app_data.join("homes").join("home-1234-abcd");
        fs::create_dir_all(state.join("pi-sessions")).unwrap();
        fs::write(state.join("pi-sessions").join("s.jsonl"), b"turn").unwrap();
        (app_data, state)
    }

    #[test]
    fn the_plan_moves_the_home_and_its_app_state_into_a_dated_backup_and_keeps_what_was_not_asked() {
        let g = ground("plan");
        let (app_data, state) = app_state(&g);
        let desks = g.user_home.join("Mirror Personas").join("rehearsal");
        fs::create_dir_all(&desks).unwrap();
        let home = MarkedHome::open(&g.home).unwrap();
        let before = tree(&g.root);
        let backup = g.user_home.join("Mirror Backups").join("rehearsal-2026-12-29");
        let kept = plan_deletion(&home, &app_data, &g.user_home, &g.known, false, DATE).unwrap();
        assert_eq!(kept.backup, backup);
        assert_eq!(kept.moves, vec![(g.home.clone(), backup.join("rehearsal")), (state.clone(), backup.join(APP_STATE_FOLDER))]);
        assert_eq!(kept.kept, vec![OutsideFolder { path: desks.clone(), problem: None }]);
        let taken = plan_deletion(&home, &app_data, &g.user_home, &g.known, true, DATE).unwrap();
        assert_eq!(taken.moves.last().unwrap(), &(desks.clone(), backup.join("Mirror Personas")));
        assert!(taken.kept.is_empty());
        assert_eq!(tree(&g.root), before, "a plan touches nothing");
        let _ = fs::remove_dir_all(&g.root);
    }

    #[test]
    fn a_backup_name_already_taken_gets_a_number_and_a_folder_with_a_problem_is_always_kept() {
        let g = ground("plan-taken");
        let (app_data, _) = app_state(&g);
        fs::create_dir_all(g.user_home.join("Mirror Backups").join("rehearsal-2026-12-29")).unwrap();
        fs::write(g.user_home.join("Mirror Backups").join("rehearsal-2026-12-29-2"), b"a file").unwrap();
        let twin = marked(&g.user_home.join("Elsewhere").join("rehearsal"));
        fs::create_dir_all(g.user_home.join("Mirror Journeys").join("rehearsal")).unwrap();
        let known = vec![g.home.to_string_lossy().into_owned(), twin.to_string_lossy().into_owned()];
        let plan = plan_deletion(&MarkedHome::open(&g.home).unwrap(), &app_data, &g.user_home, &known, true, DATE).unwrap();
        assert_eq!(plan.backup, g.user_home.join("Mirror Backups").join("rehearsal-2026-12-29-3"));
        assert_eq!(plan.moves.len(), 2, "the shared Journeys folder is not moved");
        assert!(plan.kept[0].problem.is_some());
        let _ = fs::remove_dir_all(&g.root);
    }

    #[test]
    fn a_home_with_no_app_state_moves_alone_and_a_hidden_home_gets_a_visible_name() {
        let g = ground("plan-hidden");
        let hidden = marked(&g.user_home.join("Mirrors").join(".quiet"));
        let known = vec![hidden.to_string_lossy().into_owned()];
        let plan = plan_deletion(&MarkedHome::open(&hidden).unwrap(), &g.root.join("no-app-data"), &g.user_home, &known, true, DATE).unwrap();
        let backup = g.user_home.join("Mirror Backups").join("quiet-2026-12-29");
        assert_eq!(plan.moves, vec![(hidden.clone(), backup.join("quiet"))]);
        let _ = fs::remove_dir_all(&g.root);
    }

    #[cfg(unix)]
    #[test]
    fn a_backups_folder_that_is_a_link_or_a_file_is_refused() {
        let g = ground("plan-link");
        let (app_data, _) = app_state(&g);
        let home = MarkedHome::open(&g.home).unwrap();
        fs::write(g.user_home.join("Mirror Backups"), b"a file").unwrap();
        assert!(plan_deletion(&home, &app_data, &g.user_home, &g.known, false, DATE).unwrap_err().contains("Mirror Backups"));
        fs::remove_file(g.user_home.join("Mirror Backups")).unwrap();
        let elsewhere = g.root.join("elsewhere");
        fs::create_dir_all(&elsewhere).unwrap();
        std::os::unix::fs::symlink(&elsewhere, g.user_home.join("Mirror Backups")).unwrap();
        assert!(plan_deletion(&home, &app_data, &g.user_home, &g.known, false, DATE).unwrap_err().contains("link"));
        let _ = fs::remove_dir_all(&g.root);
    }

    #[test]
    fn carrying_out_moves_everything_whole_and_the_backup_opens_as_a_mirror_again() {
        let g = ground("carry");
        let (app_data, state) = app_state(&g);
        let desks = g.user_home.join("Mirror Personas").join("rehearsal");
        fs::create_dir_all(desks.join("coach")).unwrap();
        fs::write(g.home.join("memory.db-wal"), b"wal").unwrap();
        let backups = g.user_home.join("Mirror Backups");
        fs::create_dir_all(&backups).unwrap();
        fs::write(backups.join("memory_20261001.zip"), b"older backup").unwrap();
        let other_before = tree(&g.other);
        let database = fs::read(g.home.join("memory.db")).unwrap();
        let plan = plan_deletion(&MarkedHome::open(&g.home).unwrap(), &app_data, &g.user_home, &g.known, true, DATE).unwrap();
        carry_out(&plan).unwrap();
        assert!(!g.home.exists() && !state.exists() && !desks.exists(), "nothing stays where it was");
        let moved = plan.backup.join("rehearsal");
        assert_eq!(fs::read(moved.join("memory.db")).unwrap(), database);
        assert_eq!(fs::read(moved.join("memory.db-wal")).unwrap(), b"wal");
        assert_eq!(MarkedHome::open(&moved).unwrap().marker.home_id, "home-1234-abcd", "Add a Mirror can open it");
        assert!(plan.backup.join(APP_STATE_FOLDER).join("pi-sessions").join("s.jsonl").is_file());
        assert!(plan.backup.join("Mirror Personas").join("coach").is_dir());
        assert_eq!(fs::read(backups.join("memory_20261001.zip")).unwrap(), b"older backup", "other backups are untouched");
        assert_eq!(tree(&g.other), other_before, "another Mirror is untouched");
        let _ = fs::remove_dir_all(&g.root);
    }

    #[test]
    fn a_move_that_fails_puts_back_every_move_before_it_and_removes_the_backup_folder() {
        let g = ground("rollback");
        let (app_data, state) = app_state(&g);
        let desks = g.user_home.join("Mirror Personas").join("rehearsal");
        fs::create_dir_all(&desks).unwrap();
        let plan = plan_deletion(&MarkedHome::open(&g.home).unwrap(), &app_data, &g.user_home, &g.known, true, DATE).unwrap();
        // The last source goes away between the plan and the act.
        fs::remove_dir_all(&desks).unwrap();
        let before = tree(&g.root);
        let error = carry_out(&plan).unwrap_err();
        assert!(error.contains("Nothing was moved"), "{error}");
        assert!(g.home.join("memory.db").is_file() && state.join("pi-sessions").join("s.jsonl").is_file());
        assert!(!plan.backup.exists(), "the backup folder it made is gone");
        let mut after = tree(&g.root);
        after.remove(&g.user_home.join("Mirror Backups"));
        assert_eq!(after, before, "everything is where it was");
        let _ = fs::remove_dir_all(&g.root);
    }

    #[test]
    fn a_backup_folder_that_appears_after_the_plan_is_never_written_into() {
        let g = ground("raced");
        let (app_data, _) = app_state(&g);
        let plan = plan_deletion(&MarkedHome::open(&g.home).unwrap(), &app_data, &g.user_home, &g.known, false, DATE).unwrap();
        fs::create_dir_all(plan.backup.join("someone-else")).unwrap();
        assert!(carry_out(&plan).is_err());
        assert!(g.home.join("memory.db").is_file());
        assert!(plan.backup.join("someone-else").is_dir() && !plan.backup.join("rehearsal").exists());
        let _ = fs::remove_dir_all(&g.root);
    }

    #[test]
    fn the_homes_other_channels_bind_are_read_beside_this_one() {
        let g = ground("channels");
        let support = g.root.join("Application Support");
        let this = support.join("ai.mirrormind.nautilus.dev");
        let user = support.join("ai.mirrormind.nautilus");
        fs::create_dir_all(&this).unwrap();
        fs::create_dir_all(&user).unwrap();
        let binding = |home: &Path| serde_json::json!({"schemaVersion": "2.0.0", "homePath": home}).to_string();
        fs::write(this.join("runtime-home.v2.json"), binding(&g.other)).unwrap();
        fs::write(user.join("runtime-home.v2.json"), binding(&g.home)).unwrap();
        let identifiers = ["ai.mirrormind.nautilus", "ai.mirrormind.nautilus.dev", "ai.mirrormind.nautilus"];
        assert_eq!(homes_bound_elsewhere(&this, &identifiers), vec![g.home.clone()], "its own binding and repeats are not counted");
        // A binding whose home no longer opens still names it.
        fs::remove_dir_all(g.home.join(MARKER_DIR)).unwrap();
        assert_eq!(homes_bound_elsewhere(&this, &identifiers), vec![g.home.clone()]);
        fs::write(user.join("runtime-home.v2.json"), b"not json").unwrap();
        assert_eq!(homes_bound_elsewhere(&this, &identifiers), Vec::<PathBuf>::new());
        let _ = fs::remove_dir_all(&g.root);
    }

    /// An app data folder for the development channel, with both Mirrors in its list and `bound` open.
    fn channel(g: &Ground, bound: &Path) -> PathBuf {
        let app_data = g.root.join("Application Support").join("ai.mirrormind.nautilus.dev");
        fs::create_dir_all(app_data.join("homes").join("home-1234-abcd")).unwrap();
        for home in [&g.home, &g.other] {
            crate::known_mirrors::record_mirror(&app_data, &MarkedHome::open(home).unwrap(), "2026-12-29T10:00:00Z").unwrap();
        }
        crate::mirror_home::persist_home_binding(&app_data, &MarkedHome::open(bound).unwrap()).unwrap();
        app_data
    }

    const CHANNELS: [&str; 2] = ["ai.mirrormind.nautilus", "ai.mirrormind.nautilus.dev"];

    #[test]
    fn the_preview_names_what_would_move_and_why_it_would_be_refused_and_touches_nothing() {
        let g = ground("preview");
        let app_data = channel(&g, &g.other);
        fs::create_dir_all(g.user_home.join("Mirror Personas").join("rehearsal")).unwrap();
        let before = tree(&g.root);
        let shown = preview(&app_data, &g.user_home, &g.home, &CHANNELS, DATE);
        assert_eq!(shown["name"], "rehearsal");
        assert_eq!(shown["refusal"], Value::Null);
        assert_eq!(shown["backup"], json!(g.user_home.join("Mirror Backups").join("rehearsal-2026-12-29")));
        assert_eq!(shown["appState"], json!(app_data.join("homes").join("home-1234-abcd")));
        assert_eq!(shown["outside"], json!([{"path": g.user_home.join("Mirror Personas").join("rehearsal"), "problem": null}]));
        let open = preview(&app_data, &g.user_home, &g.other, &CHANNELS, DATE);
        assert!(open["refusal"].as_str().unwrap().contains("Switch to another Mirror first"));
        assert_eq!(open["backup"], Value::Null, "a refused Mirror plans nothing");
        assert_eq!(tree(&g.root), before);
        let _ = fs::remove_dir_all(&g.root);
    }

    #[test]
    fn deleting_refuses_again_then_moves_and_takes_the_mirror_out_of_the_list() {
        let g = ground("delete");
        let app_data = channel(&g, &g.other);
        let desks = g.user_home.join("Mirror Personas").join("rehearsal");
        fs::create_dir_all(&desks).unwrap();
        let before = tree(&g.root);
        for typed in ["", "daily", "Rehearsal"] {
            assert!(delete(&app_data, &g.user_home, &g.home, typed, true, &CHANNELS, DATE).unwrap_err().contains("Type the Mirror's name"));
        }
        assert!(delete(&app_data, &g.user_home, &g.other, "daily", true, &CHANNELS, DATE).unwrap_err().contains("open"));
        assert_eq!(tree(&g.root), before, "a refusal moves nothing");

        let receipt = delete(&app_data, &g.user_home, &g.home, "rehearsal", false, &CHANNELS, DATE).unwrap();
        let backup = g.user_home.join("Mirror Backups").join("rehearsal-2026-12-29");
        assert_eq!(receipt["backup"], json!(backup));
        assert_eq!(receipt["moved"].as_array().unwrap().len(), 2, "{receipt}");
        assert_eq!(receipt["kept"], json!([{"path": desks, "problem": null}]), "not asked, the desks stay and are named");
        assert!(backup.join("rehearsal").join("memory.db").is_file() && !g.home.exists() && desks.is_dir());
        let listed: Vec<String> = crate::known_mirrors::list_mirrors(&app_data, Some(&g.other)).into_iter().map(|known| known.home_path).collect();
        assert_eq!(listed, vec![g.other.to_string_lossy().into_owned()]);
        let _ = fs::remove_dir_all(&g.root);
    }

    #[test]
    fn a_mirror_another_channel_has_open_is_never_deleted() {
        let g = ground("delete-elsewhere");
        let app_data = channel(&g, &g.other);
        let user = g.root.join("Application Support").join("ai.mirrormind.nautilus");
        fs::create_dir_all(&user).unwrap();
        crate::mirror_home::persist_home_binding(&user, &MarkedHome::open(&g.home).unwrap()).unwrap();
        assert!(delete(&app_data, &g.user_home, &g.home, "rehearsal", true, &CHANNELS, DATE).unwrap_err().contains("Another Nautilus"));
        assert!(g.home.join("memory.db").is_file());
        let _ = fs::remove_dir_all(&g.root);
    }

    // Windows cannot make a folder named "...", so the case cannot arise there; the test would only fail at the setup.
    #[cfg(not(windows))]
    #[test]
    fn a_home_whose_name_gives_no_folder_never_names_the_shared_roots() {
        let g = ground("no-name");
        let dotted = marked(&g.user_home.join("Mirrors").join("..."));
        fs::create_dir_all(g.user_home.join("Mirror Personas").join("coach")).unwrap();
        fs::create_dir_all(g.user_home.join("Mirror Journeys").join("garden")).unwrap();
        assert_eq!(outside_folders(&dotted, &g.user_home, &g.known), Vec::new());
        let _ = fs::remove_dir_all(&g.root);
    }
}
