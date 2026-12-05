[< Parent](../index.md)

# CV-016.DS-001.US-2 - Read What Linux Costs

**Status:** ✅ Done
**Type:** User Story

---

## User Story

As the Navigator,
I want one reading that sets the findings of the bench beside the decisions CV-016 left open,
So that I choose whether Linux enters, and in what order, from a measurement.

## Outcome

A short reading, written here after TS-1 to TS-4 and US-1 are done, with three parts: the findings,
the decisions the bench answered, and the decisions it did not.

## Acceptance Behavior

```text
Given TS-1 to TS-4 and US-1 are done
When the Navigator reads this file
Then each finding is listed with the Delivery Story that owns it, from DS-002 to DS-007,
  an order is proposed with its reason,
  each open decision of CV-016 is marked answered by the bench, or still open and why
```

## Scope

- Findings grouped by owner, not by the order they happened.
- The decisions the bench can answer: FUSE 2 and the artifact, the engine and the frontend, the floor
  from glibc and WebKitGTK. The ones it cannot: ARM64, Wayland, other distributions, voice, the status
  of the first release.
- A proposal for the Navigator's word, not a decision.

## Out Of Scope

- Selecting CV-016, opening RS029 or creating CRs. Each is the Navigator's own word.
- Any edit to the source, a workflow, a release or the site.

## Validation

The Navigator reads it and either selects the capability, or leaves it a candidate with what they
learned.

## The Reading

Written 2026-12-05 from the records of TS-1 to TS-4 and US-1. The bench is one machine: Linux Mint 22.3 Xfce
(Ubuntu 24.04 base), X11, glibc 2.39, WebKitGTK 2.52.6 (the packages of TS-2 moved it from 2.50.3, so TS-4 ran on
2.52.6), x86_64, under UTM without GPU acceleration. What follows is measured on it, or marked as read and not run.

### What the bench found

All the product-side failures come from one gap: nothing in the app has a name for `linux-x64`.

| Owner | Finding | Evidence |
|-------|---------|----------|
| DS-002 | The pin script refuses the platform | `materialize`: `unsupported platform linux-x64`, `scripts/mirror_host_pin.mjs:301` (TS-3, run 1) |
| DS-002 | The Rust shell does not know the platform | `platform::runtime_platform` returns `None` for Linux (`platform.rs:75`); 4 `mirror_host_bridge` tests panic on it (`mirror_host_bridge.rs:642`) (TS-4) |
| DS-002 | The first-run screen cannot make a Mirror | `Create my Mirror`: "The Mirror host could not start: No Mirror host runtime is pinned for linux x86_64." (TS-4, E7) |
| DS-002 | A test that wants the refusal; the lockfile filter that ignores libc | Read in the code on 2026-11-28 (`cv010HostPin.test.mjs`, `pi-install.mjs`); not run |
| DS-002 | A suite test builds a zip with `tar --format zip`, which GNU tar does not know | `cv010HostPin`, "records the Windows Node binary's own hash"; its file is the one DS-002 rewrites (TS-2 had said DS-004 or a small CR; this narrows it) |
| DS-003 | Closing the window leaves the process running, without a window | TS-3, run 2; `close_quits_app` is true for Windows only |
| DS-003 | Two suite tests assume macOS: the copy-on-write clone of the carry, and the `/Volumes` folder of the deletion guard (the guard still refuses the folder, with another message) | `cv013Ds003CarryState`; `journey_deletion.rs:346` (TS-2, TS-4) |
| DS-004 | Nothing was built or packaged. FUSE 2 is present, nothing more is known | TS-1; no `tauri build` was run |
| DS-007 | The Linux section of the setup guide holds on a fresh clone, needing the `sqlite3` package and the single-line `apt` command that rounds 1 and 2 settled | TS-2 |
| DS-005, DS-006 | Not touched by the bench | The updater route, the compatibility floor and the voice manifest were read in the code, not run |

Not findings of Linux, and without an owner here: the six `npm audit` vulnerabilities, the `esbuild` install-script
warning, the unused `toml` dependency, the macOS-only dead-code warnings, and the chunk-size warning of the Vite
build. The setup guide's older parts (`Pi` in the prerequisites, the `mirror-dev` checkout, section 4) are stale for
every platform and were left alone.

What passed: `npm install`, the 3752 suites that do not assume macOS, `npm run build`, `cargo check`, 671 of 676 Rust
tests, and the engine checks the macOS floor taught (lookbehind, `.at()` and `color-mix()` all `true`). The first-run
screen looked right to the Navigator on fonts, colours, layout, fields, menu and keys, and in US-1 the Navigator
found nothing strange.

What the bench could not reach: the four themes, the composer, a Markdown message with a link in bold and an attached
image, which need a Mirror home and so a host. They are not passes. After DS-002 the look of TS-4 and US-1 is to be
repeated.

### The order the findings suggest

A proposal, for the Navigator's word. **Start with DS-002**, for three reasons the records support:

1. It is the only gap that stops the product, and it is one gap, seen four times (script, shell, tests, screen).
2. It unlocks what the bench could not show: with a host the app can make a home, and TS-4's themes, composer,
   Markdown and image, and US-1's sidebar, tree and composer, can be looked at at last.
3. DS-003 cannot be checked on a working app until then (the window close and the first-run assistant), and DS-004
   needs DS-002 by its own definition.

Then **DS-003**, whose largest item is a one-line behaviour already measured, and **DS-004**, the first story that
builds something to install. DS-005 follows DS-004. DS-006 and DS-007 wait for DS-005 for what they publish. The
three suite assumptions above are small and go with the story that owns them.

### The open decisions of CV-016

| Decision | State | Evidence |
|----------|-------|----------|
| Which artifact | **Still open** | No artifact was built. AppImage stays the working proposal; the bench only shows that its library is present |
| Which CPU | **Still open**, proposal stands | The bench is x86_64 and an ARM64 guest is out of reach, so x86_64 only is the only tested point |
| Wayland | **Still open** | The session is X11 (TS-1); no second guest was made |
| FUSE | **Partly answered** | `libfuse.so.2` is present on this install (TS-1). Whether every Mint 22.3 has it, and what an AppImage does when it is missing, was not tested |
| Closing the window | **Measured, the choice is still open** | Today the window closes and the process stays alive without a window (TS-3). The proposal (quit, as on Windows) fixes exactly that |
| Voice | **Still open** | Nothing of voice was touched; it is DS-006's |
| Status of the first release | **Still open**, the bench argues for a preview | One machine, one desktop, X11 only, and the screens behind a home never seen |
| Where the artifact is described | **Still open** | The site belongs to another Journey |

Two questions that the Scope named for the bench: the **engine and the frontend** are answered for the engine (it
passes the checks the macOS floor taught) and not for the screens behind a home; the **floor** is a point, not a
floor: Ubuntu 24.04 base, glibc 2.39, WebKitGTK 2.52.6 is what was tested, and anything older is untested, not
refused.

### What this reading does not do

It does not select CV-016, open RS029 or create a CR. If the Navigator selects the capability, the work goes
on a branch `cv-016-nautilus-on-linux` in a worktree under `~/.cache/`, cut from `origin/main`, as the working model
of `AGENTS.md` asks, and each story is split into small CRs, test first.

## The Navigator's Reading (2026-12-05)

The Navigator read this file and said, in these words:

> "Li a US-2. Seleciono a CV-016 e quero começar pela DS-002."

On the order, the reading's proposal stands: DS-002 first. On the open decisions, the Navigator said:

> "mantemos aberto o que não for bloqueante para termos o uso básico do app no linux (fazer onboarding, configurar settings, trabalhar com jornadas e navegar nas conversas, enviar turnos, ler o conteúdo do chat, gerir o campo agêntico, ver o canvas, self update)"

On closing the window, after asking what is the most common behaviour in Linux apps: "Vamos seguir ele." The
agent answered that the usual Linux desktop behaviour is to quit when the last window closes, with a tray icon being
the exception that the desktops do not agree on, so the decision recorded is **quit**.

What follows from those words, written by the agent:

- CV-016 is selected. RS029 is not opened and no CR is created by these words; each is a separate word.
- The bar of the capability is the list of basic use above (see the capability's file). Whatever is not needed for it
  stays open: Wayland, ARM64, voice, the status of the first release, where the artifact is described.
- **The artifact is not on the non-blocking side.** Self update is on the list, so the build has to be a file the
  updater can replace, which makes the artifact choice (and with it FUSE) a blocker for DS-004 and DS-005. It is not
  one for DS-002. The working proposal, an AppImage, stands until the Navigator says otherwise.
