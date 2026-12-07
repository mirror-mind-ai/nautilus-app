import { readFileSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";
import {
  githubAppImageAssetName,
  latestLinuxAppImageUrl,
  linuxAppImageName,
  linuxChecksumsName,
  linuxDescriptorName,
  linuxReleaseWorkflow,
} from "../../scripts/linux_release.mjs";

// CV-016.DS-005.TS-3: the floor an AppImage keeps and the guide that publishes one, written once and pinned, so
// that a change to the build machine or to the route cannot leave the words behind.

const root = resolve(dirname(fileURLToPath(import.meta.url)), "..", "..");
const read = (path) => readFileSync(resolve(root, path), "utf8");
const floor = JSON.parse(read("config/linux-compatibility.json"));
const workflow = read(`.github/workflows/${linuxReleaseWorkflow}`);
const guide = read("docs/release/linux-release.md");
const script = read("scripts/linux_release.mjs");

describe("the floor an AppImage keeps", () => {
  it("is recorded beside the macOS floor, which it leaves exactly as it was", () => {
    expect(JSON.parse(read("config/runtime-compatibility.json"))).toEqual({ schemaVersion: "1.0.0", minimumMacOS: "12.0.0" });
    expect(floor.schemaVersion).toBe("1.0.0");
  });

  it("agrees with the machine the workflow builds on and the libraries it installs", () => {
    expect(workflow).toContain(`runs-on: ${floor.buildRunner}`);
    expect(workflow).toContain(`libwebkit2gtk-${floor.webkit2gtk}-dev`);
    // The glibc of an Ubuntu base is a fact of that base; the AppImage starts on systems at or above it.
    expect({ "ubuntu-22.04": "2.35" }[floor.buildRunner]).toBe(floor.minimumGlibc);
    expect(floor.architecture).toBe("x86_64");
  });

  it("names the one thing the AppImage needs from the machine, as it was measured", () => {
    expect(floor.mountHelper).toEqual({ command: "fusermount", package: "fuse3", setuid: true });
  });

  it("is read by no macOS check", () => {
    for (const file of ["scripts/private_alpha_preflight.mjs", "scripts/check_whisper_cli_macos.mjs", "scripts/release_deploy.mjs"]) {
      expect(read(file)).not.toContain("linux-compatibility");
    }
  });
});

describe("the Linux release guide", () => {
  const version = "1.2.3";

  it("is linked from the repository entry point", () => {
    expect(read("README.md")).toContain("docs/release/linux-release.md");
  });

  it("gives the commands of the route, and each one is a command the script accepts", () => {
    for (const command of ["plan", "prepare", "publish --yes", "reset"]) expect(guide).toContain(`npm run release:linux -- ${command}`);
    expect(guide).toContain(`gh workflow run ${linuxReleaseWorkflow}`);
    const accepted = script.match(/\["describe", "plan", "prepare", "publish", "reset"\]/);
    expect(accepted).not.toBeNull();
    for (const used of guide.matchAll(/npm run release:linux -- (\w+)/g)) expect(["describe", "plan", "prepare", "publish", "reset"]).toContain(used[1]);
  });

  it("names what is built, what is published and where, with the names the code produces", () => {
    for (const expected of [
      linuxAppImageName(version).replace(version, "X.Y.Z"),
      githubAppImageAssetName(version).replace(version, "X.Y.Z"),
      linuxChecksumsName,
      linuxDescriptorName,
      latestLinuxAppImageUrl().replace("https://updates.mirrormind.sh/nautilus/", ""),
      "linux/<installed version>/latest.json",
      "linux-x86_64/<installed version>/latest.json",
    ]) {
      expect(guide, `the guide should name ${expected}`).toContain(expected);
    }
    expect(linuxAppImageName(version)).toBe("Nautilus for Mirror_1.2.3_amd64.AppImage");
  });

  it("keeps the updater key on the publisher's machine and says the workflow holds none", () => {
    expect(guide).toContain("updater key");
    expect(guide).toMatch(/never (enters|given to) CI|does not hold|no secrets/i);
    expect(guide).toContain("MIRROR_DESKTOP_UPDATER_SIGNING_KEY");
  });

  it("states the floor the config records, and what the AppImage needs from the machine", () => {
    expect(guide).toContain(`glibc ${floor.minimumGlibc}`);
    expect(guide).toContain(`WebKitGTK ${floor.webkit2gtk}`);
    expect(guide).toContain(floor.buildRunner);
    expect(guide).toContain(floor.mountHelper.package);
    expect(guide).toContain("fusermount");
  });

  it("says the alternative for a machine without the mount helper is the variable and not the flag, and why", () => {
    expect(guide).toContain("APPIMAGE_EXTRACT_AND_RUN=1");
    expect(guide).toMatch(/--appimage-extract-and-run[^.]*(not|does not)[^.]*restart/i);
    expect(guide).toMatch(/inherit/i);
  });

  it("says what an update does and does not do, as measured", () => {
    expect(guide).toMatch(/replaces the file/i);
    expect(guide).toMatch(/folder[^.]*writable/i);
    expect(guide).toMatch(/Preview/);
    expect(guide).toContain("CR357");
  });

  it("separates what was measured from what was not", () => {
    expect(guide).toMatch(/## Not covered here/);
    for (const unmeasured of ["Wayland", "ARM64", "first release on GitHub"]) expect(guide, `not covered: ${unmeasured}`).toContain(unmeasured);
  });
});
