[< RS016](index.md)

# CR317: Warn of the Smart App Control Block Before Downloading

**Status:** done 2026-12-02, validated in production on the Navigator's word and released in 0.4.0-alpha.34; merged in `ec94313d` (the contribution, PR #44) and `0bc8593b` (its review). The enforced state was not met on a machine of ours before the release; the closure rests on the Navigator's word
**Driver:** Rodrigo (`rodrigoimmaginario`), external contribution, reviewed and applied by the assistant
**Requested:** contribution [PR #44](https://github.com/mirror-mind-ai/nautilus-app/pull/44), found installing on a friend's PC with Windows 11; author's commit `46a70d5c`.

## Friction

On a new Windows 11 machine with Smart App Control on, the one-line install ended in a red PowerShell error at `Start-Process`: "an Application Control policy has blocked this file". Downloading in the browser and opening it did not help either: Smart App Control blocks a program that is not code-signed however it arrived, and it has no exception for one program. The hash check and the file's missing mark of the web, both of which answer SmartScreen, have no purchase there at all.

The person arriving is left with a failure and no explanation: the script's own protections did what they promised and the install still could not happen.

## What Changed

`get.ps1` reads Smart App Control's state before it makes any request. When it is on, it says what is blocking, where the setting is, and that turning it off applies to the whole computer, and then stops with nothing downloaded. It never changes a Windows protection, and a test holds that: the script has no path that turns Smart App Control off. `NAUTILUS_INSTALLER_IGNORE_SMART_APP_CONTROL=1` goes on regardless, for someone who has already decided.

The temporary folder is now removed also when Windows refuses to open the installer; it used to be left behind with the installer inside it.

Tests in `src/tests/windowsRelease.test.mjs`.

### The review, in `0bc8593b`

Read against the source, the Windows CI run and a Windows 11 machine in this repository's own VM, the contribution needed three corrections before it was believed.

The entry condition was `-eq 1`, which lets a state the script does not know pass in silence. It is now "neither off nor evaluating": a value that is not 0 or 2 takes the same path as "on", so a future state cannot quietly bring back the opaque error this CR exists to remove. A test holds an unknown value, downloading nothing. The cost is named: a value that means "off" in some later Windows would be warned about, and the escape hatch is the same one already printed on the screen.

The release guide wrote the registry path without its backslashes, so a reader checking the key would not have found it.

And the line about turning the protection off claimed that screen says whether it can be turned back on. The screen does not: it offers **Ativado**, **Avaliação** and **Desativado**, describes the first two, and says nothing about coming back. The line now states the scope and sends the reader to the screen for the rest, in both languages.

## Evidence

Three layers, kept apart because they prove different things.

The **Windows CI** run of `46a70d5c` (`vitest + cargo test + NSIS build`, eleven steps, including installing, launching and uninstalling the development installer) ran the four new tests against registry keys the tests create and remove. That proves the paths and the messages, not the enforcement, because a runner is Windows Server and has no Smart App Control.

**The VM**, Windows 11, measured on 2026-12-01 by the Navigator on the assistant's instructions: the state screen shows **Avaliação**; `VerifiedAndReputablePolicyState` under `HKLM:\SYSTEM\CurrentControlSet\Control\CI\Policy` holds **2**; with a key of the test's own holding 1, the script printed the five lines in Portuguese with every accent correct and downloaded nothing, which also proves the ASCII discipline of the script file survives a real console; and with the simulated key removed, the script read the real registry, downloaded the alpha.33 installer and checked its SHA-256. That last run is what proves the path and the value name are right, since a failed read would have looked the same from outside until the value was read directly.

The **report** is Rodrigo's: on a new Windows 11 machine with the protection on, the installer was blocked at `Start-Process`. That is the only evidence of the enforced state, and it is a report, not a measurement.

What was not measured: the value `1` on a machine of ours. No machine we hold is in **Ativado**, and the setting is not something to provoke on a working computer. The mapping for 1 is therefore inferred, from the two measured states and from the block Rodrigo met.

## Not Done

- The falsifier below has not been met on a machine in **Ativado**. The Navigator's decision is whether the three layers above close this CR, as CR145 closed with its positive half unprovocable, or whether it waits for a machine that has the protection on.
- macOS: the platform's job of the same commit was cancelled and proves nothing. Nothing here runs on macOS, but the gate was not green either.
- The one-line install is the only entry that can warn. A browser download is warned by the README alone.

## Scope

The block itself stays. Only code signing removes it, which is CR316's route (the MIT declaration that the SignPath Foundation application depends on) and the signing work that follows it. This CR makes the refusal legible until then, so a person meeting it learns what happened instead of reading a PowerShell error they cannot act on.

## Acceptance

On a Windows 11 machine with Smart App Control on, the one-line install says what blocks the installer, where the setting is and that it applies to the whole computer, downloads nothing, and exits without a red error. With the setting off, the install behaves as it does today. The script never turns the protection off.

## Validation

Owed, and its shape is the Navigator's call: the enforced state was met only in Rodrigo's report. What can be said today is what the three layers above establish and what they do not.

## Falsifier

On a Windows 11 machine with Smart App Control in **Ativado**, the one-line install says what blocks the installer, where the setting is and that it applies to the whole computer, downloads nothing, and exits without a red error. With the setting off or in **Avaliação**, the install behaves as it does today. The script never turns the protection off. If a machine in **Ativado** still ends in a red error at `Start-Process`, this CR reopens.
