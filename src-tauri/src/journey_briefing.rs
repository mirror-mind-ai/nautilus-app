//! CR263: a Journey's content whole, read from Mirror for the Journey Briefing panel.
//!
//! The registry carries only a collapsed `## Description`. The briefing is the Journey's `identity`
//! content, the text the runtime delivers to every turn, which the Core answers through
//! `readJourney` (Core CR217, mirror-mind 0.44.2). The read is made each time the panel asks, so a
//! `mirror identity set` shows without a restart.
//!
//! CV-017.DS-002.TS-2: the app writes a briefing through the same Core, by the `mirror` command the
//! embedded package ships (`identity set journey <id>`), run with the app's own Node on the bound home
//! only. The library the host loads has no identity write; the command has, and needs no Core change.
//! The write is checked twice through `readJourney`: before, that the briefing is still the one the
//! text was composed from; after, that Mirror keeps the text that was written.

use crate::mirror_home::MarkedHome;
use serde_json::{json, Value};
use std::io::{Read, Write};
use std::path::{Path, PathBuf};
use std::process::{Command, Stdio};
use std::time::{Duration, Instant};
use tauri::AppHandle;

pub(crate) const READ_JOURNEY_METHOD: &str = "readJourney";

const UNREADABLE: &str = "Mirror answered without this Journey's content.";

/// The Core's request for one Journey, by its exact id.
pub(crate) fn journey_briefing_call(journey_id: &str) -> Value {
    json!({ "journeyId": journey_id })
}

/// What the panel reads of the Core's answer: the Journey's id, name, content and `updatedAt`,
/// each a text. The content is passed on whole and may be empty.
pub(crate) fn journey_briefing_answer(result: &Value) -> Result<Value, String> {
    let text = |key: &str| result.get(key).and_then(Value::as_str);
    match (text("id"), text("name"), text("content"), text("updatedAt")) {
        (Some(id), Some(name), Some(content), Some(updated_at)) if !id.is_empty() => {
            Ok(json!({ "id": id, "name": name, "content": content, "updatedAt": updated_at }))
        }
        _ => Err(UNREADABLE.to_string()),
    }
}

/// How long one write may take. Each write first copies the whole database (the Core's pre-write
/// backup): about 2 to 3 s on a home of 120 MB, measured on 2026-11-30.
pub(crate) const WRITE_JOURNEY_BRIEFING_WAIT: Duration = Duration::from_secs(60);

pub(crate) const BRIEFING_CHANGED: &str = "The briefing changed after Nautilus read it, so nothing was written.";
const BRIEFING_NOT_KEPT: &str = "Mirror does not hold the briefing Nautilus wrote.";
const BRIEFING_EMPTY: &str = "A briefing cannot be empty.";
const STDERR_TAIL_BYTES: usize = 16 * 1024;

/// The embedded Core's `mirror` program, `bin/mirror.js` of the package the runtime carries.
pub(crate) fn embedded_mirror_script(runtime_dir: &Path) -> PathBuf {
    runtime_dir.join("node_modules").join("mirror-mind").join("bin").join("mirror.js")
}

/// `identity set journey <id>` for `home` only, its content to come on standard input. Nothing of the
/// app's own environment reaches it: the home's three variables (CR177: `MIRROR_USER` is the home's
/// folder name), and a configuration folder that does not exist, so no `~/.config/mirror/env` can
/// name another home.
pub(crate) fn briefing_write_command(runtime_dir: &Path, home: &MarkedHome, journey_id: &str) -> Command {
    let mut command = Command::new(crate::platform::runtime_node_bin(runtime_dir));
    crate::platform::without_console(&mut command);
    command
        .arg(embedded_mirror_script(runtime_dir))
        .args(["identity", "set", "journey", journey_id])
        .current_dir(&home.home_path)
        .env_clear()
        .env("MIRROR_HOME", &home.home_path)
        .env("MIRROR_USER", home.home_path.file_name().unwrap_or_default())
        .env("DB_PATH", &home.db_path)
        .env("XDG_CONFIG_HOME", home.home_path.join(".mirror-desktop").join("no-user-configuration"));
    crate::platform::system_environment(&mut command);
    command
}

/// The last `limit` bytes `reader` gives, read to its end so the child never blocks on a full pipe.
fn drain_tail(mut reader: impl Read, limit: usize) -> String {
    let mut kept: Vec<u8> = Vec::new();
    let mut buffer = [0u8; 4096];
    while let Ok(read) = reader.read(&mut buffer) {
        if read == 0 {
            break;
        }
        kept.extend_from_slice(&buffer[..read]);
        if kept.len() > limit {
            kept.drain(..kept.len() - limit);
        }
    }
    String::from_utf8_lossy(&kept).into_owned()
}

/// Run `command` with `content` on its standard input, for at most `wait`.
pub(crate) fn run_briefing_write(mut command: Command, content: &str, wait: Duration) -> Result<(), String> {
    command.stdin(Stdio::piped()).stdout(Stdio::piped()).stderr(Stdio::piped());
    let mut child = command.spawn().map_err(|error| format!("Nautilus could not run Mirror to write the briefing: {error}"))?;
    let mut stdin = child.stdin.take().expect("stdin is piped");
    let bytes = content.as_bytes().to_vec();
    let writer = std::thread::spawn(move || {
        let _ = stdin.write_all(&bytes);
    });
    let stdout = child.stdout.take().expect("stdout is piped");
    let stderr = child.stderr.take().expect("stderr is piped");
    let out = std::thread::spawn(move || drain_tail(stdout, STDERR_TAIL_BYTES));
    let err = std::thread::spawn(move || drain_tail(stderr, STDERR_TAIL_BYTES));
    let started = Instant::now();
    let status = loop {
        match child.try_wait() {
            Ok(Some(status)) => break status,
            Ok(None) if started.elapsed() >= wait => {
                let _ = child.kill();
                let _ = child.wait();
                return Err(format!("Mirror took more than {} s to write the briefing, so Nautilus stopped it.", wait.as_secs()));
            }
            Ok(None) => std::thread::sleep(Duration::from_millis(20)),
            Err(error) => return Err(format!("Nautilus lost track of Mirror while it wrote the briefing: {error}")),
        }
    };
    let _ = writer.join();
    let _ = out.join();
    let said = err.join().unwrap_or_default();
    if status.success() {
        return Ok(());
    }
    let reason = said.lines().rev().map(str::trim).find(|line| !line.is_empty()).map(|line| line.trim_start_matches("Error: ").to_string());
    Err(match reason {
        Some(reason) => format!("Mirror refused to write the briefing: {reason}"),
        None => format!("Mirror refused to write the briefing ({status})."),
    })
}

/// Write `content` as a Journey's briefing, by `run`, only if `read` still answers the `updatedAt` it
/// was composed from, and only once `read` shows the Journey exists: `identity set` would make a new
/// one for an id Mirror does not know. The answer is the briefing as Mirror holds it afterwards, with
/// `written`. A write that changes nothing is not sent.
pub(crate) fn write_briefing_with(
    mut read: impl FnMut() -> Result<Value, String>,
    run: impl FnOnce() -> Result<(), String>,
    content: &str,
    expected_updated_at: &str,
) -> Result<Value, String> {
    if content.trim().is_empty() {
        return Err(BRIEFING_EMPTY.to_string());
    }
    let current = read()?;
    if current["updatedAt"].as_str() != Some(expected_updated_at) {
        return Err(BRIEFING_CHANGED.to_string());
    }
    if current["content"].as_str() == Some(content) {
        let mut answer = current;
        answer["written"] = json!(false);
        return Ok(answer);
    }
    let ran = run();
    // Read back even when the run failed: a write stopped after Mirror committed it is a write.
    match read() {
        Ok(mut after) if after["content"].as_str() == Some(content) => {
            after["written"] = json!(true);
            Ok(after)
        }
        Ok(_) => Err(ran.err().unwrap_or_else(|| BRIEFING_NOT_KEPT.to_string())),
        Err(error) => Err(ran.err().unwrap_or(error)),
    }
}

fn read_briefing(app: &AppHandle, home: &MarkedHome, journey_id: &str) -> Result<Value, String> {
    let result = crate::mirror_host_bridge::request_for(
        app,
        home,
        READ_JOURNEY_METHOD,
        json!({ "request": journey_briefing_call(journey_id) }),
    )
    .map_err(crate::mirror_host_bridge::describe_journey_refusal)?;
    journey_briefing_answer(&result)
}

/// CV-017.DS-002.TS-2: write one Journey's briefing whole. Async, like the installers: the command
/// copies the whole database before it writes, so it runs on a blocking thread and takes the command
/// guard only for the two reads, never while Mirror writes.
#[tauri::command]
pub(crate) async fn write_journey_briefing(
    app: AppHandle,
    journey_id: String,
    content: String,
    expected_updated_at: String,
) -> Result<Value, String> {
    let journey_id = crate::sanitize_journey_id(&journey_id)?;
    if journey_id.starts_with('-') {
        return Err("Nautilus cannot write the briefing of a Journey whose id starts with a hyphen.".to_string());
    }
    let home = crate::mirror_host_bridge::active_home(&app)?;
    let runtime_dir = crate::mirror_host_bridge::current_runtime_dir()?;
    tauri::async_runtime::spawn_blocking(move || {
        let read = || {
            let _serialized = crate::native_command_serialization::acquire();
            read_briefing(&app, &home, &journey_id)
        };
        let run = || run_briefing_write(briefing_write_command(&runtime_dir, &home, &journey_id), &content, WRITE_JOURNEY_BRIEFING_WAIT);
        write_briefing_with(read, run, &content, &expected_updated_at)
    })
    .await
    .map_err(|error| format!("The briefing write stopped: {error}"))?
}

#[tauri::command(async)]
pub(crate) fn read_journey_briefing(app: AppHandle, journey_id: String) -> Result<Value, String> {
    let _serialized = crate::native_command_serialization::acquire();
    let journey_id = crate::sanitize_journey_id(&journey_id)?;
    let home = crate::mirror_host_bridge::active_home(&app)?;
    let result = crate::mirror_host_bridge::request_for(
        &app,
        &home,
        READ_JOURNEY_METHOD,
        json!({ "request": journey_briefing_call(&journey_id) }),
    )
    .map_err(crate::mirror_host_bridge::describe_journey_refusal)?;
    journey_briefing_answer(&result)
}

#[cfg(test)]
mod tests {
    use super::*;
    use crate::mirror_home::MarkedHome;
    use crate::mirror_host::{MirrorHost, MirrorHostConfig, MirrorHostError};
    use std::path::PathBuf;

    #[test]
    fn a_read_names_one_journey_id() {
        assert_eq!(journey_briefing_call("mirror-desktop"), json!({"journeyId": "mirror-desktop"}));
        assert_eq!(READ_JOURNEY_METHOD, "readJourney");
    }

    #[test]
    fn the_answer_keeps_the_content_whole_and_only_what_the_panel_reads() {
        let content = "# T\n**Status:** active\n\n## Description\n\nOne.\n\nTwo.\n";
        let answer = journey_briefing_answer(&json!({
            "id": "sample", "name": "Sample", "content": content, "updatedAt": "2026-11-21T10:00:00Z", "extra": 1
        }))
        .unwrap();
        assert_eq!(answer, json!({"id": "sample", "name": "Sample", "content": content, "updatedAt": "2026-11-21T10:00:00Z"}));
        let empty = journey_briefing_answer(&json!({"id": "sample", "name": "sample", "content": "", "updatedAt": "t"})).unwrap();
        assert_eq!(empty["content"], "");
    }

    #[test]
    fn a_malformed_answer_is_refused_in_words_not_shown_as_an_empty_briefing() {
        for bad in [
            json!(null),
            json!("text"),
            json!({"id": "", "name": "n", "content": "c", "updatedAt": "t"}),
            json!({"id": "a", "name": "n", "content": 7, "updatedAt": "t"}),
            json!({"id": "a", "name": "n", "content": "c"}),
        ] {
            assert_eq!(journey_briefing_answer(&bad).unwrap_err(), UNREADABLE, "{bad}");
        }
    }

    #[test]
    fn an_unknown_journey_is_refused_in_the_navigators_words() {
        let refused = MirrorHostError::Rejected {
            name: "JourneyCallRejectedError".into(),
            reason: "unknown_journey".into(),
            message: "unknown_journey".into(),
        };
        assert_eq!(crate::mirror_host_bridge::describe_journey_refusal(refused), "Journey no longer exists in Mirror.");
    }

    #[test]
    fn the_command_serialises_and_sanitises_before_it_asks() {
        let source = include_str!("journey_briefing.rs");
        let command = &source[source.find("pub(crate) fn read_journey_briefing").unwrap()..source.find("#[cfg(test)]").unwrap()];
        assert!(command.find("native_command_serialization::acquire()").unwrap() < command.find("sanitize_journey_id").unwrap());
        assert!(command.find("sanitize_journey_id").unwrap() < command.find("request_for").unwrap());
    }

    fn sample_home() -> MarkedHome {
        let home_path = PathBuf::from("/").join("Users").join("ana").join("Mirror Homes").join("ana");
        MarkedHome {
            db_path: home_path.join("memory.db"),
            home_path,
            marker: crate::mirror_home::HomeMarker { home_id: "home-ana".into(), created_at: "2026-11-30T00:00:00Z".into() },
        }
    }

    #[test]
    fn the_write_runs_the_embedded_command_for_the_bound_home_only() {
        let runtime = PathBuf::from("/").join("Applications").join("Nautilus for Mirror.app").join("Contents").join("Resources").join("mirror-host");
        let home = sample_home();
        let command = briefing_write_command(&runtime, &home, "escrita");
        assert_eq!(PathBuf::from(command.get_program()), crate::platform::runtime_node_bin(&runtime));
        let args: Vec<PathBuf> = command.get_args().map(PathBuf::from).collect();
        let expected: Vec<PathBuf> = vec![
            runtime.join("node_modules").join("mirror-mind").join("bin").join("mirror.js"),
            "identity".into(), "set".into(), "journey".into(), "escrita".into(),
        ];
        assert_eq!(args, expected);
        assert_eq!(command.get_current_dir(), Some(home.home_path.as_path()));
        let mut environment: Vec<(String, String)> = command
            .get_envs()
            .filter_map(|(key, value)| value.map(|value| (key.to_string_lossy().into_owned(), value.to_string_lossy().into_owned())))
            .filter(|(key, _)| key != "SYSTEMROOT" && key != "SYSTEMDRIVE")
            .collect();
        environment.sort();
        let at = |path: PathBuf| path.to_string_lossy().into_owned();
        assert_eq!(environment, vec![
            ("DB_PATH".to_string(), at(home.home_path.join("memory.db"))),
            ("MIRROR_HOME".to_string(), at(home.home_path.clone())),
            ("MIRROR_USER".to_string(), "ana".to_string()),
            ("XDG_CONFIG_HOME".to_string(), at(home.home_path.join(".mirror-desktop").join("no-user-configuration"))),
        ]);
        // Nothing of the app's own environment: the clear comes before every variable is set.
        let source = include_str!("journey_briefing.rs");
        let body = &source[source.find("pub(crate) fn briefing_write_command").unwrap()..source.find("fn drain_tail").unwrap()];
        assert!(body.find(".env_clear()").unwrap() < body.find(".env(\"MIRROR_HOME\"").unwrap());
    }

    fn briefing(content: &str, updated_at: &str) -> Value {
        json!({"id": "escrita", "name": "Escrita", "content": content, "updatedAt": updated_at})
    }

    #[test]
    fn a_briefing_that_changed_since_it_was_read_is_not_written() {
        let mut ran = false;
        let refused = write_briefing_with(|| Ok(briefing("old", "t2")), || { ran = true; Ok(()) }, "new", "t1").unwrap_err();
        assert_eq!(refused, BRIEFING_CHANGED);
        assert!(!ran);
    }

    #[test]
    fn a_journey_mirror_does_not_hold_is_never_written_into_being() {
        // `identity set` creates the row of an id it does not know; the read refuses first.
        let mut ran = false;
        let refused = write_briefing_with(|| Err("Journey no longer exists in Mirror.".to_string()), || { ran = true; Ok(()) }, "new", "t1").unwrap_err();
        assert_eq!(refused, "Journey no longer exists in Mirror.");
        assert!(!ran);
    }

    #[test]
    fn an_empty_text_is_refused_before_anything_is_read() {
        let mut reads = 0;
        let refused = write_briefing_with(|| { reads += 1; Ok(briefing("old", "t1")) }, || Ok(()), " \n", "t1").unwrap_err();
        assert_eq!(refused, BRIEFING_EMPTY);
        assert_eq!(reads, 0);
    }

    #[test]
    fn the_same_text_is_not_sent_again() {
        let mut ran = false;
        let answer = write_briefing_with(|| Ok(briefing("same", "t1")), || { ran = true; Ok(()) }, "same", "t1").unwrap();
        assert_eq!(answer["written"], false);
        assert!(!ran);
    }

    #[test]
    fn a_write_is_confirmed_by_reading_the_briefing_back() {
        let stored = std::cell::RefCell::new(briefing("old", "t1"));
        let answer = write_briefing_with(
            || Ok(stored.borrow().clone()),
            || { *stored.borrow_mut() = briefing("new", "t2"); Ok(()) },
            "new",
            "t1",
        )
        .unwrap();
        assert_eq!(answer, json!({"id": "escrita", "name": "Escrita", "content": "new", "updatedAt": "t2", "written": true}));
    }

    #[test]
    fn a_text_mirror_does_not_keep_is_a_failure_and_says_why() {
        let reads = std::cell::Cell::new(0);
        let read = || { reads.set(reads.get() + 1); Ok(if reads.get() == 1 { briefing("old", "t1") } else { briefing("someone else's", "t3") }) };
        assert_eq!(write_briefing_with(read, || Ok(()), "new", "t1").unwrap_err(), BRIEFING_NOT_KEPT);
        let reads = std::cell::Cell::new(0);
        let read = || { reads.set(reads.get() + 1); Ok(briefing("old", "t1")) };
        assert_eq!(write_briefing_with(read, || Err("Mirror refused to write the briefing: locked".into()), "new", "t1").unwrap_err(), "Mirror refused to write the briefing: locked");
    }

    #[test]
    fn a_write_stopped_after_mirror_kept_it_is_a_write() {
        let reads = std::cell::Cell::new(0);
        let read = || { reads.set(reads.get() + 1); Ok(if reads.get() == 1 { briefing("old", "t1") } else { briefing("new", "t2") }) };
        let answer = write_briefing_with(read, || Err("Mirror took more than 60 s to write the briefing, so Nautilus stopped it.".into()), "new", "t1").unwrap();
        assert_eq!(answer["written"], true);
    }

    #[test]
    fn the_command_guard_is_not_held_while_mirror_writes() {
        let read = || {
            let _serialized = crate::native_command_serialization::acquire();
            Ok(briefing("old", "t1"))
        };
        let mut free = false;
        let _ = write_briefing_with(read, || { free = crate::native_command_serialization::free_within(Duration::from_secs(5)); Ok(()) }, "new", "t1");
        assert!(free, "the guard was held while the write ran");
        let source = include_str!("journey_briefing.rs");
        let command = &source[source.find("pub(crate) async fn write_journey_briefing").unwrap()..source.find("pub(crate) fn read_journey_briefing").unwrap()];
        assert_eq!(command.matches("native_command_serialization::acquire()").count(), 1);
        assert!(command.find("let read = ||").unwrap() < command.find("native_command_serialization::acquire()").unwrap());
        assert!(command.find("native_command_serialization::acquire()").unwrap() < command.find("let run = ||").unwrap());
        assert!(command.find("sanitize_journey_id").unwrap() < command.find("active_home").unwrap());
        assert!(command.contains("journey_id.starts_with('-')"));
    }

    #[cfg(unix)]
    #[test]
    fn the_content_goes_to_mirror_on_standard_input_exactly() {
        let scratch = std::env::temp_dir().join(format!("cv017-briefing-stdin-{}", std::process::id()));
        let _ = std::fs::remove_dir_all(&scratch);
        std::fs::create_dir_all(&scratch).unwrap();
        let received = scratch.join("received.md");
        let mut command = Command::new("/bin/sh");
        command.args(["-c", "cat > \"$0\""]).arg(&received);
        let content = "# Escrita\n**Status:** active\n\n## Language\n\nPortugu\u{ea}s, com acentos.\n";
        run_briefing_write(command, content, Duration::from_secs(10)).unwrap();
        assert_eq!(std::fs::read_to_string(&received).unwrap(), content);
        let _ = std::fs::remove_dir_all(&scratch);
    }

    #[cfg(unix)]
    #[test]
    fn a_refusal_says_mirrors_own_last_words() {
        let mut command = Command::new("/bin/sh");
        command.args(["-c", "cat > /dev/null; echo 'Error: content is empty.' >&2; exit 1"]);
        assert_eq!(run_briefing_write(command, "x", Duration::from_secs(10)).unwrap_err(), "Mirror refused to write the briefing: content is empty.");
    }

    #[cfg(unix)]
    #[test]
    fn a_write_that_does_not_end_is_stopped_at_its_bound() {
        let mut command = Command::new("/bin/sh");
        command.args(["-c", "exec sleep 30"]);
        let started = Instant::now();
        let refused = run_briefing_write(command, "x", Duration::from_millis(300)).unwrap_err();
        assert!(started.elapsed() < Duration::from_secs(10), "{:?}", started.elapsed());
        assert!(refused.contains("so Nautilus stopped it"), "{refused}");
    }

    /// Through the real Core (0.44.2), by the embedded command: the stale write refused, the write
    /// kept exactly, and the launcher the agent runs answering for the same home. Run as the other
    /// `real_host` tests are.
    #[test]
    #[ignore]
    fn real_host_writes_a_briefing_through_the_embedded_mirror_command() {
        let runtime = PathBuf::from(std::env::var("MIRROR_HOST_RUNTIME").expect("MIRROR_HOST_RUNTIME"));
        let parent = std::env::temp_dir().join(format!("mirror-briefing-write-{}", std::process::id()));
        let _ = std::fs::remove_dir_all(&parent);
        std::fs::create_dir_all(&parent).unwrap();
        let parent = parent.canonicalize().unwrap();
        let mut host = MirrorHost::new(MirrorHostConfig::for_runtime(runtime.clone()));
        host.request("createMarkedHome", json!({"request": {"homePath": parent.join("ana"), "userName": "ana"}})).unwrap();
        let home = MarkedHome::open(&parent.join("ana")).unwrap();
        host.request_for_home(
            &home,
            "addJourney",
            json!({"request": {"slug": "escrita", "name": "Escrita", "description": "Um lugar para escrever o livro, com seus capitulos e seu ritmo.", "parentId": null, "position": 0}}),
        )
        .unwrap();
        let host = std::cell::RefCell::new(host);
        let read = || {
            host.borrow_mut()
                .request_for_home(&home, READ_JOURNEY_METHOD, json!({"request": journey_briefing_call("escrita")}))
                .map_err(crate::mirror_host_bridge::describe_journey_refusal)
                .and_then(|result| journey_briefing_answer(&result))
        };
        let before = read().unwrap();
        let written = format!("{}\n\n## Language\n\nPortugu\u{ea}s (`pt-BR`).\n", before["content"].as_str().unwrap().trim_end());
        let run = || run_briefing_write(briefing_write_command(&runtime, &home, "escrita"), &written, WRITE_JOURNEY_BRIEFING_WAIT);
        assert_eq!(write_briefing_with(read, run, &written, "not-the-read-one").unwrap_err(), BRIEFING_CHANGED);
        let run = || run_briefing_write(briefing_write_command(&runtime, &home, "escrita"), &written, WRITE_JOURNEY_BRIEFING_WAIT);
        let answer = write_briefing_with(read, run, &written, before["updatedAt"].as_str().unwrap()).unwrap();
        assert_eq!(answer["written"], true);
        assert_eq!(read().unwrap()["content"].as_str(), Some(written.as_str()));
        assert!(home.home_path.join("backups").join("frontdoor-pre-write-backup.db").is_file());

        // The agent's `mirror`, by the launcher laid out beside the runtime, with what a turn is given.
        #[cfg(unix)]
        {
            let launcher = crate::mirror_host_bridge::mirror_launcher_directory(&runtime).expect("the runtime carries the launcher");
            let run_agent = |args: &[&str]| {
                Command::new("/bin/sh")
                    .arg("-c")
                    .arg(format!("mirror {}", args.join(" ")))
                    .env_clear()
                    .env("PATH", format!("{}:/usr/bin:/bin", launcher.display()))
                    .env("MIRROR_HOME", &home.home_path)
                    .env("MIRROR_USER", "ana")
                    .env("DB_PATH", &home.db_path)
                    .env("XDG_CONFIG_HOME", parent.join("no-configuration"))
                    .output()
                    .unwrap()
            };
            let version = run_agent(&["--version"]);
            let pin: Value = serde_json::from_str(include_str!("../../mirror-host/pin.json")).unwrap();
            assert_eq!(String::from_utf8_lossy(&version.stdout).trim(), pin["core"]["version"].as_str().unwrap());
            let got = run_agent(&["identity", "get", "journey", "escrita"]);
            assert!(got.status.success(), "{}", String::from_utf8_lossy(&got.stderr));
            assert_eq!(String::from_utf8_lossy(&got.stdout).trim_end(), written.trim_end());
        }
        let _ = std::fs::remove_dir_all(&parent);
    }

    /// Through the real Core (0.44.2): the content whole, the empty one, and the unknown Journey.
    /// Run with `MIRROR_HOST_RUNTIME` set to a laid-out runtime and `--ignored`.
    #[test]
    #[ignore]
    fn real_host_reads_a_journeys_content_whole() {
        let runtime = PathBuf::from(std::env::var("MIRROR_HOST_RUNTIME").expect("MIRROR_HOST_RUNTIME"));
        let parent = std::env::temp_dir().join(format!("mirror-bridge-briefing-{}", std::process::id()));
        let _ = std::fs::remove_dir_all(&parent);
        std::fs::create_dir_all(&parent).unwrap();
        let parent = parent.canonicalize().unwrap();
        let mut host = MirrorHost::new(MirrorHostConfig::for_runtime(runtime));
        host.request("createMarkedHome", json!({"request": {"homePath": parent.join("ana"), "userName": "ana"}})).unwrap();
        let home = MarkedHome::open(&parent.join("ana")).unwrap();
        let description = "Um lugar para escrever o livro, com seus capitulos e seu ritmo.";
        host.request_for_home(
            &home,
            "addJourney",
            json!({"request": {"slug": "escrita", "name": "Escrita", "description": description, "parentId": null, "position": 0}}),
        )
        .unwrap();
        let read = |host: &mut MirrorHost, id: &str| {
            host.request_for_home(&home, READ_JOURNEY_METHOD, json!({"request": journey_briefing_call(id)}))
                .map_err(crate::mirror_host_bridge::describe_journey_refusal)
                .and_then(|result| journey_briefing_answer(&result))
        };
        let answer = read(&mut host, "escrita").unwrap();
        assert_eq!(answer["id"], "escrita");
        assert_eq!(answer["name"], "Escrita");
        let content = answer["content"].as_str().unwrap();
        assert!(content.contains("## Description"), "{content}");
        assert!(content.contains(description), "{content}");
        assert!(answer["updatedAt"].as_str().is_some_and(|at| !at.is_empty()));
        assert_eq!(read(&mut host, "no-such-journey").unwrap_err(), "Journey no longer exists in Mirror.");
        let _ = std::fs::remove_dir_all(&parent);
    }
}
