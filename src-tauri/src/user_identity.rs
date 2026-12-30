//! RS034 CR435: tell the Mirror the name its person typed at the first run.
//!
//! The Core fills the user's identity with the user name, the slug, wherever its template says
//! `{{user_name}}`, so the agent first knows the person as `ana-souza`, not as "Ana Souza". The app
//! changes that one word in the text the Core seeded, through the same embedded `mirror` command that
//! writes a Journey's briefing (`identity set user identity`), on the home it just made and bound:
//! no Core change. The name was typed by the person, as the answer to what their Mirror should call
//! them, so writing it is the answer to that question and nothing more. A failure never undoes the
//! creation: the name stays in Settings, and the agent keeps reading the slug.

use crate::mirror_home::MarkedHome;
use std::io::Read;
use std::path::Path;
use std::process::{Command, Stdio};
use std::time::{Duration, Instant};

const WAIT: Duration = Duration::from_secs(60);

/// The identity text with every whole-word `slug` replaced by `name`, or `None` when there is nothing to
/// change: no name, the name is the slug, or the text does not hold the slug as a word of its own (a longer
/// slug that contains it does not count).
pub(crate) fn named_identity(text: &str, slug: &str, name: &str) -> Option<String> {
    let name = name.split_whitespace().collect::<Vec<_>>().join(" ");
    if name.is_empty() || name == slug || slug.is_empty() {
        return None;
    }
    let part_of_slug = |c: char| c.is_ascii_alphanumeric() || c == '-';
    let mut out = String::with_capacity(text.len());
    let mut changed = false;
    let mut rest = text;
    let mut before: Option<char> = None;
    while let Some(at) = rest.find(slug) {
        let (head, tail) = rest.split_at(at);
        let after = tail[slug.len()..].chars().next();
        let last_before = head.chars().next_back().or(before);
        if last_before.is_some_and(part_of_slug) || after.is_some_and(part_of_slug) {
            out.push_str(head);
            out.push_str(slug);
        } else {
            out.push_str(head);
            out.push_str(&name);
            changed = true;
        }
        before = slug.chars().next_back();
        rest = &tail[slug.len()..];
    }
    out.push_str(rest);
    changed.then_some(out)
}

fn identity_command(runtime_dir: &Path, home: &MarkedHome, verb: &str) -> Command {
    let mut command = Command::new(crate::platform::runtime_node_bin(runtime_dir));
    crate::platform::without_console(&mut command);
    command
        .arg(crate::journey_briefing::embedded_mirror_script(runtime_dir))
        .args(["identity", verb, "user", "identity"])
        .current_dir(&home.home_path)
        .env_clear()
        .env("MIRROR_HOME", &home.home_path)
        .env("MIRROR_USER", home.home_path.file_name().unwrap_or_default())
        .env("DB_PATH", &home.db_path)
        .env("XDG_CONFIG_HOME", home.home_path.join(".mirror-desktop").join("no-user-configuration"));
    crate::platform::system_environment(&mut command);
    command
}

pub(crate) fn identity_read_command(runtime_dir: &Path, home: &MarkedHome) -> Command {
    identity_command(runtime_dir, home, "get")
}

pub(crate) fn identity_write_command(runtime_dir: &Path, home: &MarkedHome) -> Command {
    identity_command(runtime_dir, home, "set")
}

fn read_all(mut command: Command, wait: Duration) -> Result<String, String> {
    command.stdin(Stdio::null()).stdout(Stdio::piped()).stderr(Stdio::null());
    let mut child = command.spawn().map_err(|error| format!("Nautilus could not run Mirror to read the identity: {error}"))?;
    let mut stdout = child.stdout.take().expect("stdout is piped");
    let reader = std::thread::spawn(move || {
        let mut text = String::new();
        let _ = stdout.read_to_string(&mut text);
        text
    });
    let started = Instant::now();
    let status = loop {
        match child.try_wait() {
            Ok(Some(status)) => break status,
            Ok(None) if started.elapsed() >= wait => {
                let _ = child.kill();
                let _ = child.wait();
                return Err("Mirror took too long to read the identity.".to_string());
            }
            Ok(None) => std::thread::sleep(Duration::from_millis(20)),
            Err(error) => return Err(format!("Nautilus lost track of Mirror while it read the identity: {error}")),
        }
    };
    let text = reader.join().unwrap_or_default();
    if status.success() { Ok(text) } else { Err(format!("Mirror refused to read the identity ({status}).")) }
}

/// Put the person's name in the Mirror's user identity where the Core seeded the slug. `Ok(false)` when
/// there was nothing to change.
pub(crate) fn tell_the_name(runtime_dir: &Path, home: &MarkedHome, slug: &str, name: &str) -> Result<bool, String> {
    let current = read_all(identity_read_command(runtime_dir, home), WAIT)?;
    let Some(named) = named_identity(&current, slug, name) else { return Ok(false) };
    crate::journey_briefing::run_briefing_write(identity_write_command(runtime_dir, home), &named, WAIT)?;
    Ok(true)
}

#[cfg(test)]
mod tests {
    use super::*;
    use std::path::PathBuf;

    const SEEDED: &str = "You are speaking with alisson-vale. Address them by their first name.\n\nalisson-vale's detailed profile is empty.";

    #[test]
    fn the_name_takes_the_slugs_place_wherever_the_core_put_it() {
        let named = named_identity(SEEDED, "alisson-vale", "Alisson Vale").unwrap();
        assert_eq!(named, "You are speaking with Alisson Vale. Address them by their first name.\n\nAlisson Vale's detailed profile is empty.");
    }

    #[test]
    fn nothing_changes_without_a_name_with_the_slug_itself_or_without_the_slug_in_the_text() {
        assert_eq!(named_identity(SEEDED, "alisson-vale", "  "), None);
        assert_eq!(named_identity(SEEDED, "alisson-vale", "alisson-vale"), None);
        assert_eq!(named_identity("A profile the person wrote.", "alisson-vale", "Alisson"), None);
        assert_eq!(named_identity(SEEDED, "", "Alisson"), None);
    }

    #[test]
    fn a_longer_slug_that_contains_it_is_left_alone() {
        let text = "ana speaks with ana-souza and with ana.";
        assert_eq!(named_identity(text, "ana", "Ana").as_deref(), Some("Ana speaks with ana-souza and with Ana."));
        assert_eq!(named_identity("analista and ana-2", "ana", "Ana"), None);
    }

    #[test]
    fn a_name_with_line_breaks_is_one_line() {
        assert_eq!(named_identity("with ana.", "ana", "Ana\n  Souza").as_deref(), Some("with Ana Souza."));
    }

    fn sample_home() -> MarkedHome {
        let home_path = PathBuf::from("/").join("Users").join("ana").join("Mirror Homes").join("ana");
        MarkedHome {
            db_path: home_path.join("memory.db"),
            home_path,
            marker: crate::mirror_home::HomeMarker { home_id: "home-ana".into(), created_at: "2026-12-29T00:00:00Z".into() },
        }
    }

    #[test]
    fn both_commands_run_the_embedded_mirror_on_the_new_home_only() {
        let runtime = PathBuf::from("/").join("app").join("mirror-host");
        let home = sample_home();
        for (command, verb) in [(identity_read_command(&runtime, &home), "get"), (identity_write_command(&runtime, &home), "set")] {
            let args: Vec<PathBuf> = command.get_args().map(PathBuf::from).collect();
            let expected: Vec<PathBuf> = vec![
                runtime.join("node_modules").join("mirror-mind").join("bin").join("mirror.js"),
                "identity".into(), verb.into(), "user".into(), "identity".into(),
            ];
            assert_eq!(args, expected);
            assert_eq!(command.get_current_dir(), Some(home.home_path.as_path()));
            let keys: Vec<String> = command.get_envs().filter(|(_, v)| v.is_some()).map(|(k, _)| k.to_string_lossy().into_owned()).collect();
            for must in ["MIRROR_HOME", "MIRROR_USER", "DB_PATH", "XDG_CONFIG_HOME"] {
                assert!(keys.iter().any(|k| k == must), "{must} is set");
            }
        }
    }

    #[test]
    fn creating_a_home_tells_the_name_after_the_binding_and_never_fails_because_of_it() {
        let main = include_str!("main.rs");
        let create = &main[main.find("fn create_mirror_home(").unwrap()..];
        let create = &create[..create.find("\n}\n").unwrap()];
        let bind = create.find("bind_marked_home(").expect("the home is bound");
        let tell = create.find("user_identity::tell_the_name(").expect("the name is told");
        assert!(bind < tell, "the name is told to the home that was bound");
        assert!(create.contains("display_name: Option<String>"));
        assert!(!create[tell..].contains("?;"), "a failure to tell the name never undoes the creation");
    }
}
