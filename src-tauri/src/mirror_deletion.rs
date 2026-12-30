//! RS034 CR437: deleting a Mirror home on purpose, from Settings' list of Mirrors.
//!
//! This slice holds only what is refused, and what a deletion would name outside the home. Nothing here
//! removes, moves or copies a file: the act and its backup come in a later slice, behind these refusals.
//!
//! A Mirror is refused when it is not in the list, when it is open here or in another channel of the app,
//! when its folder is not a home made for Nautilus (a link, an unmarked folder, a missing one), when it
//! holds the person's own home folder or another Mirror, and when the name typed is not its name.
//! Outside the home a Mirror names two folders after its home's folder name, its desks under
//! `~/Mirror Personas/<name>` and its Journeys under `~/Mirror Journeys/<name>`; one that is a link, or
//! that another Mirror in the list would name too, is shown and never offered.
#![cfg_attr(not(test), allow(dead_code))]

use std::fs;
use std::path::{Component, Path, PathBuf};

use crate::journey_workspace::NEUTRAL_FOLDER;
use crate::mirror_home::{outside_folder_name, MarkedHome};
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
