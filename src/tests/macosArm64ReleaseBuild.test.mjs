import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { inspectSelfUpdateConfig, loadMergedTauriConfig } from "../../scripts/self_update_preflight.mjs";

const read = (path) => readFileSync(path, "utf8");
const channel = read("scripts/mirror_desktop_channel.mjs");
const packageJson = JSON.parse(read("package.json"));

// CV-018.DS-002.TS-1: the arm64 release is the user channel as it is installed, built for the arm64 runner without the
// updater signature, sealed ad hoc, and polling the lane that only holds arm64 manifests. One mode composes it, so
// nobody assembles the configuration by hand.
describe("the arm64 release build", () => {
  const start = channel.indexOf('channels["build-user-arm64"] = {');
  const mode = channel.slice(start, channel.indexOf("\n};", start) + 3);
  const configs = [...mode.matchAll(/"--config", "(src-tauri\/[^"]+)"/g)].map((match) => match[1]);

  it("has a mode of its own, reachable from npm and named in the usage line", () => {
    expect(start).toBeGreaterThan(-1);
    expect(packageJson.scripts["tauri:build:user:arm64"]).toBe("node scripts/mirror_desktop_channel.mjs build-user-arm64");
    expect(channel).toContain("build-user-arm64|");
  });

  it("is the user channel, unsigned, with the arm64 update overlay and the ad hoc seal, in that order", () => {
    expect(mode).toContain('...channels["build-user-unsigned"]');
    expect(mode).toContain("requiresUpdaterSigning: false");
    expect(mode).toContain("requiresArm64: true");
    const section = (from, to) => channel.slice(channel.indexOf(from), channel.indexOf(to, channel.indexOf(from)));
    const configsOf = (source) => [...source.matchAll(/"--config", "(src-tauri\/[^"]+)"/g)].map((match) => match[1]);
    const all = [
      ...configsOf(section('"build-user": {', "\n  },")),
      ...configsOf(section('channels["build-user-unsigned"] = {', "\n};")),
      ...configs,
    ];
    expect(all).toEqual([
      "src-tauri/tauri.nautilus-update.conf.json",
      "src-tauri/tauri.user-unsigned.conf.json",
      "src-tauri/tauri.nautilus-arm64-update.conf.json",
      "src-tauri/tauri.macos-adhoc.conf.json",
    ]);
    expect(configs).toEqual(["src-tauri/tauri.nautilus-arm64-update.conf.json", "src-tauri/tauri.macos-adhoc.conf.json"]);
  });

  it("refuses to build anywhere but an arm64 Mac, before it looks for a key or copies a runtime", () => {
    const guard = channel.indexOf("requiresArm64");
    const use = channel.indexOf("selected.requiresArm64");
    expect(use).toBeGreaterThan(guard);
    expect(use).toBeLessThan(channel.indexOf("selected.requiresUpdaterSigning ? userBuildEnvironment()"));
    expect(channel).toContain('process.platform !== "darwin" || process.arch !== "arm64"');
  });

  it("seals ad hoc through an overlay that changes nothing else", () => {
    expect(JSON.parse(read("src-tauri/tauri.macos-adhoc.conf.json"))).toEqual({
      $schema: "https://schema.tauri.app/config/2",
      bundle: { macOS: { signingIdentity: "-" } },
    });
  });

  it("composes a configuration that is the user channel, asks for no updater artifact and reads as an arm64 build", () => {
    const merged = loadMergedTauriConfig(".", [
      "src-tauri/tauri.nautilus-update.conf.json",
      "src-tauri/tauri.user-unsigned.conf.json",
      "src-tauri/tauri.nautilus-arm64-update.conf.json",
      "src-tauri/tauri.macos-adhoc.conf.json",
    ]);
    const user = loadMergedTauriConfig(".", ["src-tauri/tauri.nautilus-update.conf.json"]);
    expect(merged.productName).toBe("Nautilus for Mirror");
    expect(merged.identifier).toBe("ai.mirrormind.nautilus");
    expect(merged.version).toBe(user.version);
    expect(merged.bundle.createUpdaterArtifacts).toBe(false);
    expect(merged.bundle.macOS).toMatchObject({ signingIdentity: "-", bundleName: "Nautilus" });
    expect(merged.plugins.updater.pubkey).toBe(user.plugins.updater.pubkey);
    expect(merged.plugins.updater.endpoints).toEqual(["https://updates.mirrormind.sh/nautilus/macos-arm64/{{current_version}}/latest.json"]);
    // The preflight asks for the updater artifacts a build with a key makes; this build makes none, so only that finding remains.
    const report = inspectSelfUpdateConfig(merged, { kind: "arm64" });
    expect(report.findings).toEqual(["bundle.createUpdaterArtifacts must be true for self-update rehearsal builds."]);
    expect(inspectSelfUpdateConfig(merged).findings.join("\n")).toContain("macos-arm64");
  });

  it("leaves the user and the unsigned builds as they were", () => {
    expect(channel).toContain('args: ["build", "--config", "src-tauri/tauri.nautilus-update.conf.json"],\n    bundle: "Nautilus for Mirror.app",\n    requiresUpdaterSigning: true,');
    expect(channel).toContain('args: [...channels["build-user"].args, "--config", "src-tauri/tauri.user-unsigned.conf.json"],');
  });
});
