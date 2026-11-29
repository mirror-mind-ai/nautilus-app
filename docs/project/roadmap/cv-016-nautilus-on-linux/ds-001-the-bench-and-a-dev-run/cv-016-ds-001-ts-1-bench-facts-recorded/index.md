[< Parent](../index.md)

# CV-016.DS-001.TS-1 - Bench Facts Recorded

**Status:** ✅ Done
**Type:** Technical Story

---

## Technical Story

In order to choose the artifact and the compatibility floor from a measurement,
As the engineering team,
I want the bench's distribution, session type, glibc, WebKitGTK and FUSE 2 facts written down with the command that gave each,
So that later stories cite what was measured and not what was remembered.

## Outcome

A table in this file holds each fact, its value, the command and the date. The facts are read, not
changed: nothing is installed to produce them.

## Acceptance Behavior

```text
Given the Mint VM is installed and its user is logged in
When the five read-only commands below run in a terminal there
Then each value is written in Recorded Facts with its command and the date,
  and a fact that cannot be read says so instead of being guessed
```

The commands:

```bash
grep -E 'PRETTY_NAME|UBUNTU_CODENAME' /etc/os-release
echo $XDG_SESSION_TYPE
ldd --version | head -1
apt policy libwebkit2gtk-4.1-0 | head -3
ldconfig -p | grep libfuse.so.2
```

## Recorded Facts

| Fact | Value | Command | Date |
|------|-------|---------|------|
| Distribution and base | Linux Mint 22.3 (`PRETTY_NAME`), codename `noble`, so the Ubuntu 24.04 base | `/etc/os-release` | 2026-11-29 |
| Session type | `x11`, not Wayland | `$XDG_SESSION_TYPE` | 2026-11-29 |
| glibc | 2.39 (Ubuntu GLIBC 2.39-0ubuntu8.6) | `ldd --version` | 2026-11-29 |
| WebKitGTK 4.1 package | Installed 2.50.3-0ubuntu0.24.04.1; candidate 2.52.6-0ubuntu0.24.04.2, so an update is pending and was not applied | `apt policy libwebkit2gtk-4.1-0` | 2026-11-29 |
| FUSE 2 library | Present: `libfuse.so.2` at `/lib/x86_64-linux-gnu/libfuse.so.2` | `ldconfig -p` | 2026-11-29 |

## What Each Fact Bears On

- **Distribution and glibc.** They set the floor: a Linux build can ask no more of the system than this base and this glibc give. The floor itself is chosen in US-2, from these numbers.
- **Session type.** X11. The bench covers X11 only. Wayland, the session that Ubuntu's GNOME uses by default, stays untested and is an open decision in CV-016.
- **WebKitGTK 4.1.** The engine that draws the app's screens on Linux. TS-4 runs the frontend on the installed 2.50.3. The candidate 2.52.6 is a pending update; applying it would mean running TS-4 again.
- **FUSE 2.** An AppImage needs this library to start. It is present on this install, and TS-1 installed nothing to get it. Whether every Mint 22.3 install has it is not known from one install.

No fact came back empty, so none is recorded as not installed.

## Scope

- The five facts above, copied from the terminal by the Navigator or read there by the agent.
- One line saying how each bears on a decision in CV-016: glibc and the base on the floor, WebKitGTK on
  the frontend (TS-4), FUSE 2 on the artifact, the session type on Wayland.

## Out Of Scope

- Choosing the floor or the artifact. Those are the Navigator's decisions, taken from US-2.
- Installing a package, even one the facts show missing.
- A second guest.

## Validation

The Navigator reads the table and each row can be reproduced by running its command on the bench.

## Validation Evidence

Read by the Navigator in the Mint VM on 2026-11-29, with the five commands above. No fact came back empty.

Validated by the Navigator on 2026-11-29: the status is Done.
