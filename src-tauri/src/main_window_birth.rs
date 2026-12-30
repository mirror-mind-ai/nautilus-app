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
//! WebView2 refused the window (`0x80070578`, "Invalid window handle"), 26 launches out of 26.
//!
//! So when the event loop is ready the app looks whether its main window exists, and when it does
//! not it says so and ends. It never stays running with no window.

use tauri::{AppHandle, Runtime, WebviewWindow};

pub(crate) const UNBORN_WINDOW_MESSAGE: &str = "Nautilus could not create its window, so it is closing.\n\nOpening it again may work. If it does not, another program on this computer may be interfering with the app: a security or banking protection module is the kind seen so far. Please report it at https://github.com/mirror-mind-ai/nautilus-app/issues, saying which version you run.";

/// Whether the runtime holds the window. A window whose creation failed keeps its label in the
/// manager, so `get_webview_window` still answers; only a message to the window finds it missing.
pub(crate) fn was_born<R: Runtime>(window: Option<&WebviewWindow<R>>) -> bool {
    window.is_some_and(|window| window.is_visible().is_ok())
}

/// The app's answer to a main window that was not born. It always ends this process.
pub(crate) fn answer_unborn_window(app: &AppHandle, product_name: &str) {
    eprintln!("Nautilus could not create its main window and is closing.");
    rfd::MessageDialog::new()
        .set_level(rfd::MessageLevel::Error)
        .set_title(product_name)
        .set_description(UNBORN_WINDOW_MESSAGE)
        .set_buttons(rfd::MessageButtons::Ok)
        .show();
    app.exit(1);
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn the_message_says_what_happened_what_to_try_and_where_to_report() {
        assert!(UNBORN_WINDOW_MESSAGE.starts_with("Nautilus could not create its window, so it is closing."));
        assert!(UNBORN_WINDOW_MESSAGE.contains("Opening it again may work."));
        assert!(UNBORN_WINDOW_MESSAGE.contains("https://github.com/mirror-mind-ai/nautilus-app/issues"));
    }
}
