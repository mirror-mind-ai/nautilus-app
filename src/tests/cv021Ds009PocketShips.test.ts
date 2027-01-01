import { describe, expect, it } from "vitest";
import stableConfig from "../../src-tauri/tauri.conf.json";
// @ts-expect-error the build scripts are plain modules
import { pocketBundleConfig, PocketBuildMissing, requirePocketBuild } from "../../scripts/pocket_bundle.mjs";
import channelSource from "../../scripts/mirror_desktop_channel.mjs?raw";
import alphaBuildSource from "../../scripts/alpha_build.mjs?raw";
import appSource from "../app/App.tsx?raw";
import pocketSettingsSource from "../app/PocketSettings.tsx?raw";
import doorSource from "../../src-tauri/src/pocket_door.rs?raw";
import manualSource from "../../docs/manual/guide/settings.md?raw";

describe("CV-021.DS-009: the Pocket ships in the macOS build", () => {
  it("puts the Pocket's pages in the app's resources on macOS, as `pocket/`, and nowhere else", () => {
    const mac = JSON.parse(pocketBundleConfig("darwin")[1]);
    expect(pocketBundleConfig("darwin")[0]).toBe("--config");
    expect(mac.bundle.resources).toEqual({ "../dist-pocket/": "pocket/" });
    expect(pocketBundleConfig("win32")).toEqual([]);
    expect(pocketBundleConfig("linux")).toEqual([]);
  });

  it("does not put the Pocket in the base configuration that Windows and Linux builds share", () => {
    expect(JSON.stringify(stableConfig.bundle.resources)).not.toContain("pocket");
  });

  it("refuses to bundle a build that has no index.html", () => {
    expect(() => requirePocketBuild("/nonexistent/dist-pocket")).toThrow(PocketBuildMissing);
  });

  it("builds the Pocket's pages before every macOS build the scripts make", () => {
    for (const source of [channelSource, alphaBuildSource]) {
      expect(source).toContain(".push(...preparePocketBuild(");
    }
  });

  it("reads the Pocket's pages from the app's resources, with the repository as the fallback", () => {
    expect(doorSource).toContain("pocket_root_from(\n            app.path().resource_dir().ok(),");
  });

  it("shows the Pocket tab where the build has a Door, not where the channel is development", () => {
    expect(appSource).toContain("settingsTabsFor({ pocket: pocketAvailable })");
    expect(appSource).not.toContain("settingsTabsFor({ pocket: developmentChannel })");
    expect(appSource).toContain("tauriPocketApi.status()");
  });

  it("no longer tells the person the Pocket is a development preview", () => {
    expect(pocketSettingsSource).not.toContain("development builds only");
    expect(manualSource).not.toContain("Not in a released version yet");
    expect(manualSource).not.toContain("appears only in development builds");
    expect(manualSource.toLowerCase()).toContain("macos");
  });
});
