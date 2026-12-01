import { execFileSync } from "node:child_process";
import { chmodSync, copyFileSync, existsSync, mkdirSync, mkdtempSync, readFileSync, realpathSync, rmSync, statSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { describe, expect, it, vi } from "vitest";
import { systemTar, windows } from "./support/posix.mjs";
import {
  BUNDLE_ENTRIES,
  LAUNCHER_FILES,
  PLATFORMS,
  checkRuntime,
  materializeHost,
  nodeArchiveName,
  readPin,
  sha256File,
  stageBundle,
} from "../../scripts/mirror_host_pin.mjs";

// CV-017.DS-002.TS-2: the agent reaches the `mirror` command of the Core the app embeds, on any
// machine, through a launcher laid out beside the runtime and put first on the agent's PATH. The
// launcher finds the runtime's Node and the Core's `bin/mirror.js` relative to itself, so it needs
// no path written into it: a folder with spaces or accents, or a moved app, changes nothing.

const root = resolve(dirname(fileURLToPath(import.meta.url)), "../..");
const pin = readPin(root);
const posix = join(root, "mirror-host", "bin", "mirror");
const cmd = join(root, "mirror-host", "bin", "mirror.cmd");

vi.setConfig({ testTimeout: 60_000 });

function fakeNodeArchive(dir, version, platform) {
  const top = `node-v${version}-${platform}`;
  mkdirSync(join(dir, "src", top, "bin"), { recursive: true });
  const bin = join(dir, "src", top, "bin", "node");
  writeFileSync(bin, `#!/bin/sh\necho v${version}\n`);
  chmodSync(bin, 0o755);
  const archive = join(dir, nodeArchiveName(version, platform));
  execFileSync(systemTar(), ["-czf", archive, "-C", join(dir, "src"), top]);
  return archive;
}

async function fakeRuntime(work, platform = "darwin-x64") {
  const archive = fakeNodeArchive(work, pin.node.version, platform);
  const realPin = {
    ...pin,
    node: { ...pin.node, platforms: Object.fromEntries(PLATFORMS.map((name) => [name, name === platform ? { ...pin.node.platforms[name], sha256: sha256File(archive) } : pin.node.platforms[name]])) },
  };
  const outDir = join(work, "runtime", platform);
  await materializeHost({
    root, pin: realPin, platform, outDir, runVersionCheck: false,
    fetchArchive: async (_url, destination) => writeFileSync(destination, readFileSync(archive)),
  });
  writeFileSync(join(outDir, "node", "LICENSE"), "licence\n");
  return { pin: realPin, platform, outDir };
}

/** A runtime with only what the launcher reaches: a Node that prints its arguments, one per line. */
function echoRuntime(parent, nodeEntry) {
  const runtime = join(parent, "Nautilus for Mirror.app", "Contents", "Resources", "mirror-host");
  mkdirSync(join(runtime, "bin"), { recursive: true });
  mkdirSync(dirname(join(runtime, nodeEntry)), { recursive: true });
  writeFileSync(join(runtime, nodeEntry), "#!/bin/sh\nfor a in \"$@\"; do printf '%s\\n' \"$a\"; done\n");
  chmodSync(join(runtime, nodeEntry), 0o755);
  mkdirSync(join(runtime, "node_modules", "mirror-mind", "bin"), { recursive: true });
  writeFileSync(join(runtime, "node_modules", "mirror-mind", "bin", "mirror.js"), "");
  copyFileSync(posix, join(runtime, "bin", "mirror"));
  chmodSync(join(runtime, "bin", "mirror"), 0o755);
  return runtime;
}

describe("CV-017.DS-002.TS-2: the embedded mirror command, reachable by the agent", () => {
  it("has a POSIX launcher that runs the runtime's own Node on the Core's mirror.js, beside itself", () => {
    const text = readFileSync(posix, "utf8");
    expect(text.startsWith("#!/bin/sh\n")).toBe(true);
    expect(text).toContain('node="$runtime/node/bin/node"');
    expect(text).toContain('[ -x "$node" ] || node="$runtime/node/node.exe"');
    expect(text).toContain('exec "$node" "$runtime/node_modules/mirror-mind/bin/mirror.js" "$@"');
    expect(text).not.toMatch(/\/Users\/|\/Applications\/|C:\\/);
    expect(text).not.toContain("\r");
    if (!windows) expect(statSync(posix).mode & 0o111).toBe(0o111);
  });

  it("has a cmd launcher for cmd and PowerShell, with the line endings cmd reads", () => {
    const text = readFileSync(cmd, "utf8");
    expect(text.startsWith("@echo off\r\n")).toBe(true);
    expect(text).toContain('"%~dp0..\\node\\node.exe" "%~dp0..\\node_modules\\mirror-mind\\bin\\mirror.js" %*\r\n');
    expect(text.split("\r\n").every((line) => !line.includes("\n"))).toBe(true);
    expect(LAUNCHER_FILES).toEqual(["mirror", "mirror.cmd"]);
  });

  it("lays both launchers out in the runtime's bin folder, executable, and records them in the receipt", async () => {
    const work = mkdtempSync(join(tmpdir(), "mirror-launcher-layout-"));
    const { outDir } = await fakeRuntime(work);
    for (const name of LAUNCHER_FILES) {
      expect(readFileSync(join(outDir, "bin", name))).toEqual(readFileSync(join(root, "mirror-host", "bin", name)));
    }
    if (!windows) expect(statSync(join(outDir, "bin", "mirror")).mode & 0o111).toBe(0o111);
    const receipt = JSON.parse(readFileSync(join(outDir, "pin-receipt.json"), "utf8"));
    expect(receipt.launcher).toEqual({ mirror: sha256File(posix), "mirror.cmd": sha256File(cmd) });
    rmSync(work, { recursive: true, force: true });
  });

  it("refuses a runtime whose launcher was edited, or one laid out before there was a launcher", async () => {
    const work = mkdtempSync(join(tmpdir(), "mirror-launcher-check-"));
    const { pin: realPin, platform, outDir } = await fakeRuntime(work);
    expect(checkRuntime({ root, pin: realPin, platform, dir: outDir })).toEqual([]);
    writeFileSync(join(outDir, "bin", "mirror"), "#!/bin/sh\nexec /usr/local/bin/mirror \"$@\"\n");
    expect(checkRuntime({ root, pin: realPin, platform, dir: outDir })).toEqual(["the runtime's bin/mirror is not the one its receipt records"]);
    const receiptPath = join(outDir, "pin-receipt.json");
    const { launcher: _launcher, ...older } = JSON.parse(readFileSync(receiptPath, "utf8"));
    writeFileSync(receiptPath, JSON.stringify(older));
    rmSync(join(outDir, "bin"), { recursive: true, force: true });
    expect(checkRuntime({ root, pin: realPin, platform, dir: outDir })).toEqual([
      "the runtime's mirror launcher is not the current mirror-host/bin; rematerialize with --replace",
      "the runtime's bin/mirror is not the one its receipt records",
      "the runtime's bin/mirror.cmd is not the one its receipt records",
    ]);
    rmSync(work, { recursive: true, force: true });
  });

  it.skipIf(windows)("carries the bin folder into the app's bundle, its launcher still executable", async () => {
    expect(BUNDLE_ENTRIES).toContain("bin");
    const work = mkdtempSync(join(tmpdir(), "mirror-launcher-stage-"));
    const { pin: realPin, platform, outDir } = await fakeRuntime(work);
    const bundle = join(work, "bundle", platform);
    stageBundle({ root, pin: realPin, platform, runtimeDir: outDir, outDir: bundle });
    expect(existsSync(join(bundle, "bin", "mirror.cmd"))).toBe(true);
    expect(statSync(join(bundle, "bin", "mirror")).mode & 0o111).toBe(0o111);
    rmSync(work, { recursive: true, force: true });
  });

  it.skipIf(windows)("is found on the PATH and finds its runtime through a folder with spaces, passing every argument as given", () => {
    const work = mkdtempSync(join(tmpdir(), "mirror-launcher-run-"));
    const runtime = echoRuntime(work, join("node", "bin", "node"));
    const said = execFileSync("/bin/sh", ["-c", 'mirror identity set journey "two words" --file "/tmp/a b.md"'], {
      env: { PATH: `${join(runtime, "bin")}:/usr/bin:/bin` }, encoding: "utf8",
    });
    expect(said.split("\n").filter(Boolean)).toEqual([
      join(realpathSync(runtime), "node_modules", "mirror-mind", "bin", "mirror.js"),
      "identity", "set", "journey", "two words", "--file", "/tmp/a b.md",
    ]);
    rmSync(work, { recursive: true, force: true });
  });

  it.skipIf(windows)("runs node/node.exe where there is no node/bin/node, as in a Windows runtime reached from Git Bash", () => {
    const work = mkdtempSync(join(tmpdir(), "mirror-launcher-exe-"));
    const runtime = echoRuntime(work, join("node", "node.exe"));
    const said = execFileSync(join(runtime, "bin", "mirror"), ["--version"], { env: { PATH: "/usr/bin:/bin" }, encoding: "utf8" });
    expect(said.split("\n").filter(Boolean)).toEqual([join(realpathSync(runtime), "node_modules", "mirror-mind", "bin", "mirror.js"), "--version"]);
    rmSync(work, { recursive: true, force: true });
  });
});
