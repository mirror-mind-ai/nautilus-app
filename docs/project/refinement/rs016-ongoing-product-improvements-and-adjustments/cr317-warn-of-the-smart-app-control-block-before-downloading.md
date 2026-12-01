[< RS016](index.md)

# CR317: Warn of the Smart App Control Block Before Downloading

**Status:** captured 2026-12-01 from contribution PR #44, waiting for the Navigator's validation
**Driver:** Rodrigo (`rodrigoimmaginario`), external contribution
**Requested:** contribution [PR #44](https://github.com/mirror-mind-ai/nautilus-app/pull/44), found installing on a friend's PC with Windows 11; author's commit `46a70d5c`.

## Friction

On a new Windows 11 machine with Smart App Control on, the one-line install ended in a red PowerShell error at `Start-Process`: "an Application Control policy has blocked this file". Downloading in the browser and opening it did not help either: Smart App Control blocks a program that is not code-signed however it arrived, and it has no exception for one program. The hash check and the file's missing mark of the web, both of which answer SmartScreen, have no purchase there at all.

The person arriving is left with a failure and no explanation: the script's own protections did what they promised and the install still could not happen.

## What Changed

`get.ps1` reads Smart App Control's state before it makes any request. When it is on, it says what is blocking, where the setting is, and that turning it off applies to the whole computer, and then stops with nothing downloaded. It never changes a Windows protection, and a test holds that: the script has no path that turns Smart App Control off. `NAUTILUS_INSTALLER_IGNORE_SMART_APP_CONTROL=1` goes on regardless, for someone who has already decided.

The temporary folder is now removed also when Windows refuses to open the installer; it used to be left behind with the installer inside it.

Tests in `src/tests/windowsRelease.test.mjs`.

## Scope

The block itself stays. Only code signing removes it, which is CR316's route (the MIT declaration that the SignPath Foundation application depends on) and the signing work that follows it. This CR makes the refusal legible until then, so a person meeting it learns what happened instead of reading a PowerShell error they cannot act on.

## Acceptance

On a Windows 11 machine with Smart App Control on, the one-line install says what blocks the installer, where the setting is and that it applies to the whole computer, downloads nothing, and exits without a red error. With the setting off, the install behaves as it does today. The script never turns the protection off.

## Validation

The author's evidence, owed in this CR: an installed DEV build on Windows 11 with Smart App Control on. The PR's own CI.

## Falsifier

With Smart App Control on, the one-line install still downloads and then fails at `Start-Process`, or it changes the protection, or it leaves the temporary folder behind: this CR reopens.
