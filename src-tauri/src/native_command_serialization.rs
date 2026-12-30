//! CR149: the serialisation the main thread used to provide, now explicit.
//!
//! Until CR149 every non-`async` command ran inline on the macOS main thread, inside the
//! `WKURLSchemeHandler` callback that delivers Tauri's IPC. `sample` showed a settlement spending
//! **5,984 ms on that thread** — reading, parsing, re-serialising and fsyncing multi-megabyte JSON
//! on the thread AppKit uses to deliver key events to every window of the process. That is the
//! whole-app freeze during `Finishing`, and why it crossed Journeys.
//!
//! Moving commands to `#[tauri::command(async)]` frees the main thread, but it also removes an
//! accidental guarantee: the main thread serialised every one of those commands against every
//! other. Nothing in the data layer was ever asked to tolerate two commands at once.
//!
//! This module restores exactly that guarantee, by construction, so the thread move changes *where*
//! the work runs and nothing else. Every converted command acquires this lock as its first
//! statement. Finer-grained locking is a later decision with its own evidence; this slice's claim
//! is "same semantics, different thread", and the tests below hold it to that.
//!
//! The lock is a `std::sync::Mutex` held across blocking I/O on a tokio worker. That is acceptable
//! because converted commands never `.await` while holding it, and the renderer awaits settlement
//! phases one at a time, so the queue depth is small against the runtime's worker count.

use std::sync::{Mutex, MutexGuard};

static SERIAL: Mutex<()> = Mutex::new(());

/// Acquire the command serialisation guard. A poisoned lock is recovered rather than propagated:
/// a panic inside one command must not make every later command fail.
pub(crate) fn acquire() -> MutexGuard<'static, ()> {
    SERIAL.lock().unwrap_or_else(|poisoned| poisoned.into_inner())
}

/// Whether the guard can be taken within `limit`: true when no command holds it, or one that does
/// lets go in time. A test's way to see that a command released the guard before a long wait.
#[cfg(test)]
pub(crate) fn free_within(limit: std::time::Duration) -> bool {
    let started = std::time::Instant::now();
    loop {
        match SERIAL.try_lock() {
            Ok(_) | Err(std::sync::TryLockError::Poisoned(_)) => return true,
            Err(std::sync::TryLockError::WouldBlock) if started.elapsed() >= limit => return false,
            Err(std::sync::TryLockError::WouldBlock) => std::thread::sleep(std::time::Duration::from_millis(10)),
        }
    }
}

#[cfg(test)]
mod tests {
    use std::collections::BTreeSet;

    /// Every file that declares a `#[tauri::command]`. A command in a file not listed here would be
    /// invisible to these tests, so the count assertion below pins the total.
    const SOURCES: &[&str] = &[
        include_str!("main.rs"),
        include_str!("voice_transcription.rs"),
        include_str!("whats_new_state.rs"),
        include_str!("persona_carry_state.rs"),
        include_str!("journey_appearance.rs"),
        include_str!("agent_settings.rs"),
        include_str!("model_intents.rs"),
        include_str!("pi_install.rs"),
        include_str!("pi_auth.rs"),
        include_str!("claude_sign_in.rs"),
        include_str!("openrouter_key.rs"),
        include_str!("mirror_learning.rs"),
        include_str!("mirror_context.rs"),
        include_str!("persona_admin.rs"),
        include_str!("journey_briefing.rs"),
        include_str!("journey_memory.rs"),
        include_str!("pasted_image.rs"),
        include_str!("clipboard_files.rs"),
    ];

    /// Commands that stay on the main thread. Each is either a native dialog, hands off to another
    /// application, or is window lifecycle — none reads or writes application data, so none can
    /// race a serialised command.
    const KEPT_ON_MAIN_THREAD: &[&str] = &[
        "choose_file_attachments",
        "choose_project_directory",
        "choose_runtime_directory",
        "open_external_url",
        "open_journey_document",
        "open_journey_folder",
        "open_local_reference",
        "reveal_journey_artifact",
        "confirm_desktop_quit",
        "cancel_desktop_quit",
        "desktop_close_quits_app",
        "inspect_runtime_channel",
    ];

    /// The commands the main-thread sample caught during one settlement, by name. The conversion
    /// set must contain every one of them or the measurement was not acted on.
    const MEASURED_HOT: &[&str] = &[
        "append_mirror_outbox_item",
        "enqueue_mirror_append_item",
        "acknowledge_mirror_append_item",
        "transition_turn_journal",
        "save_dedicated_journey_conversation",
        "inspect_dedicated_pi_transcript",
        "reconcile_pi_backed_mirror_delivery_debt",
        "refresh_conversation_segments",
        "list_turn_journal",
        "publish_conversation_segment_projections",
    ];

    fn without_comments(source: &str) -> String {
        let mut out = String::with_capacity(source.len());
        let mut in_block = false;
        for line in source.lines() {
            let mut rest = line;
            let mut kept = String::new();
            loop {
                if in_block {
                    match rest.find("*/") {
                        Some(end) => { in_block = false; rest = &rest[end + 2..]; }
                        None => { rest = ""; break; }
                    }
                } else if let Some(start) = rest.find("/*") {
                    kept.push_str(&rest[..start]);
                    in_block = true;
                    rest = &rest[start + 2..];
                } else {
                    break;
                }
            }
            if !in_block {
                let line_comment = rest.find("//").unwrap_or(rest.len());
                kept.push_str(&rest[..line_comment]);
            }
            out.push_str(&kept);
            out.push('\n');
        }
        out
    }

    /// `(attribute, is_async_attr, is_async_fn, name, body)` for every `#[tauri::command…]` in a
    /// source file, with the body sliced by brace depth.
    fn commands(source: &str) -> Vec<(bool, bool, String, String)> {
        let src = without_comments(source);
        let mut out = Vec::new();
        let mut from = 0;
        while let Some(at) = src[from..].find("#[tauri::command") {
            let at = from + at;
            let attr_end = at + src[at..].find(']').expect("attribute closes") + 1;
            let attr = &src[at..attr_end];
            let sig_start = attr_end;
            let brace = sig_start + src[sig_start..].find('{').expect("fn body opens");
            let sig = &src[sig_start..brace];
            let fn_at = sig.find("fn ").expect("fn keyword");
            let name: String = sig[fn_at + 3..].chars().take_while(|c| c.is_alphanumeric() || *c == '_').collect();
            let async_fn = sig[..fn_at].contains("async");
            let mut depth = 0usize;
            let mut end = brace;
            for (i, ch) in src[brace..].char_indices() {
                match ch { '{' => depth += 1, '}' => { depth -= 1; if depth == 0 { end = brace + i; break; } } _ => {} }
            }
            out.push((attr.contains("async"), async_fn, name, src[brace + 1..end].to_string()));
            from = end;
        }
        out
    }

    fn all_commands() -> Vec<(bool, bool, String, String)> {
        let v: Vec<_> = SOURCES.iter().flat_map(|s| commands(s)).collect();
        // CR160 added `inspect_pi_session_leaf`, serialised and off the main thread: 90 → 91.
        // CV-010.DS-005 slice 2d-1 added `bind_mirror_home`, serialised and off the main thread: 92 → 93.
        // CV-010.DS-005 slice 2f-2 removed the Python binding's candidate, discovery, validate and
        // save commands: 93 → 89.
        // CV-010.DS-005 slice 3a added `create_mirror_home`, serialised and off the main thread: 89 → 90.
        // CV-010.DS-005 slice 3b added `install_pi`, async, its long work on a blocking thread: 90 → 91.
        // CV-010.DS-005 slice 3c-1 added the four sign-in commands, async, Pi's work off the
        // command thread and the sign-in serialised by its own slot: 91 → 95.
        // CV-010.DS-005 slice 3c-2 added `disconnect_pi_provider` and the five OpenRouter key commands,
        // async, the Keychain and the key check on their own: 95 → 101.
        // CV-010.DS-005 slice 4a added `mirror_learning_status`, async, an in-memory read: 101 → 102.
        // CV-010.DS-005 slice 5a added `inspect_home_for_adoption` and `adopt_mirror_home`, serialised and
        // off the main thread: 102 → 104.
        // CR173 added `install_anthropic_provider`, async, its long work on a blocking thread: 104 → 105.
        // CR184 added `load_dedicated_journey_conversation_metadata`, serialised and off the main
        // thread: 105 → 106.
        // RS028 group B added `preview_journey_workspace`, serialised and off the main thread, a
        // read of the folder the next turn would use: 106 → 107. Then `open_journey_workspace`,
        // the same read followed by one spawn of the file manager: 107 → 108.
        // RS028 group D (CR204) added `preview_journey_deletion`, serialised and off the main thread,
        // a read of Mirror's preview and of the Journey's files: 108 → 109.
        // CR218 found two files missing from SOURCES: `mirror_context.rs` with CR216's
        // `load_persona_names`, and `persona_admin.rs` with CR217's `read_persona` and
        // `update_persona`. Listed, and the two that did not take the guard now take it: 109 → 112.
        // CR218 added `import_persona_image`, `load_persona_images` and `remove_persona_image`,
        // serialised and off the main thread: 112 → 115.
        // CR221 added `list_personas`, serialised and off the main thread: 115 → 116.
        // CR222 and CR223 added `create_persona`, `preview_persona_deletion` and `delete_persona`,
        // serialised and off the main thread: 116 → 119.
        // Windows close-quits added `desktop_close_quits_app`, window lifecycle kept on the main
        // thread, a platform constant that reads no application data: 119 → 120.
        // Persona medals added `choose_persona_medal`, serialised and off the main thread, a
        // bundled image written to the home's persona store: 120 → 121.
        // CR156 added `open_journey_folder`, kept on the main thread like `open_journey_document`
        // because it only hands a bounded folder path to the OS file manager: 121 → 122.
        // CR262 added `inspect_claude_sign_in`, `start_claude_login`, `answer_claude_login` and
        // `cancel_claude_login`, async like Pi's sign-in commands, which spawn and use
        // spawn_blocking: 122 → 126.
        // CR275 added `update_anthropic_provider`, async, its long work on a blocking thread: 127 → 128.
        // CR282 added `sign_out_of_claude`, async like the Claude sign-in commands, its work on a
        // blocking thread: 128 → 129.
        // CR286 found `journey_memory.rs` missing from SOURCES, with PR #30's `list_journey_memories`,
        // serialised and off the main thread. Listed: 129 → 130.
        // `save_pasted_image` (pasted_image.rs) keeps an image pasted into the Composer in the Journey's
        // folder, serialised and off the main thread: 130 → 131.
        // `inspect_clipboard_files` (clipboard_files.rs) reads which files a paste is about and inspects
        // them as dropped files, serialised and off the main thread: 131 → 132.
        // CV-017.DS-001.TS-2 added `create_journey_ground`, serialised and off the main thread, which makes
        // the folder and the five starting files of a Journey about to be created: 132 → 133.
        // CV-017.DS-001.US-1 added `preview_journey_ground`, serialised and off the main thread, a read of the
        // folder the form would create and of which starting files it would add: 133 → 134.
        // CV-017.DS-001 after the Navigator's validation: the create path is `prepare_journey_ground` (which
        // replaced `create_journey_ground`, so the count stands), then the Core, then `settle_journey_ground`,
        // which fills a registered Journey's folder or gives a refused one its folder back: 134 → 135.
        // CV-017.DS-002.TS-2 added `write_journey_briefing`, async like the installers: the embedded `mirror`
        // copies the whole database before it writes, so the command guard is taken only for its two reads
        // of the briefing, never while Mirror writes: 135 → 136.
        // CR364 added `copy_wsl_home_to_windows`, serialised and off the main thread, which copies a home
        // that lives inside WSL into the Windows user's Mirror Homes: 136 → 137.
        // CV-015.DS-005.US-3 added `list_persona_memories` (journey_memory.rs), the twin of `list_journey_memories`,
        // serialised and off the main thread: 137 → 138.
        // CV-015.DS-005.US-2 added `check_carried_source` (main.rs) and `load_persona_carries` and
        // `save_persona_carries` (persona_carry_state.rs), all serialised and off the main thread: 138 → 141.
        // RS034 CR370 added `list_known_mirrors` and `forget_known_mirror` (main.rs), the list of Mirrors
        // opened, both serialised and off the main thread: 141 → 143.
        // CR429 (CR440) added `journey_folder_icon` and `use_journey_folder_icon` (journey_appearance.rs), the
        // Journey's own icon as its image, both serialised and off the main thread: 143 → 145.
        // RS034 CR427 added `export_model_intents` and `read_model_intents_file` (model_intents.rs), a file out
        // and a file in, both chosen by the person, both serialised and off the main thread: 145 → 147.
        // RS034 CR437 added `preview_mirror_deletion` and `delete_mirror` (main.rs): 147 → 149.
        assert_eq!(v.len(), 149, "the command census changed; update SOURCES or this count");
        v
    }

    #[test]
    fn every_command_is_either_serialised_off_the_main_thread_or_on_the_explicit_keep_list() {
        let cmds = all_commands();
                let kept: BTreeSet<&str> = KEPT_ON_MAIN_THREAD.iter().copied().collect();
        let mut on_main: Vec<&str> = Vec::new();
        let mut serialised = 0;
        for (async_attr, async_fn, name, body) in &cmds {
            if *async_fn {
                continue; // the pre-existing async commands, which await and use spawn_blocking
            }
            if *async_attr {
                let first = body.trim_start();
                assert!(
                    first.starts_with("let _serialized = crate::native_command_serialization::acquire();"),
                    "{name} runs off the main thread but does not acquire the serialisation guard first"
                );
                serialised += 1;
            } else {
                on_main.push(name.as_str());
            }
        }
        let on_main: BTreeSet<&str> = on_main.into_iter().collect();
        assert_eq!(on_main, kept, "the set of commands still on the main thread must equal the explicit keep list");
        assert!(serialised >= 65, "expected most commands converted, found {serialised}");
    }

    #[test]
    fn the_commands_the_sample_caught_are_all_off_the_main_thread() {
        let cmds = all_commands();
        for hot in MEASURED_HOT {
            let found = cmds.iter().find(|(_, _, n, _)| n == hot).unwrap_or_else(|| panic!("{hot} is not a command"));
            assert!(found.0, "{hot} was measured on the main thread and is still there");
        }
    }

    #[test]
    fn kept_commands_do_not_touch_application_data() {
        let cmds = all_commands();
        for kept in KEPT_ON_MAIN_THREAD {
            let (_, _, _, body) = cmds.iter().find(|(_, _, n, _)| n == kept).unwrap_or_else(|| panic!("{kept} is not a command"));
            for marker in ["fs::write", "fs::read", "read_to_string", "File::create", "File::open", "sync_all", "fs::rename"] {
                assert!(!body.contains(marker), "{kept} stays on the main thread but contains {marker}; it could race a serialised command");
            }
        }
    }

    /// `std::sync::Mutex` is not re-entrant. A serialised command that calls another serialised
    /// command would deadlock on its own guard, so no converted body may name another converted
    /// command.
    #[test]
    fn no_serialised_command_calls_another() {
        let cmds = all_commands();
        let converted: Vec<&str> = cmds.iter().filter(|(a, f, _, _)| *a && !*f).map(|(_, _, n, _)| n.as_str()).collect();
        for (a, f, name, body) in &cmds {
            if !(*a && !*f) { continue; }
            for other in &converted {
                if other == name { continue; }
                let call = format!("{other}(");
                assert!(!body.contains(&call), "{name} calls {other}; both acquire the serialisation guard and would deadlock");
            }
        }
    }

    #[test]
    fn the_guard_recovers_from_poison() {
        let _ = std::thread::spawn(|| {
            let _g = super::acquire();
            panic!("poison on purpose");
        }).join();
        let _g = super::acquire();
    }
}
