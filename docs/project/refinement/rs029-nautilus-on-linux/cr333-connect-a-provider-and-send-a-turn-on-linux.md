[< RS029](index.md)

# CR333: Connect a Provider and Send a Turn on Linux

**Status:** done 2026-12-06, validated by the Navigator ("Valido a CR333 e a CR334: feche-as como done"). On the branch `cv-016-nautilus-on-linux`, merged into `main` by `87ac008b` (2026-12-06), not pushed
**Driver:** Navigator
**Requested:** on 2026-12-05, in this Journey, approving the plan of CV-016.DS-002: "Abra a RS029 com uma CR por história (TS-1 a TS-4, US-1, US-2)". This CR carries the story CV-016.DS-002.US-2.

## Friction

The story and its reasons are in [CV-016.DS-002.US-2](../../roadmap/cv-016-nautilus-on-linux/ds-002-a-linux-host-runtime/cv-016-ds-002-us-2-connect-a-provider-and-send-a-turn/index.md) and in the [plan](../../roadmap/cv-016-nautilus-on-linux/ds-002-a-linux-host-runtime/plan.md). In short: the app has no name for `linux-x64`, so it cannot make a Mirror on Linux.

## What was planned

The story's acceptance behavior and its tests first, as written there. This document carries the status and the evidence; the story carries the intent.

## What was found before the run

The main screen is behind a connected provider, so this CR also carries the look at the sidebar, the tree, the composer and the surfaces DS-001.TS-4 could not reach; the expectations (P4, P7, P9 to P14) are in the story. The change of [CR334](cr334-draw-the-provider-dropdown-itself-on-webkitgtk.md) is applied on the bench first, so the provider dropdown can be read.

## Not Done

## What the run showed

See the record in [CV-016.DS-002.US-2](../../roadmap/cv-016-nautilus-on-linux/ds-002-a-linux-host-runtime/cv-016-ds-002-us-2-connect-a-provider-and-send-a-turn/index.md): the provider dropdown reads (P9), Claude Code connects (P10), the main screen, a Journey, a turn and the four themes were "normal" on the Navigator's word (P11 to P14), TS-3's filter is proven (P4: 278 MB glibc only, 272 MB of musl saved), and **the browser did not open** (P7): "Failed to execute default Web Browser. Input/output error." Its cause is not known; the bench's `HOME` is a suspect. No code changed in this CR.

## Not Done

- The cause of P7 was found afterwards: the bench's `env -i` dropped the desktop's variables, so `xdg-open` found no browser; with `XDG_CURRENT_DESKTOP`, `DESKTOP_SESSION` and `XDG_CONFIG_DIRS` passed, it opened. It is the bench's environment, written in the setup guide; the app's own way of opening a link on a real desktop session is not proven apart (DS-003).
- The bold link, the click on it and the image attachment were not reported apart.
- Merged into `main` by `87ac008b` (2026-12-06), not pushed.
