import { readFileSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";

// On Windows the updater runs the NSIS installer of the new version. In its default mode ("passive") the
// installer shows a progress window; in "quiet" it runs with /S and shows nothing, which is what an
// update on macOS looks like. The silent mode also answers nothing when it cannot write a file: it
// skips the file and exits 0 (issue #37). So it is only switched on together with the two things that
// keep a skipped file from going unnoticed:
//   - the installer ends the install folder's own Node processes before writing (CR298, option B);
//   - the app holds its Node to the hash its receipt records, and says so when it is another version's.

const root = resolve(dirname(fileURLToPath(import.meta.url)), "../..");
const read = (path) => readFileSync(resolve(root, path), "utf8");
const json = (path) => JSON.parse(read(path));

describe("The Windows update installs without an installer window, and a file left behind is said", () => {
  it("asks the updater for the quiet install mode, in the configuration the user channel is built with", () => {
    expect(json("src-tauri/tauri.nautilus-update.conf.json").plugins.updater.windows).toEqual({ installMode: "quiet" });
    // The unsigned user build the Windows release route publishes is built with that same file.
    const channels = read("scripts/mirror_desktop_channel.mjs");
    expect(channels).toMatch(/channels\["build-user-unsigned"\] = \{[\s\S]*?\.\.\.channels\["build-user"\]\.args/);
    expect(channels).toMatch(/args: \["build", "--config", "src-tauri\/tauri\.nautilus-update\.conf\.json"\]/);
  });

  it("keeps the installer's own step, without which the silent mode skips node.exe when it is in use", () => {
    expect(json("src-tauri/tauri.conf.json").bundle.windows.nsis.installerHooks).toBe("windows/installer-hooks.nsh");
  });

  it("has the app refuse, in words, a Node that its receipt does not name", () => {
    const bridge = read("src-tauri/src/mirror_host_bridge.rs");
    expect(bridge).toContain('receipt.pointer("/node/binarySha256")');
    expect(bridge).toMatch(/RUNTIME_NODE_STALE: &str = "Nautilus was updated, but its Node runtime is from another version\. Close Nautilus and install it again\."/);
    // And the receipt of a Windows runtime carries that hash.
    expect(read("scripts/mirror_host_pin.mjs")).toMatch(/isWindowsPlatform\(platform\) \? \{ binarySha256: sha256File\(nodeBin\) \}/);
  });

  it("tells the person nothing about an installer window", () => {
    // The note shown before the update starts (CR295) holds in both modes.
    expect(read("src/app/UpdateRestartNote.tsx")).toContain("Nautilus will close and reopen by itself");
    expect(read("src/app/UpdateRestartNote.tsx")).not.toMatch(/installer window|progress window/i);
  });
});
