[< Parent](../index.md)

# CV-016.DS-002.US-2 - Connect a Provider and Send a Turn

**Status:** ✅ Done. Validated by the Navigator on 2026-12-06 ("Valido a CR333 e a CR334: feche-as como done")
**Type:** User Story

---

## User Story

As the Navigator,
I want to connect a provider on the bench and send a turn in a Journey,
So that I know the app works for the thing it is for on Linux.

## Outcome

Pi installs through the host, a provider connects with the Navigator's own credential, a turn is sent in a Journey, and its answer is read in the conversation.

## Acceptance Behavior

```text
Given US-1 and a credential the Navigator chooses to use on the bench
When the Navigator connects the provider and sends a turn
Then the answer appears in the conversation,
  and what stops it, if anything, is recorded with its message, its file and its owner
```

## Tests First

- There is no automated test: the story is the Navigator's act, and the evidence is the screen and the host's log.

## What the Reading of the Code Predicts

These are predictions written before the run, to be confirmed or refuted.

- Pi installs from the registry with the pinned lockfile and its version check passes, because the host runs it with its own Node.
- Claude Code's glibc binary starts on Mint.
- A sign-in that opens the browser may fail on the bench (`xdg-open`, no default browser in a clean Mint profile is possible); if so it is DS-003's.
- The credential is the Navigator's and stays in the guest; the guest, not the Mac's repository, holds it, and the Navigator decides whether to keep or remove it afterwards.

## Out Of Scope

- Self update (DS-005), voice (DS-006).

## Validation

The Navigator's own act and look; the agent records what was said and what the log shows.

## Expectations Written Before the Run (2026-12-05)

**The story now also carries the look at the main screen.** The setup gate puts the sidebar, the tree and the composer behind a connected provider, so the look that US-1 was to give, and the surfaces DS-001.TS-4 could not reach, are seen here (see US-1). The bench is the VM clone with TS-1 to TS-4 and the CR334 patch applied; the dev app runs with `HOME=~/bench-home`, so the Mirror made in US-1 is still there.

The credential is the Navigator's own and stays in the guest. The recommended provider is **Claude through Claude Code**, because it exercises what is Linux-specific here: the glibc Claude Code binary that TS-3's filter selects. An API key is the fallback if the sign-in fails.

| # | Step | Expected |
|---|------|----------|
| P9 | The provider dropdown, with the CR334 change | It reads: the chosen provider in a pale text on a dark box, with an arrow on the right |
| P10 | `Connect` on "Claude · through Claude Code" | The app installs its own copy of Claude Code (the screen says about 135 MB), checks that it starts and reports 2.1.306, then asks to sign in |
| P4 | What was installed | On disk, `claude-agent-sdk-linux-x64` is there and `claude-agent-sdk-linux-x64-musl` is not; the size of the glibc package is measured, and the size of the musl one is read from the lockfile's registry entry, so TS-3's saving is known |
| P7 | The sign-in | It opens a page of the browser (`xdg-open`); if it does not, that is DS-003's |
| P11 | After `Continue` | Possibly an OpenRouter key step, which can be declined; then the main screen with the sidebar, the Journey tree and the composer, and no Journey yet |
| P12 | A Journey and a turn | A Journey can be created from the app, a turn can be sent, and its answer streams into the conversation |
| P13 | Reading the chat | A Markdown reply with a link in bold renders, and the link opens the browser; an image can be attached with the composer's button and by pasting it |
| P14 | The four themes | Each is readable in the main screen as it was on the first-run screen |

The Navigator's words about the screens are written below as they are said.

## Record: the run on the bench, 2026-12-05 (evening)

The Navigator applied the CR334 patch in the VM clone and ran the dev app again. Reported, in these words: "p9 e p10 funcionaram."

| # | Result | Evidence |
|---|--------|----------|
| P9 | **Confirmed**, on the Navigator's word | The provider dropdown reads with CR334's change. This is the bench proof of [CR334](../../../../refinement/rs029-nautilus-on-linux/cr334-draw-the-provider-dropdown-itself-on-webkitgtk.md) |
| P10 | **Confirmed**, on the Navigator's word | Connecting "Claude · through Claude Code" worked: the app installed its Claude Code and went on. What the screens said (the size, the version, the sign-in) was not reported in detail |
| P4 | **Refuted as observed, and measured** | The first `find` returned nothing because its depth limit was too low (the install is at depth 8). Without the limit it found **both** packages under `~/bench-home/.local/share/ai.mirrormind.nautilus.dev/anthropic/anthropic-e519b37b3400-ea4895ef6832/node_modules/@anthropic-ai/`: `claude-agent-sdk-linux-x64` at **278 MB** and `claude-agent-sdk-linux-x64-musl` at **272 MB**. So the musl package TS-3's filter drops is about 272 MB, as big as the one that runs, and nothing failed without the filter (the P4 premise, confirmed). **Why the filter did not act is a hypothesis to confirm:** the runtime the dev app uses was materialized before the TS-3 patch reached the VM, and `materialize` copies `pi-install.mjs` into `.mirror-host/runtime/linux-x64`, so the installer that ran was the old one. A `diff` of the two copies and `check` (which should report the runtime stale) settle it |

### P4's cause, confirmed on the bench

The Navigator ran `diff` and `check` in the VM clone: `mirror-host/pi-install.mjs` and `.mirror-host/runtime/linux-x64/pi-install.mjs` **differ**, and `check` answered `Mirror host runtime linux-x64: STALE`, "the runtime's Pi installer is not the current mirror-host/pi-install.mjs; rematerialize with --replace". So the Claude Code that installed both libc packages was run by the pre-TS-3 installer copy in a runtime materialized before the patch arrived. The hypothesis holds, and `check` is the guard that names it. The run with a re-materialized runtime is still to be seen.

### The second run, with the runtime re-materialized (2026-12-05, about 21:45 on the VM clock)

The Navigator ran `materialize --replace` (exit 0) and `check` (`READY`), deleted the app's `anthropic` install folder, started the dev app, connected Claude Code again and measured. Reported, in these words:

> "o find mostra: 278M /home/alisson/bench-home/.local/share/ai.mirrormind.nautilus.dev/anthropic/anthropic-e519b37b3400-ea4895ef6832/node_modules/@anthropic-ai/claude-agent-sdk-linux-x64"
> "P7 (login abriu o navegador): [não]. P11 (tela principal): [normal]. P12/P13 [normal]. P14 (temas): [normali]."

| # | Result | Evidence |
|---|--------|----------|
| P4 | **Confirmed, and TS-3's filter proven on the bench** | After the re-materialized runtime, only `claude-agent-sdk-linux-x64` is installed (278 MB); no `-musl` package. The 272 MB of the first run are saved |
| P7 | **Refuted** | The browser did not open. A dialog from the Xfce desktop, "Failed to execute default Web Browser. Input/output error.", appeared (a screenshot by the Navigator). Owner: DS-003, once its cause is known |
| P11 | **Confirmed**, on the Navigator's word: "normal" | The main screen, with the sidebar, the tree and the composer |
| P12 | **Confirmed**, on the Navigator's word: "normal" | A Journey was created and a turn sent and answered; no detail was given |
| P13 | **Partly**, on the Navigator's word: "normal" | The Navigator did not separate the bold link, the click on it and the image attachment; the click on a link meets P7's failure |
| P14 | **Confirmed**, on the Navigator's word: "normali" (read as "normal") | The four themes |

**What P7's failure may be, a hypothesis to test.** The dev app ran with `env -i` and `HOME=~/bench-home`. Xfce keeps the "preferred web browser" in the user's own `~/.config/xfce4/helpers.rc`, and with another `HOME` that file is not found: `exo-open` would then report that it failed to execute the default browser. If so, the failure belongs to the bench's environment and not to the app. Two commands settle it in the guest: `xdg-open https://example.com` in an ordinary terminal (real `HOME`), and the same with `HOME=$HOME/bench-home` in front.

The "normal" of P11 to P14 carries no per-item detail; it is recorded as given. What was not reported: the first-run provider choice at P10 (the sign-in), the click on a link, and the attached image.

### P7: the `HOME` hypothesis is refuted

The Navigator ran `xdg-open https://example.com` in an ordinary terminal and again with `HOME=$HOME/bench-home` in front. He reported, in these words: "abriu duas janelas de navegador". The agent reads it as: each command opened a browser window, so **a changed `HOME` does not break opening the browser**, and the hypothesis written above is wrong. What remains different between those commands and the app is the rest of the environment: the dev app ran under `env -i` with only `PATH`, `HOME`, `DISPLAY`, `XAUTHORITY`, `XDG_RUNTIME_DIR`, `DBUS_SESSION_BUS_ADDRESS` and `XDG_DATA_DIRS`. `xdg-open` chooses how to open a link from the desktop environment variables (`XDG_CURRENT_DESKTOP`, `DESKTOP_SESSION`) and Xfce's `exo-open` reads its settings through `XDG_CONFIG_DIRS`, none of which `env -i` passes. The next step is to run `xdg-open` under exactly the app's reduced environment, then add those variables one by one.

### P7 reproduced with `xdg-open` under the app's reduced environment

The Navigator ran `xdg-open https://example.com` under exactly the environment the dev app had (`env -i` with `PATH`, `HOME=~/bench-home`, `DISPLAY`, `XAUTHORITY`, `XDG_RUNTIME_DIR`, `DBUS_SESSION_BUS_ADDRESS`, `XDG_DATA_DIRS`) and reported: "o xdg-open gerou o diálogo "failed to execute default web browser" e resultou em: Couldn't find a suitable web browser! Set the BROWSER environment variable to your desired browser." So the failure **reproduces without the app**, with the same environment: it comes from the bench's command (`env -i` drops the desktop's variables), not from how the app opens a link. Still to do: the same command with `XDG_CURRENT_DESKTOP`, `DESKTOP_SESSION` and `XDG_CONFIG_DIRS` added, to see which of them restores it.

### P7 settled: the bench's environment, not the app

The Navigator added `XDG_CURRENT_DESKTOP`, `DESKTOP_SESSION` and `XDG_CONFIG_DIRS` to the reduced environment and reported: "o comando abriu a janela do navegador". Their values in his terminal: `XDG_CURRENT_DESKTOP=XFCE`, `DESKTOP_SESSION=xfce`, `XDG_CONFIG_DIRS=/etc/xdg/xdg-xfce:/etc/xdg`. So `xdg-open` fails under `env -i` and works once the desktop's variables are passed. **P7's failure came from the agent's bench command, not from the app:** the app opens a link the way every Linux program does, and it needs the desktop's variables to find the browser. Which of the three variables matters was not isolated, and it does not need to be: the bench command now passes all three. No DS-003 story is needed for it; the setup guide carries the command.
