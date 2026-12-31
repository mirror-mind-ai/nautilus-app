[< CV-021](../index.md)

# CV-021.DS-003 - Pairing and Read-Only Devices

**Status:** ⬜ Not started. Starts after the previous story is validated by the Navigator.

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

## Tests

Rust unit and integration tests for each acceptance item. Vitest for the pairing screen on the phone and the device list in the app.

## Manual

The app gains visible controls (switch, code, device list). The manual page in `docs/manual/` changes in the same commit: English first, then `docs/manual/pt-BR/` with the hash, as the repository rules require.
