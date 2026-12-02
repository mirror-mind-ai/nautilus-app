[< RS016](index.md)

# CR318: Install a Windows Update Silently, and Say When Its Node Was Left Behind

**Status:** done 2026-12-02, validated in production on the Navigator's word and released in 0.4.0-alpha.34; merged in `cd8070fc` (the contribution, PR #41) and `5364f188` (its review, from `681cadc9`). The falsifier below was not run before the release; the closure rests on the Navigator's word
**Driver:** Rodrigo (`rodrigoimmaginario`), external contribution, reviewed by the assistant
**Requested:** contribution [PR #41](https://github.com/mirror-mind-ai/nautilus-app/pull/41), from the rehearsal of CR298 and issue #37; author's commit `e9bc01b0`.

## Friction

On Windows, an update runs the new version's NSIS installer in its default mode, which shows a progress window that belongs to no part of the application. The silent mode (`/S`) looks like the macOS update instead, and CR298 had already removed the cause of a skipped file, which was the application's own Node still running.

Issue #37 recorded what the silent mode does when something else holds `mirror-host\node\node.exe`: the installer skips the file and exits 0, without a word. The app then starts with a Node of the previous version and no way to tell.

The rehearsal of the silent update met that, and met a worse symptom: `check_bundled_runtime` refuses a runtime it cannot vouch for, the runtime channel answers "invalid", and every "invalid" was drawn as a Mirror home that can no longer be opened. The person was shown "Create your Mirror", the offer to make a new home, for an application that was merely incomplete. The sentence was right and the screen was wrong.

## What Changed

Three pieces, which only make sense together.

`src-tauri/tauri.nautilus-update.conf.json` sets `plugins.updater.windows.installMode` to `"quiet"`. The mode is read from the version that is updating, so it applies to updates **from** the first release carrying it; an update into that release still shows the progress window.

The Windows receipt of the bundled runtime (`scripts/mirror_host_pin.mjs`) records the hash of `node.exe` itself, and `check_bundled_runtime` (`src-tauri/src/mirror_host_bridge.rs`) holds the file to it, answering a new sentence when it is another version's. A macOS runtime records no hash, because a bundle may be signed after it is laid out, which changes the binary. A Windows runtime laid out before the receipt recorded it is refused by the bundling step, with the remedy in the message.

A refused runtime that names the app rather than the home now opens on `InstallationIncomplete` (`src/app/InstallationIncomplete.tsx`), which says "Install Nautilus again", gives the reason, says the Mirror home is not affected, and offers nothing to create or open. Every other reason keeps the screen it had.

## Evidence

The three suites of the contribution ran on the head before the review: `windowsQuietUpdate.test.mjs`, `installationIncomplete.test.tsx` and `cv010HostPin.test.mjs`, 24 tests, all passing, run by the assistant in a worktree of `e9bc01b0` with a throwaway HOME. The Windows CI job of that head is green; the macOS job is cancelled and proves nothing.

The renderer test holds the two native sentences word for word against `mirror_host_bridge.rs`, read as source. That is the right shape for a contract that crosses two languages as text: rewording the Rust constant fails a test instead of quietly sending the person back to "Create your Mirror".

`installer-hooks.nsh`, which the silent mode depends on, was read in full before the merge: it ends only the Node whose full path is this install folder's, through the system's own calls, and waits ten seconds for each. It kills rather than asks, which is the price CR298 accepted, and the silent mode does not widen it.

## Review findings

**An unreadable Node reported as the wrong cause.** `node_binary_sha256` answers `None` on any read failure, and the caller compares that against the recorded hash and answers `RUNTIME_NODE_STALE`, whose words are about another version. The remedy is the same, so this is small, and it is corrected on top of the merge rather than sent back.

**A step for the next Windows release.** `checkRuntime` now refuses a Windows runtime whose receipt lacks the binary hash, naming `node scripts/mirror_host_pin.mjs materialize --replace`. In CI the layout is built from nothing, so it passes; a release worktree with a layout already materialized will stop until that runs. It belongs in the release's own steps, decided on purpose rather than met at the last minute.

**No end to end evidence.** The scenario, a silent update finding `node.exe` held by another process and the next start saying so, is proved by tests over files the tests write. The falsifier below is what would prove it in the world.

## Falsifier

On Windows, with something else holding `mirror-host\node\node.exe`, an update installs and the application opens on "Install Nautilus again", naming that the Node runtime is from another version, and saying the Mirror home is not affected. Installing again opens the app normally, with the same home. If it opens on "Create your Mirror", or says nothing, or the home is asked to be recreated, this CR reopens.
