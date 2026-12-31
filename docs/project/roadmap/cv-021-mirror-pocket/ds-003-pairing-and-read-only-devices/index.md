[< CV-021](../index.md)

# CV-021.DS-003 - Pairing and Read-Only Devices

**Status:** 🔄 In progress since 2026-12-31, the Navigator's word ("Comece a DS-003 do CV-021"), in slices in `cv-021-mirror-pocket`. Slice 1 (the guard inside the Door) is built; the switch, the code screen, the device list, the log and the timer are not.

## Outcome

A switch in the desktop app, "Permitir acesso do celular", off by default. With it on, the person asks for a one-time code (6 to 8 characters, valid 5 minutes, usable once), the phone trades it at `POST /pair` with `{ code, deviceName }` for a token. The token is 32 random bytes in base64url; the app stores only its SHA-256 hash, in the app's state file in the channel's data directory, never in the Mirror home or the repository. Each device record: id, name, hash, created, last used, expires (30 days), permission (`read` by default). Every request carries `Authorization: Bearer <token>`; the token never goes in a URL. After 5 wrong codes or tokens the server refuses new attempts for 15 minutes. The server rejects a `Host` that is not its loopback address or the private-network name, and an `Origin` that is present and is not its own. The app lists paired devices with last use and permission, and revokes one at once. Each request is logged with time, device, route and status, never content. An optional auto-off timer is off by default.

## Acceptance

- Without a token every route answers 401; a bad or expired token answers 401.
- A correct code pairs; an expired, used or wrong code fails; the fifth wrong attempt blocks for 15 minutes.
- A newly paired device is read-only and gets 403 on any write route.
- Revoking a device invalidates its token at once.
- A wrong Host or Origin is refused.
- The switch off leaves the port closed.
- The timer, when on, turns the server off after its period.

## Slices

1. **The guard inside the Door** (built). `src-tauri/src/pocket_access.rs` and the Door's layers. No visible change yet.
2. **The app's side:** the switch that opens and closes the port, the code on screen, the device list with revoke and promotion, the request log, the optional timer, the manual page in both languages.
3. **The phone's side:** the pairing screen in the Pocket, the token kept on the phone and sent as a bearer, a 401 sending the phone back to pairing.

## As Built (slice 1)

- **Codes:** 8 characters from an alphabet without 0, O, 1, I or L, drawn without bias from the operating system's random source (`getrandom`, already in the tree). Valid 5 minutes, used once; a new code replaces the pending one. Read without case, spaces or dashes. A wrong guess does not spend the pending code, so a stranger cannot void the person's code by guessing.
- **Tokens:** 32 random bytes in base64url (43 characters). Only the SHA-256 is kept. Read from `Authorization: Bearer` only; a token in the URL is ignored.
- **Devices:** id, name (1 to 60 characters, no control characters), hash, created, last used (written at most once a minute), expires after 30 days, permission `read`. An expired device leaves the list and its token answers 401.
- **Where they live:** `homes/<homeId>/pocket-devices.v1.json` in the channel's data folder, written beside and moved over, readable by the owner only. **Per home, not per app:** the app binds another home without relaunching, and a phone paired with one person's Mirror must never read the next one's. The Door resolves the bound home's file on every request. The app-state census test (`home_state.rs`) is what pointed this out.
- **Lockout:** wrong codes and wrong tokens count together; the fifth locks for 15 minutes (`429 locked_out`, `Retry-After`). A missing token is not an attempt. During a lockout a live token still passes, so the person's own phone keeps working while someone guesses; a 256-bit token cannot be guessed, and the lockout is there for the 8-character code. The count is kept in memory: only the person can restart the app.
- **Host and Origin:** every request, files included, must name `127.0.0.1`, `localhost`, `[::1]` or a name the person gave the computer in the private network (`403 host_refused`); an `Origin`, when present, must be `http(s)://` plus that same host (`403 origin_refused`). The list of names is empty in this slice, so the phone is refused until slice 2 lets the person give it.
- **Routes:** `POST /pocket/api/v1/pair` with `{ code, deviceName }` (body up to 4 KB) answers `{ token, device }` with `Cache-Control: no-store`, or `400 bad_request`, `400 bad_device_name`, `401 code_refused`, `429 locked_out`. Every other API route needs a live token (`401 unauthenticated`, `WWW-Authenticate: Bearer`, also for routes that do not exist, so nothing is learned without one). A read-only device gets `403 read_only` on any method but `GET` and `HEAD`. The Pocket's files need no token.
- **Tests:** 21 in `pocket_access`, 18 in `pocket_door`.

## Open Decisions (for the Navigator, before slice 2)

- **The private network's name.** Proposed: the person pastes, once, the address their private network printed (for example the one `tailscale serve` shows), in a field beside the switch; the Door accepts loopback plus that name. The alternatives are accepting any name under the private network's domain, which ties the code to one vendor, or asking the network for the name, which runs a network command and the handoff rules that out.
- **Where the switch lives.** Proposed: a new "Pocket" tab in Application settings, beside Mirror and Advanced.
- **Whether the switch survives a relaunch.** Proposed: it does not; each launch starts with the port closed, and the paired devices stay paired.
- **The channel.** This slice still opens the Door on the Development channel only. Whether the finished story opens it on the user channel, behind the switch, is the Navigator's word, given before release.

## Tests

Rust unit and integration tests for each acceptance item. Vitest for the pairing screen on the phone and the device list in the app.

## Manual

The app gains visible controls (switch, code, device list). The manual page in `docs/manual/` changes in the same commit: English first, then `docs/manual/pt-BR/` with the hash, as the repository rules require.
