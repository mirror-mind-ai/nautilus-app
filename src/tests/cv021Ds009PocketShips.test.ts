import { describe, expect, it } from "vitest";
import stableConfig from "../../src-tauri/tauri.conf.json";
// @ts-expect-error the build scripts are plain modules
import { pocketBundleConfig, pocketBuildSpawn, PocketBuildMissing, requirePocketBuild } from "../../scripts/pocket_bundle.mjs";
import channelSource from "../../scripts/mirror_desktop_channel.mjs?raw";
import alphaBuildSource from "../../scripts/alpha_build.mjs?raw";
import appSource from "../app/App.tsx?raw";
import pocketSettingsSource from "../app/PocketSettings.tsx?raw";
import doorSource from "../../src-tauri/src/pocket_door.rs?raw";
import manualSource from "../../docs/manual/guide/settings.md?raw";

describe("CV-021.DS-009 and DS-010: the Pocket ships in the installed build", () => {
  it("puts the Pocket's pages in the app's resources as `pocket/`, on macOS, Windows and Linux alike", () => {
    for (const platform of ["darwin", "win32", "linux"]) {
      expect(pocketBundleConfig(platform)[0]).toBe("--config");
      expect(JSON.parse(pocketBundleConfig(platform)[1]).bundle.resources).toEqual({ "../dist-pocket/": "pocket/" });
    }
  });

  it("runs npm through a shell on Windows, where `npm` is a .cmd file, and directly elsewhere", () => {
    expect(pocketBuildSpawn("win32").shell).toBe(true);
    expect(pocketBuildSpawn("darwin").shell).toBe(false);
    expect(pocketBuildSpawn("linux").shell).toBe(false);
  });

  it("does not put the Pocket in the base configuration that Windows and Linux builds share", () => {
    expect(JSON.stringify(stableConfig.bundle.resources)).not.toContain("pocket");
  });

  it("refuses to bundle a build that has no index.html", () => {
    expect(() => requirePocketBuild("/nonexistent/dist-pocket")).toThrow(PocketBuildMissing);
  });

  it("builds the Pocket's pages before every build the scripts make", () => {
    for (const source of [channelSource, alphaBuildSource]) {
      expect(source).toContain(".push(...preparePocketBuild(");
    }
  });

  it("gives the user channel a Door on every system, with no condition on the operating system", () => {
    const rule = doorSource.slice(doorSource.indexOf("pub(crate) fn door_address"), doorSource.indexOf("pub(crate) fn pocket_root_from"));
    expect(rule).toContain("RuntimeChannel::User => true,");
    expect(rule).not.toContain("target_os");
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
    expect(manualSource).not.toContain("Windows and Linux do not have it");
  });
});
