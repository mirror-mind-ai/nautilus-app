//! CR176: the folder a Journey's agent works in.
//!
//! Pi's tools act relative to the session's working directory, and Pi takes that directory from
//! the session file's header, not from the process. A turn therefore runs in the Journey's
//! registered project path, or, for a Journey without one, in `~/Mirror Journeys/<journey>`; never
//! in the Mirror home, where a relative write would land beside `memory.db`. Before each turn the
//! session's header is anchored to that folder.

use std::fs;
use std::path::{Path, PathBuf};

pub(crate) const NEUTRAL_FOLDER: &str = "Mirror Journeys";

#[derive(Debug, PartialEq)]
pub(crate) struct JourneyWorkspace {
    pub path: PathBuf,
    /// Said on the surface when the registered folder could not be used.
    pub note: Option<String>,
}

/// RS028 group B: why a turn is not working in the Journey's registered folder. Carried as data
/// rather than as a sentence, so the surface can phrase it (CR202) without parsing prose.
#[derive(Debug, PartialEq, Clone)]
pub(crate) struct WorkspaceFallback {
    /// The registered folder that could not be used, or `None` when the Journey has none.
    pub registered: Option<PathBuf>,
    pub reason: &'static str,
}

/// RS028 group B: the folder a turn would run in, decided without creating anything. The turn and
/// the surface both go through this, so what the person reads cannot disagree with what Pi receives.
#[derive(Debug, PartialEq)]
pub(crate) struct JourneyWorkspacePlan {
    pub path: PathBuf,
    pub fallback: Option<WorkspaceFallback>,
}

impl JourneyWorkspacePlan {
    pub fn uses_registered_folder(&self) -> bool {
        self.fallback.is_none()
    }

    /// The sentence CR176 emits for a refused registered folder. A Journey that simply has none is
    /// working where it should, so it has nothing to say.
    pub fn note(&self) -> Option<String> {
        let fallback = self.fallback.as_ref()?;
        let registered = fallback.registered.as_ref()?;
        Some(format!(
            "This Journey's folder {} {}, so the agent works in {} for this turn.",
            registered.display(),
            fallback.reason,
            self.path.display()
        ))
    }
}

pub(crate) fn plan_journey_workspace(
    journey_id: &str,
    registered: Option<&Path>,
    mirror_home: &Path,
    user_home: &Path,
) -> Result<JourneyWorkspacePlan, String> {
    plain_folder_name(journey_id)?;
    let neutral = planned_neutral_folder(journey_id, mirror_home, user_home)?;
    let Some(registered) = registered else {
        return Ok(JourneyWorkspacePlan {
            path: neutral,
            fallback: Some(WorkspaceFallback { registered: None, reason: "has no folder" }),
        });
    };
    match usable_project_path(registered, mirror_home) {
        Ok(path) => Ok(JourneyWorkspacePlan { path, fallback: None }),
        Err(reason) => Ok(JourneyWorkspacePlan {
            path: neutral,
            fallback: Some(WorkspaceFallback { registered: Some(registered.to_path_buf()), reason }),
        }),
    }
}

/// CR197: which plan a turn uses when the cached one falls back.
///
/// The app's `journey-registry.json` is refreshed only by Reload Journey tree and by the Journey
/// editor, so a folder moved outside the app leaves the cache naming one that is gone. When the
/// cached plan would fall back, and only then, the caller is asked for a second plan taken from a
/// registry just read from Mirror. The refreshed plan is adopted only if it actually uses the
/// Journey's folder, so a Journey whose folder is really gone keeps the cached plan's own sentence.
pub(crate) fn plan_after_refresh(
    cached: JourneyWorkspacePlan,
    refreshed: impl FnOnce() -> Option<JourneyWorkspacePlan>,
) -> JourneyWorkspacePlan {
    if cached.uses_registered_folder() {
        return cached;
    }
    match refreshed() {
        Some(plan) if plan.uses_registered_folder() => plan,
        _ => cached,
    }
}

pub(crate) fn resolve_journey_workspace(
    journey_id: &str,
    registered: Option<&Path>,
    mirror_home: &Path,
    user_home: &Path,
) -> Result<JourneyWorkspace, String> {
    let plan = plan_journey_workspace(journey_id, registered, mirror_home, user_home)?;
    let note = plan.note();
    let path = if plan.uses_registered_folder() {
        plan.path
    } else {
        // Only the neutral folder is ever created, and only when a turn is about to use it.
        neutral_folder(journey_id, mirror_home, user_home)?
    };
    Ok(JourneyWorkspace { path, note })
}

fn plain_folder_name(journey_id: &str) -> Result<(), String> {
    let plain = !journey_id.is_empty()
        && journey_id.len() <= 128
        && !journey_id.starts_with('.')
        && journey_id.chars().all(|c| c.is_alphanumeric() || matches!(c, '-' | '_' | '.'));
    if plain { Ok(()) } else { Err(format!("Journey id {journey_id:?} cannot name a folder.")) }
}

/// The registered folder, canonical, when it exists and is not the Mirror home or inside it.
fn usable_project_path(registered: &Path, mirror_home: &Path) -> Result<PathBuf, &'static str> {
    if !registered.is_absolute() {
        return Err("is not an absolute path");
    }
    let path = crate::platform::canonicalize(registered).map_err(|_| "does not exist")?;
    if !path.is_dir() {
        return Err("is not a folder");
    }
    let home = crate::platform::canonicalize(mirror_home).unwrap_or_else(|_| mirror_home.to_path_buf());
    if path.starts_with(&home) {
        return Err("is inside your Mirror home");
    }
    Ok(path)
}

/// CV-017.DS-001.TS-2: a folder the person chose for a new Journey, held to the rules a turn applies
/// to a registered one: absolute, existing, a folder, and not the Mirror home or inside it.
pub(crate) fn chosen_folder(path: &Path, mirror_home: &Path) -> Result<PathBuf, String> {
    usable_project_path(path, mirror_home).map_err(|reason| format!("The folder {} {reason}.", path.display()))
}

/// RS034 CR404: the Journey the Core seeds in every Mirror made from now on. Its id is the same in all of
/// them, so it never takes a folder another Mirror may have made.
const MY_MIRROR_ID: &str = "my-mirror";

/// `~/Mirror Journeys/<mirror>/<journey>` as a path, without touching the disk: the Mirror's own folder,
/// named after its home as a desk's is, so two Mirrors on one computer that both have a Journey of the same id
/// (`my-mirror` is in every new one) never share a folder. A Journey with work already at the old place,
/// `~/Mirror Journeys/<journey>`, keeps it; an empty one there is not taken, and neither is any for `my-mirror`.
/// A home whose name gives no folder keeps the old place. A plan must not create the folder, so an unsafe
/// level there is found when the turn runs, not when the surface reads.
fn planned_neutral_folder(journey_id: &str, mirror_home: &Path, user_home: &Path) -> Result<PathBuf, String> {
    let old = user_home.join(NEUTRAL_FOLDER).join(journey_id);
    if journey_id != MY_MIRROR_ID && existing_at(&old)? == GroundExisting::FolderWithFiles {
        return Ok(old);
    }
    Ok(mirror_journeys_folder(mirror_home, user_home).join(journey_id))
}

/// `~/Mirror Journeys/<mirror>`: the Mirror's own folder for Journeys, named after its home as a desk's
/// is; `~/Mirror Journeys` itself for a home whose name gives no folder.
fn mirror_journeys_folder(mirror_home: &Path, user_home: &Path) -> PathBuf {
    let root = user_home.join(NEUTRAL_FOLDER);
    let name = mirror_home.file_name().map(|name| name.to_string_lossy().trim_start_matches('.').to_string()).unwrap_or_default();
    if name.is_empty() { root } else { root.join(name) }
}

/// The planned neutral folder, made on first use level by level under `~/Mirror Journeys`; a link at any level is refused.
fn neutral_folder(journey_id: &str, mirror_home: &Path, user_home: &Path) -> Result<PathBuf, String> {
    let root = user_home.join(NEUTRAL_FOLDER);
    let folder = planned_neutral_folder(journey_id, mirror_home, user_home)?;
    let mut levels: Vec<&Path> = folder.ancestors().take_while(|level| level.starts_with(&root)).collect();
    levels.reverse();
    for level in levels {
        match fs::symlink_metadata(level) {
            Ok(metadata) if metadata.is_dir() => {}
            Ok(_) => return Err(format!("{} is not a folder Nautilus can work in.", level.display())),
            Err(_) => fs::create_dir(level).map_err(|error| format!("Could not create {}: {error}", level.display()))?,
        }
    }
    Ok(folder)
}

/// CV-017.DS-001.TS-1: where a Journey is created from.
#[derive(Debug, PartialEq, Clone, Copy)]
pub(crate) enum GroundParent<'a> {
    /// A child: its folder goes inside the parent's, which is the parent's registered folder when
    /// usable and its neutral folder otherwise, by the rules a turn uses.
    Journey { id: &'a str, registered: Option<&'a Path> },
    /// A root Journey: the registered folders of the other root Journeys that have one.
    Root { siblings: &'a [PathBuf] },
}

/// Which rule chose the folder, carried as data so the form can say it.
#[derive(Debug, PartialEq, Clone, Copy)]
pub(crate) enum GroundRule {
    InsideParent,
    /// The folder every other root Journey's folder sits in, when they agree.
    SharedRoot,
    DefaultRoot,
}

/// What is at the planned path now. A link is named, never followed.
#[derive(Debug, PartialEq, Clone, Copy)]
pub(crate) enum GroundExisting {
    Nothing,
    EmptyFolder,
    FolderWithFiles,
    NotAFolder,
    Link,
}

#[derive(Debug, PartialEq)]
pub(crate) struct GroundPlan {
    pub path: PathBuf,
    pub rule: GroundRule,
    pub existing: GroundExisting,
}

/// CV-017.DS-001.TS-1: the folder a new Journey would be created in, decided without writing
/// anything. The folder is named by the slug, inside its parent's folder or, for a root Journey,
/// inside the folder the other root Journeys share, the Mirror's own under `~/Mirror Journeys` when
/// they do not agree (CR440, as Working in). A new Journey never takes the old `~/Mirror Journeys/<slug>`.
/// A link where the folder's own parent would be is refused, as `neutral_folder` refuses it.
pub(crate) fn plan_journey_ground(
    slug: &str,
    parent: GroundParent<'_>,
    mirror_home: &Path,
    user_home: &Path,
) -> Result<GroundPlan, String> {
    plain_folder_name(slug)?;
    let (base, rule) = match parent {
        GroundParent::Journey { id, registered } => {
            (plan_journey_workspace(id, registered, mirror_home, user_home)?.path, GroundRule::InsideParent)
        }
        GroundParent::Root { siblings } => match shared_root(siblings, mirror_home) {
            Some(shared) => (shared, GroundRule::SharedRoot),
            None => (mirror_journeys_folder(mirror_home, user_home), GroundRule::DefaultRoot),
        },
    };
    // Under `~/Mirror Journeys` every level the app may make is read, so a link at any of them is found.
    let root = user_home.join(NEUTRAL_FOLDER);
    let mut levels: Vec<&Path> = base.ancestors().take_while(|level| level.starts_with(&root)).collect();
    if levels.is_empty() {
        levels.push(&base);
    }
    levels.reverse();
    for level in levels {
        match fs::symlink_metadata(level) {
            Ok(metadata) if metadata.file_type().is_symlink() => {
                return Err(format!("{} is a link, and a Journey's folder is not made through a link.", level.display()));
            }
            Ok(metadata) if !metadata.is_dir() => return Err(format!("{} is not a folder.", level.display())),
            Ok(_) => {}
            Err(error) if error.kind() == std::io::ErrorKind::NotFound => break,
            Err(error) => return Err(format!("Could not read {}: {error}", level.display())),
        }
    }
    let path = base.join(slug);
    let existing = existing_at(&path)?;
    Ok(GroundPlan { path, rule, existing })
}

/// The folder every sibling's folder sits in, only when there is at least one, each is an absolute
/// path, and all of them agree on a folder that exists and is not the Mirror home or inside it.
pub(crate) fn shared_root(siblings: &[PathBuf], mirror_home: &Path) -> Option<PathBuf> {
    let mut shared: Option<PathBuf> = None;
    for sibling in siblings {
        if !sibling.is_absolute() {
            return None;
        }
        let root = usable_project_path(sibling.parent()?, mirror_home).ok()?;
        match &shared {
            Some(known) if *known != root => return None,
            _ => shared = Some(root),
        }
    }
    shared
}

pub(crate) fn existing_at(path: &Path) -> Result<GroundExisting, String> {
    let metadata = match fs::symlink_metadata(path) {
        Ok(metadata) => metadata,
        Err(error) if error.kind() == std::io::ErrorKind::NotFound => return Ok(GroundExisting::Nothing),
        Err(error) => return Err(format!("Could not read {}: {error}", path.display())),
    };
    if metadata.file_type().is_symlink() {
        Ok(GroundExisting::Link)
    } else if metadata.is_dir() {
        let mut entries = fs::read_dir(path).map_err(|error| format!("Could not read {}: {error}", path.display()))?;
        Ok(if entries.next().is_some() { GroundExisting::FolderWithFiles } else { GroundExisting::EmptyFolder })
    } else {
        Ok(GroundExisting::NotAFolder)
    }
}

/// Point the session's header at `workspace`. True when it was moved; false when it was already
/// there or the file does not exist yet (Pi then creates it in the process's folder). Only the
/// first line changes, by an atomic rename that keeps the file's permissions.
pub(crate) fn anchor_session_cwd(session_file: &Path, workspace: &Path) -> Result<bool, String> {
    let bytes = match fs::read(session_file) {
        Ok(bytes) => bytes,
        Err(error) if error.kind() == std::io::ErrorKind::NotFound => return Ok(false),
        Err(error) => return Err(format!("Could not read this Conversation's Pi session: {error}")),
    };
    let end = bytes.iter().position(|byte| *byte == b'\n').unwrap_or(bytes.len());
    let mut header: serde_json::Value = serde_json::from_slice(&bytes[..end])
        .map_err(|_| "This Conversation's Pi session does not start with a header.".to_string())?;
    if header.get("type").and_then(serde_json::Value::as_str) != Some("session") {
        return Err("This Conversation's Pi session does not start with a header.".to_string());
    }
    let wanted = workspace.to_string_lossy().into_owned();
    if header.get("cwd").and_then(serde_json::Value::as_str) == Some(wanted.as_str()) {
        return Ok(false);
    }
    header["cwd"] = serde_json::Value::String(wanted);
    let mut next = serde_json::to_vec(&header).map_err(|error| error.to_string())?;
    next.extend_from_slice(&bytes[end..]);
    let temporary = session_file.with_extension("jsonl.anchoring");
    let permissions = fs::metadata(session_file).map_err(|error| error.to_string())?.permissions();
    fs::write(&temporary, &next)
        .and_then(|_| fs::set_permissions(&temporary, permissions))
        .and_then(|_| crate::platform::sync_file(&temporary))
        .and_then(|_| fs::rename(&temporary, session_file))
        .map_err(|error| {
            let _ = fs::remove_file(&temporary);
            format!("Could not move this Conversation's Pi session to the Journey's folder: {error}")
        })?;
    Ok(true)
}

#[cfg(test)]
mod tests {
    use super::*;
    #[cfg(unix)]
    use std::os::unix::fs::PermissionsExt;

    fn scratch(label: &str) -> PathBuf {
        let dir = std::env::temp_dir().join(format!("cr176-{label}-{}-{}", std::process::id(), std::time::SystemTime::now().duration_since(std::time::UNIX_EPOCH).unwrap().as_nanos()));
        fs::create_dir_all(&dir).unwrap();
        crate::platform::canonicalize(&dir).unwrap()
    }

    struct Layout { user_home: PathBuf, mirror_home: PathBuf, project: PathBuf }

    fn layout(label: &str) -> Layout {
        let root = scratch(label);
        let layout = Layout { user_home: root.clone(), mirror_home: root.join("Mirror Homes/me"), project: root.join("projects/book") };
        fs::create_dir_all(&layout.mirror_home).unwrap();
        fs::create_dir_all(&layout.project).unwrap();
        layout
    }

    #[test]
    fn a_journey_with_a_project_path_works_in_it() {
        let l = layout("project");
        let workspace = resolve_journey_workspace("book", Some(&l.project), &l.mirror_home, &l.user_home).unwrap();
        assert_eq!(workspace.path, l.project);
        assert_eq!(workspace.note, None);
        assert!(!l.user_home.join(NEUTRAL_FOLDER).exists(), "no neutral folder is made for a Journey that has one");
    }

    #[test]
    fn a_journey_without_one_works_in_its_own_folder_under_its_mirrors_folder_in_mirror_journeys() {
        // RS034 CR404: the folder is named after the Mirror home, as a desk's is, so two Mirrors that
        // both seed `my-mirror` never share one.
        let l = layout("neutral");
        let workspace = resolve_journey_workspace("vida-interior", None, &l.mirror_home, &l.user_home).unwrap();
        assert_eq!(workspace.path, l.user_home.join("Mirror Journeys").join("me").join("vida-interior"));
        assert!(workspace.path.is_dir());
        assert_eq!(workspace.note, None);
        // Made once, then reused.
        fs::write(workspace.path.join("kept.txt"), "x").unwrap();
        let again = resolve_journey_workspace("vida-interior", None, &l.mirror_home, &l.user_home).unwrap();
        assert!(again.path.join("kept.txt").is_file());
    }

    #[test]
    fn a_project_path_that_is_missing_or_inside_the_home_falls_back_and_says_so() {
        let l = layout("fallback");
        let missing = l.user_home.join("projects/gone");
        let workspace = resolve_journey_workspace("book", Some(&missing), &l.mirror_home, &l.user_home).unwrap();
        assert_eq!(workspace.path, l.user_home.join(NEUTRAL_FOLDER).join("me").join("book"));
        let note = workspace.note.unwrap();
        assert!(note.contains(&missing.display().to_string()) && note.contains("Mirror Journeys"), "{note}");

        for inside in [l.mirror_home.clone(), l.mirror_home.join("identity")] {
            fs::create_dir_all(&inside).unwrap();
            let workspace = resolve_journey_workspace("book", Some(&inside), &l.mirror_home, &l.user_home).unwrap();
            assert_ne!(workspace.path, inside, "the home is never the agent's folder");
            assert!(workspace.note.unwrap().contains("Mirror home"));
        }
        // A relative path is refused for what it is, even one that resolves from the app's folder.
        let relative = resolve_journey_workspace("book", Some(Path::new(".")), &l.mirror_home, &l.user_home).unwrap();
        assert!(relative.note.unwrap().contains("not an absolute path"));
    }

    #[test]
    fn a_journey_id_must_be_one_plain_folder_name() {
        let l = layout("ids");
        for id in ["", ".", "..", "../escape", "a/b", ".hidden", "with\0nul"] {
            assert!(resolve_journey_workspace(id, None, &l.mirror_home, &l.user_home).is_err(), "{id:?}");
        }
        assert!(!l.user_home.join("escape").exists());
        // Refused by its name, not by whether a folder happens to exist on the way.
        fs::create_dir_all(l.user_home.join(NEUTRAL_FOLDER).join("a")).unwrap();
        assert!(resolve_journey_workspace("a/b", None, &l.mirror_home, &l.user_home).is_err());
        assert!(!l.user_home.join(NEUTRAL_FOLDER).join("a/b").exists());
    }

    #[cfg(unix)]
    #[test]
    fn a_linked_neutral_folder_is_refused() {
        let l = layout("link");
        let elsewhere = l.user_home.join("elsewhere");
        fs::create_dir_all(&elsewhere).unwrap();
        std::os::unix::fs::symlink(&elsewhere, l.user_home.join(NEUTRAL_FOLDER)).unwrap();
        assert!(resolve_journey_workspace("book", None, &l.mirror_home, &l.user_home).is_err());
        fs::remove_file(l.user_home.join(NEUTRAL_FOLDER)).unwrap();
        fs::create_dir_all(l.user_home.join(NEUTRAL_FOLDER)).unwrap();
        std::os::unix::fs::symlink(&elsewhere, l.user_home.join(NEUTRAL_FOLDER).join("me")).unwrap();
        assert!(resolve_journey_workspace("book", None, &l.mirror_home, &l.user_home).is_err(), "the Mirror's own folder is no link either");
        fs::remove_file(l.user_home.join(NEUTRAL_FOLDER).join("me")).unwrap();
        fs::create_dir_all(l.user_home.join(NEUTRAL_FOLDER).join("me")).unwrap();
        std::os::unix::fs::symlink(&elsewhere, l.user_home.join(NEUTRAL_FOLDER).join("me").join("book")).unwrap();
        assert!(resolve_journey_workspace("book", None, &l.mirror_home, &l.user_home).is_err());
    }

    // RS034 CR404: where a Journey without a folder works, by Mirror.

    #[test]
    fn two_mirrors_that_both_have_my_mirror_work_in_different_folders() {
        let l = layout("two-mirrors");
        let other = l.user_home.join("Mirror Homes/other");
        fs::create_dir_all(&other).unwrap();
        let first = resolve_journey_workspace("my-mirror", None, &l.mirror_home, &l.user_home).unwrap();
        let second = resolve_journey_workspace("my-mirror", None, &other, &l.user_home).unwrap();
        assert_eq!(first.path, l.user_home.join(NEUTRAL_FOLDER).join("me").join("my-mirror"));
        assert_eq!(second.path, l.user_home.join(NEUTRAL_FOLDER).join("other").join("my-mirror"));
        assert!(first.path.is_dir() && second.path.is_dir());
        assert!(!l.user_home.join(NEUTRAL_FOLDER).join("my-mirror").exists(), "nothing is made at the old place");
    }

    #[test]
    fn a_hidden_mirror_home_names_a_visible_folder() {
        let l = layout("hidden");
        let hidden = l.user_home.join(".mirror-minds/ana");
        fs::create_dir_all(&hidden).unwrap();
        let plan = plan_journey_workspace("vida", None, &hidden, &l.user_home).unwrap();
        assert_eq!(plan.path, l.user_home.join(NEUTRAL_FOLDER).join("ana").join("vida"));
        let dotted = l.user_home.join("homes/.ana");
        fs::create_dir_all(&dotted).unwrap();
        assert_eq!(plan_journey_workspace("vida", None, &dotted, &l.user_home).unwrap().path, l.user_home.join(NEUTRAL_FOLDER).join("ana").join("vida"));
    }

    #[test]
    fn a_folder_with_files_at_the_old_place_is_still_the_journeys_and_an_empty_one_is_not() {
        // Journeys made before this worked in `~/Mirror Journeys/<id>`; the ones with work there keep it.
        let l = layout("legacy");
        let old = l.user_home.join(NEUTRAL_FOLDER).join("vida");
        fs::create_dir_all(&old).unwrap();
        assert_eq!(plan_journey_workspace("vida", None, &l.mirror_home, &l.user_home).unwrap().path, l.user_home.join(NEUTRAL_FOLDER).join("me").join("vida"), "empty: not the old place");
        fs::write(old.join("notes.md"), "x").unwrap();
        let kept = resolve_journey_workspace("vida", None, &l.mirror_home, &l.user_home).unwrap();
        assert_eq!(kept.path, old);
        assert!(!l.user_home.join(NEUTRAL_FOLDER).join("me").exists(), "nothing is made beside work that is kept");
    }

    #[test]
    fn my_mirror_never_takes_an_old_folder_since_it_is_new_in_every_mirror_that_has_it() {
        let l = layout("legacy-my-mirror");
        let old = l.user_home.join(NEUTRAL_FOLDER).join("my-mirror");
        fs::create_dir_all(&old).unwrap();
        fs::write(old.join("another-mirrors.md"), "x").unwrap();
        let plan = plan_journey_workspace("my-mirror", None, &l.mirror_home, &l.user_home).unwrap();
        assert_eq!(plan.path, l.user_home.join(NEUTRAL_FOLDER).join("me").join("my-mirror"));
    }

    // RS028 group B (CR202, CR197): the plan the surface reads, taken without touching the disk.

    #[test]
    fn planning_a_registered_folder_says_it_will_be_used_and_creates_nothing() {
        let l = layout("plan-project");
        let plan = plan_journey_workspace("book", Some(&l.project), &l.mirror_home, &l.user_home).unwrap();
        assert_eq!(plan.path, l.project);
        assert_eq!(plan.fallback, None);
        assert!(!l.user_home.join(NEUTRAL_FOLDER).exists(), "a plan never makes a folder");
    }

    #[test]
    fn planning_without_a_registered_folder_names_the_neutral_one_without_making_it() {
        let l = layout("plan-neutral");
        let plan = plan_journey_workspace("vida-interior", None, &l.mirror_home, &l.user_home).unwrap();
        assert_eq!(plan.path, l.user_home.join(NEUTRAL_FOLDER).join("me").join("vida-interior"));
        assert_eq!(plan.fallback, Some(WorkspaceFallback { registered: None, reason: "has no folder" }));
        assert!(!plan.path.exists(), "a plan never makes a folder");
    }

    #[test]
    fn planning_a_missing_folder_names_it_and_the_reason_as_data_not_prose() {
        let l = layout("plan-missing");
        let missing = l.user_home.join("projects/gone");
        let plan = plan_journey_workspace("book", Some(&missing), &l.mirror_home, &l.user_home).unwrap();
        assert_eq!(plan.path, l.user_home.join(NEUTRAL_FOLDER).join("me").join("book"));
        assert_eq!(plan.fallback, Some(WorkspaceFallback { registered: Some(missing), reason: "does not exist" }));
    }

    #[test]
    fn planning_reports_every_refusal_the_turn_has() {
        let l = layout("plan-refusals");
        let inside = l.mirror_home.join("identity");
        fs::create_dir_all(&inside).unwrap();
        let file = l.user_home.join("projects/a-file");
        fs::write(&file, "x").unwrap();
        let cases = [
            (inside, "is inside your Mirror home"),
            (file, "is not a folder"),
            (PathBuf::from("relative/path"), "is not an absolute path"),
        ];
        for (registered, reason) in cases {
            let plan = plan_journey_workspace("book", Some(&registered), &l.mirror_home, &l.user_home).unwrap();
            assert_eq!(plan.fallback.unwrap().reason, reason, "{}", registered.display());
        }
    }

    #[test]
    fn a_plan_and_the_turn_agree_on_the_folder_and_on_the_sentence() {
        // CR202's acceptance: what the surface shows is what the turn uses, by construction.
        let l = layout("plan-agrees");
        let missing = l.user_home.join("projects/gone");
        for registered in [Some(l.project.clone()), Some(missing), None] {
            let plan = plan_journey_workspace("book", registered.as_deref(), &l.mirror_home, &l.user_home).unwrap();
            let resolved = resolve_journey_workspace("book", registered.as_deref(), &l.mirror_home, &l.user_home).unwrap();
            assert_eq!(plan.path, resolved.path, "{registered:?}");
            assert_eq!(plan.note(), resolved.note, "{registered:?}");
        }
    }

    #[test]
    fn a_journey_id_that_cannot_name_a_folder_is_refused_by_the_plan_too() {
        let l = layout("plan-ids");
        for id in ["", ".", "..", "../escape", "a/b", ".hidden", "with\0nul"] {
            assert!(plan_journey_workspace(id, None, &l.mirror_home, &l.user_home).is_err(), "{id:?}");
        }
    }

    #[test]
    fn a_plan_that_uses_the_journeys_folder_never_asks_mirror() {
        // CR197: the refresh costs a host call, so a healthy turn must not pay for it.
        let l = layout("refresh-healthy");
        let cached = plan_journey_workspace("book", Some(&l.project), &l.mirror_home, &l.user_home).unwrap();
        let mut asked = 0;
        let plan = plan_after_refresh(cached, || { asked += 1; None });
        assert_eq!(asked, 0, "a usable folder must not trigger a refresh");
        assert_eq!(plan.path, l.project);
    }

    #[test]
    fn a_plan_that_would_fall_back_asks_mirror_once_and_takes_the_folder_it_names() {
        let l = layout("refresh-stale");
        let gone = l.user_home.join("projects/moved-away");
        let cached = plan_journey_workspace("book", Some(&gone), &l.mirror_home, &l.user_home).unwrap();
        let mut asked = 0;
        let plan = plan_after_refresh(cached, || {
            asked += 1;
            Some(plan_journey_workspace("book", Some(&l.project), &l.mirror_home, &l.user_home).unwrap())
        });
        assert_eq!(asked, 1, "exactly one refresh, so a missing folder cannot ask on a loop");
        assert_eq!(plan.path, l.project, "the folder Mirror names is used");
        assert_eq!(plan.fallback, None, "and nothing is said, because nothing went wrong");
    }

    #[test]
    fn a_folder_that_is_gone_in_mirror_too_keeps_the_cached_sentence() {
        let l = layout("refresh-really-gone");
        let gone = l.user_home.join("projects/moved-away");
        let cached = plan_journey_workspace("book", Some(&gone), &l.mirror_home, &l.user_home).unwrap();
        for refreshed in [None, Some(None), Some(Some(()))] {
            let mut asked = 0;
            let cached = plan_journey_workspace("book", Some(&gone), &l.mirror_home, &l.user_home).unwrap();
            let plan = plan_after_refresh(cached, || {
                asked += 1;
                match refreshed {
                    // Mirror could not be read at all.
                    None => None,
                    // Mirror names the same missing folder.
                    Some(None) => Some(plan_journey_workspace("book", Some(&gone), &l.mirror_home, &l.user_home).unwrap()),
                    // Mirror names no folder for this Journey.
                    Some(Some(())) => Some(plan_journey_workspace("book", None, &l.mirror_home, &l.user_home).unwrap()),
                }
            });
            assert_eq!(asked, 1);
            assert_eq!(plan.path, l.user_home.join(NEUTRAL_FOLDER).join("me").join("book"));
            assert_eq!(
                plan.fallback,
                Some(WorkspaceFallback { registered: Some(gone.clone()), reason: "does not exist" }),
                "the person must read about the folder they registered, not about the refresh",
            );
        }
        assert_eq!(cached.fallback.unwrap().registered, Some(gone));
    }

    #[cfg(unix)]
    #[test]
    fn a_session_is_anchored_to_the_workspace_and_nothing_else_changes() {
        let l = layout("anchor");
        let file = l.user_home.join("session.jsonl");
        let header = format!(r#"{{"type":"session","version":3,"id":"s1","timestamp":"t","cwd":"{}"}}"#, l.mirror_home.display());
        let rest = "{\"type\":\"message\",\"id\":\"m1\",\"message\":{\"content\":\"cwd stays here\"}}\n{\"type\":\"message\",\"id\":\"m2\"}\n";
        fs::write(&file, format!("{header}\n{rest}")).unwrap();
        fs::set_permissions(&file, fs::Permissions::from_mode(0o600)).unwrap();

        assert!(anchor_session_cwd(&file, &l.project).unwrap(), "moved");
        let text = fs::read_to_string(&file).unwrap();
        let (first, after) = text.split_once('\n').unwrap();
        let first: serde_json::Value = serde_json::from_str(first).unwrap();
        assert_eq!(first["cwd"], l.project.display().to_string());
        assert_eq!(first["id"], "s1");
        assert_eq!(after, rest, "every other entry is byte-identical");
        assert_eq!(fs::metadata(&file).unwrap().permissions().mode() & 0o777, 0o600);
        assert!(!anchor_session_cwd(&file, &l.project).unwrap(), "already there");

        assert!(!anchor_session_cwd(&l.user_home.join("none.jsonl"), &l.project).unwrap(), "a session Pi will create");
        let odd = l.user_home.join("odd.jsonl");
        fs::write(&odd, "{\"type\":\"message\"}\n").unwrap();
        assert!(anchor_session_cwd(&odd, &l.project).is_err());
        assert_eq!(fs::read_to_string(&odd).unwrap(), "{\"type\":\"message\"}\n");
    }

    // CV-017.DS-001.TS-1: where a new Journey's folder will be made, decided without touching the disk.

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

    #[test]
    fn a_child_is_planned_inside_its_parents_registered_folder() {
        let l = layout("ground-parent");
        let parent = GroundParent::Journey { id: "house", registered: Some(&l.project) };
        let plan = plan_journey_ground("garden", parent, &l.mirror_home, &l.user_home).unwrap();
        assert_eq!(plan.path, l.project.join("garden"));
        assert_eq!(plan.rule, GroundRule::InsideParent);
        assert_eq!(plan.existing, GroundExisting::Nothing);
    }

    #[test]
    fn a_child_of_a_parent_with_no_folder_is_planned_inside_the_parents_neutral_folder() {
        let l = layout("ground-neutral-parent");
        let before = tree_of(&l.user_home);
        let parent = GroundParent::Journey { id: "house", registered: None };
        let plan = plan_journey_ground("garden", parent, &l.mirror_home, &l.user_home).unwrap();
        assert_eq!(plan.path, l.user_home.join(NEUTRAL_FOLDER).join("me").join("house").join("garden"));
        assert_eq!(plan.rule, GroundRule::InsideParent);
        assert_eq!(tree_of(&l.user_home), before, "a plan never makes a folder");
    }

    #[test]
    fn a_parent_whose_folder_cannot_be_used_plans_its_child_in_the_parents_neutral_folder() {
        let l = layout("ground-unusable-parent");
        let missing = l.user_home.join("projects/gone");
        let parent = GroundParent::Journey { id: "house", registered: Some(&missing) };
        let plan = plan_journey_ground("garden", parent, &l.mirror_home, &l.user_home).unwrap();
        assert_eq!(plan.path, l.user_home.join(NEUTRAL_FOLDER).join("me").join("house").join("garden"));

        let inside_home = l.mirror_home.join("identity");
        fs::create_dir_all(&inside_home).unwrap();
        let parent = GroundParent::Journey { id: "house", registered: Some(&inside_home) };
        let plan = plan_journey_ground("garden", parent, &l.mirror_home, &l.user_home).unwrap();
        assert!(!plan.path.starts_with(&l.mirror_home), "a Journey's folder is never made in the Mirror home");
    }

    #[test]
    fn a_root_journey_with_no_siblings_is_planned_in_its_mirrors_folder_under_mirror_journeys() {
        let l = layout("ground-root-alone");
        let plan = plan_journey_ground("garden", GroundParent::Root { siblings: &[] }, &l.mirror_home, &l.user_home).unwrap();
        assert_eq!(plan.path, l.user_home.join(NEUTRAL_FOLDER).join("me").join("garden"), "CR440: the Mirror's own folder, as Working in");
        assert_eq!(plan.rule, GroundRule::DefaultRoot);
        assert!(!l.user_home.join(NEUTRAL_FOLDER).exists(), "a plan never makes a folder");
    }

    #[test]
    fn a_root_journey_follows_the_folder_its_siblings_share_when_they_agree() {
        let l = layout("ground-root-shared");
        let shared = l.user_home.join("Work");
        fs::create_dir_all(&shared).unwrap();
        let siblings = [shared.join("book"), shared.join("course")];
        let plan = plan_journey_ground("garden", GroundParent::Root { siblings: &siblings }, &l.mirror_home, &l.user_home).unwrap();
        assert_eq!(plan.path, shared.join("garden"));
        assert_eq!(plan.rule, GroundRule::SharedRoot);
    }

    #[test]
    fn a_root_journey_goes_to_mirror_journeys_when_its_siblings_disagree_or_cannot_be_read() {
        let l = layout("ground-root-split");
        let one = l.user_home.join("One");
        let two = l.user_home.join("Two");
        fs::create_dir_all(&one).unwrap();
        fs::create_dir_all(&two).unwrap();
        let split = [one.join("book"), two.join("course")];
        let plan = plan_journey_ground("garden", GroundParent::Root { siblings: &split }, &l.mirror_home, &l.user_home).unwrap();
        assert_eq!((plan.path, plan.rule), (l.user_home.join(NEUTRAL_FOLDER).join("me").join("garden"), GroundRule::DefaultRoot));

        let gone = [l.user_home.join("Gone/book")];
        let plan = plan_journey_ground("garden", GroundParent::Root { siblings: &gone }, &l.mirror_home, &l.user_home).unwrap();
        assert_eq!(plan.rule, GroundRule::DefaultRoot, "a shared folder that does not exist is not followed");

        let relative = [PathBuf::from("book")];
        let plan = plan_journey_ground("garden", GroundParent::Root { siblings: &relative }, &l.mirror_home, &l.user_home).unwrap();
        assert_eq!(plan.rule, GroundRule::DefaultRoot, "a relative path agrees with nothing");

        let in_home = l.mirror_home.join("identity");
        fs::create_dir_all(&in_home).unwrap();
        let homed = [in_home.join("book")];
        let plan = plan_journey_ground("garden", GroundParent::Root { siblings: &homed }, &l.mirror_home, &l.user_home).unwrap();
        assert_eq!(plan.rule, GroundRule::DefaultRoot, "the Mirror home is never a root");
    }

    #[test]
    fn the_plan_says_what_is_at_the_planned_path_and_changes_nothing() {
        let l = layout("ground-existing");
        let ask = |l: &Layout| {
            let parent = GroundParent::Journey { id: "house", registered: Some(&l.project) };
            plan_journey_ground("garden", parent, &l.mirror_home, &l.user_home).unwrap().existing
        };
        let planned = l.project.join("garden");
        assert_eq!(ask(&l), GroundExisting::Nothing);

        fs::create_dir(&planned).unwrap();
        assert_eq!(ask(&l), GroundExisting::EmptyFolder);

        fs::write(planned.join("notes.md"), "mine").unwrap();
        let before = tree_of(&l.user_home);
        assert_eq!(ask(&l), GroundExisting::FolderWithFiles);
        assert_eq!(tree_of(&l.user_home), before);
        assert_eq!(fs::read_to_string(planned.join("notes.md")).unwrap(), "mine");

        fs::remove_dir_all(&planned).unwrap();
        fs::write(&planned, "a file where a folder should be").unwrap();
        assert_eq!(ask(&l), GroundExisting::NotAFolder);
    }

    #[cfg(unix)]
    #[test]
    fn a_link_is_named_and_refused_where_the_folder_would_go() {
        let l = layout("ground-links");
        let elsewhere = l.user_home.join("elsewhere");
        fs::create_dir_all(&elsewhere).unwrap();

        // A link at the planned path is reported, not followed.
        std::os::unix::fs::symlink(&elsewhere, l.project.join("garden")).unwrap();
        let parent = GroundParent::Journey { id: "house", registered: Some(&l.project) };
        let plan = plan_journey_ground("garden", parent, &l.mirror_home, &l.user_home).unwrap();
        assert_eq!(plan.existing, GroundExisting::Link);

        // A link where the Journeys root would be makes the plan refuse, as the neutral folder does.
        std::os::unix::fs::symlink(&elsewhere, l.user_home.join(NEUTRAL_FOLDER)).unwrap();
        let refused = plan_journey_ground("garden", GroundParent::Root { siblings: &[] }, &l.mirror_home, &l.user_home);
        assert!(refused.unwrap_err().contains("link"), "the refusal names a link");
        assert!(tree_of(&elsewhere).is_empty(), "nothing was made through the link");
    }

    #[test]
    fn a_slug_must_be_one_plain_folder_name() {
        let l = layout("ground-slug");
        for bad in ["", ".hidden", "a/b", "..", "a b"] {
            let result = plan_journey_ground(bad, GroundParent::Root { siblings: &[] }, &l.mirror_home, &l.user_home);
            assert!(result.is_err(), "{bad:?} is not a folder name");
        }
    }
}
