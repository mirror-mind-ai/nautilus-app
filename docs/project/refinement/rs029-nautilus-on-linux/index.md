[< Refinement Workbench](../index.md)

# RS029 - Nautilus on Linux

**Status:** closed 2026-12-19 by the Navigator's approval of the review of the workbench against the roadmap: it held no open Change Request. Its CRs keep their files and numbers.

## Framing

Opened by the Navigator on 2026-12-05, after approving the plan of CV-016.DS-002: "Abra a RS029 com uma CR por história". It carries the small, test-first changes of the capability [CV-016](../../roadmap/cv-016-nautilus-on-linux/index.md), one Change Request per story of [DS-002](../../roadmap/cv-016-nautilus-on-linux/ds-002-a-linux-host-runtime/index.md), as the Windows line did. The code lives on the branch `cv-016-nautilus-on-linux`, in a worktree under `~/.cache/`, and reaches the Linux bench as patches pasted by the Navigator; nothing is pushed.

## Change Requests

| CR | Change | Status | Note |
|----|--------|--------|------|
| 328 | [CR328](cr328-the-pin-names-linux-x64.md) | The Pin Names linux-x64 | done | validated 2026-12-05; merged into `main` by `87ac008b` |
| 329 | [CR329](cr329-materialize-and-stage-a-linux-runtime.md) | Materialize and Stage a Linux Runtime | done | validated 2026-12-05 after the bench run; merged into `main` by `87ac008b` |
| 330 | [CR330](cr330-read-libc-in-the-lockfile-filter.md) | Read libc in the Lockfile Filter | done | validated 2026-12-05; merged into `main` by `87ac008b` |
| 331 | [CR331](cr331-name-the-platform-in-the-rust-shell.md) | Name the Platform in the Rust Shell | done | validated 2026-12-05 after the bench run; merged into `main` by `87ac008b` |
| 332 | [CR332](cr332-create-my-mirror-on-the-linux-bench.md) | Create My Mirror on the Linux Bench | done | validated 2026-12-05 after the bench run; no code |
| 333 | [CR333](cr333-connect-a-provider-and-send-a-turn-on-linux.md) | Connect a Provider and Send a Turn on Linux | done | validated 2026-12-06 after the bench run; no code; the glibc filter proven |
| 334 | [CR334](cr334-draw-the-provider-dropdown-itself-on-webkitgtk.md) | Draw the Provider Dropdown Itself on WebKitGTK | done | validated 2026-12-06; found in US-1, seen working on the bench |

Each CR carries one story of DS-002, in the order of the plan: TS-1 to TS-4, then US-1 and US-2.
