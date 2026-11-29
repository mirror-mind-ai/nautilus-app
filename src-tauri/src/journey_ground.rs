//! CV-017.DS-001.TS-2: the ground of a new Journey, made before the Journey is registered.
//!
//! The embedded Core registers only a folder that exists, so the app makes the folder and the five
//! starting files of the project, process and product triad first. Only the name, the description
//! and the date enter the files. Nothing is ever overwritten or removed: a file that is there is
//! left alone and said so, and a failure leaves what was made in place.

use crate::journey_workspace::{self, GroundExisting, GroundParent, GroundPlan, GroundRule};
use serde_json::Value;
use std::fs;
use std::io::Write;
use std::path::{Path, PathBuf};

/// The three folders of the triad. Their names are English in every language, because the app
/// reads them by name.
const LEVELS: [&str; 3] = ["project", "process", "product"];

const NO_DESCRIPTION: &str = "Not written yet. Say in a sentence what this Journey is for.";

/// The five starting files and their text, as paths inside the Journey's folder.
pub(crate) fn starting_files(name: &str, description: &str, date: &str) -> Vec<(&'static str, String)> {
    let purpose = match description.trim() {
        "" => NO_DESCRIPTION,
        text => text,
    };
    vec![
        (
            "project/readme.md",
            format!(
                "# {name}\n\n## Purpose\n\n{purpose}\n\n## Stage\n\nNot set yet.\n\n## Next steps\n\n- None yet.\n\n## Paths\n\n- `project/`: what the Journey is and where it stands.\n- `process/`: how the work is done here.\n- `product/`: what the work makes and decides.\n"
            ),
        ),
        ("project/history.md", format!("# History\n\n- {date}: The Journey started.\n")),
        ("process/agreements.md", "# Agreements\n\nOne line for each standing rule: the rule, the date it was set and why.\n".to_string()),
        ("product/readme.md", "# Product\n\nOne line for each piece of work and each finding: where it is and what it says.\n".to_string()),
        ("product/decisions.md", "# Decisions\n\nOne line for each decision: the decision, the date and why.\n".to_string()),
    ]
}

/// What the command did, as paths the surface can show.
#[derive(Debug, PartialEq)]
pub(crate) struct GroundCreated {
    pub folder: PathBuf,
    pub folders_created: Vec<PathBuf>,
    pub created: Vec<PathBuf>,
    pub left_alone: Vec<PathBuf>,
}

fn level_state(path: &Path) -> Result<bool, String> {
    match fs::symlink_metadata(path) {
        Ok(metadata) if metadata.file_type().is_symlink() => {
            Err(format!("{} is a link, and a Journey's folder is not made through a link.", path.display()))
        }
        Ok(metadata) if !metadata.is_dir() => Err(format!("{} is not a folder.", path.display())),
        Ok(_) => Ok(true),
        Err(error) if error.kind() == std::io::ErrorKind::NotFound => Ok(false),
        Err(error) => Err(format!("Could not read {}: {error}", path.display())),
    }
}

/// Make `folder` and the files that are missing in it. Every level is checked before the first is
/// made, so a refusal leaves the disk as it was.
pub(crate) fn create_ground(folder: &Path, files: &[(&'static str, String)]) -> Result<GroundCreated, String> {
    let base = folder.parent().ok_or_else(|| format!("{} has no parent folder.", folder.display()))?;
    let base_exists = level_state(base)?;
    let folder_exists = base_exists && level_state(folder)?;
    let mut levels_missing = Vec::new();
    for level in LEVELS {
        let path = folder.join(level);
        if !(folder_exists && level_state(&path)?) {
            levels_missing.push(path);
        }
    }
    if !base_exists {
        let above = base.parent().ok_or_else(|| format!("{} has no parent folder.", base.display()))?;
        if !level_state(above)? {
            return Err(format!("{} does not exist, so {} cannot be made in it.", above.display(), base.display()));
        }
    }

    let mut folders_created = Vec::new();
    let mut make = |path: &Path| -> Result<(), String> {
        fs::create_dir(path).map_err(|error| format!("Could not create {}: {error}", path.display()))?;
        folders_created.push(path.to_path_buf());
        Ok(())
    };
    if !base_exists {
        make(base)?;
    }
    if !folder_exists {
        make(folder)?;
    }
    for path in &levels_missing {
        make(path)?;
    }

    let mut created = Vec::new();
    let mut left_alone = Vec::new();
    for (relative, text) in files {
        let path = folder.join(relative);
        match fs::OpenOptions::new().write(true).create_new(true).open(&path) {
            Ok(mut file) => {
                file.write_all(text.as_bytes()).map_err(|error| format!("Could not write {}: {error}", path.display()))?;
                created.push(path);
            }
            Err(error) if error.kind() == std::io::ErrorKind::AlreadyExists => left_alone.push(path),
            Err(error) => return Err(format!("Could not create {}: {error}", path.display())),
        }
    }
    Ok(GroundCreated { folder: folder.to_path_buf(), folders_created, created, left_alone })
}

/// What the create path asks for: a folder the person chose, or the one the tree plans.
#[derive(Clone, Copy)]
pub(crate) struct GroundInput<'a> {
    pub slug: &'a str,
    pub name: &'a str,
    pub description: &'a str,
    pub parent_id: Option<&'a str>,
    pub folder: Option<&'a Path>,
    /// The `roots` of the app's Journey registry.
    pub roots: &'a [Value],
    pub mirror_home: &'a Path,
    pub user_home: &'a Path,
    pub date: &'a str,
}

/// The folder the tree plans for this Journey, with what is there now. Writes nothing.
fn planned_plan(input: &GroundInput<'_>) -> Result<GroundPlan, String> {
    let registered_of = |id: &str| {
        crate::find_registered_journey_path(input.roots, id)
            .and_then(|raw| crate::registered_project_path(&raw, input.user_home))
    };
    match input.parent_id {
        Some(id) => {
            let registered = registered_of(id);
            let parent = GroundParent::Journey { id, registered: registered.as_deref() };
            journey_workspace::plan_journey_ground(input.slug, parent, input.mirror_home, input.user_home)
        }
        None => {
            let siblings: Vec<PathBuf> = input
                .roots
                .iter()
                .filter_map(|node| node.get("projectPath").and_then(Value::as_str))
                .filter_map(|raw| crate::registered_project_path(raw, input.user_home))
                .collect();
            journey_workspace::plan_journey_ground(input.slug, GroundParent::Root { siblings: &siblings }, input.mirror_home, input.user_home)
        }
    }
}

fn planned_folder(input: &GroundInput<'_>) -> Result<PathBuf, String> {
    let plan = planned_plan(input)?;
    match plan.existing {
        GroundExisting::Nothing | GroundExisting::EmptyFolder => Ok(plan.path),
        GroundExisting::FolderWithFiles => Err(format!(
            "{} already holds files. Choose it as the Journey's folder, or give the Journey another id.",
            plan.path.display()
        )),
        GroundExisting::Link => Err(format!("{} is a link, and a Journey's folder is not made through a link.", plan.path.display())),
        GroundExisting::NotAFolder => Err(format!("{} is not a folder.", plan.path.display())),
    }
}

/// Where the folder in a preview came from.
#[derive(Debug, PartialEq, Clone, Copy)]
pub(crate) enum GroundSource {
    Planned(GroundRule),
    Chosen,
}

impl GroundSource {
    pub(crate) fn label(self) -> &'static str {
        match self {
            GroundSource::Planned(GroundRule::InsideParent) => "inside_parent",
            GroundSource::Planned(GroundRule::SharedRoot) => "shared_root",
            GroundSource::Planned(GroundRule::DefaultRoot) => "default_root",
            GroundSource::Chosen => "chosen",
        }
    }
}

pub(crate) fn existing_label(existing: GroundExisting) -> &'static str {
    match existing {
        GroundExisting::Nothing => "nothing",
        GroundExisting::EmptyFolder => "empty_folder",
        GroundExisting::FolderWithFiles => "folder_with_files",
        GroundExisting::NotAFolder => "not_a_folder",
        GroundExisting::Link => "link",
    }
}

/// What `make_ground` would do, said before it does anything.
#[derive(Debug, PartialEq)]
pub(crate) struct GroundPreview {
    pub folder: PathBuf,
    pub source: GroundSource,
    pub existing: GroundExisting,
    /// The starting files the folder lacks, as paths inside it.
    pub would_add: Vec<String>,
    /// The starting files already there, which stay as they are.
    pub already_there: Vec<String>,
}

/// CV-017.DS-001.US-1: the folder the create path would use, and which starting files it would add.
/// Reads the disk and writes nothing, so the form can show it as the person types.
pub(crate) fn preview_ground(input: &GroundInput<'_>) -> Result<GroundPreview, String> {
    let (folder, source, existing) = match input.folder {
        Some(chosen) => {
            let folder = journey_workspace::chosen_folder(chosen, input.mirror_home)?;
            let existing = journey_workspace::existing_at(&folder)?;
            (folder, GroundSource::Chosen, existing)
        }
        None => {
            let plan = planned_plan(input)?;
            (plan.path, GroundSource::Planned(plan.rule), plan.existing)
        }
    };
    let mut would_add = Vec::new();
    let mut already_there = Vec::new();
    for (relative, _) in starting_files("", "", "") {
        let exists = matches!(existing, GroundExisting::FolderWithFiles) && fs::symlink_metadata(folder.join(relative)).is_ok();
        let usable = matches!(existing, GroundExisting::Nothing | GroundExisting::EmptyFolder | GroundExisting::FolderWithFiles);
        if exists {
            already_there.push(relative.to_string());
        } else if usable {
            would_add.push(relative.to_string());
        }
    }
    Ok(GroundPreview { folder, source, existing, would_add, already_there })
}

/// The create path's first step: plan the folder (or take the one the person chose) and make the
/// ground in it.
pub(crate) fn make_ground(input: &GroundInput<'_>) -> Result<GroundCreated, String> {
    let folder = match input.folder {
        Some(chosen) => journey_workspace::chosen_folder(chosen, input.mirror_home)?,
        None => planned_folder(input)?,
    };
    create_ground(&folder, &starting_files(input.name, input.description, input.date))
}

#[cfg(test)]
mod tests {
    use super::*;
    use serde_json::json;
    use std::fs;
    use std::path::{Path, PathBuf};

    const DATE: &str = "2026-11-29";

    fn scratch(label: &str) -> PathBuf {
        let dir = std::env::temp_dir().join(format!("cv017-{label}-{}-{}", std::process::id(), std::time::SystemTime::now().duration_since(std::time::UNIX_EPOCH).unwrap().as_nanos()));
        fs::create_dir_all(&dir).unwrap();
        crate::platform::canonicalize(&dir).unwrap()
    }

    fn tree_of(root: &Path) -> Vec<PathBuf> {
        fn walk(dir: &Path, found: &mut Vec<PathBuf>) {
            if let Ok(entries) = fs::read_dir(dir) {
                for entry in entries.flatten() {
                    found.push(entry.path());
                    if entry.file_type().map(|kind| kind.is_dir()).unwrap_or(false) {
                        walk(&entry.path(), found);
                    }
                }
            }
        }
        let mut found = Vec::new();
        walk(root, &mut found);
        found.sort();
        found
    }

    const FIVE: [&str; 5] = ["project/readme.md", "project/history.md", "process/agreements.md", "product/readme.md", "product/decisions.md"];

    #[test]
    fn the_five_files_have_one_tested_text() {
        let files = starting_files("The Garden", "Vegetables and herbs.", DATE);
        assert_eq!(files.iter().map(|(path, _)| *path).collect::<Vec<_>>(), FIVE);
        assert_eq!(
            files[0].1,
            "# The Garden\n\n## Purpose\n\nVegetables and herbs.\n\n## Stage\n\nNot set yet.\n\n## Next steps\n\n- None yet.\n\n## Paths\n\n- `project/`: what the Journey is and where it stands.\n- `process/`: how the work is done here.\n- `product/`: what the work makes and decides.\n"
        );
        assert_eq!(files[1].1, "# History\n\n- 2026-11-29: The Journey started.\n");
        assert_eq!(files[2].1, "# Agreements\n\nOne line for each standing rule: the rule, the date it was set and why.\n");
        assert_eq!(files[3].1, "# Product\n\nOne line for each piece of work and each finding: where it is and what it says.\n");
        assert_eq!(files[4].1, "# Decisions\n\nOne line for each decision: the decision, the date and why.\n");
    }

    #[test]
    fn a_journey_without_a_description_says_so_in_its_purpose() {
        let files = starting_files("The Garden", "  \n", DATE);
        assert!(files[0].1.contains("## Purpose\n\nNot written yet. Say in a sentence what this Journey is for.\n"), "{}", files[0].1);
    }

    #[test]
    fn nothing_but_the_name_the_description_and_the_date_enters_the_files() {
        let one = starting_files("NAME-ONE", "TEXT-ONE", DATE);
        let two = starting_files("NAME-TWO", "TEXT-TWO", "2030-01-01");
        for ((_, first), (_, second)) in one.iter().zip(two.iter()) {
            let masked = first.replace("NAME-ONE", "NAME-TWO").replace("TEXT-ONE", "TEXT-TWO").replace(DATE, "2030-01-01");
            assert_eq!(masked, *second);
        }
    }

    #[test]
    fn a_folder_where_nothing_exists_gets_the_folders_and_the_five_files() {
        let root = scratch("create");
        let folder = root.join("Journeys").join("garden");
        let files = starting_files("The Garden", "Vegetables.", DATE);
        let made = create_ground(&folder, &files).unwrap();

        assert_eq!(made.folder, folder);
        for (path, text) in &files {
            assert_eq!(fs::read_to_string(folder.join(path)).unwrap(), *text);
        }
        let created: Vec<_> = made.created.iter().map(|p| p.strip_prefix(&folder).unwrap().to_string_lossy().replace('\\', "/")).collect();
        assert_eq!(created, FIVE);
        assert!(made.left_alone.is_empty());
        assert_eq!(made.folders_created, vec![root.join("Journeys"), folder.clone(), folder.join("project"), folder.join("process"), folder.join("product")]);
    }

    #[test]
    fn in_a_folder_that_holds_some_of_the_files_only_the_missing_ones_are_made() {
        let root = scratch("partial");
        let folder = root.join("garden");
        fs::create_dir_all(folder.join("project")).unwrap();
        fs::write(folder.join("project/readme.md"), "my own readme\n").unwrap();
        fs::write(folder.join("notes.txt"), "kept\n").unwrap();

        let made = create_ground(&folder, &starting_files("The Garden", "Vegetables.", DATE)).unwrap();

        assert_eq!(fs::read_to_string(folder.join("project/readme.md")).unwrap(), "my own readme\n");
        assert_eq!(fs::read_to_string(folder.join("notes.txt")).unwrap(), "kept\n");
        assert_eq!(made.left_alone, vec![folder.join("project/readme.md")]);
        assert_eq!(made.created.len(), 4);
        assert!(made.created.iter().all(|path| path.is_file()));
        assert!(!made.folders_created.contains(&folder) && !made.folders_created.contains(&folder.join("project")));
    }

    #[test]
    fn a_second_run_changes_nothing() {
        let root = scratch("twice");
        let folder = root.join("garden");
        let files = starting_files("The Garden", "Vegetables.", DATE);
        create_ground(&folder, &files).unwrap();
        let before = tree_of(&root);
        let again = create_ground(&folder, &starting_files("Another name", "Another text.", "2031-02-02")).unwrap();
        assert!(again.created.is_empty() && again.folders_created.is_empty());
        assert_eq!(again.left_alone.len(), 5);
        assert_eq!(tree_of(&root), before);
        assert_eq!(fs::read_to_string(folder.join("project/history.md")).unwrap(), files[1].1);
    }

    #[test]
    fn something_that_is_not_a_folder_where_a_folder_goes_makes_nothing() {
        let root = scratch("not-a-folder");
        let files = starting_files("The Garden", "Vegetables.", DATE);

        let planned = root.join("garden");
        fs::write(&planned, "a file").unwrap();
        let before = tree_of(&root);
        let refused = create_ground(&planned, &files).unwrap_err();
        assert!(refused.contains(&planned.display().to_string()), "{refused}");
        assert_eq!(tree_of(&root), before);

        // One of the three folders the command would make is a file.
        let other = root.join("other");
        fs::create_dir_all(&other).unwrap();
        fs::write(other.join("process"), "a file").unwrap();
        let before = tree_of(&root);
        let refused = create_ground(&other, &files).unwrap_err();
        assert!(refused.contains("process"), "{refused}");
        assert_eq!(tree_of(&root), before, "nothing is made when one level is refused");
    }

    #[cfg(unix)]
    #[test]
    fn a_link_at_the_folder_or_at_a_level_makes_nothing() {
        let root = scratch("links");
        let elsewhere = root.join("elsewhere");
        fs::create_dir_all(&elsewhere).unwrap();
        let files = starting_files("The Garden", "Vegetables.", DATE);

        let planned = root.join("garden");
        std::os::unix::fs::symlink(&elsewhere, &planned).unwrap();
        assert!(create_ground(&planned, &files).unwrap_err().contains("link"));
        assert!(tree_of(&elsewhere).is_empty(), "nothing was made through the link");

        let other = root.join("other");
        fs::create_dir_all(&other).unwrap();
        std::os::unix::fs::symlink(&elsewhere, other.join("product")).unwrap();
        assert!(create_ground(&other, &files).unwrap_err().contains("product"));
        assert!(tree_of(&elsewhere).is_empty());
        assert!(!other.join("project").exists(), "nothing is made when one level is refused");

        // A link standing where a file goes is left alone, not written through.
        let third = root.join("third");
        fs::create_dir_all(third.join("project")).unwrap();
        let outside = root.join("outside.md");
        fs::write(&outside, "outside").unwrap();
        std::os::unix::fs::symlink(&outside, third.join("project/readme.md")).unwrap();
        let made = create_ground(&third, &files).unwrap();
        assert_eq!(fs::read_to_string(&outside).unwrap(), "outside");
        assert!(made.left_alone.contains(&third.join("project/readme.md")));
    }

    #[test]
    fn the_folder_of_a_new_journey_is_planned_from_the_registry_and_made() {
        let root = scratch("registry");
        let user_home = root.join("home");
        let mirror_home = root.join("mirror-home");
        let house = user_home.join("Work/house");
        fs::create_dir_all(&house).unwrap();
        fs::create_dir_all(&mirror_home).unwrap();
        let roots = json!([{ "id": "house", "projectPath": house.to_string_lossy(), "children": [] }]);
        let input = GroundInput {
            slug: "garden", name: "The Garden", description: "Vegetables.", parent_id: Some("house"),
            folder: None, roots: roots.as_array().unwrap(), mirror_home: &mirror_home, user_home: &user_home, date: DATE,
        };
        let made = make_ground(&input).unwrap();
        assert_eq!(made.folder, house.join("garden"));
        assert!(house.join("garden/project/readme.md").is_file());
    }

    #[test]
    fn a_root_journey_follows_the_folder_the_other_roots_share() {
        let root = scratch("registry-root");
        let user_home = root.join("home");
        let mirror_home = root.join("mirror-home");
        let shared = user_home.join("Work");
        fs::create_dir_all(&mirror_home).unwrap();
        fs::create_dir_all(shared.join("book")).unwrap();
        let roots = json!([
            { "id": "book", "projectPath": shared.join("book").to_string_lossy(), "children": [] },
            { "id": "course", "projectPath": shared.join("course").to_string_lossy(), "children": [] },
            { "id": "loose", "children": [] }
        ]);
        let input = GroundInput {
            slug: "garden", name: "The Garden", description: "", parent_id: None,
            folder: None, roots: roots.as_array().unwrap(), mirror_home: &mirror_home, user_home: &user_home, date: DATE,
        };
        assert_eq!(make_ground(&input).unwrap().folder, shared.join("garden"));

        let alone = GroundInput { slug: "second", roots: &[], ..input };
        assert_eq!(make_ground(&alone).unwrap().folder, user_home.join("Mirror Journeys/second"));
    }

    #[test]
    fn a_planned_folder_that_already_holds_files_is_not_used_unless_the_person_chose_it() {
        let root = scratch("holds");
        let user_home = root.join("home");
        let mirror_home = root.join("mirror-home");
        fs::create_dir_all(&mirror_home).unwrap();
        let taken = user_home.join("Mirror Journeys/garden");
        fs::create_dir_all(&taken).unwrap();
        fs::write(taken.join("mine.md"), "mine").unwrap();

        let input = GroundInput {
            slug: "garden", name: "The Garden", description: "", parent_id: None,
            folder: None, roots: &[], mirror_home: &mirror_home, user_home: &user_home, date: DATE,
        };
        let refused = make_ground(&input).unwrap_err();
        assert!(refused.contains("already holds files") && refused.contains(&taken.display().to_string()), "{refused}");
        assert!(!taken.join("project").exists());

        let chosen = GroundInput { folder: Some(taken.as_path()), ..input };
        let made = make_ground(&chosen).unwrap();
        assert_eq!(made.folder, taken);
        assert_eq!(fs::read_to_string(taken.join("mine.md")).unwrap(), "mine");
        assert_eq!(made.created.len(), 5);
    }

    #[test]
    fn a_chosen_folder_must_exist_and_stay_outside_the_mirror_home() {
        let root = scratch("chosen");
        let user_home = root.join("home");
        let mirror_home = root.join("mirror-home");
        fs::create_dir_all(mirror_home.join("identity")).unwrap();
        fs::create_dir_all(&user_home).unwrap();
        let ask = |folder: &Path| {
            make_ground(&GroundInput {
                slug: "garden", name: "The Garden", description: "", parent_id: None,
                folder: Some(folder), roots: &[], mirror_home: &mirror_home, user_home: &user_home, date: DATE,
            })
        };
        assert!(ask(&user_home.join("gone")).unwrap_err().contains("does not exist"));
        assert!(ask(&mirror_home.join("identity")).unwrap_err().contains("Mirror home"));
        assert!(ask(Path::new("relative/folder")).unwrap_err().contains("absolute"));
        assert!(!mirror_home.join("identity/project").exists());
    }

    // CV-017.DS-001.US-1: what the form says before anything is made.

    fn input_in<'a>(user_home: &'a Path, mirror_home: &'a Path, roots: &'a [serde_json::Value]) -> GroundInput<'a> {
        GroundInput {
            slug: "garden", name: "The Garden", description: "", parent_id: None,
            folder: None, roots, mirror_home, user_home, date: DATE,
        }
    }

    #[test]
    fn a_preview_names_the_planned_folder_and_the_five_files_it_would_add_and_makes_nothing() {
        let root = scratch("preview-plan");
        let user_home = root.join("home");
        let mirror_home = root.join("mirror-home");
        fs::create_dir_all(&user_home).unwrap();
        let before = tree_of(&root);
        let preview = preview_ground(&input_in(&user_home, &mirror_home, &[])).unwrap();
        assert_eq!(preview.folder, user_home.join("Mirror Journeys/garden"));
        assert_eq!(preview.source, GroundSource::Planned(GroundRule::DefaultRoot));
        assert_eq!(preview.existing, GroundExisting::Nothing);
        assert_eq!(preview.would_add, FIVE);
        assert!(preview.already_there.is_empty());
        assert_eq!(tree_of(&root), before, "a preview never makes a folder");
    }

    #[test]
    fn a_preview_says_a_planned_folder_exists_and_is_not_an_error() {
        let root = scratch("preview-exists");
        let user_home = root.join("home");
        let mirror_home = root.join("mirror-home");
        let taken = user_home.join("Mirror Journeys/garden");
        fs::create_dir_all(taken.join("project")).unwrap();
        fs::write(taken.join("project/readme.md"), "mine").unwrap();
        let preview = preview_ground(&input_in(&user_home, &mirror_home, &[])).unwrap();
        assert_eq!(preview.existing, GroundExisting::FolderWithFiles);
        assert_eq!(preview.already_there, vec!["project/readme.md".to_string()]);
        assert_eq!(preview.would_add.len(), 4);
    }

    #[test]
    fn a_preview_of_a_chosen_folder_names_what_will_be_added_and_what_stays() {
        let root = scratch("preview-chosen");
        let user_home = root.join("home");
        let mirror_home = root.join("mirror-home");
        let chosen = root.join("chosen");
        fs::create_dir_all(chosen.join("process")).unwrap();
        fs::write(chosen.join("process/agreements.md"), "mine").unwrap();
        fs::write(chosen.join("notes.md"), "mine").unwrap();
        let input = GroundInput { folder: Some(chosen.as_path()), ..input_in(&user_home, &mirror_home, &[]) };
        let before = tree_of(&root);
        let preview = preview_ground(&input).unwrap();
        assert_eq!(preview.folder, chosen);
        assert_eq!(preview.source, GroundSource::Chosen);
        assert_eq!(preview.already_there, vec!["process/agreements.md".to_string()]);
        assert_eq!(preview.would_add, vec!["project/readme.md", "project/history.md", "product/readme.md", "product/decisions.md"]);
        assert_eq!(tree_of(&root), before);
    }

    #[test]
    fn a_preview_of_a_folder_that_cannot_be_used_is_refused_in_the_commands_words() {
        let root = scratch("preview-refused");
        let user_home = root.join("home");
        let mirror_home = root.join("mirror-home");
        fs::create_dir_all(&user_home).unwrap();
        let gone = root.join("gone");
        let input = GroundInput { folder: Some(gone.as_path()), ..input_in(&user_home, &mirror_home, &[]) };
        assert!(preview_ground(&input).unwrap_err().contains("does not exist"));
        let bad = GroundInput { slug: "a b", ..input_in(&user_home, &mirror_home, &[]) };
        assert!(preview_ground(&bad).is_err());
    }

    // CV-017.DS-001.US-2: a characterization, not a change. The Agentic Field lists a Journey's folder with
    // `list_journey_documentation_at`; this pins that it shows the ground the command makes.
    #[test]
    fn the_agentic_field_lists_the_three_folders_and_the_five_files_of_a_new_ground() {
        let root = scratch("field");
        let folder = root.join("garden");
        create_ground(&folder, &starting_files("The Garden", "Vegetables.", DATE)).unwrap();

        let top = crate::list_journey_documentation_at(&folder, None).unwrap();
        assert_eq!(top.status, "ready");
        assert_eq!(top.items.iter().map(|node| node.name.as_str()).collect::<Vec<_>>(), vec!["process", "product", "project"]);

        let mut listed = Vec::new();
        for level in ["project", "process", "product"] {
            let inside = crate::list_journey_documentation_at(&folder, Some(level)).unwrap();
            for node in &inside.items {
                assert_eq!(node.kind, "file", "{}", node.relative_path);
                assert_eq!(node.preview_kind, "markdown", "{} opens in the viewer", node.relative_path);
                listed.push(node.relative_path.clone());
            }
        }
        listed.sort();
        let mut want: Vec<String> = FIVE.iter().map(|path| path.to_string()).collect();
        want.sort();
        assert_eq!(listed, want);
    }
}
