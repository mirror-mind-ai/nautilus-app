[< Parent](../index.md)

# CV-016.DS-003.US-1 - Close the Window and the App Ends

**Status:** ✅ Done. Run on the bench and validated by the Navigator on 2026-12-06. Opened by [CR337](../../../../refinement/rs030-nautilus-on-linux-fixes-and-improvements/cr337-close-the-window-and-the-app-ends-on-the-bench.md) on 2026-12-06.
**Type:** User Story

---

## User Story

As the Navigator,
I want closing the Nautilus window on Linux to end the app,
So that I never find a process running with no window.

## Outcome

On the bench, closing the window ends the process, and with a turn running the window asks before ending it.

## Acceptance Behavior

```text
Given TS-1 on the bench and a turn in progress in a Journey
When the Navigator closes the window
Then the window asks before ending the agent's work, and after confirming no `nautilus` or `pi` process is left in `ps`;
  with nothing running the window closes and the process ends at once
```

## Tests First

- There is no automated test: it is the Navigator's observation, with `ps` before and after.

## What the Reading of the Code Predicts

These are predictions written before the run, to be confirmed or refuted.

- The process ends, since TS-1 makes closing quit and the quit path already stops the Pi children (`shutdown_pi_invocations`).
- What may fail: a Pi child left behind when the window is closed during a turn, which would be a finding with the quit flow as its owner.

## Out Of Scope

- Where the app is closed from the title bar or the window menu are the same route; a signal kill is not looked at.

## Validation

The Navigator's observation with `ps`.

## Record: the bench run, 2026-12-06

The Navigator applied the patch of CR335 and CR336 in the VM clone and started the dev app on the Mirror of DS-002. Reported, in these words: "Subiu com o REAL_HOME e o app abriu com o Mirror de antes. [...] US-1, sem turno: fechar a janela [encerrou e ps retornou vazio]. Com turno rodando: o diálogo apareceu, Cancel manteve, Quit anyway encerrou com ps vazio."

| # | Expectation | Result |
|---|-------------|--------|
| 1 | With no turn running, closing the window ends the process and `ps` shows no `nautilus` or `pi` | **Confirmed**, on the Navigator's word: it ended and `ps` returned empty |
| 2 | With a turn running, closing asks first | **Confirmed**: the dialog appeared |
| 3 | `Cancel` keeps everything | **Confirmed**: it kept the app and the turn |
| 4 | `Quit anyway` ends the app and leaves no Pi child | **Confirmed**: it ended and `ps` was empty |
| 5 | What might fail: a Pi child left behind after `Quit anyway` | **Refuted**: none was left |

Two things came with the run, both the agent's, not the app's: starting the app with the user's own `HOME` shows the first-run screen (the Mirror lives under the `HOME` the app runs with), and the short command the agent first gave expanded `$HOME` after changing it, so `rustup` found no toolchain. The setup guide now carries the corrected short form with `REAL_HOME`.

Not reported: which `ps` pattern was used. The agent suggested `ps aux | grep -E 'mirror-desktop|nautilus|pi ' | grep -v grep`, and its being empty is taken as written.
