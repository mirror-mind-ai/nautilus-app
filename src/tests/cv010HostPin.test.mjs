import { execFileSync } from "node:child_process";
import { createHash } from "node:crypto";
import { chmodSync, existsSync, mkdirSync, mkdtempSync, readdirSync, readFileSync, statSync, symlinkSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { describe, expect, it, vi } from "vitest";
import { systemTar, tarWritesZip, windows } from "./support/posix.mjs";
import {
  BUNDLE_ENTRIES,
  MIN_NODE_VERSION,
  PLATFORMS,
  bundleConfig,
  bundleEntries,
  checkRuntime,
  materializeHost,
  stageBundle,
  nodeArchiveName,
  readPin,
  sha256File,
  sha512Integrity,
  validatePin,
} from "../../scripts/mirror_host_pin.mjs";

// CV-010.DS-005 phase 2, slice 2a: the runtime the 0.3 line embeds is pinned, not found. Node is an
// official build whose archive hash is recorded; the core is a tarball packed from a recorded Core
// commit and vendored here, with its one dependency checked against Core's lockfile integrity.
// Materializing either is all or nothing, and a hash that does not match leaves nothing behind.

const root = resolve(dirname(fileURLToPath(import.meta.url)), "../..");
const pin = readPin(root);

// Several tests lay out a whole runtime (a Node archive extracted, the Core installed); on a Windows
// runner, with its antivirus reading every new file, that passed the default five seconds.
vi.setConfig({ testTimeout: 60_000 });

function sha256(text) {
  return createHash("sha256").update(text).digest("hex");
}

/** A fake official Node archive: `node-v<version>-<platform>/bin/node`, printing its version. */
function fakeNodeArchive(dir, version, platform, reported = version) {
  const top = `node-v${version}-${platform}`;
  mkdirSync(join(dir, "src", top, "bin"), { recursive: true });
  const bin = join(dir, "src", top, "bin", "node");
  writeFileSync(bin, `#!/bin/sh\necho v${reported}\n`);
  chmodSync(bin, 0o755);
  const archive = join(dir, nodeArchiveName(version, platform));
  execFileSync(systemTar(), ["-czf", archive, "-C", join(dir, "src"), top]);
  return archive;
}

/**
 * A fake official Node zip for Windows: `node-v<version>-win-x64/node.exe`, holding `bytes`, and
 * with `withNpm` the rest of what the real zip holds beside it.
 */
function fakeWindowsNodeArchive(dir, version, bytes, { withNpm = false } = {}) {
  const top = `node-v${version}-win-x64`;
  mkdirSync(join(dir, "src", top), { recursive: true });
  writeFileSync(join(dir, "src", top, "node.exe"), bytes);
  if (withNpm) {
    for (const file of ["LICENSE", "npm.cmd", "npx.cmd", "npm", "npx", "npm.ps1", "corepack.cmd", "node_modules/npm/bin/npx-cli.js", "node_modules/npm/package.json", "node_modules/corepack/package.json"]) {
      mkdirSync(dirname(join(dir, "src", top, file)), { recursive: true });
      writeFileSync(join(dir, "src", top, file), `${file}\n`);
    }
  }
  const archive = join(dir, nodeArchiveName(version, "win-x64"));
  execFileSync(systemTar(), ["--format", "zip", "-cf", archive, "-C", join(dir, "src"), top]);
  return archive;
}

function fakePin(version, platform, archive) {
  return {
    ...pin,
    node: {
      version,
      platforms: Object.fromEntries(PLATFORMS.map((name) => [name, name === platform
        ? { file: nodeArchiveName(version, name), sha256: sha256File(archive) }
        : { file: nodeArchiveName(version, name), sha256: "f".repeat(64) }])),
    },
  };
}

// These tests unpack a real Node and the core's tarball. Alone each takes 1.5 to 3 s; under the
// full suite beside a release build they passed 5 s, so the block gets its own bound.
describe("the 0.3 runtime pin", { timeout: 30_000 }, () => {
  it("pins an official Node at or above the version that keeps the FTS5 refusal", () => {
    expect(validatePin(pin, root)).toEqual([]);
    expect(MIN_NODE_VERSION).toBe("24.21.0");
    expect(PLATFORMS).toEqual(["darwin-arm64", "darwin-x64", "win-x64", "linux-x64"]);
    for (const platform of PLATFORMS) {
      expect(pin.node.platforms[platform].file).toBe(nodeArchiveName(pin.node.version, platform));
      expect(pin.node.platforms[platform].sha256).toMatch(/^[0-9a-f]{64}$/);
    }
  });

  it("pins the core to a released version by both hashes, or to a branch commit that cannot be released", () => {
    expect(pin.core.commit).toMatch(/^[0-9a-f]{40}$/);
    if (pin.core.release !== undefined) {
      expect(pin.core.release).toBe(`v${pin.core.version}`);
      expect(pin.core.branch).toBeUndefined();
      expect(pin.core.tarball).toBe(`vendor/mirror-host/mirror-mind-${pin.core.version}.tgz`);
      // The registry's own integrity for the published version: the vendored file is what npm serves.
      expect(sha512Integrity(join(root, pin.core.tarball))).toBe(pin.core.integrity);
    } else {
      // RS028 / CR204: packed from a Core branch for development; `requireReleasedCore` refuses to release it.
      expect(pin.core.branch).toMatch(/\S/);
      expect(pin.core.integrity).toBeUndefined();
      expect(pin.core.tarball).toBe(`vendor/mirror-host/mirror-mind-${pin.core.version}-${pin.core.commit.slice(0, 8)}.tgz`);
    }
    expect(sha256File(join(root, pin.core.tarball))).toBe(pin.core.sha256);
    const manifest = JSON.parse(execFileSync(systemTar(), ["-xzOf", join(root, pin.core.tarball), "package/package.json"], { encoding: "utf8" }));
    expect(manifest.version).toBe(pin.core.version);
    expect(sha512Integrity(join(root, pin.core.dependencies.yaml.tarball))).toBe(pin.core.dependencies.yaml.integrity);
    const listing = execFileSync(systemTar(), ["-tzf", join(root, pin.core.tarball)], { encoding: "utf8" });
    expect(listing).toContain("package/lib/desktop.js");
    expect(listing).toContain("package/ts/src/db/migrateHome.ts");
  });

  it("refuses a pin below the floor, missing a platform, or with a malformed hash", () => {
    expect(validatePin({ ...pin, node: { ...pin.node, version: "24.6.0" } }, root).join(" ")).toMatch(/below 24\.21\.0/);
    const { "darwin-x64": _dropped, ...onlyArm } = pin.node.platforms;
    expect(validatePin({ ...pin, node: { ...pin.node, platforms: onlyArm } }, root).join(" ")).toMatch(/darwin-x64/);
    const bad = { ...pin.node.platforms, "darwin-arm64": { ...pin.node.platforms["darwin-arm64"], sha256: "abc" } };
    expect(validatePin({ ...pin, node: { ...pin.node, platforms: bad } }, root).join(" ")).toMatch(/sha256/);
    expect(validatePin({ ...pin, core: { ...pin.core, sha256: "0".repeat(64) } }, root).join(" ")).toMatch(/core tarball/);
    expect(validatePin({ ...pin, core: { ...pin.core, release: `v${pin.core.version}`, integrity: "sha512-x" } }, root).join(" ")).toMatch(/registry's/);
  });

  // CV-016.DS-002.TS-1: Linux is a platform of the pin like the other three. Node publishes its glibc
  // build as a `tar.gz`, so the archive's name comes from the same rule and needs no case of its own.
  it("pins the official glibc Node for linux-x64, and refuses a pin that lacks it, misnames it or mis-hashes it", () => {
    const entry = pin.node.platforms["linux-x64"];
    expect(entry.file).toBe(`node-v${pin.node.version}-linux-x64.tar.gz`);
    expect(entry.sha256).toMatch(/^[0-9a-f]{64}$/);
    expect(validatePin(pin, root)).toEqual([]);
    const { "linux-x64": _dropped, ...withoutLinux } = pin.node.platforms;
    expect(validatePin({ ...pin, node: { ...pin.node, platforms: withoutLinux } }, root).join(" ")).toMatch(/no archive pinned for linux-x64/);
    const misnamed = { ...pin.node.platforms, "linux-x64": { ...entry, file: `node-v${pin.node.version}-linux-x64-musl.tar.gz` } };
    expect(validatePin({ ...pin, node: { ...pin.node, platforms: misnamed } }, root).join(" ")).toMatch(/linux-x64 archive is misnamed/);
    const malformed = { ...pin.node.platforms, "linux-x64": { ...entry, sha256: "abc" } };
    expect(validatePin({ ...pin, node: { ...pin.node, platforms: malformed } }, root).join(" ")).toMatch(/linux-x64 sha256 is malformed/);
  });

  it.skipIf(windows)("materializes Node and the core into one directory, all or nothing", async () => {
    const work = mkdtempSync(join(tmpdir(), "mirror-host-pin-"));
    const platform = "darwin-x64";
    const archive = fakeNodeArchive(work, "24.99.0", platform);
    const outDir = join(work, "runtime", platform);
    const fetched = [];
    const result = await materializeHost({
      root,
      pin: fakePin("24.99.0", platform, archive),
      platform,
      outDir,
      runVersionCheck: true,
      fetchArchive: async (url, destination) => {
        fetched.push(url);
        writeFileSync(destination, readFileSync(archive));
      },
    });
    expect(fetched).toEqual([`https://nodejs.org/dist/v24.99.0/${nodeArchiveName("24.99.0", platform)}`]);
    expect(result.nodeBin).toBe(join(outDir, "node", "bin", "node"));
    expect(existsSync(join(outDir, "node_modules", "mirror-mind", "lib", "desktop.js"))).toBe(true);
    expect(existsSync(join(outDir, "node_modules", "yaml", "package.json"))).toBe(true);
    expect(JSON.parse(readFileSync(join(outDir, "pin-receipt.json"), "utf8"))).toMatchObject({
      platform,
      node: { version: "24.99.0", sha256: sha256File(archive) },
      core: { commit: pin.core.commit, sha256: pin.core.sha256 },
    });
    // Only a Windows runtime records the binary's own hash (below).
    expect(JSON.parse(readFileSync(join(outDir, "pin-receipt.json"), "utf8")).node).not.toHaveProperty("binarySha256");
    expect(readdirSync(join(work, "runtime"))).toEqual([platform]);
  });

  // An update's installer that cannot write node.exe leaves the previous version's under the new app,
  // and in the silent mode says nothing. The Windows receipt records the binary's own hash so the app
  // can tell (`check_bundled_runtime`), and so can this script.
  it.skipIf(!tarWritesZip())("records the Windows Node binary's own hash in the receipt, and holds the runtime to it", async () => {
    const work = mkdtempSync(join(tmpdir(), "mirror-host-pin-win-"));
    const platform = "win-x64";
    const archive = fakeWindowsNodeArchive(work, pin.node.version, "the Node of this version");
    const realPin = { ...pin, node: { ...pin.node, platforms: { ...pin.node.platforms, [platform]: { ...pin.node.platforms[platform], sha256: sha256File(archive) } } } };
    const outDir = join(work, "runtime", platform);
    await materializeHost({
      root, pin: realPin, platform, outDir, runVersionCheck: false,
      fetchArchive: async (_url, destination) => writeFileSync(destination, readFileSync(archive)),
    });
    const stale = "the runtime's node/node.exe is not the one its receipt records";
    expect(JSON.parse(readFileSync(join(outDir, "pin-receipt.json"), "utf8")).node).toEqual({
      version: pin.node.version,
      sha256: sha256File(archive),
      binarySha256: sha256("the Node of this version"),
    });
    expect(checkRuntime({ root, pin: realPin, platform, dir: outDir })).not.toContain(stale);
    writeFileSync(join(outDir, "node", "node.exe"), "the Node the previous version left behind");
    expect(checkRuntime({ root, pin: realPin, platform, dir: outDir })).toContain(stale);
    // A Windows runtime laid out before the receipt recorded it is not bundled as it is.
    const receiptPath = join(outDir, "pin-receipt.json");
    const { binarySha256: _dropped, ...node } = JSON.parse(readFileSync(receiptPath, "utf8")).node;
    writeFileSync(receiptPath, JSON.stringify({ ...JSON.parse(readFileSync(receiptPath, "utf8")), node }));
    expect(checkRuntime({ root, pin: realPin, platform, dir: outDir }).join(" ")).toMatch(/does not record the hash of node\/node\.exe; run: node scripts\/mirror_host_pin\.mjs materialize --replace/);
  });

  it("refuses an archive whose hash does not match, and leaves nothing", async () => {
    const work = mkdtempSync(join(tmpdir(), "mirror-host-pin-bad-"));
    const platform = "darwin-x64";
    const archive = fakeNodeArchive(work, "24.99.0", platform);
    const outDir = join(work, "runtime", platform);
    mkdirSync(join(work, "runtime"));
    await expect(materializeHost({
      root,
      pin: fakePin("24.99.0", platform, archive),
      platform,
      outDir,
      fetchArchive: async (_url, destination) => writeFileSync(destination, "a different archive"),
    })).rejects.toThrow(/sha256 mismatch/);
    expect(readdirSync(join(work, "runtime"))).toEqual([]);
  });

  it("refuses a Node that reports another version, and an existing output", async () => {
    const work = mkdtempSync(join(tmpdir(), "mirror-host-pin-version-"));
    const platform = "darwin-x64";
    const archive = fakeNodeArchive(work, "24.98.0", platform);
    const misnamed = join(work, nodeArchiveName("24.99.0", platform));
    writeFileSync(misnamed, readFileSync(archive));
    // The archive's top directory names 24.98.0, so extraction finds no node-v24.99.0 tree.
    const outDir = join(work, "runtime", platform);
    mkdirSync(join(work, "runtime"));
    await expect(materializeHost({
      root, pin: fakePin("24.99.0", platform, misnamed), platform, outDir, runVersionCheck: true,
      fetchArchive: async (_url, destination) => writeFileSync(destination, readFileSync(misnamed)),
    })).rejects.toThrow(/24\.99\.0/);
    expect(readdirSync(join(work, "runtime"))).toEqual([]);

    mkdirSync(outDir);
    await expect(materializeHost({
      root, pin: fakePin("24.98.0", platform, archive), platform, outDir,
      fetchArchive: async (_url, destination) => writeFileSync(destination, readFileSync(archive)),
    })).rejects.toThrow(/already exists/);
  });

  it.skipIf(windows)("refuses a Node whose binary reports another version than its archive names", async () => {
    const work = mkdtempSync(join(tmpdir(), "mirror-host-pin-reported-"));
    const platform = "darwin-x64";
    const archive = fakeNodeArchive(work, "24.99.0", platform, "24.6.0");
    const outDir = join(work, "runtime", platform);
    mkdirSync(join(work, "runtime"));
    await expect(materializeHost({
      root, pin: fakePin("24.99.0", platform, archive), platform, outDir, runVersionCheck: true,
      fetchArchive: async (_url, destination) => writeFileSync(destination, readFileSync(archive)),
    })).rejects.toThrow(/reports v24\.6\.0, not v24\.99\.0/);
    expect(readdirSync(join(work, "runtime"))).toEqual([]);
  });

  // Slice 2f: the app carries a staged copy of the runtime, checked against the pin first.
  async function fakeRuntime(work, platform = "darwin-x64") {
    const archive = fakeNodeArchive(work, pin.node.version, platform);
    const realPin = { ...pin, node: { ...pin.node, platforms: { ...pin.node.platforms, [platform]: { ...pin.node.platforms[platform], sha256: sha256File(archive) } } } };
    const outDir = join(work, "runtime", platform);
    await materializeHost({
      root, pin: realPin, platform, outDir, runVersionCheck: false,
      fetchArchive: async (_url, destination) => writeFileSync(destination, readFileSync(archive)),
    });
    writeFileSync(join(outDir, "node", "LICENSE"), "licence\n");
    mkdirSync(join(outDir, "node", "include"), { recursive: true });
    writeFileSync(join(outDir, "node", "include", "node.h"), "");
    return { pin: realPin, platform, outDir };
  }

  it.skipIf(windows)("stages only what the app needs from a runtime that matches the pin", async () => {
    const work = mkdtempSync(join(tmpdir(), "mirror-host-stage-"));
    const { pin: realPin, platform, outDir } = await fakeRuntime(work);
    expect(checkRuntime({ root, pin: realPin, platform, dir: outDir })).toEqual([]);
    const bundle = join(work, "bundle", platform);
    mkdirSync(bundle, { recursive: true });
    writeFileSync(join(bundle, "stale.txt"), "from an older stage");
    stageBundle({ root, pin: realPin, platform, runtimeDir: outDir, outDir: bundle });
    // CV-017.DS-002.TS-2: `bin` holds the launchers of the embedded `mirror` command.
    expect(readdirSync(bundle).sort()).toEqual(["anthropic", "bin", "host.mjs", "mirror-context.mjs", "node", "node_modules", "pi", "pi-auth.mjs", "pi-install.mjs", "pin-receipt.json", "usage-limits.mjs"]);
    expect(readdirSync(join(bundle, "bin")).sort()).toEqual(["mirror", "mirror.cmd"]);
    expect(readdirSync(join(bundle, "pi"))).toEqual(["package-lock.json"]);
    // CR173: the Anthropic provider's source and lockfile; its packages are installed on demand.
    expect(readdirSync(join(bundle, "anthropic")).sort()).toEqual(["package-lock.json", "provider"]);
    expect(existsSync(join(bundle, "anthropic", "provider", "src", "index.ts"))).toBe(true);
    expect(readdirSync(join(bundle, "node")).sort()).toEqual(["LICENSE", "bin"]);
    expect(readdirSync(join(bundle, "node", "bin"))).toEqual(["node"]);
    expect(statSync(join(bundle, "node", "bin", "node")).mode & 0o111).toBe(0o111);
    expect(existsSync(join(bundle, "node_modules", "mirror-mind", "lib", "desktop.js"))).toBe(true);
    expect(readdirSync(join(work, "bundle"))).toEqual([platform]);
    expect(BUNDLE_ENTRIES).not.toContain("node/include");
  });

  // A person's MCP server is most often `"command": "npx"`, and most people who use Mirror on Windows
  // have no Node of their own. The Windows bundle carries npm and npx beside node.exe, as the Windows
  // zip ships them (plain files there; symlinks in the POSIX archives, which staging refuses).
  it("carries npm and npx beside Node on Windows only", () => {
    expect(bundleEntries("win-x64")).toEqual(expect.arrayContaining(["node/node.exe", "node/npm.cmd", "node/npx.cmd", "node/node_modules/npm"]));
    for (const platform of PLATFORMS.filter((name) => name !== "win-x64")) {
      expect(bundleEntries(platform).filter((entry) => entry.startsWith("node/"))).toEqual(["node/bin/node", "node/LICENSE"]);
    }
  });

  it.skipIf(!tarWritesZip())("stages a Windows runtime with npm and npx, and npm's global folder outside the app's own", async () => {
    const work = mkdtempSync(join(tmpdir(), "mirror-host-stage-win-"));
    const platform = "win-x64";
    const archive = fakeWindowsNodeArchive(work, pin.node.version, "the Node of this version", { withNpm: true });
    const realPin = { ...pin, node: { ...pin.node, platforms: { ...pin.node.platforms, [platform]: { ...pin.node.platforms[platform], sha256: sha256File(archive) } } } };
    const outDir = join(work, "runtime", platform);
    await materializeHost({
      root, pin: realPin, platform, outDir, runVersionCheck: false,
      fetchArchive: async (_url, destination) => writeFileSync(destination, readFileSync(archive)),
    });
    const bundle = join(work, "bundle", platform);
    stageBundle({ root, pin: realPin, platform, runtimeDir: outDir, outDir: bundle });
    // corepack, the POSIX shell launchers and the PowerShell ones stay behind.
    expect(readdirSync(join(bundle, "node")).sort()).toEqual(["LICENSE", "node.exe", "node_modules", "npm.cmd", "npx.cmd"]);
    expect(readdirSync(join(bundle, "node", "node_modules"))).toEqual(["npm"]);
    expect(existsSync(join(bundle, "node", "node_modules", "npm", "bin", "npx-cli.js"))).toBe(true);
    // As the Node.js installer sets it: without this, `npm install -g` writes beside node.exe, inside
    // the folder the app's installer owns and rewrites at every update.
    expect(readFileSync(join(bundle, "node", "node_modules", "npm", "npmrc"), "utf8")).toBe("prefix=${APPDATA}\\npm\n");
    // The runtime a development run uses is left as the archive shipped it.
    expect(existsSync(join(outDir, "node", "node_modules", "npm", "npmrc"))).toBe(false);
  });

  // CV-016.DS-002.TS-2: Linux lays out, checks and stages as the other POSIX platforms do: the
  // archive is a `tar.gz`, Node's binary is `node/bin/node`, and the receipt records no binary hash.
  it.skipIf(windows)("lays out, checks and stages a Linux runtime, and refuses a Linux archive that is not the pinned one", async () => {
    const work = mkdtempSync(join(tmpdir(), "mirror-host-linux-"));
    const { pin: realPin, platform, outDir } = await fakeRuntime(work, "linux-x64");
    expect(platform).toBe("linux-x64");
    const receipt = JSON.parse(readFileSync(join(outDir, "pin-receipt.json"), "utf8"));
    expect(receipt).toMatchObject({ platform: "linux-x64", node: { version: pin.node.version } });
    expect(receipt.node).not.toHaveProperty("binarySha256");
    expect(statSync(join(outDir, "node", "bin", "node")).mode & 0o111).toBe(0o111);
    expect(checkRuntime({ root, pin: realPin, platform, dir: outDir })).toEqual([]);
    const bundle = join(work, "bundle", platform);
    stageBundle({ root, pin: realPin, platform, runtimeDir: outDir, outDir: bundle });
    expect(readdirSync(join(bundle, "node", "bin"))).toEqual(["node"]);
    expect(readdirSync(join(work, "bundle"))).toEqual(["linux-x64"]);

    // The real pin's hash is not the fake archive's: nothing is laid out.
    const other = mkdtempSync(join(tmpdir(), "mirror-host-linux-bad-"));
    const archive = fakeNodeArchive(other, pin.node.version, "linux-x64");
    mkdirSync(join(other, "runtime"));
    await expect(materializeHost({
      root, pin, platform: "linux-x64", outDir: join(other, "runtime", "linux-x64"), runVersionCheck: false,
      fetchArchive: async (_url, destination) => writeFileSync(destination, readFileSync(archive)),
    })).rejects.toThrow(/sha256 mismatch for node-v[\d.]+-linux-x64\.tar\.gz/);
    expect(readdirSync(join(other, "runtime"))).toEqual([]);
  });

  it.skipIf(windows)("refuses to stage a runtime the pin or the current host no longer describes, and keeps the old stage", async () => {
    const work = mkdtempSync(join(tmpdir(), "mirror-host-stage-"));
    const { pin: realPin, platform, outDir } = await fakeRuntime(work);
    const bundle = join(work, "bundle", platform);
    stageBundle({ root, pin: realPin, platform, runtimeDir: outDir, outDir: bundle });
    writeFileSync(join(outDir, "host.mjs"), "// edited after materialize\n");
    expect(checkRuntime({ root, pin: realPin, platform, dir: outDir })).toEqual(["the runtime's host.mjs is not the one its receipt records"]);
    expect(() => stageBundle({ root, pin: realPin, platform, runtimeDir: outDir, outDir: bundle })).toThrow(/cannot be bundled/);
    expect(readFileSync(join(bundle, "host.mjs"), "utf8")).not.toContain("edited");
    expect(checkRuntime({ root, pin: realPin, platform: "darwin-arm64", dir: outDir })).toContain("the runtime is for darwin-x64, not darwin-arm64");
    expect(checkRuntime({ root, pin, platform, dir: outDir })).toContain("the runtime's Node archive hash is not the pin's");
    expect(checkRuntime({ root, pin: realPin, platform, dir: join(work, "nowhere") })[0]).toMatch(/run: node scripts\/mirror_host_pin.mjs materialize/);
  });

  it("refuses a runtime whose host, though it matches its receipt, is not the repository's current host", async () => {
    const work = mkdtempSync(join(tmpdir(), "mirror-host-stage-"));
    const { pin: realPin, platform, outDir } = await fakeRuntime(work);
    const older = "// the host as it was when this runtime was materialized\n";
    writeFileSync(join(outDir, "host.mjs"), older);
    const receiptPath = join(outDir, "pin-receipt.json");
    const receipt = JSON.parse(readFileSync(receiptPath, "utf8"));
    writeFileSync(receiptPath, JSON.stringify({ ...receipt, host: { sha256: sha256(older) } }));
    expect(checkRuntime({ root, pin: realPin, platform, dir: outDir })).toEqual([
      "the runtime's host is not the current mirror-host/host.mjs; rematerialize with --replace",
    ]);
  });

  it("refuses a runtime whose Mirror context extension was edited after it was materialized", async () => {
    // Slice 3d: Pi loads this file into every mediated turn, so it is held to its receipt.
    const work = mkdtempSync(join(tmpdir(), "mirror-host-stage-"));
    const { pin: realPin, platform, outDir } = await fakeRuntime(work);
    writeFileSync(join(outDir, "mirror-context.mjs"), "// edited after materialize\n");
    expect(checkRuntime({ root, pin: realPin, platform, dir: outDir })).toEqual(["the runtime's mirror-context.mjs is not the one its receipt records"]);
  });

  it("refuses a runtime whose usage limits extension was edited after it was materialized", async () => {
    // Pi loads this file into every mediated turn too, and it sees each provider response's headers.
    const work = mkdtempSync(join(tmpdir(), "mirror-host-stage-"));
    const { pin: realPin, platform, outDir } = await fakeRuntime(work);
    expect(JSON.parse(readFileSync(join(outDir, "pin-receipt.json"), "utf8")).usageLimits.sha256).toMatch(/^[0-9a-f]{64}$/);
    writeFileSync(join(outDir, "usage-limits.mjs"), "// edited after materialize\n");
    expect(checkRuntime({ root, pin: realPin, platform, dir: outDir })).toEqual(["the runtime's usage-limits.mjs is not the one its receipt records"]);
  });

  it.skipIf(windows)("refuses a symlink inside the runtime", async () => {
    const work = mkdtempSync(join(tmpdir(), "mirror-host-stage-"));
    const { pin: realPin, platform, outDir } = await fakeRuntime(work);
    symlinkSync("/etc/hosts", join(outDir, "node_modules", "yaml", "planted"));
    expect(() => stageBundle({ root, pin: realPin, platform, runtimeDir: outDir, outDir: join(work, "bundle", platform) })).toThrow(/symlink/);
    expect(existsSync(join(work, "bundle", platform))).toBe(false);
    expect(readdirSync(join(work, "bundle"))).toEqual([]);
  });

  it("ships the staged runtime as Resources/mirror-host in every packaged build, and never in dev", () => {
    expect(bundleConfig("darwin-arm64")).toEqual({ bundle: { resources: { "../.mirror-host/bundle/darwin-arm64/": "mirror-host/" } } });
    expect(bundleConfig("linux-x64")).toEqual({ bundle: { resources: { "../.mirror-host/bundle/linux-x64/": "mirror-host/" } } });
    expect(() => bundleConfig("linux-arm64")).toThrow(/unsupported/);
    const channel = readFileSync(join(root, "scripts", "mirror_desktop_channel.mjs"), "utf8");
    const alpha = readFileSync(join(root, "scripts", "alpha_build.mjs"), "utf8");
    expect(channel).toContain("bundledRuntime = prepareBundledBuild(");
    expect(channel).toContain('if (selected.args[0] === "build") {');
    expect(channel).toMatch(/\[tauriCli, \.\.\.selected\.args, (?:\.\.\.platformArgs, )?\.\.\.bundledRuntime, \.\.\.process\.argv\.slice\(3\)\]/);
    expect(alpha).toContain("const bundledRuntime = prepareBundledBuild(repositoryRoot);");
    expect(alpha).toContain('"--config", plan.config, ...bundledRuntime]');
    for (const config of readdirSync(join(root, "src-tauri")).filter((name) => /^tauri.*\.conf\.json$/.test(name))) {
      expect(readFileSync(join(root, "src-tauri", config), "utf8"), config).not.toContain("mirror-host");
    }
  });

  it("keeps materialized runtimes out of the repository", () => {
    expect(readFileSync(join(root, ".gitignore"), "utf8")).toMatch(/^\.mirror-host\/$/m);
  });

  it("records the pinned Node and Core commit in DS-005", () => {
    const ds = readFileSync(join(root, "docs/project/roadmap/cv-010-first-run-assistant/ds-005-speak-to-the-typescript-core/index.md"), "utf8");
    expect(ds).toContain(`v${pin.node.version}`);
    if (pin.core.release !== undefined) {
      expect(ds).toContain(pin.core.commit.slice(0, 8));
    } else {
      // CV-015.DS-001.TS-7: a dev pin never rewrites DS-005, which records the released Core; the dev commit must not leak there.
      expect(ds).not.toContain(pin.core.commit.slice(0, 8));
    }
  });
});
