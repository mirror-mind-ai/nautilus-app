//! A main window that was not born.
//!
//! The runtime creates the windows of `tauri.conf.json` before the app's `setup` hook, and when a
//! window's webview cannot be created it only logs the error (`tauri-runtime-wry`, the
//! `Message::CreateWindow` arm): the label stays registered, no window exists, and the event loop
//! goes on. The app installs no logger, so the text is lost; the process lives with nothing on
//! screen, and the single-instance plugin hands every later launch to it. The person sees an app
//! that does not open.
//!
//! Seen on Windows 11 on 2026-12-30: with DLLs of another program loaded into the app's process,
//! WebView2 refused the window (`0x80070578`, "Invalid window handle"), 26 launches out of 26. The
//! same executable, started so that only Microsoft-signed DLLs may load into it, opened every time.
//!
//! So when the event loop is ready the app looks whether its main window exists. If it does not,
//! on Windows it starts itself again, once, with that mitigation, and ends; where that is not
//! possible or did not help, it says so and ends. It never stays running with no window.
//!
//! The mitigation is the one `msedgewebview2.exe` runs under. It is asked for only after a window
//! failed, because it also keeps out what a person may want in the app's process (a screen reader's
//! helper, an input method, a shell extension in a file dialog). It does not pass to the processes
//! the app starts.

use tauri::{AppHandle, Runtime, WebviewWindow};

/// The variable through which the instance that starts another tells it whom to wait for.
const STARTED_AGAIN_BY: &str = "NAUTILUS_STARTED_AGAIN_BY";

/// How long the new instance waits for the one that started it to end. The single-instance plugin
/// would otherwise find the old one still alive, hand the launch to it and exit.
const WAIT_FOR_STARTER_MS: u32 = 15_000;

pub(crate) const UNBORN_WINDOW_MESSAGE: &str = "Nautilus could not create its window, so it is closing.\n\nOpening it again may work. If it does not, another program on this computer may be interfering with the app: a security or banking protection module is the kind seen so far. Please report it at https://github.com/mirror-mind-ai/nautilus-app/issues, saying which version you run.";

#[derive(Debug, Clone, Copy, PartialEq, Eq)]
pub(crate) enum UnbornWindowAction {
    StartAgainWithoutForeignDlls,
    TellAndEnd,
}

/// What to do about a main window that does not exist. Starting again is tried once: an instance
/// already started with the mitigation, whose window failed all the same, has another cause.
pub(crate) fn unborn_window_action(target_os: &str, foreign_dlls_kept_out: bool) -> UnbornWindowAction {
    if target_os == "windows" && !foreign_dlls_kept_out {
        UnbornWindowAction::StartAgainWithoutForeignDlls
    } else {
        UnbornWindowAction::TellAndEnd
    }
}

/// Whether the runtime holds the window. A window whose creation failed keeps its label in the
/// manager, so `get_webview_window` still answers; only a message to the window finds it missing.
pub(crate) fn was_born<R: Runtime>(window: Option<&WebviewWindow<R>>) -> bool {
    window.is_some_and(|window| window.is_visible().is_ok())
}

/// The app's answer to a main window that was not born. It always ends this process.
pub(crate) fn answer_unborn_window(app: &AppHandle, product_name: &str) {
    if unborn_window_action(std::env::consts::OS, platform::foreign_dlls_kept_out()) == UnbornWindowAction::StartAgainWithoutForeignDlls {
        match platform::start_again_without_foreign_dlls() {
            Ok(()) => {
                eprintln!("Nautilus could not create its main window and started again with only Microsoft-signed DLLs allowed in its process.");
                app.exit(0);
                return;
            }
            Err(error) => eprintln!("Nautilus could not start again without foreign DLLs: {error}"),
        }
    }
    eprintln!("Nautilus could not create its main window and is closing.");
    rfd::MessageDialog::new()
        .set_level(rfd::MessageLevel::Error)
        .set_title(product_name)
        .set_description(UNBORN_WINDOW_MESSAGE)
        .set_buttons(rfd::MessageButtons::Ok)
        .show();
    app.exit(1);
}

/// Called first in `main`: an instance started by another waits for that one to end before it sets
/// anything up, and forgets who started it, so no process it starts inherits the note.
pub(crate) fn wait_for_the_instance_that_started_this_one() {
    let Some(starter) = std::env::var_os(STARTED_AGAIN_BY) else { return };
    std::env::remove_var(STARTED_AGAIN_BY);
    if let Some(process_id) = starter.to_str().and_then(|text| text.parse::<u32>().ok()) {
        platform::wait_for_process_to_end(process_id, WAIT_FOR_STARTER_MS);
    }
}

#[cfg(windows)]
mod platform {
    use super::STARTED_AGAIN_BY;
    use std::ffi::OsStr;
    use std::os::windows::ffi::OsStrExt;
    use windows_sys::Win32::Foundation::{CloseHandle, HANDLE};
    use windows_sys::Win32::System::Diagnostics::Debug::{SetErrorMode, SEM_FAILCRITICALERRORS};
    use windows_sys::Win32::System::Environment::GetCommandLineW;
    use windows_sys::Win32::System::Threading::{
        CreateProcessW, DeleteProcThreadAttributeList, GetCurrentProcess, GetProcessMitigationPolicy, InitializeProcThreadAttributeList, OpenProcess,
        ProcessSignaturePolicy, UpdateProcThreadAttribute, WaitForSingleObject, EXTENDED_STARTUPINFO_PRESENT, PROCESS_INFORMATION, PROCESS_SYNCHRONIZE,
        PROC_THREAD_ATTRIBUTE_MITIGATION_POLICY, STARTUPINFOEXW,
    };

    /// `PROCESS_CREATION_MITIGATION_POLICY_BLOCK_NON_MICROSOFT_BINARIES_ALWAYS_ON`, which `windows-sys` does not name.
    const BLOCK_NON_MICROSOFT_BINARIES_ALWAYS_ON: u64 = 1 << 44;

    /// The `MicrosoftSignedOnly` bit of `PROCESS_MITIGATION_BINARY_SIGNATURE_POLICY`.
    const MICROSOFT_SIGNED_ONLY: u32 = 1;

    /// Whether `process` may load only Microsoft-signed DLLs.
    pub(super) fn keeps_foreign_dlls_out(process: HANDLE) -> bool {
        let mut flags: u32 = 0;
        // SAFETY: the buffer is the four bytes the signature policy is made of, and the handle is the caller's.
        let read = unsafe { GetProcessMitigationPolicy(process, ProcessSignaturePolicy, (&mut flags as *mut u32).cast(), std::mem::size_of::<u32>()) };
        read != 0 && flags & MICROSOFT_SIGNED_ONLY != 0
    }

    pub(super) fn foreign_dlls_kept_out() -> bool {
        // SAFETY: the pseudo-handle of this process needs no closing.
        keeps_foreign_dlls_out(unsafe { GetCurrentProcess() })
    }

    /// Start `command_line` (which begins with the program, as Windows expects) so that only
    /// Microsoft-signed DLLs may load into the new process. The caller closes both handles.
    ///
    /// The new process inherits the starter's error mode, and that decides what a refused DLL does to
    /// it: with critical errors shown, Windows puts up a "Bad Image" box (0xc0000428) and holds the
    /// process, before its `main`, until someone answers. So the process is started with them failing
    /// quietly, whatever the starter's own mode, which is put back afterwards.
    pub(super) fn start_without_foreign_dlls(application: &OsStr, command_line: &[u16]) -> Result<PROCESS_INFORMATION, String> {
        let application: Vec<u16> = application.encode_wide().chain(Some(0)).collect();
        let mut command_line: Vec<u16> = command_line.iter().copied().take_while(|unit| *unit != 0).chain(Some(0)).collect();
        let policy: u64 = BLOCK_NON_MICROSOFT_BINARIES_ALWAYS_ON;
        let mut size: usize = 0;
        // SAFETY: the first call only reports the size the list needs; the list lives in `list` until
        // it is deleted below, and `policy` outlives it.
        unsafe {
            InitializeProcThreadAttributeList(std::ptr::null_mut(), 1, 0, &mut size);
            let mut list = vec![0u8; size];
            let attributes = list.as_mut_ptr().cast();
            if InitializeProcThreadAttributeList(attributes, 1, 0, &mut size) == 0 {
                return Err(format!("the attribute list could not be made: {}", std::io::Error::last_os_error()));
            }
            let started = if UpdateProcThreadAttribute(
                attributes,
                0,
                PROC_THREAD_ATTRIBUTE_MITIGATION_POLICY as usize,
                (&policy as *const u64).cast(),
                std::mem::size_of::<u64>(),
                std::ptr::null_mut(),
                std::ptr::null(),
            ) == 0
            {
                Err(format!("the mitigation could not be asked for: {}", std::io::Error::last_os_error()))
            } else {
                let mut startup = STARTUPINFOEXW::default();
                startup.StartupInfo.cb = std::mem::size_of::<STARTUPINFOEXW>() as u32;
                startup.lpAttributeList = attributes;
                let mut process = PROCESS_INFORMATION::default();
                let error_mode = SetErrorMode(SEM_FAILCRITICALERRORS);
                SetErrorMode(error_mode | SEM_FAILCRITICALERRORS);
                let created = CreateProcessW(
                    application.as_ptr(),
                    command_line.as_mut_ptr(),
                    std::ptr::null(),
                    std::ptr::null(),
                    0,
                    EXTENDED_STARTUPINFO_PRESENT,
                    std::ptr::null(),
                    std::ptr::null(),
                    &startup.StartupInfo,
                    &mut process,
                );
                let failure = std::io::Error::last_os_error();
                SetErrorMode(error_mode);
                if created == 0 {
                    Err(format!("the process could not be started: {failure}"))
                } else {
                    Ok(process)
                }
            };
            DeleteProcThreadAttributeList(attributes);
            started
        }
    }

    /// This executable again, with the command line it was given, told to wait for this process.
    pub(super) fn start_again_without_foreign_dlls() -> Result<(), String> {
        let executable = std::env::current_exe().map_err(|error| format!("the executable could not be named: {error}"))?;
        std::env::set_var(STARTED_AGAIN_BY, std::process::id().to_string());
        // SAFETY: the command line of this process is a NUL-terminated string that lives as long as it.
        let command_line = unsafe {
            let start = GetCommandLineW();
            let mut length = 0;
            while *start.add(length) != 0 {
                length += 1;
            }
            std::slice::from_raw_parts(start, length)
        };
        let started = start_without_foreign_dlls(executable.as_os_str(), command_line);
        std::env::remove_var(STARTED_AGAIN_BY);
        let process = started?;
        // SAFETY: both handles came from `CreateProcessW` and are closed once.
        unsafe {
            CloseHandle(process.hThread);
            CloseHandle(process.hProcess);
        }
        Ok(())
    }

    pub(super) fn wait_for_process_to_end(process_id: u32, milliseconds: u32) {
        // SAFETY: a null handle means the process is already gone; a real one is closed here.
        unsafe {
            let process = OpenProcess(PROCESS_SYNCHRONIZE, 0, process_id);
            if !process.is_null() {
                WaitForSingleObject(process, milliseconds);
                CloseHandle(process);
            }
        }
    }
}

#[cfg(not(windows))]
mod platform {
    pub(super) fn foreign_dlls_kept_out() -> bool {
        false
    }

    pub(super) fn start_again_without_foreign_dlls() -> Result<(), String> {
        Err("only Windows has this mitigation".to_string())
    }

    pub(super) fn wait_for_process_to_end(_process_id: u32, _milliseconds: u32) {}
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn windows_starts_again_once_without_foreign_dlls_and_then_tells() {
        assert_eq!(unborn_window_action("windows", false), UnbornWindowAction::StartAgainWithoutForeignDlls);
        assert_eq!(unborn_window_action("windows", true), UnbornWindowAction::TellAndEnd, "an instance already started that way has another cause");
    }

    #[test]
    fn the_other_systems_tell_and_end() {
        for target_os in ["macos", "linux"] {
            for kept_out in [false, true] {
                assert_eq!(unborn_window_action(target_os, kept_out), UnbornWindowAction::TellAndEnd, "{target_os}");
            }
        }
    }

    #[test]
    fn the_message_says_what_happened_what_to_try_and_where_to_report() {
        assert!(UNBORN_WINDOW_MESSAGE.starts_with("Nautilus could not create its window, so it is closing."));
        assert!(UNBORN_WINDOW_MESSAGE.contains("Opening it again may work."));
        assert!(UNBORN_WINDOW_MESSAGE.contains("https://github.com/mirror-mind-ai/nautilus-app/issues"));
    }

    #[test]
    fn an_instance_nobody_started_again_waits_for_no_one() {
        std::env::remove_var(STARTED_AGAIN_BY);
        let before = std::time::Instant::now();
        wait_for_the_instance_that_started_this_one();
        assert!(before.elapsed() < std::time::Duration::from_secs(1));
    }

    #[cfg(windows)]
    #[test]
    fn a_process_started_without_foreign_dlls_may_load_only_microsoft_signed_ones() {
        use std::os::windows::ffi::OsStrExt;
        use windows_sys::Win32::Foundation::CloseHandle;
        use windows_sys::Win32::System::Threading::TerminateProcess;

        assert!(!platform::foreign_dlls_kept_out(), "the test process itself was started the ordinary way");
        let system_root = std::env::var_os("SystemRoot").expect("Windows names its folder");
        let program = std::path::PathBuf::from(system_root).join("System32").join("cmd.exe");
        // `/k` keeps the interpreter alive, waiting for input, while the test reads its policy.
        let command_line: Vec<u16> = std::ffi::OsString::from(format!("\"{}\" /k", program.display())).encode_wide().collect();
        let process = platform::start_without_foreign_dlls(program.as_os_str(), &command_line).expect("the interpreter starts");
        let kept_out = platform::keeps_foreign_dlls_out(process.hProcess);
        // SAFETY: both handles came from `CreateProcessW`; the process is this test's own child.
        unsafe {
            TerminateProcess(process.hProcess, 0);
            CloseHandle(process.hThread);
            CloseHandle(process.hProcess);
        }
        assert!(kept_out, "the new process carries the mitigation");
    }

    #[cfg(windows)]
    #[test]
    fn a_process_started_without_foreign_dlls_is_never_held_by_a_bad_image_box() {
        // Seen on 2026-12-30: started by a process whose error mode showed critical errors, the new
        // instance was held before `main` by a "Bad Image" box (0xc0000428) for the DLL the mitigation
        // refused, one thread waiting on the answer and no window. The error mode is inherited, so the
        // starter asks for the quiet one whatever its own was.
        use std::os::windows::ffi::OsStrExt;
        use windows_sys::Win32::Foundation::{CloseHandle, HANDLE};
        use windows_sys::Win32::System::Diagnostics::Debug::SetErrorMode;
        use windows_sys::Win32::System::Threading::TerminateProcess;

        #[link(name = "ntdll")]
        extern "system" {
            fn NtQueryInformationProcess(process: HANDLE, class: u32, information: *mut core::ffi::c_void, length: u32, returned: *mut u32) -> i32;
        }
        const PROCESS_DEFAULT_HARD_ERROR_MODE: u32 = 12;
        // In the kernel's own word the first bit is the other way round: set, the boxes are shown.
        const SHOWS_CRITICAL_ERROR_BOXES: u32 = 1;

        let system_root = std::env::var_os("SystemRoot").expect("Windows names its folder");
        let program = std::path::PathBuf::from(system_root).join("System32").join("cmd.exe");
        let command_line: Vec<u16> = std::ffi::OsString::from(format!("\"{}\" /k", program.display())).encode_wide().collect();
        // SAFETY: the error mode of the test process is put back; the handles came from `CreateProcessW`.
        let (status, mode) = unsafe {
            let ours = SetErrorMode(0);
            let process = platform::start_without_foreign_dlls(program.as_os_str(), &command_line);
            let restored_from = SetErrorMode(ours);
            assert_eq!(restored_from, 0, "the starter leaves this process's error mode as it found it");
            let process = process.expect("the interpreter starts");
            let mut mode: u32 = 0;
            let status = NtQueryInformationProcess(process.hProcess, PROCESS_DEFAULT_HARD_ERROR_MODE, (&mut mode as *mut u32).cast(), 4, std::ptr::null_mut());
            TerminateProcess(process.hProcess, 0);
            CloseHandle(process.hThread);
            CloseHandle(process.hProcess);
            (status, mode)
        };
        assert_eq!(status, 0, "the new process's error mode can be read");
        assert_eq!(mode & SHOWS_CRITICAL_ERROR_BOXES, 0, "a refused DLL fails quietly in the new process");
    }
}
