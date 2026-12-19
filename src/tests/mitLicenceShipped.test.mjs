import { describe, expect, it } from "vitest";
import { readFileSync, readdirSync } from "node:fs";
import { join } from "node:path";
import { bundleConfig } from "../../scripts/mirror_host_pin.mjs";

// The app is declared MIT (CR316), and the MIT licence asks that its notice go with every copy. Installed,
// Nautilus carried only the program and its runtime: the LICENSE file stayed in the repository.
const read = (path) => readFileSync(path, "utf8");
const tauriDir = "src-tauri";
const stableConfig = JSON.parse(read(join(tauriDir, "tauri.conf.json")));

describe("the MIT licence ships with the app", () => {
  it("is a resource of every build, under the name it has in the repository", () => {
    const resources = stableConfig.bundle.resources;
    expect(resources["../LICENSE"]).toBe("LICENSE");
    // Beside it, only the manual (CV-019.DS-001.TS-2, guarded in `manualResource.test.mjs`).
    for (const [source, target] of Object.entries(resources).filter(([source]) => source !== "../LICENSE")) {
      expect(target.startsWith("nautilus-manual/"), source).toBe(true);
    }
    expect(read("LICENSE")).toMatch(/^MIT License/);
  });

  it("is kept when a build merges another config: no config replaces the resources with a list", () => {
    // Tauri merges `--config` files as JSON merge patches: an object adds its keys to the resources, a list
    // would replace them and drop the licence.
    for (const file of readdirSync(tauriDir).filter((name) => /^tauri\..*\.json$/.test(name))) {
      const resources = JSON.parse(read(join(tauriDir, file)))?.bundle?.resources;
      if (resources !== undefined) expect(Array.isArray(resources), file).toBe(false);
    }
    for (const platform of ["darwin-x64", "darwin-arm64", "win-x64", "linux-x64"]) {
      let config;
      try { config = bundleConfig(platform); } catch { continue; }
      expect(Array.isArray(config.bundle.resources), platform).toBe(false);
    }
  });

  it("is checked on the installed Windows app by the install smoke, and goes with the uninstall", () => {
    const smoke = read("scripts/windows_install_smoke.ps1");
    expect(smoke).toContain("Check 'MIT licence installed' (Test-Path $licence) $licence");
    expect(smoke).toContain("Check 'MIT licence removed' (-not (Test-Path $licence)) $licence");
  });
});
