//! CV-017.DS-001.TS-2: the ground of a new Journey, made before the Journey is registered.
//!
//! The embedded Core registers only a folder that exists, so the app makes the Journey's folder first,
//! empty, and the Core is asked after. Only when the Core accepts the Journey does the folder get the
//! project, process and product folders and the five starting files; when it refuses, the folder the
//! app made is removed again, and `remove_dir` takes away only an empty one. Only the name, the
//! description and the date enter the files. Nothing is ever overwritten: a file that is there is
//! left alone and said so.

use crate::journey_workspace::{self, GroundExisting, GroundParent, GroundPlan, GroundRule};
use serde_json::Value;
use std::fs;
use std::io::Write;
use std::path::{Path, PathBuf};
use std::sync::Mutex;

/// The three folders of the triad. Their names are English in every language, because the app
/// reads them by name.
const LEVELS: [&str; 3] = ["project", "process", "product"];

const NO_DESCRIPTION: &str = "Not written yet. Say in a sentence what this Journey is for.";
const NO_DESCRIPTION_PT: &str = "Ainda não escrito. Diga numa frase para que serve esta Journey.";

/// CV-017.DS-003.TS-3: the languages the app has starting files of its own in, written by hand. A
/// Journey in any other language gets the English files; its briefing's Language section names the
/// language for the agent. The file and folder names stay English in every language.
#[derive(Clone, Copy, Debug, PartialEq)]
pub(crate) enum TextLanguage {
    English,
    BrazilianPortuguese,
}

impl TextLanguage {
    /// The texts for a Journey's language code, as the renderer names it (`pt-BR`); English otherwise.
    pub(crate) fn of(code: Option<&str>) -> Self {
        match code {
            Some("pt-BR") => Self::BrazilianPortuguese,
            _ => Self::English,
        }
    }
}

/// The five starting files in English. The preview reads only their paths, which every language shares.
pub(crate) fn starting_files(name: &str, description: &str, date: &str) -> Vec<(&'static str, String)> {
    starting_files_in(TextLanguage::English, name, description, date)
}

/// The five starting files and their text in a language, as paths inside the Journey's folder.
pub(crate) fn starting_files_in(language: TextLanguage, name: &str, description: &str, date: &str) -> Vec<(&'static str, String)> {
    match language {
        TextLanguage::English => english_files(name, description, date),
        TextLanguage::BrazilianPortuguese => portuguese_files(name, description, date),
    }
}

fn purpose_or<'a>(description: &'a str, missing: &'a str) -> &'a str {
    match description.trim() {
        "" => missing,
        text => text,
    }
}

fn portuguese_files(name: &str, description: &str, date: &str) -> Vec<(&'static str, String)> {
    let purpose = purpose_or(description, NO_DESCRIPTION_PT);
    vec![
        (
            "project/readme.md",
            format!(
                "# {name}\n\n## Propósito\n\n{purpose}\n\n## Etapa\n\nAinda não definida.\n\n## Próximos passos\n\n- Nenhum ainda.\n\n## Caminhos\n\n- `project/`: o que é a Journey e onde ela está.\n- `process/`: como o trabalho é feito aqui.\n- `product/`: o que o trabalho produz e decide.\n"
            ),
        ),
        ("project/history.md", format!("# Histórico\n\n- {date}: A Journey começou.\n")),
        ("process/agreements.md", "# Acordos\n\nUma linha para cada regra vigente: a regra, a data em que foi definida e por quê.\n".to_string()),
        ("product/readme.md", "# Produto\n\nUma linha para cada trabalho e cada descoberta: onde está e o que diz.\n".to_string()),
        ("product/decisions.md", "# Decisões\n\nUma linha para cada decisão: a decisão, a data e por quê.\n".to_string()),
    ]
}

fn english_files(name: &str, description: &str, date: &str) -> Vec<(&'static str, String)> {
    let purpose = purpose_or(description, NO_DESCRIPTION);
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

/// What is on the disk at the three levels a ground touches, read before anything is made.
struct Checked {
    /// The folders missing above the Journey's own, the shallowest first: its parent, and the
    /// parent's when that is missing too inside `within`.
    bases_missing: Vec<PathBuf>,
    folder_exists: bool,
    levels_missing: Vec<PathBuf>,
}

/// The folders that would have to be made above the Journey's, the shallowest first. One missing
/// level is made anywhere, as it always was. More than one only inside `within`, the app's own folder
/// for Journeys (`~/Mirror Journeys`), where a turn already makes `~/Mirror Journeys/<journey>` on
/// first use; elsewhere a missing level above that is a path the person did not ask for, and stays
/// refused (#42).
fn bases_missing(base: &Path, within: Option<&Path>) -> Result<Vec<PathBuf>, String> {
    if level_state(base)? {
        return Ok(Vec::new());
    }
    let mut missing = vec![base.to_path_buf()];
    loop {
        let below = missing.last().expect("one folder at least").clone();
        let above = below.parent().ok_or_else(|| format!("{} has no parent folder.", below.display()))?;
        if level_state(above)? {
            break;
        }
        if !within.is_some_and(|root| above.starts_with(root)) {
            return Err(format!("{} does not exist, so {} cannot be made in it.", above.display(), below.display()));
        }
        missing.push(above.to_path_buf());
    }
    missing.reverse();
    Ok(missing)
}

/// Every level is checked before the first is made, so a refusal leaves the disk as it was.
fn check_ground(folder: &Path, within: Option<&Path>) -> Result<Checked, String> {
    let base = folder.parent().ok_or_else(|| format!("{} has no parent folder.", folder.display()))?.to_path_buf();
    let bases_missing = bases_missing(&base, within)?;
    let folder_exists = bases_missing.is_empty() && level_state(folder)?;
    let mut levels_missing = Vec::new();
    for level in LEVELS {
        let path = folder.join(level);
        if !(folder_exists && level_state(&path)?) {
            levels_missing.push(path);
        }
    }
    Ok(Checked { bases_missing, folder_exists, levels_missing })
}

fn make_folder(path: &Path, made: &mut Vec<PathBuf>) -> Result<(), String> {
    fs::create_dir(path).map_err(|error| format!("Could not create {}: {error}", path.display()))?;
    made.push(path.to_path_buf());
    Ok(())
}

/// The first step of a create: make the Journey's folder, and nothing in it. The Core registers only
/// a folder that exists, so the folder has to be there first; the levels and the starting files wait
/// until the Core has accepted the Journey, so that a refusal has only an empty folder to undo.
/// Returns the folders this call made, the shallowest first: the ones above the Journey's that were
/// missing, then the Journey's own.
pub(crate) fn prepare_ground(folder: &Path) -> Result<Vec<PathBuf>, String> {
    prepare_ground_within(folder, None)
}

/// `prepare_ground`, allowed to make more than one missing level above the Journey's folder inside
/// `within` (see `bases_missing`).
pub(crate) fn prepare_ground_within(folder: &Path, within: Option<&Path>) -> Result<Vec<PathBuf>, String> {
    let checked = check_ground(folder, within)?;
    let mut made = Vec::new();
    for base in &checked.bases_missing {
        make_folder(base, &mut made)?;
    }
    if !checked.folder_exists {
        make_folder(folder, &mut made)?;
    }
    Ok(made)
}

/// Make the levels and the files that are missing in `folder`. Never overwrites: a file that is
/// there is left alone and said so.
pub(crate) fn create_ground(folder: &Path, files: &[(&'static str, String)]) -> Result<GroundCreated, String> {
    let checked = check_ground(folder, None)?;
    let mut folders_created = Vec::new();
    for base in &checked.bases_missing {
        make_folder(base, &mut folders_created)?;
    }
    if !checked.folder_exists {
        make_folder(folder, &mut folders_created)?;
    }
    for path in &checked.levels_missing {
        make_folder(path, &mut folders_created)?;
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

/// Undo a prepare: remove, deepest first, the folders it made. `remove_dir` removes only an empty
/// folder, so nothing with content in it can be lost; whatever cannot be removed is returned, in the
/// order it was made, so the surface can say where it stayed.
pub(crate) fn release_ground(made: &[PathBuf]) -> Vec<PathBuf> {
    let mut kept = Vec::new();
    for path in made.iter().rev() {
        match fs::symlink_metadata(path) {
            Err(error) if error.kind() == std::io::ErrorKind::NotFound => {}
            Ok(metadata) if metadata.is_dir() && !metadata.file_type().is_symlink() => {
                if fs::remove_dir(path).is_err() {
                    kept.push(path.clone());
                }
            }
            _ => kept.push(path.clone()),
        }
    }
    kept.reverse();
    kept
}

/// What each prepare made, kept here and not in the renderer: a refusal removes only what this
/// process recorded, never a path the surface names.
static PREPARED: Mutex<Vec<(PathBuf, Vec<PathBuf>)>> = Mutex::new(Vec::new());

pub(crate) fn remember_prepared(folder: &Path, made: Vec<PathBuf>) {
    let mut prepared = PREPARED.lock().unwrap_or_else(|poisoned| poisoned.into_inner());
    prepared.retain(|(key, _)| key != folder);
    prepared.push((folder.to_path_buf(), made));
}

fn take_prepared(folder: &Path) -> Option<Vec<PathBuf>> {
    let mut prepared = PREPARED.lock().unwrap_or_else(|poisoned| poisoned.into_inner());
    prepared.iter().position(|(key, _)| key == folder).map(|index| prepared.remove(index).1)
}

pub(crate) fn forget_prepared(folder: &Path) -> Vec<PathBuf> {
    take_prepared(folder).unwrap_or_default()
}

/// Whether the Core accepted the Journey the folder was prepared for.
#[derive(Clone, Copy, Debug, PartialEq)]
pub(crate) enum Outcome {
    Registered,
    Refused,
}

/// What settling a prepared folder did.
#[derive(Debug, PartialEq, Default)]
pub(crate) struct Settled {
    pub folders_created: Vec<PathBuf>,
    pub created: Vec<PathBuf>,
    pub left_alone: Vec<PathBuf>,
    /// Folders a refusal could not remove because something is in them.
    pub kept: Vec<PathBuf>,
}

/// The last step of a create. A registered Journey gets its levels and its five files; a refused one
/// gets back the folders the prepare made, and a folder that already had content stays as it is.
pub(crate) fn settle_ground(folder: &Path, outcome: Outcome, files: &[(&'static str, String)]) -> Result<Settled, String> {
    let prepared = take_prepared(folder);
    match outcome {
        Outcome::Refused => Ok(Settled { kept: release_ground(&prepared.unwrap_or_default()), ..Settled::default() }),
        Outcome::Registered => {
            // Only a folder this run prepared is filled: the surface cannot name a path to fill.
            let prepared = prepared.ok_or_else(|| format!("{} was not prepared, so no starting files were made in it.", folder.display()))?;
            let made = create_ground(folder, files)?;
            let mut folders_created = prepared;
            folders_created.extend(made.folders_created);
            Ok(Settled { folders_created, created: made.created, left_alone: made.left_alone, kept: Vec::new() })
        }
    }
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

/// What a create would do, said before it does anything.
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

/// The folder a create made ready, and the folders it had to make for it.
#[derive(Debug, PartialEq)]
pub(crate) struct Prepared {
    pub folder: PathBuf,
    pub folders_created: Vec<PathBuf>,
}

/// The create path's first step: plan the folder (or take the one the person chose) and make it,
/// empty. What it made is remembered for the settlement.
pub(crate) fn prepare_from_input(input: &GroundInput<'_>) -> Result<Prepared, String> {
    let folder = match input.folder {
        Some(chosen) => journey_workspace::chosen_folder(chosen, input.mirror_home)?,
        None => planned_folder(input)?,
    };
    let journeys_folder = input.user_home.join(journey_workspace::NEUTRAL_FOLDER);
    let folders_created = prepare_ground_within(&folder, Some(&journeys_folder))?;
    remember_prepared(&folder, folders_created.clone());
    Ok(Prepared { folder, folders_created })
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

    // CV-017.DS-003.TS-3: the five files written by hand in Brazilian Portuguese, the plan's appendix as the
    // Navigator approved it on 2026-11-30. A change to the words is a change here.
    #[test]
    fn the_five_files_in_brazilian_portuguese_have_one_tested_text() {
        let files = starting_files_in(TextLanguage::BrazilianPortuguese, "Diário de leitura", "Livros do curso.", DATE);
        assert_eq!(files.iter().map(|(path, _)| *path).collect::<Vec<_>>(), FIVE);
        assert_eq!(
            files[0].1,
            "# Diário de leitura\n\n## Propósito\n\nLivros do curso.\n\n## Etapa\n\nAinda não definida.\n\n## Próximos passos\n\n- Nenhum ainda.\n\n## Caminhos\n\n- `project/`: o que é a Journey e onde ela está.\n- `process/`: como o trabalho é feito aqui.\n- `product/`: o que o trabalho produz e decide.\n"
        );
        assert_eq!(files[1].1, "# Histórico\n\n- 2026-11-29: A Journey começou.\n");
        assert_eq!(files[2].1, "# Acordos\n\nUma linha para cada regra vigente: a regra, a data em que foi definida e por quê.\n");
        assert_eq!(files[3].1, "# Produto\n\nUma linha para cada trabalho e cada descoberta: onde está e o que diz.\n");
        assert_eq!(files[4].1, "# Decisões\n\nUma linha para cada decisão: a decisão, a data e por quê.\n");
    }

    #[test]
    fn a_journey_in_brazilian_portuguese_without_a_description_says_so_in_portuguese() {
        let files = starting_files_in(TextLanguage::BrazilianPortuguese, "Diário", " ", DATE);
        assert!(files[0].1.contains("## Propósito\n\nAinda não escrito. Diga numa frase para que serve esta Journey.\n"), "{}", files[0].1);
    }

    #[test]
    fn nothing_but_the_name_the_description_and_the_date_enters_the_portuguese_files() {
        let one = starting_files_in(TextLanguage::BrazilianPortuguese, "NAME-ONE", "TEXT-ONE", DATE);
        let two = starting_files_in(TextLanguage::BrazilianPortuguese, "NAME-TWO", "TEXT-TWO", "2030-01-01");
        for ((_, first), (_, second)) in one.iter().zip(two.iter()) {
            let masked = first.replace("NAME-ONE", "NAME-TWO").replace("TEXT-ONE", "TEXT-TWO").replace(DATE, "2030-01-01");
            assert_eq!(masked, *second);
        }
    }

    #[test]
    fn only_brazilian_portuguese_has_starting_files_of_its_own() {
        assert_eq!(TextLanguage::of(Some("pt-BR")), TextLanguage::BrazilianPortuguese);
        for code in [None, Some("en"), Some("es"), Some("pt"), Some("PT-BR"), Some("")] {
            assert_eq!(TextLanguage::of(code), TextLanguage::English, "{code:?}");
        }
        assert_eq!(starting_files_in(TextLanguage::English, "The Garden", "Vegetables.", DATE), starting_files("The Garden", "Vegetables.", DATE));
    }

    #[test]
    fn a_registered_journey_in_brazilian_portuguese_gets_its_files_as_they_were_composed() {
        let root = scratch("registered-pt");
        let folder = root.join("Jornadas").join("diario");
        let files = starting_files_in(TextLanguage::BrazilianPortuguese, "Diário de leitura", "Livros do curso.", DATE);
        let made = prepare_ground(&folder).unwrap();
        remember_prepared(&folder, made);

        settle_ground(&folder, Outcome::Registered, &files).unwrap();

        for (path, text) in &files {
            let mut written = folder.clone();
            for part in path.split('/') {
                written = written.join(part);
            }
            assert_eq!(fs::read_to_string(&written).unwrap(), *text, "{path}");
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

    // The Navigator's validation of 2026-11-30: a Journey the Core refuses must leave nothing on disk.
    // The folder is made first because the Core registers only a folder that exists, but the levels and
    // the five files wait for the registration, so what a refusal has to undo is an empty folder.

    #[test]
    fn preparing_a_folder_where_nothing_exists_makes_only_that_folder() {
        let root = scratch("prepare");
        let folder = root.join("Journeys").join("garden");
        let made = prepare_ground(&folder).unwrap();

        assert_eq!(made, vec![root.join("Journeys"), folder.clone()]);
        assert_eq!(tree_of(&root), vec![root.join("Journeys"), folder.clone()], "no level and no file yet");
    }

    #[test]
    fn preparing_a_folder_that_exists_makes_nothing() {
        let root = scratch("prepare-existing");
        let folder = root.join("garden");
        fs::create_dir_all(folder.join("project")).unwrap();
        fs::write(folder.join("project/readme.md"), "my own readme\n").unwrap();
        let before = tree_of(&root);

        assert!(prepare_ground(&folder).unwrap().is_empty());
        assert_eq!(tree_of(&root), before);
    }

    #[test]
    fn preparing_refuses_a_file_a_link_or_a_blocked_level_before_making_anything() {
        let root = scratch("prepare-refused");
        let planned = root.join("garden");
        fs::write(&planned, "a file").unwrap();
        let before = tree_of(&root);
        assert!(prepare_ground(&planned).unwrap_err().contains(&planned.display().to_string()));
        assert_eq!(tree_of(&root), before);

        let other = root.join("other");
        fs::create_dir_all(&other).unwrap();
        fs::write(other.join("process"), "a file").unwrap();
        let before = tree_of(&root);
        assert!(prepare_ground(&other).unwrap_err().contains("process"));
        assert_eq!(tree_of(&root), before, "the registration is not attempted on a folder whose levels cannot be made");
    }

    #[cfg(unix)]
    #[test]
    fn preparing_refuses_a_link_where_the_folder_goes() {
        let root = scratch("prepare-link");
        let elsewhere = root.join("elsewhere");
        fs::create_dir_all(&elsewhere).unwrap();
        let planned = root.join("garden");
        std::os::unix::fs::symlink(&elsewhere, &planned).unwrap();
        assert!(prepare_ground(&planned).unwrap_err().contains("link"));
        assert!(tree_of(&elsewhere).is_empty());
    }

    #[test]
    fn a_refused_registration_leaves_the_disk_as_it_was() {
        let root = scratch("refused");
        let folder = root.join("Journeys").join("garden");
        let before = tree_of(&root);
        let made = prepare_ground(&folder).unwrap();
        remember_prepared(&folder, made);

        let settled = settle_ground(&folder, Outcome::Refused, &starting_files("The Garden", "Vegetables.", DATE)).unwrap();

        assert_eq!(tree_of(&root), before, "the folder and the one above it, both made by the prepare, are gone");
        assert!(settled.created.is_empty() && settled.kept.is_empty());
    }

    #[test]
    fn a_refusal_never_removes_a_folder_that_was_there_before() {
        let root = scratch("refused-existing");
        let folder = root.join("garden");
        fs::create_dir_all(&folder).unwrap();
        let before = tree_of(&root);
        let made = prepare_ground(&folder).unwrap();
        remember_prepared(&folder, made);

        settle_ground(&folder, Outcome::Refused, &starting_files("The Garden", "Vegetables.", DATE)).unwrap();

        assert_eq!(tree_of(&root), before, "an empty folder the person already had stays");
    }

    #[test]
    fn a_folder_that_got_content_meanwhile_is_kept_and_said() {
        let root = scratch("refused-content");
        let folder = root.join("Journeys").join("garden");
        let made = prepare_ground(&folder).unwrap();
        remember_prepared(&folder, made);
        fs::write(folder.join("note.md"), "written after the folder was made\n").unwrap();

        let settled = settle_ground(&folder, Outcome::Refused, &starting_files("The Garden", "Vegetables.", DATE)).unwrap();

        assert_eq!(fs::read_to_string(folder.join("note.md")).unwrap(), "written after the folder was made\n");
        assert_eq!(settled.kept, vec![root.join("Journeys"), folder.clone()], "nothing with content is ever removed");
    }

    #[test]
    fn a_registered_journey_gets_the_levels_and_the_five_files() {
        let root = scratch("registered");
        let folder = root.join("Journeys").join("garden");
        let files = starting_files("The Garden", "Vegetables.", DATE);
        let made = prepare_ground(&folder).unwrap();
        remember_prepared(&folder, made);

        let settled = settle_ground(&folder, Outcome::Registered, &files).unwrap();

        for (path, text) in &files {
            assert_eq!(fs::read_to_string(folder.join(path)).unwrap(), *text);
        }
        let created: Vec<_> = settled.created.iter().map(|p| p.strip_prefix(&folder).unwrap().to_string_lossy().replace('\\', "/")).collect();
        assert_eq!(created, FIVE);
        assert_eq!(settled.folders_created, vec![root.join("Journeys"), folder.clone(), folder.join("project"), folder.join("process"), folder.join("product")]);
        assert!(settled.kept.is_empty());
    }

    #[test]
    fn a_folder_that_was_never_prepared_is_not_removed_by_a_refusal() {
        let root = scratch("never-prepared");
        let folder = root.join("garden");
        fs::create_dir_all(&folder).unwrap();
        let before = tree_of(&root);

        // Not recorded: another process, or a restart, took the memory away.
        let settled = settle_ground(&folder, Outcome::Refused, &starting_files("The Garden", "Vegetables.", DATE)).unwrap();

        assert_eq!(tree_of(&root), before);
        assert!(settled.kept.is_empty() && settled.created.is_empty());
    }

    #[test]
    fn a_folder_that_was_not_prepared_is_not_filled() {
        let root = scratch("not-prepared");
        let folder = root.join("garden");
        fs::create_dir_all(&folder).unwrap();
        let before = tree_of(&root);

        let refused = settle_ground(&folder, Outcome::Registered, &starting_files("The Garden", "", DATE)).unwrap_err();

        assert!(refused.contains("was not prepared"), "{refused}");
        assert_eq!(tree_of(&root), before);
    }

    #[test]
    fn what_a_prepare_made_is_remembered_once() {
        let root = scratch("remembered");
        let folder = root.join("garden");
        remember_prepared(&folder, vec![folder.clone()]);
        assert_eq!(forget_prepared(&folder), vec![folder.clone()]);
        assert!(forget_prepared(&folder).is_empty(), "a second settlement finds nothing to undo");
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
        let made = prepare_from_input(&input).unwrap();
        assert_eq!(made.folder, house.join("garden"));
        assert!(house.join("garden").is_dir(), "the folder exists, so the Core can register it");
        assert!(!house.join("garden/project").exists(), "the levels and the files wait for the registration");
    }

    /// #42: on a machine where `~/Mirror Journeys` does not exist yet, the parent the New Journey form opens
    /// with is the home's first Journey, which has no folder of its own. Its folder is planned inside
    /// `~/Mirror Journeys`, so two levels are missing above the new Journey's folder.
    fn first_journey_under_the_default_parent(label: &str) -> (PathBuf, PathBuf, PathBuf, Value) {
        let root = scratch(label);
        let user_home = root.join("home");
        let mirror_home = root.join("mirror-home");
        fs::create_dir_all(&user_home).unwrap();
        fs::create_dir_all(&mirror_home).unwrap();
        let roots = json!([{ "id": "personal-growth", "children": [] }]);
        (root, user_home, mirror_home, roots)
    }

    #[test]
    fn the_first_journey_on_a_new_machine_is_made_under_the_parent_the_form_opens_with() {
        let (_root, user_home, mirror_home, roots) = first_journey_under_the_default_parent("first-journey");
        let input = GroundInput {
            slug: "garden", name: "The Garden", description: "Vegetables.", parent_id: Some("personal-growth"),
            folder: None, roots: roots.as_array().unwrap(), mirror_home: &mirror_home, user_home: &user_home, date: DATE,
        };
        let neutral = user_home.join("Mirror Journeys");
        // RS034 CR404: a Journey with no folder works in its Mirror's own folder, named after the home.
        let mirrors = neutral.join(mirror_home.file_name().unwrap());
        let parent = mirrors.join("personal-growth");
        let folder = parent.join("garden");

        let made = prepare_from_input(&input).unwrap();

        assert_eq!(made.folder, folder);
        assert_eq!(made.folders_created, vec![neutral.clone(), mirrors.clone(), parent.clone(), folder.clone()], "made from the shallowest, so a refusal removes from the deepest");
        let settled = settle_ground(&folder, Outcome::Registered, &starting_files("The Garden", "Vegetables.", DATE)).unwrap();
        assert_eq!(settled.created.len(), 5);
        for relative in FIVE {
            assert!(folder.join(relative).is_file(), "{relative}");
        }
    }

    #[test]
    fn a_refusal_of_the_first_journey_takes_back_every_folder_it_made() {
        let (root, user_home, mirror_home, roots) = first_journey_under_the_default_parent("first-journey-refused");
        let before = tree_of(&root);
        let input = GroundInput {
            slug: "garden", name: "The Garden", description: "", parent_id: Some("personal-growth"),
            folder: None, roots: roots.as_array().unwrap(), mirror_home: &mirror_home, user_home: &user_home, date: DATE,
        };
        let made = prepare_from_input(&input).unwrap();

        let settled = settle_ground(&made.folder, Outcome::Refused, &starting_files("The Garden", "", DATE)).unwrap();

        assert!(settled.kept.is_empty(), "{:?}", settled.kept);
        assert_eq!(tree_of(&root), before, "~/Mirror Journeys too goes back to not existing");
    }

    #[test]
    fn missing_levels_outside_the_journeys_folder_are_still_refused() {
        let root = scratch("outside-neutral");
        let neutral = root.join("home").join("Mirror Journeys");
        fs::create_dir_all(root.join("home")).unwrap();
        let folder = root.join("Work").join("house").join("garden");
        let before = tree_of(&root);

        let refused = prepare_ground_within(&folder, Some(&neutral)).unwrap_err();

        assert!(refused.contains(&root.join("Work").display().to_string()) && refused.contains("cannot be made"), "{refused}");
        assert_eq!(tree_of(&root), before, "nothing is made where the person did not ask for a folder");
    }

    #[test]
    fn inside_the_journeys_folder_a_link_on_the_way_is_still_refused() {
        let root = scratch("neutral-file");
        let user_home = root.join("home");
        fs::create_dir_all(&user_home).unwrap();
        fs::write(user_home.join("Mirror Journeys"), "a file where the folder would go").unwrap();
        let neutral = user_home.join("Mirror Journeys");
        let before = tree_of(&root);

        let refused = prepare_ground_within(&neutral.join("personal-growth").join("garden"), Some(&neutral)).unwrap_err();

        // What stands in the way is said either way. Windows reports the level below a file as missing,
        // so the check walks up to the file and names it; POSIX reports that the file is not a directory.
        assert!(refused.contains("is not a folder") || refused.contains("Not a directory"), "{refused}");
        assert_eq!(tree_of(&root), before);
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
        assert_eq!(prepare_from_input(&input).unwrap().folder, shared.join("garden"));

        let alone = GroundInput { slug: "second", roots: &[], ..input };
        assert_eq!(prepare_from_input(&alone).unwrap().folder, user_home.join("Mirror Journeys/mirror-home/second"));
    }

    #[test]
    fn a_planned_folder_that_already_holds_files_is_not_used_unless_the_person_chose_it() {
        let root = scratch("holds");
        let user_home = root.join("home");
        let mirror_home = root.join("mirror-home");
        fs::create_dir_all(&mirror_home).unwrap();
        // One component per join: the refusal prints the path the code built, and on Windows a slash inside a
        // joined string would not match it as text.
        let taken = user_home.join("Mirror Journeys").join("mirror-home").join("garden");
        fs::create_dir_all(&taken).unwrap();
        fs::write(taken.join("mine.md"), "mine").unwrap();

        let input = GroundInput {
            slug: "garden", name: "The Garden", description: "", parent_id: None,
            folder: None, roots: &[], mirror_home: &mirror_home, user_home: &user_home, date: DATE,
        };
        let refused = prepare_from_input(&input).unwrap_err();
        assert!(refused.contains("already holds files") && refused.contains(&taken.display().to_string()), "{refused}");
        assert!(!taken.join("project").exists());

        let chosen = GroundInput { folder: Some(taken.as_path()), ..input };
        let made = prepare_from_input(&chosen).unwrap();
        assert_eq!(made.folder, taken);
        assert!(made.folders_created.is_empty(), "a folder the person chose is not made, so a refusal never removes it");
        assert_eq!(fs::read_to_string(taken.join("mine.md")).unwrap(), "mine");
    }

    #[test]
    fn a_chosen_folder_must_exist_and_stay_outside_the_mirror_home() {
        let root = scratch("chosen");
        let user_home = root.join("home");
        let mirror_home = root.join("mirror-home");
        fs::create_dir_all(mirror_home.join("identity")).unwrap();
        fs::create_dir_all(&user_home).unwrap();
        let ask = |folder: &Path| {
            prepare_from_input(&GroundInput {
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
        assert_eq!(preview.folder, user_home.join("Mirror Journeys/mirror-home/garden"));
        assert_eq!(preview.source, GroundSource::Planned(GroundRule::DefaultRoot));
        assert_eq!(preview.existing, GroundExisting::Nothing);
        assert_eq!(preview.would_add, FIVE);
        assert!(preview.already_there.is_empty());
        assert_eq!(tree_of(&root), before, "a preview never makes a folder");
    }

    /// CR440 (finding 1): the form's preview and the create name the same folder for a root Journey, the
    /// Mirror's own under `~/Mirror Journeys`, made with the levels it lacks; work at the old place,
    /// `~/Mirror Journeys/<slug>`, is left alone.
    #[test]
    fn a_root_journey_is_previewed_and_created_in_the_mirrors_own_folder() {
        let root = scratch("root-in-the-mirrors-folder");
        let user_home = root.join("home");
        let mirror_home = root.join("Mirror Homes/ana");
        fs::create_dir_all(&user_home).unwrap();
        fs::create_dir_all(&mirror_home).unwrap();
        let old = user_home.join("Mirror Journeys/garden");
        fs::create_dir_all(&old).unwrap();
        fs::write(old.join("notes.md"), "kept").unwrap();
        let input = input_in(&user_home, &mirror_home, &[]);
        let preview = preview_ground(&input).unwrap();
        assert_eq!(preview.folder, user_home.join("Mirror Journeys/ana/garden"));
        assert_eq!(preview.existing, GroundExisting::Nothing);
        let prepared = prepare_from_input(&input).unwrap();
        assert_eq!(prepared.folder, preview.folder, "the create uses the folder the form showed");
        assert_eq!(prepared.folders_created, vec![user_home.join("Mirror Journeys/ana"), user_home.join("Mirror Journeys/ana/garden")]);
        assert_eq!(fs::read_to_string(old.join("notes.md")).unwrap(), "kept");
        release_ground(&prepared.folders_created);
    }

    #[test]
    fn a_preview_says_a_planned_folder_exists_and_is_not_an_error() {
        let root = scratch("preview-exists");
        let user_home = root.join("home");
        let mirror_home = root.join("mirror-home");
        let taken = user_home.join("Mirror Journeys/mirror-home/garden");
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
