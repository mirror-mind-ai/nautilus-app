[< Parent](../index.md)

# CV-016.DS-001.TS-1 - Bench Facts Recorded

**Status:** 🟡 Candidate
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
| Distribution and base | not yet read | `/etc/os-release` | |
| Session type | not yet read | `$XDG_SESSION_TYPE` | |
| glibc | not yet read | `ldd --version` | |
| WebKitGTK 4.1 package | not yet read | `apt policy libwebkit2gtk-4.1-0` | |
| FUSE 2 library | not yet read | `ldconfig -p` | |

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
