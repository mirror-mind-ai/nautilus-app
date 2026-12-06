import { describe, expect, it } from "vitest";
import stableConfig from "../../src-tauri/tauri.conf.json";
import linuxConfig from "../../src-tauri/tauri.linux.conf.json";
// @ts-expect-error The pin script is plain ESM without declarations.
import { bundleConfig, hostPlatform, PLATFORMS } from "../../scripts/mirror_host_pin.mjs";

// CV-016.DS-004.TS-2. "all" on Linux would also build a .deb and an .rpm, which the first Linux release
// does not ship (the AppImage is the artifact the updater replaces in place). Tauri merges
// tauri.linux.conf.json into every Linux build, as it does tauri.windows.conf.json on Windows, so the
// channel scripts need no flag for it.
describe("Linux builds only the AppImage", () => {
  it("keeps every target elsewhere and only the AppImage on Linux", () => {
    expect(stableConfig.bundle.targets).toBe("all");
    expect(linuxConfig.bundle.targets).toEqual(["appimage"]);
    expect(Object.keys(linuxConfig)).toEqual(["$schema", "bundle"]);
    expect(Object.keys(linuxConfig.bundle)).toEqual(["targets"]);
  });
});

describe("the build bundles the runtime of the machine that builds", () => {
  it("names each machine the way the pin and Node's archives do", () => {
    expect(hostPlatform("linux", "x64")).toBe("linux-x64");
    expect(hostPlatform("win32", "x64")).toBe("win-x64");
    expect(hostPlatform("darwin", "arm64")).toBe("darwin-arm64");
    expect(hostPlatform("darwin", "x64")).toBe("darwin-x64");
    for (const [platform, arch] of [["linux", "x64"], ["win32", "x64"], ["darwin", "arm64"], ["darwin", "x64"]]) {
      expect(PLATFORMS).toContain(hostPlatform(platform, arch));
    }
  });

  it("carries the Linux runtime into the AppImage as mirror-host/", () => {
    expect(bundleConfig(hostPlatform("linux", "x64"))).toEqual({
      bundle: { resources: { "../.mirror-host/bundle/linux-x64/": "mirror-host/" } },
    });
  });
});
