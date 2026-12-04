import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { inspectSelfUpdateConfig, inspectSelfUpdatePreflight, mergeConfig } from "../../scripts/self_update_preflight.mjs";

const baseConfig = {
  productName: "Nautilus for Mirror",
  identifier: "ai.mirrormind.nautilus",
  version: "0.1.0",
  bundle: { createUpdaterArtifacts: true },
};

const testPubkey = "dW50cnVzdGVkIGNvbW1lbnQ6IG1pbmlzaWduIHB1YmxpYyBrZXk6IDg1MkUyQTJENjI1MjNEOEIKUldTTFBWSmlMU291aFJtemcvdDBvNlRWbWhTYnFnOXVNa1kzRUtiQm1laDBMUzRNRlI1L2hBRXAK";

describe("self-update preflight", () => {
  it("blocks release validation when updater config is missing", () => {
    const report = inspectSelfUpdateConfig(baseConfig);
    expect(report.status).toBe("blocked");
    expect(report.findings).toContain("plugins.updater is required for release self-update validation.");
  });

  it("blocks release validation when updater artifacts are not enabled", () => {
    const report = inspectSelfUpdateConfig({
      ...baseConfig,
      bundle: { createUpdaterArtifacts: false },
      plugins: { updater: { endpoints: ["https://updates.example.invalid/mirror-desktop/{{target}}/{{current_version}}/latest.json"], pubkey: testPubkey } },
    });
    expect(report.status).toBe("blocked");
    expect(report.findings).toContain("bundle.createUpdaterArtifacts must be true for self-update rehearsal builds.");
  });

  it("accepts a safe HTTPS updater endpoint and minisign public key", () => {
    const report = inspectSelfUpdateConfig({
      ...baseConfig,
      plugins: {
        updater: {
          endpoints: ["https://updates.example.invalid/mirror-desktop/{{target}}/{{current_version}}/latest.json"],
          pubkey: testPubkey,
        },
      },
    });
    expect(report.status).toBe("ready");
    expect(report.expectedManifestTargets).toEqual(["darwin", "darwin-x86_64"]);
    expect(report.boundaries).toMatchObject({ publishesRelease: false, touchesMemoryDatabase: false });
  });

  it("rejects insecure or dangerous updater validation settings", () => {
    const report = inspectSelfUpdateConfig({
      ...baseConfig,
      plugins: {
        updater: {
          endpoints: ["http://localhost:9000/latest.json"],
          pubkey: "not-a-minisign-key",
          dangerousInsecureTransportProtocol: true,
          dangerousAcceptInvalidCerts: true,
        },
      },
    });
    expect(report.status).toBe("blocked");
    expect(report.findings.join("\n")).toContain("HTTPS");
    expect(report.findings.join("\n")).toContain("dangerousInsecureTransportProtocol");
    expect(report.findings.join("\n")).toContain("dangerousAcceptInvalidCerts");
  });

  it("deep-merges Tauri config overlays like a release validation config", () => {
    const merged = mergeConfig({ plugins: { clipboard: { enabled: true } } }, { plugins: { updater: { endpoints: ["https://example.invalid"] } } });
    expect(merged.plugins.clipboard.enabled).toBe(true);
    expect(merged.plugins.updater.endpoints).toEqual(["https://example.invalid"]);
  });

  // CV-018.DS-001.TS-2: an arm64 app polls a lane of its own. The updater installs an archive after
  // checking its signature and not its architecture, so the path is the guard: the arm64 build must
  // point at the lane that holds only arm64 manifests, and no other build may.
  describe("the arm64 lane", () => {
    const userEndpoint = "https://updates.example.invalid/nautilus/{{target}}/{{current_version}}/latest.json";
    const armEndpoint = "https://updates.example.invalid/nautilus/macos-arm64/{{current_version}}/latest.json";
    const configWith = (endpoint) => ({ ...baseConfig, plugins: { updater: { endpoints: [endpoint], pubkey: testPubkey } } });

    it("accepts the fixed arm64 lane for the arm64 build only", () => {
      const report = inspectSelfUpdateConfig(configWith(armEndpoint), { kind: "arm64" });
      expect(report.status).toBe("ready");
      expect(report.expectedManifestTargets).toEqual(["macos-arm64"]);
    });

    it("blocks an arm64 build that polls the shared lane or any other", () => {
      const shared = inspectSelfUpdateConfig(configWith(userEndpoint), { kind: "arm64" });
      expect(shared.status).toBe("blocked");
      expect(shared.findings.join("\n")).toContain("macos-arm64");
      const other = inspectSelfUpdateConfig(configWith("https://updates.example.invalid/nautilus/darwin-aarch64/{{current_version}}/latest.json"), { kind: "arm64" });
      expect(other.status).toBe("blocked");
    });

    it("blocks the user channel when it polls the arm64 lane, and still demands {{target}} of it", () => {
      const crossed = inspectSelfUpdateConfig(configWith(armEndpoint));
      expect(crossed.status).toBe("blocked");
      expect(crossed.findings.join("\n")).toContain("{{target}}");
      expect(crossed.findings.join("\n")).toContain("macos-arm64");
    });

    it("reads the build kind from an explicit option, not from the endpoint text", () => {
      expect(inspectSelfUpdateConfig(configWith(armEndpoint)).status).toBe("blocked");
      expect(inspectSelfUpdateConfig(configWith(userEndpoint), { kind: "user" }).status).toBe("ready");
      expect(() => inspectSelfUpdateConfig(configWith(userEndpoint), { kind: "arm" })).toThrow(/kind/);
    });

    it("keeps the user channel's key and updater settings in the shipped overlay, changing only the endpoint", () => {
      const user = JSON.parse(readFileSync("src-tauri/tauri.nautilus-update.conf.json", "utf8"));
      const overlay = JSON.parse(readFileSync("src-tauri/tauri.nautilus-arm64-update.conf.json", "utf8"));
      expect(Object.keys(overlay)).toEqual(["plugins"]);
      expect(Object.keys(overlay.plugins.updater)).toEqual(["endpoints"]);
      expect(overlay.plugins.updater.endpoints).toEqual([user.plugins.updater.endpoints[0].replace("{{target}}", "macos-arm64")]);
      const report = inspectSelfUpdatePreflight({
        configs: ["src-tauri/tauri.nautilus-update.conf.json", "src-tauri/tauri.nautilus-arm64-update.conf.json"],
        kind: "arm64",
      });
      expect(report.findings).toEqual([]);
      expect(report.status).toBe("ready");
      expect(mergeConfig(user, overlay).plugins.updater.pubkey).toBe(user.plugins.updater.pubkey);
    });

    it("leaves the user channel's own check as it was", () => {
      expect(inspectSelfUpdatePreflight({ configs: ["src-tauri/tauri.nautilus-update.conf.json"] }).status).toBe("ready");
    });
  });
});
