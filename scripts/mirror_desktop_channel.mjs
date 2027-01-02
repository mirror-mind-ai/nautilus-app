#!/usr/bin/env node
import { spawnSync } from "node:child_process";
import { cpSync, existsSync, mkdirSync, readFileSync, renameSync, rmSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import process from "node:process";
import { prepareBundledBuild } from "./mirror_host_pin.mjs";
import { preparePocketBuild } from "./pocket_bundle.mjs";

const mode = process.argv[2];
// The CLI's own entry, run by this Node, on every platform: on Windows npm writes `tauri.cmd`
// beside `tauri`, and Node refuses to spawn a `.cmd` without a shell (CVE-2024-27980), so the
// shim is not a program to call.
const tauriCli = resolve("node_modules", "@tauri-apps", "cli", "tauri.js");
const tauri = process.execPath;
const inheritedMirrorEnvironment = ["MIRROR_HOME", "MIRROR_USER", "DB_PATH"];
const inheritedSigningEnvironment = ["TAURI_SIGNING_PRIVATE_KEY", "TAURI_SIGNING_PRIVATE_KEY_PASSWORD"];
const defaultUserSigningKey = resolve(process.env.HOME ?? "", ".mirror-desktop-updater", "alpha", "updater.key");

const channels = {
  user: {
    channel: "user",
    identifier: "ai.mirrormind.nautilus",
    args: ["dev", "--config", "src-tauri/tauri.nautilus-update.conf.json"],
    bundle: "Nautilus for Mirror.app",
  },
  dev: {
    channel: "development",
    identifier: "ai.mirrormind.nautilus.dev",
    args: ["dev", "--config", "src-tauri/tauri.dev.conf.json", "--features", "development-channel"],
    bundle: "Nautilus for Mirror Dev.app",
  },
  "build-dev": {
    channel: "development",
    identifier: "ai.mirrormind.nautilus.dev",
    args: ["build", "--config", "src-tauri/tauri.dev.conf.json", "--features", "development-channel"],
    bundle: "Nautilus for Mirror Dev.app",
  },
  "build-user": {
    channel: "user",
    identifier: "ai.mirrormind.nautilus",
    args: ["build", "--config", "src-tauri/tauri.nautilus-update.conf.json"],
    bundle: "Nautilus for Mirror.app",
    requiresUpdaterSigning: true,
  },
  "build-eval": {
    channel: "evaluation",
    identifier: "ai.mirrormind.nautilus",
    args: ["build", "--config", "src-tauri/tauri.eval.conf.json", "--features", "evaluation-channel"],
    bundle: "Nautilus for Mirror Eval.app",
  },
  "install-eval": {
    channel: "evaluation",
    identifier: "ai.mirrormind.nautilus",
    args: ["build", "--config", "src-tauri/tauri.eval.conf.json", "--features", "evaluation-channel"],
    bundle: "Nautilus for Mirror Eval.app",
    installsEvaluationBundle: true,
  },
};

// The user channel as it is installed, without the updater signature: the user build itself, so the
// same application, updater endpoint and public key, with one overlay that asks for no signature and
// so for no key. The Windows release workflow builds this, and the release route signs the installer
// afterwards, on the publisher's machine (scripts/windows_release.mjs).
channels["build-user-unsigned"] = {
  ...channels["build-user"],
  args: [...channels["build-user"].args, "--config", "src-tauri/tauri.user-unsigned.conf.json"],
  requiresUpdaterSigning: false,
};

// CV-018.DS-002: the arm64 release, the user channel as it is installed with the application's updater lane for
// arm64 (CV-018.DS-001) and an ad hoc seal, which an arm64 executable needs in order to run at all and which asks for
// no key. Like the unsigned build it makes no updater artifact: the release route packs the sealed app, signs the
// archive on the publisher's machine and publishes it. It refuses to run anywhere but an arm64 Mac, because the
// pinned runtime it bundles is chosen by the host that builds.
channels["build-user-arm64"] = {
  ...channels["build-user-unsigned"],
  args: [...channels["build-user-unsigned"].args, "--config", "src-tauri/tauri.nautilus-arm64-update.conf.json", "--config", "src-tauri/tauri.macos-adhoc.conf.json"],
  requiresUpdaterSigning: false,
  requiresArm64: true,
};

function cleanLaunchEnvironment(extra = {}) {
  const environment = { ...process.env };
  for (const name of [...inheritedMirrorEnvironment, ...inheritedSigningEnvironment]) delete environment[name];
  return { ...environment, ...extra };
}

function userBuildEnvironment() {
  const signingKey = process.env.MIRROR_DESKTOP_UPDATER_SIGNING_KEY || defaultUserSigningKey;
  if (!existsSync(signingKey)) {
    console.error(`User-channel build requires the trusted updater signing key at ${signingKey}. Use npm run tauri:build:dev for unsigned local validation.`);
    process.exit(2);
  }
  return cleanLaunchEnvironment({
    TAURI_SIGNING_PRIVATE_KEY: readFileSync(signingKey, "utf8"),
    TAURI_SIGNING_PRIVATE_KEY_PASSWORD: "",
  });
}

function installEvaluationBundle(profile) {
  if (process.platform !== "darwin") {
    console.error("Nautilus for Mirror Eval installation currently supports macOS only.");
    process.exit(2);
  }
  const source = resolve("src-tauri", "target", "release", "bundle", "macos", profile.bundle);
  const destination = resolve(process.env.HOME ?? "", "Applications", "Nautilus for Mirror Eval.app");
  if (!existsSync(source)) {
    console.error(`Built evaluation bundle is unavailable at ${source}.`);
    process.exit(1);
  }
  const plist = resolve(source, "Contents", "Info.plist");
  const identifier = spawnSync("/usr/libexec/PlistBuddy", ["-c", "Print :CFBundleIdentifier", plist], { encoding: "utf8" });
  const name = spawnSync("/usr/libexec/PlistBuddy", ["-c", "Print :CFBundleName", plist], { encoding: "utf8" });
  if (identifier.status !== 0 || identifier.stdout.trim() !== "ai.mirrormind.nautilus"
    || name.status !== 0 || name.stdout.trim() !== "Nautilus Eval") {
    console.error("Built evaluation bundle identity is invalid.");
    process.exit(1);
  }
  mkdirSync(resolve(process.env.HOME ?? "", "Applications"), { recursive: true });
  const staged = `${destination}.installing-${process.pid}`;
  const backup = `${destination}.backup-${process.pid}`;
  rmSync(staged, { recursive: true, force: true });
  rmSync(backup, { recursive: true, force: true });
  cpSync(source, staged, { recursive: true, dereference: false });
  let replaced = false;
  try {
    if (existsSync(destination)) {
      renameSync(destination, backup);
      replaced = true;
    }
    renameSync(staged, destination);
    rmSync(backup, { recursive: true, force: true });
  } catch (error) {
    rmSync(staged, { recursive: true, force: true });
    if (replaced && !existsSync(destination) && existsSync(backup)) renameSync(backup, destination);
    throw error;
  }
  console.log(`Installed Nautilus for Mirror Eval at ${destination}. It was not launched.`);
}

function launchDesktopValidation() {
  if (process.platform !== "darwin") {
    console.error("Source-built desktop validation launch currently supports macOS only.");
    process.exit(2);
  }
  // CV-010.DS-005 slice 2f-2: no Python import before launch; each app binds its own 0.3 home.
  const profiles = [channels["build-user"], channels["build-dev"]];
  for (const profile of profiles) {
    const bundle = resolve("src-tauri", "target", "release", "bundle", "macos", profile.bundle);
    if (!existsSync(bundle)) {
      console.error(`Built bundle is unavailable at ${bundle}. Build both channels before validation.`);
      process.exit(1);
    }
    const launch = spawnSync("open", ["-n", bundle], {
      cwd: process.cwd(), env: cleanLaunchEnvironment(), stdio: "inherit",
    });
    if (launch.error || launch.status !== 0) {
      console.error(launch.error?.message ?? `Could not launch ${profile.bundle}.`);
      process.exit(launch.status ?? 1);
    }
  }
}

if (mode === "validate-desktop") {
  launchDesktopValidation();
  process.exit(0);
}
const selected = channels[mode];
if (!selected) {
  console.error("Usage: node scripts/mirror_desktop_channel.mjs <user|dev|build-dev|build-user|build-user-unsigned|build-user-arm64|build-eval|install-eval|validate-desktop>");
  process.exit(2);
}
if (selected.requiresArm64 && (process.platform !== "darwin" || process.arch !== "arm64")) {
  console.error(`The arm64 release is built on an arm64 Mac, not on ${process.platform}/${process.arch}.`);
  process.exit(2);
}
// A user build without its signing key is refused first, before the runtime is copied for bundling.
const launchEnvironment = selected.requiresUpdaterSigning ? userBuildEnvironment() : cleanLaunchEnvironment();
// CV-010.DS-005 slice 2f: every packaged build carries the pinned Mirror host runtime; dev runs the
// repository's materialized one.
let bundledRuntime = [];
if (selected.args[0] === "build") {
  try {
    const root = resolve(dirname(fileURLToPath(import.meta.url)), "..");
    // CV-021.DS-009 and DS-010: the app carries the Mirror Pocket's pages beside the host runtime.
    bundledRuntime = prepareBundledBuild(root);
    bundledRuntime.push(...preparePocketBuild(root));
  } catch (error) {
    console.error(`The Mirror host runtime or the Mirror Pocket cannot be bundled: ${error.message}`);
    process.exit(1);
  }
}
// Windows: the development channel ships its own executable name. Both channels used to install
// mirror-desktop.exe, and the NSIS installer (so the updater too) ends any running process with its
// executable's name, whichever channel it belongs to: installing one channel closed the other.
const platformArgs = process.platform === "win32" && selected.channel === "development"
  ? ["--config", "src-tauri/tauri.dev.windows.conf.json"]
  : [];
const result = spawnSync(tauri, [tauriCli, ...selected.args, ...platformArgs, ...bundledRuntime, ...process.argv.slice(3)], {
  cwd: process.cwd(),
  env: launchEnvironment,
  stdio: "inherit",
});
if (result.error) {
  console.error(result.error.message);
  process.exit(1);
}
if (result.status !== 0) process.exit(result.status ?? 1);
if (selected.installsEvaluationBundle) installEvaluationBundle(selected);
process.exit(0);
