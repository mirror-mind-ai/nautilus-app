# Nautilus for Mirror Development Environment

This is the canonical setup guide for humans and coding agents. It creates a development app that is visibly and structurally separate from the installed daily-use Mirror Desktop app.

## Result

```text
Nautilus for Mirror       ai.mirrormind.nautilus       stable Mirror and app data
Nautilus for Mirror Dev   ai.mirrormind.nautilus.dev   Mirror Dev and isolated app data
```

**Release line (2026-11-04).** This guide describes `main`, the 0.4 line, *Nautilus for Mirror*
(CV-013). The 0.3 line (*Mirror Desktop TS*, `ai.mirrormind.desktop.ts`, the `ts` update channel) closed
at v0.3.0-alpha.16, and the frozen 0.2 line (*Mirror Desktop*, `ai.mirrormind.desktop`) is maintained
only on `release/0.2`. No build from `main` uses a closed line's identifier or app data, and
`release:deploy` refuses to publish across lines. The development app's data folder moved with its
identifier: until the state is carried (CV-013.DS-003), a development build opens as a first run.

Nautilus for Mirror Dev uses the checkout associated with Journey `mirror-dev` and its isolated runtime state:

```text
Mirror code   $HOME/.mirror-journeys/mirror-mind/mirror-dev
MIRROR_HOME   $HOME/.mirror-minds/mirror-dev
MIRROR_USER   mirror-dev
DB_PATH       $HOME/.mirror-minds/mirror-dev/memory.db
```

It never falls back to the stable Mirror checkout or database.

## Source modification boundary

`$HOME/mirror` is the installed production Mirror runtime. Humans and coding agents may inspect it or invoke its published commands while validating the stable Mirror Desktop, but Mirror Desktop development must never edit, patch, test source changes in or commit to that checkout.

Any Mirror capability required by Mirror Desktop must be implemented in ~~`$HOME/.mirror-journeys/mirror-mind/mirror-dev`~~ `/Users/example/Code/mirror-ts`, the TypeScript Core checkout (changed 2026-10-28), pass the Mirror repository gates, enter an official Mirror release and reach `$HOME/mirror` through the runtime updater. A consumer depending on production Mirror has execution authority, not source-modification authority. Emergency production repair requires separate explicit Navigator authorization naming the production checkout.

## Prerequisites

The current supported desktop validation platform is macOS. Install:

- Node.js and npm;
- Rust and Cargo;
- Pi;
- Tauri 2 system prerequisites.

Verify:

```bash
node --version
npm --version
rustc --version
cargo --version
pi --version
```

### Linux (Linux Mint 22.x Xfce, Ubuntu 24.04 base)

**Draft.** Linux is not a supported platform yet (CV-016, a candidate). This section holds what the
Tauri 2 documentation lists for Debian and Ubuntu, and it counts as true only after it has been
followed, line by line, on a clean clone of the test VM (CV-016.DS-001.TS-2; round 1 ran on 2026-12-05; round 2 on a fresh clone is still to run). Fedora, Arch, Debian
itself and Wayland sessions are untested. Of the rest of this guide, only sections 2 and 3 apply on
Linux: the others name macOS tools (Finder, the app bundle, `promote:production`).

System packages: the Debian list from the Tauri 2 prerequisites page, plus `git` and `sqlite3`, which
the page does not list (the test suite calls `/usr/bin/sqlite3`). Paste it as the single line below;
the same list broken over several lines with `\` did not survive pasting into a terminal on the bench.

```bash
sudo apt update && sudo apt install -y libwebkit2gtk-4.1-dev build-essential curl wget file libxdo-dev libssl-dev libayatana-appindicator3-dev librsvg2-dev git sqlite3
```

Rust, with the installer Tauri's page names (read the script before running it, as the page advises).
Choose the default installation, then load it into the open terminal. Do not use the distribution's
`rustup` package.

```bash
curl --proto '=https' --tlsv1.2 https://sh.rustup.rs -sSf | sh
. "$HOME/.cargo/env"
```

Node.js 24, the version the CI workflows use, from the NodeSource repository (the distribution's own
`nodejs` package is older):

```bash
curl -fsSL https://deb.nodesource.com/setup_24.x | sudo -E bash -
sudo apt install -y nodejs
```

Verify:

```bash
node --version
npm --version
rustc --version
cargo --version
pkg-config --modversion webkit2gtk-4.1
git --version
```

Get the code and run the frontend checks (section 2 below, with the clone it assumes):

```bash
git clone https://github.com/mirror-mind-ai/nautilus-app.git ~/nautilus-app
cd ~/nautilus-app
npm install
npm test
npm run build
(cd src-tauri && cargo check)
```

`npm test` takes about three minutes on two CPUs. On Linux Mint 22.3 (ext4) two tests fail by design
of the suite, not of the guide, and are recorded as findings of CV-016.DS-001: the host pin test that
builds a zip with `tar --format zip` (GNU tar cannot), and the carry test that expects a copy-on-write
clone (ext4 cannot). Any other failure is a gap in this section.

To run the app from source on Linux (`npm run tauri:dev`), first lay out the runtime the app starts, then start it. The
runtime is a copy of the repository's host files, so after a change to `mirror-host/` (or to the pin) run `materialize
--replace` again, or `check` will say the runtime is stale. The desktop's variables (`XDG_CURRENT_DESKTOP`,
`DESKTOP_SESSION`, `XDG_CONFIG_DIRS`) must be passed through when the environment is cleaned, or the app cannot open a
link in the browser (`xdg-open` answers "Couldn't find a suitable web browser"). `HOME` is a folder of its own, so the
Mirror the app makes lives there and not in your own home.

```bash
node scripts/mirror_host_pin.mjs materialize        # once; `--replace` after host changes
node scripts/mirror_host_pin.mjs check
mkdir -p ~/bench-home
env -i PATH="$HOME/.cargo/bin:/usr/local/bin:/usr/bin:/bin" HOME="$HOME/bench-home" \
  CARGO_HOME="$HOME/.cargo" RUSTUP_HOME="$HOME/.rustup" \
  DISPLAY="$DISPLAY" XAUTHORITY="$XAUTHORITY" XDG_RUNTIME_DIR="$XDG_RUNTIME_DIR" \
  DBUS_SESSION_BUS_ADDRESS="$DBUS_SESSION_BUS_ADDRESS" XDG_DATA_DIRS="/usr/local/share:/usr/share" \
  XDG_CURRENT_DESKTOP="$XDG_CURRENT_DESKTOP" DESKTOP_SESSION="$DESKTOP_SESSION" \
  XDG_CONFIG_DIRS="${XDG_CONFIG_DIRS:-/etc/xdg}" npm run tauri:dev
```

To open the app again on the Mirror it already made, do not start it with your own `HOME`: it would show the first-run
screen, because everything it keeps lives under the `HOME` it runs with. On a machine with no production home to
protect, a shorter form keeps the rest of the environment as it is. Save the real `HOME` first: the shell expands the
assignments in order, so a later `$HOME` already sees the new one and `rustup` finds no toolchain.

```bash
REAL_HOME="$HOME"; cd ~/nautilus-app && HOME="$REAL_HOME/bench-home" CARGO_HOME="$REAL_HOME/.cargo" \
  RUSTUP_HOME="$REAL_HOME/.rustup" npm_config_cache="$REAL_HOME/.npm" npm run tauri:dev
```

The first start compiles the Rust shell, which takes a few minutes on two CPUs. The first-run screen then creates the
Mirror, installs Pi and asks for a model provider; the main screen follows once one is connected.

## 1. Prepare Mirror Dev

Mirror Dev must live at the exact Journey-associated development root:

```bash
test -d "$HOME/.mirror-journeys/mirror-mind/mirror-dev/.git"
cd "$HOME/.mirror-journeys/mirror-mind/mirror-dev"
git status --short --branch
```

If the checkout is absent, materialize or associate Journey `mirror-dev` before continuing. Do not substitute `$HOME/mirror` or an unrelated clone.

The Python-era command that created this home (`uv run python -m memory init`) is removed: the app
refuses `uv` and never runs the Python Mirror. How a development home is made on the 0.3 line is not
described in this guide yet. Never copy `memory.db`, credentials, conversations or identity state from a
stable Mirror home as a shortcut.

Verify the database exists:

```bash
test -f "$HOME/.mirror-minds/mirror-dev/memory.db"
```

Machine-local launchers such as `~/mirror-dev.sh` are outside the Mirror Desktop runtime contract. If used independently, they must be configured to the same Journey-associated checkout rather than assumed to match.

## 2. Prepare Mirror Desktop

From the Mirror Desktop repository:

```bash
npm install
npm test
npm run build
```

No `.env` file or compiled personal profile supplies runtime authority. On first launch, use **Settings → Runtime channel** to select the Mirror Dev source and home, enter the Mirror user, validate the complete binding and save it beneath the development app-data root.

## 3. Launch Nautilus for Mirror Dev

```bash
npm run tauri:dev
```

This command always pairs:

- `src-tauri/tauri.dev.conf.json`;
- bundle identifier `ai.mirrormind.nautilus.dev`;
- Cargo feature `development-channel`;
- an independent channel-local `runtime-binding.v1.json` when configured.

Do not use `npm run tauri -- dev` for normal development because it does not declare the development channel.

## 4. Verify Isolation

In Finder, Dock or the application switcher, confirm the app is named **Nautilus for Mirror Dev** and uses the nautilus shell icon with a teal dot in its corner (CR236; until 2026-11-11 a dark spiral with a `DEV` badge).

Inside the app, confirm the sidebar shows `Mirror Desktop DEV`. Open **Settings → Runtime channel**. If the status is `unbound`, select the Mirror code and home directories, enter `mirror-dev`, choose **Validate**, then **Save binding**. Verify:

```text
Channel       development
Bundle        ai.mirrormind.nautilus.dev
App data      .../ai.mirrormind.nautilus.dev
Mirror code   $HOME/.mirror-journeys/mirror-mind/mirror-dev
Mirror home   $HOME/.mirror-minds/mirror-dev
Mirror user   mirror-dev
Database      $HOME/.mirror-minds/mirror-dev/memory.db
Status        validated
```

Refresh the Journey tree. Journeys must come from Mirror Dev. Production Journeys are not copied automatically.

## 5. Build Either Channel

Development bundle:

```bash
npm run tauri:build:dev
```

Trusted alpha user bundle:

```bash
npm run tauri:build:user
```

Production-data evaluation bundle:

```bash
npm run install:eval
```

This builds an unsigned `Nautilus for Mirror Eval` application, its nautilus shell icon marked with an amber dot, verifies its macOS bundle identity and atomically installs it at `~/Applications/Nautilus for Mirror Eval.app` without launching it. Eval intentionally uses the stable `ai.mirrormind.nautilus` app-data and production Mirror binding so it can validate exact retained production debt. It disables the updater and refuses startup while the Stable `Nautilus for Mirror` application is already running. Stable must remain closed for the complete Eval session; close Eval before reopening Stable. Building and installing Eval do not authorize launching it or mutating production data.

The user-channel build always overlays `src-tauri/tauri.nautilus-update.conf.json` and creates signed updater artifacts. It fails closed unless the updater signing key exists at `$HOME/.mirror-desktop-updater/alpha/updater.key` (or the path named by `MIRROR_DESKTOP_UPDATER_SIGNING_KEY`). Use `npm run tauri:build:dev` for unsigned local validation; there is no unsigned user-identity build route.

A source-built bundle starts with channel-local state. Import the canonical Journey registry explicitly when needed:

```bash
npm run import:mirror
npm run import:mirror:dev
```

After both bundles exist, launch them together for desktop validation with:

```bash
npm run validate:desktop:launch
```

This command reads each channel's validated `runtime-binding.v1.json`, refreshes each registry through those explicit coordinates, removes inherited `MIRROR_HOME`, `MIRROR_USER` and `DB_PATH` values from the native launch environment, and opens both bundles without mixing stable and development coordinates. It fails closed when either binding is absent or malformed.

Building or validation launch does not authorize installing over the daily-use app, publishing, releasing or deploying it.

To run the current source tree against the stable channel without installing it:

```bash
npm run tauri:user
```

This command overlays the trusted alpha updater endpoint and public key before the user-channel updater plugin starts. Use it only for an explicit user-channel check because it opens the real user identity and app-data boundary. Daily development belongs in `tauri:dev`.

## 6. Promote an Approved Build to Production

The phrase **“promova para produção”** authorizes the coding agent to invoke the repository promotion command for that turn:

```bash
npm run promote:production
```

The command:

1. refuses a dirty Git worktree;
2. runs frontend, Rust and production-build validation;
3. builds only the stable `ai.mirrormind.nautilus` bundle;
4. verifies `CFBundleIdentifier` and `CFBundleName` from the native bundle;
5. refuses to replace a running stable app;
6. stages and replaces the app with rollback protection at:

```text
/Applications/Nautilus for Mirror.app
```

It does not invoke `sudo`, alter stable Mirror Desktop app-data, copy development state, publish a release or push Git commits. Close the installed stable app before promotion. The development app may remain installed and its data remains isolated.

Inspect the non-mutating destination plan with:

```bash
npm run promote:production -- --plan
```

## 7. Run Validation

```bash
npm test
npm run build
cd src-tauri && cargo test
cd src-tauri && cargo check
```

For aggregate channel validation, build both bundles and use `npm run validate:desktop:launch`. Exercise only a disposable development Journey and prove that stable Mirror Desktop files and the production Mirror database did not change.

## Troubleshooting

### Mirror Dev root is unavailable

Confirm the checkout exists and is a real directory, not a symlink:

```bash
ls -ld "$HOME/.mirror-journeys/mirror-mind/mirror-dev"
```

Nautilus for Mirror Dev intentionally refuses to fall back to `$HOME/mirror`.

### Mirror Dev database is unavailable

```bash
ls -l "$HOME/.mirror-minds/mirror-dev/memory.db"
```

Initialize or repair Mirror Dev from its own repository instructions. Do not point `DB_PATH` at production.

### Journey reload or creation uses the wrong development database

The authoritative development database is always the `DB_PATH` shown in Settings:

```text
$HOME/.mirror-minds/mirror-dev/memory.db
```

A checkout `.env` may declare `MEMORY_ENV=development`, but Mirror Desktop subprocesses must not use that value to derive `memory_dev.db`. Journey bootstrap, reload and mutation consume the native channel's complete environment projection. Bootstrap delegates to the same canonical Mirror `journey export-registry` command used by reload, requires registry schema `0.2.0`, and atomically publishes only into the selected bundle's app-data root; it does not query SQLite directly. If the tree is unexpectedly empty, compare Settings with bounded file metadata for both names; do not copy or delete either database as a repair.

Mirror Dev must also contain the canonical `journey export-registry` and `journey mutate` commands expected by the Mirror Desktop. Update the checkout without discarding unrelated local work when those capabilities are absent.

### Runtime channel rejects an inherited variable

Inspect only the three channel variables:

```bash
printf 'MIRROR_HOME=%s\nMIRROR_USER=%s\nDB_PATH=%s\n' \
  "${MIRROR_HOME-}" "${MIRROR_USER-}" "${DB_PATH-}"
```

Unset stale values before launching, or set them exactly to the Mirror Dev contract. The app never accepts mixed stable/development coordinates.

### Port 1420 is already in use

Stop the previous Vite/Tauri development process. The stable installed app does not use this development server.

## Reset Safety

There is no automatic reset command in this guide. Before deleting any development data, verify the path ends in either:

```text
ai.mirrormind.nautilus.dev
.mirror-minds/mirror-dev
```

Never run a recursive deletion against `ai.mirrormind.desktop`, `ai.mirrormind.desktop.ts`, `ai.mirrormind.nautilus` or any stable Mirror home. A development reset must not touch stable Mirror Desktop or production Mirror state.
