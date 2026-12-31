import { describe, expect, it } from "vitest";
// @ts-expect-error Vitest runs in Node; production code has no Node dependency.
import { readFileSync } from "node:fs";

const read = (path: string): string => readFileSync(new URL(`../../${path}`, import.meta.url), "utf8");
const workflow = read(".github/workflows/windows-update-probe.yml");
const windows = read(".github/workflows/windows.yml");
const probe = JSON.parse(read("src-tauri/tauri.update-probe.conf.json"));
const probeB = JSON.parse(read("src-tauri/tauri.update-probe-b.conf.json"));
const testConfig = JSON.parse(read("src-tauri/tauri.self-update.test.conf.json"));
const productionConfig = read("src-tauri/tauri.nautilus-update.conf.json");

const PRODUCTION_KEY_ID = "FB7517E14B8B586C";
const TEST_KEY_ID = "C424E79921E0CF92";
const keyId = (pubkey: string): string => atob(pubkey).split("minisign public key: ")[1].split("\n")[0].trim();

// CR445, Q6: what the updater does when the next version is another product. An installed app that
// trusts a test key is offered an installer of another name and identifier, built here and signed with
// that test key. Nothing is published and the production key never comes near it.
describe("the Windows update probe", () => {
  it("runs on a push to its own branch or by hand, with a read-only token", () => {
    expect(workflow).toContain("workflow_dispatch:");
    expect(workflow).toMatch(/push:\n\s+branches: \[cr445-q6-test-updater-key\]/);
    expect(workflow).not.toMatch(/^\s+(pull_request|schedule):/m);
    expect(workflow).toMatch(/permissions:\n\s+contents: read/);
    expect(workflow).toContain("runs-on: windows-latest");
  });

  it("pins every third-party action by a commit windows.yml already uses", () => {
    const uses = workflow.match(/uses: \S+@[0-9a-f]{40}/g) ?? [];
    expect(uses.length).toBeGreaterThanOrEqual(4);
    for (const line of uses) expect(windows).toContain(line);
    expect(workflow).not.toMatch(/uses: \S+@(?![0-9a-f]{40}\b)/);
  });

  it("signs only with the test key, and refuses the production one before building", () => {
    expect(workflow).toContain("RS047_TEST_UPDATER_KEY");
    expect(workflow).not.toContain("TAURI_SIGNING_PRIVATE_KEY: ${{ secrets.TAURI");
    expect(workflow).toContain("rm -f \"$RUNNER_TEMP/rs047-test-updater.key\"");
    expect(workflow).toContain(TEST_KEY_ID);
    expect(workflow).toContain(PRODUCTION_KEY_ID);
    expect(workflow.indexOf(PRODUCTION_KEY_ID)).toBeLessThan(workflow.indexOf("mirror_desktop_channel.mjs build-user"));
    expect(keyId(testConfig.plugins.updater.pubkey)).toBe(TEST_KEY_ID);
    expect(productionConfig).not.toContain(testConfig.plugins.updater.pubkey);
  });

  it("publishes nothing: it keeps files for a few days and creates no release, tag or upload to the update host", () => {
    expect(workflow).not.toMatch(/gh release|git push|git tag|private_update_publish|updates\.mirrormind\.sh/);
    expect(workflow).toMatch(/retention-days: [1-7]\b/);
  });

  it("builds an installed app that trusts the test key and polls an address only the VM knows", () => {
    expect(keyId(probe.plugins.updater.pubkey ?? testConfig.plugins.updater.pubkey)).toBe(TEST_KEY_ID);
    expect(probe.plugins.updater.endpoints).toEqual(["http://updates-probe.test:8765/latest.json"]);
    expect(probe.plugins.updater.dangerousInsecureTransportProtocol).toBe(true);
  });

  it("builds the update as another product: its own name, identifier and binary, and a higher version", () => {
    expect(probeB.productName).toBe("Mirror Desktop Probe");
    expect(probeB.identifier).toBe("ai.mirrormind.probe");
    expect(probeB.mainBinaryName).toBe("mirror-desktop-probe");
    expect(probeB.version).toBe("0.4.0-probe.1");
    expect(probeB.identifier).not.toBe("ai.mirrormind.nautilus");
  });

  it("builds both installers through the channel script that bundles the Mirror host, with the test configs after the channel's own", () => {
    const builds = workflow.match(/node scripts\/mirror_desktop_channel\.mjs build-user .*/g) ?? [];
    expect(builds).toHaveLength(2);
    for (const line of builds) {
      expect(line.indexOf("tauri.self-update.test.conf.json")).toBeGreaterThan(-1);
      expect(line.indexOf("tauri.update-probe.conf.json")).toBeGreaterThan(line.indexOf("tauri.self-update.test.conf.json"));
    }
    expect(builds[1]).toContain("tauri.update-probe-b.conf.json");
    expect(workflow).not.toContain("npm run tauri -- build");
    expect(workflow).toContain("node scripts/mirror_host_pin.mjs materialize");
  });

  it("allows no insecure transport anywhere the real channel is built", () => {
    expect(productionConfig).not.toContain("dangerousInsecureTransportProtocol");
    expect(JSON.stringify(testConfig)).not.toContain("dangerousInsecureTransportProtocol");
  });

  it("writes a manifest for the second installer with its signature, and keeps both installers and the manifest", () => {
    expect(workflow).toContain("windows-x86_64");
    expect(workflow).toContain("latest.json");
    expect(workflow).toContain("encodeURIComponent");
    expect(workflow).toMatch(/name: nautilus-update-probe/);
    expect(workflow).toContain("if-no-files-found: error");
  });
});
