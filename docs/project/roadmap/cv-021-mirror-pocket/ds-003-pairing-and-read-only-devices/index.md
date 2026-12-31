[< CV-021](../index.md)

# CV-021.DS-003 - Pairing and Read-Only Devices

**Status:** ✅ Done 2026-12-31, the Navigator's word. Slice 1 (the guard inside the Door) is built; slices 2 (the app's side) and 3 (the phone's side) were validated by the Navigator, the second in the app and a terminal, the third on a phone through the private network. The release and platform decisions are recorded below. Not released and not on `main`: it merges with the capability's next coherent unit.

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

1. **The guard inside the Door** (built, `2b993f4a`). `src-tauri/src/pocket_access.rs` and the Door's layers. No visible change yet.
2. **The app's side** (built): the switch that opens and closes the port, the code on screen, the device list with revoke and promotion, the request log, the optional timer, the manual page in both languages.
3. **The phone's side** (built): the pairing screen in the Pocket, the token kept on the phone and sent as a bearer, a 401 sending the phone back to pairing.

## As Built (slice 1)

- **Codes:** 8 characters from an alphabet without 0, O, 1, I or L, drawn without bias from the operating system's random source (`getrandom`, already in the tree). Valid 5 minutes, used once; a new code replaces the pending one. Read without case, spaces or dashes. A wrong guess does not spend the pending code, so a stranger cannot void the person's code by guessing.
- **Tokens:** 32 random bytes in base64url (43 characters). Only the SHA-256 is kept. Read from `Authorization: Bearer` only; a token in the URL is ignored.
- **Devices:** id, name (1 to 60 characters, no control characters), hash, created, last used (written at most once a minute), expires after 30 days, permission `read`. An expired device leaves the list and its token answers 401.
- **Where they live:** `homes/<homeId>/pocket-devices.v1.json` in the channel's data folder, written beside and moved over, readable by the owner only. **Per home, not per app:** the app binds another home without relaunching, and a phone paired with one person's Mirror must never read the next one's. The Door resolves the bound home's file on every request. The app-state census test (`home_state.rs`) is what pointed this out.
- **Lockout:** wrong codes and wrong tokens count together; the fifth locks for 15 minutes (`429 locked_out`, `Retry-After`). A missing token is not an attempt. During a lockout a live token still passes, so the person's own phone keeps working while someone guesses; a 256-bit token cannot be guessed, and the lockout is there for the 8-character code. The count is kept in memory: only the person can restart the app.
- **Host and Origin:** every request, files included, must name `127.0.0.1`, `localhost`, `[::1]` or a name the person gave the computer in the private network (`403 host_refused`); an `Origin`, when present, must be `http(s)://` plus that same host (`403 origin_refused`). The list of names is empty in this slice, so the phone is refused until slice 2 lets the person give it.
- **Routes:** `POST /pocket/api/v1/pair` with `{ code, deviceName }` (body up to 4 KB) answers `{ token, device }` with `Cache-Control: no-store`, or `400 bad_request`, `400 bad_device_name`, `401 code_refused`, `429 locked_out`. Every other API route needs a live token (`401 unauthenticated`, `WWW-Authenticate: Bearer`, also for routes that do not exist, so nothing is learned without one). A read-only device gets `403 read_only` on any method but `GET` and `HEAD`. The Pocket's files need no token.
- **Tests:** 21 in `pocket_access`, 18 in `pocket_door`.

## Decisions (accepted by the Navigator, 2026-12-31)

- **The private network's name:** the person pastes, once, the address their private network printed, in Settings › Pocket; the Door accepts loopback plus that name. Neither a vendor's domain nor a network command.
- **Where the switch lives:** a "Pocket" tab in Application settings, after Chambers, shown only where the build has a Door.
- **The switch and a relaunch:** each launch starts with the port closed; the paired devices stay paired.
- **The channel:** the Door stays on the Development channel only until the Navigator says otherwise, before release.
- **How a release carries the Pocket** (accepted by the Navigator, 2026-12-31): the Pocket's build is embedded in the app at packaging time, as a resource the Door serves from the bundle on the same origin. It ships with the app's version and the update channel, with no network fetch and no folder of the repository. The release script gains the build step, and a test confirms the bundle holds the Pocket's `index.html`. Building it into the release is a later story; this is only the decision.
- **The first version is macOS only** (accepted by the Navigator, 2026-12-31): the validated path (Tailscale, `tailscale serve`, the Door and the phone) was measured on macOS alone, and the Windows questions are still unmeasured (CR445). In the Windows and Linux builds the Pocket does not appear in Settings at all, rather than appearing as "coming soon".

## As Built (slice 2)

- **The control** is `src-tauri/src/pocket_control.rs`, made once at launch with the Door closed. Turning it on binds `127.0.0.1:47615` and serves; turning it off stops the listener (lets a running request end, three seconds at most) and forgets a pending code. A port already taken is said with its number.
- **Settings** (`pocket-settings.v1.json`, app state at the root of the channel's data folder, owner-only, classified in the `home_state.rs` census): the computer's name, kept as a bare name from whatever was pasted (`https://name/`, a port, a path), and the timer. The name applies at once to the Host check; the timer applies from the next opening, as the panel says.
- **The timer:** off by default, or 15 minutes, 1 hour, 4 hours. A timer belongs to the opening that armed it, so one left from an earlier opening never closes a later one.
- **The code** is issued only while the Door is open, and shown with its expiry.
- **Devices:** the bound home's list, with last use and expiry. Promotion to write asks first ("Allow writing…", then a confirming question); "Make read-only" and "Revoke" act at once. A permission that cannot be written stays as it was.
- **The request log** keeps the last 200 answers in memory, newest first: time, device, method, route without its query, status. The panel reads it every five seconds while open.
- **The panel** is `src/app/PocketSettings.tsx` over `src/domain/pocketDoor.ts`, whose gestures are tested without a window; the tab list takes the tabs to show (`settingsTabsFor`).
- **Manual:** a section "Can I read my Mirror from my phone?" in `docs/manual/guide/settings.md`, as a preview of development builds, with its Portuguese pair; the development channel's line in `docs/manual/technical/how-nautilus-is-built.md`.
- **Tests:** 13 in `pocket_control`, 3 more in `pocket_door` (the log, closing and reopening), 1 more in `pocket_access` (promotion), 16 in `src/tests/cv021Ds003PocketSettings.test.tsx`. Two census tests counted the tabs and the panels; they now count the Pocket's.

## Validation of slice 2 (the Navigator)

Result on 2026-12-31: the Navigator ran the whole runbook (steps 1 to 13) and reported that everything worked. Slice 2 is ready. Steps 11 and 12 were reported in the conversation as part of that run; the runbook itself is unchanged.

The phone's pairing screen is slice 3, so this slice is checked from the app and a terminal. One step at a time; note **passed**, **failed** or **not tested**, with what you saw.

### Before starting

1. No dev app open: `pgrep -fl mirror-desktop` prints nothing.
2. Have at hand the address `tailscale serve` printed in DS-002 (`https://<computer>.<network>.ts.net/`).

### Step 1: open the dev app on the test home

```
cd ~/.cache/worktrees/cv-021-mirror-pocket && npm run pocket:build && env -i PATH="/usr/local/bin:/usr/bin:/bin:/usr/sbin:$HOME/.cargo/bin" HOME="$HOME" npm run tauri:dev
```

Expected: the window opens on "Meu Mirror" (home `cv021-pocket`).

### Step 2: the Door is closed at launch

In another terminal tab: `lsof -nP -iTCP:47615 -sTCP:LISTEN`

Expected: nothing printed. In the app, Settings (gear) › **Pocket**: the tab is there, after Chambers; the switch reads **Allow access from the phone: Off**; "Get a code" is greyed out; "No phone is paired with this Mirror."

### Step 3: the name and the timer

1. In **Computer's name**, paste the address from "Before starting". **Turn off by itself**: Off. **Save**.

   Expected: the field shows the bare name, without `https://` or the final `/`; under "Pair a phone" the address `https://<computer>.<network>.ts.net/pocket/` appears.

2. Type `two words` in the field and **Save**.

   Expected: a red sentence asks for the computer's name; then paste the address again and **Save**.

### Step 4: turning the Door on

Click the switch.

Expected: **On**, and "Listening on 127.0.0.1:47615 on this computer only." In the terminal, `lsof -nP -iTCP:47615 -sTCP:LISTEN` shows one line on `127.0.0.1:47615`.

### Step 5: without a token, nothing

```
curl -s -w "\nHTTP %{http_code}\n" http://127.0.0.1:47615/pocket/api/v1/subjects
```

Expected: `"error":"unauthenticated"` and `HTTP 401`.

### Step 6: pairing with a code

1. In the app, **Get a code**. Expected: eight characters and "Valid until HH:MM, once."
2. In the terminal, within five minutes, replacing `CODE`:

   ```
   curl -s -X POST -H "Content-Type: application/json" -d '{"code":"CODE","deviceName":"Terminal test"}' http://127.0.0.1:47615/pocket/api/v1/pair
   ```

   Expected: a JSON with `"token":"..."` and `"permission":"read"`. Copy the token.
3. Run the same command again. Expected: `"error":"code_refused"` (a code serves once).
4. Keep the token in the terminal: `T='<the token>'`

### Step 7: the token reads the list, and the app sees it

```
curl -s -w "\nHTTP %{http_code}\n" -H "Authorization: Bearer $T" http://127.0.0.1:47615/pocket/api/v1/subjects
```

Expected: `HTTP 200` with "my-mirror" and the 13 personas. Within five seconds, in the app: **Paired devices** shows "Terminal test", "Reads only", with a last use; **Requests** shows the lines of steps 5 to 7, the last one with "Terminal test" and `200`.

### Step 8: read-only, then writing after a confirmation

1. `curl -s -X POST -w "\nHTTP %{http_code}\n" -H "Authorization: Bearer $T" http://127.0.0.1:47615/pocket/api/v1/subjects`

   Expected: `"error":"read_only"`, `HTTP 403`.
2. In the app, **Allow writing…** on "Terminal test". Expected: the question "Allow Terminal test to send messages to the agent on this computer?" with **Allow writing** and **Cancel**. Click **Cancel**: nothing changes.
3. **Allow writing…** again, then **Allow writing**. Expected: "Reads and writes". The same `curl` as in 8.1 now answers `HTTP 405` (the device may write; the list has no write).
4. **Make read-only**. Expected: "Reads only" again.

### Step 9: a foreign name is refused

```
curl -s -w "\nHTTP %{http_code}\n" -H "Host: evil.example" -H "Authorization: Bearer $T" http://127.0.0.1:47615/pocket/api/v1/subjects
curl -s -w "\nHTTP %{http_code}\n" -H "Origin: https://evil.example" -H "Authorization: Bearer $T" http://127.0.0.1:47615/pocket/api/v1/subjects
```

Expected: `host_refused` with `HTTP 403`, then `origin_refused` with `HTTP 403`.

### Step 10: revoking

In the app, **Revoke** on "Terminal test". Expected: the list empties. The `curl` of step 7 now answers `HTTP 401`.

### Step 11: the timer is shown

Set **Turn off by itself** to "After 15 minutes", **Save**, turn the switch off and on. Expected: "Turns off at HH:MM", fifteen minutes ahead. Closing by itself is covered by an automated test; there is no need to wait. Set it back to Off, **Save**, and turn the switch off and on again: the line disappears.

### Step 12: the lockout (last, since it lasts 15 minutes)

Run five times, with the Door on:

```
curl -s -X POST -H "Content-Type: application/json" -d '{"code":"WRONGXXX","deviceName":"x"}' http://127.0.0.1:47615/pocket/api/v1/pair; echo
```

Expected: five `code_refused`. A sixth answers `"error":"locked_out"`.

### Step 13: off, and a relaunch

1. Turn the switch off. Expected: **Off**; `lsof -nP -iTCP:47615 -sTCP:LISTEN` prints nothing.
2. Quit the app (Cmd+Q) and open it again with the command of step 1. Expected: Settings › Pocket reads **Off**; the computer's name is still there.

### What to report

Each step's result. Slice 2 is **ready** if steps 2, 4 to 10 and 13 passed; **ready with risks** if only 3, 11 or 12 has a remark; **not ready** if any of 2, 4 to 10 or 13 failed.

## As Built (slice 3)

- **The pairing screen** (`src/pocket/PairingScreen.tsx`) is the Pocket's screen while the phone holds no token: a line saying where the code comes from (Settings › Pocket, Get a code), the code (`one-time-code`, capitals, no correction), the phone's name, prefilled from the kind of phone (iPhone, iPad, Android phone, or empty) and up to 60 characters, and **Pair**, which reads **Pairing…** and cannot be pressed twice while waiting.
- **The trade** (`src/pocket/pairing.ts`) checks that both fields are filled before calling the computer, posts `{ code, deviceName }` trimmed (the Door already ignores case, spaces and dashes) and keeps only the token from the answer. A refusal shows the Door's own sentence; a lockout says how many minutes are left, from `Retry-After`.
- **The token** (`src/pocket/pocketToken.ts`) is kept in the browser's storage for this origin, under one key. A browser that refuses storage (a private tab) keeps it for the visit only, so the next visit asks for a code instead of failing.
- **The bearer:** `loadSubjects(token)` sends `Authorization: Bearer <token>` and never puts it in the address.
- **Back to pairing** (`src/pocket/pocketSession.ts`): a 401 is told apart from every other refusal (`UnpairedError`); the phone forgets its token and shows the pairing screen with "This phone is no longer paired with the computer. Ask the computer for a new code." Revoked, expired or another Mirror bound all end there. Any other failure keeps the list, with its message and **Try again**, and keeps the token.
- **The computer not answering (validated 2026-12-31 as far as a reload goes):** a reload with the Door closed shows the browser's own 502, since the page comes from the Door; the sentence appears only in a Pocket already open. With the Door closed and the private network still forwarding, its proxy answers 502 to 504 with no Door body. The phone says the computer did not answer, as when the network itself fails, instead of a bare status.
- **Manual:** a paragraph on the phone's side in "Can I read my Mirror from my phone?", English and Portuguese.
- **Tests:** 15 in `src/tests/cv021Ds003PocketPairing.test.tsx`; the DS-002 test calls `loadSubjects` with a token.
- **Still open for this story, outside slice 3:** how a release carries the Pocket's build (DS-002 left it here), and whether the Pocket ships on macOS only in its first version.

## Validation of slice 3 (the Navigator, on the phone)

One step at a time; note **passed**, **failed** or **not tested**, with what you saw. The phone paired in slice 2 from the terminal ("Terminal test") is not needed and may stay or be revoked.

### Before starting

1. No dev app open: `pgrep -fl mirror-desktop` prints nothing.
2. No exposure left: `tailscale serve status` prints no serve config.

### Step 1: build the Pocket and open the dev app on the test home

```
cd ~/.cache/worktrees/cv-021-mirror-pocket && npm run pocket:build && env -i PATH="/usr/local/bin:/usr/bin:/bin:/usr/sbin:$HOME/.cargo/bin" HOME="$HOME" npm run tauri:dev
```

Expected: `built in` in the Pocket's build, then the window opens on "Meu Mirror" (home `cv021-pocket`).

### Step 2: open the Door and expose it

1. In the app, Settings › Pocket: **Name in your private network** still holds the name pasted in slice 2 (paste it again if empty). Turn **Allow access from the phone** on. Expected: the panel says the Door is open on `127.0.0.1:47615`.
2. In a terminal, in the foreground:

   ```
   tailscale serve 47615
   ```

   Expected: it prints the `https://<computer>.<network>.ts.net/` address and keeps running.

### Step 3: a phone without a token sees the pairing screen

On the phone, open `https://<computer>.<network>.ts.net/pocket/`. Expected: "Mirror Pocket", then **Pair this phone**, the line naming Settings › Pocket, an empty **Code** field and the name field holding "iPhone" (or the kind of your phone). If instead the page answers `host_refused`, the private network forwards a name other than the one pasted: note it as failed, with the name the error shows if any.

### Step 4: a wrong code is refused

Type `AAAAAAAA` and choose **Pair**. Expected: **Pairing…** for a moment, then "The code is not valid. Ask the computer for a new one." in red, and the screen stays.

### Step 5: pairing

1. In the app, **Get a code**. Expected: eight characters and their expiry.
2. On the phone, type the code (small letters are fine), keep the name, **Pair**. Expected: the list with "Meu Mirror" and the 13 personas.
3. In the app, within five seconds. Expected: **Paired devices** shows "iPhone", "Reads only", with a last use; **Requests** shows `POST /pocket/api/v1/pair` with `401` (step 4) and `200`, then `GET /pocket/api/v1/subjects` with "iPhone" and `200`.

### Step 6: the token is kept

Close the tab on the phone (or the browser), then open the same address again. Expected: the list straight away, no pairing screen.

### Step 7: revoking sends the phone back to pairing

1. In the app, **Revoke** on "iPhone". Expected: it leaves **Paired devices**.
2. On the phone, switch to another app and back (or reload). Expected: the pairing screen with "This phone is no longer paired with the computer. Ask the computer for a new code." above it.

### Step 8: pairing again

**Get a code** in the app, type it on the phone, **Pair**. Expected: the list again, and a new "iPhone" in **Paired devices**.

### Step 9: the computer not answering keeps the pairing

1. In the app, turn **Allow access from the phone** off. Leave `tailscale serve` running.
2. On the phone, **without reloading** (the Pocket must already be open on the list), switch to another app and back. Expected: "The computer did not answer. Check that Nautilus is open and the computer is awake." with **Try again**, and **not** the pairing screen. A reload here is a different case: the page itself comes from the Door, so with the Door off the browser shows its own error (HTTP 502) and the Pocket cannot speak.
3. Turn the Door on again in the app, then **Try again** on the phone. Expected: the list, with no new pairing. Then reload the page: still the list, no pairing.

### Step 10: tear down

1. Ctrl+C in the terminal of `tailscale serve`, then `tailscale serve status`. Expected: no serve config.
2. In the app, turn the Door off and close the app. Expected: `lsof -nP -iTCP:47615 -sTCP:LISTEN` prints nothing.

### What to report

Each step's result. Slice 3 is **ready** if steps 3 to 9 passed; **ready with risks** if only step 6 failed in a private tab (the key is then kept for the visit only, as built); **not ready** if any other of 3 to 9 failed.

## Tests

Rust unit and integration tests for each acceptance item. Vitest for the pairing screen on the phone and the device list in the app.

## Manual

The app gains visible controls (switch, code, device list). The manual page in `docs/manual/` changes in the same commit: English first, then `docs/manual/pt-BR/` with the hash, as the repository rules require.
