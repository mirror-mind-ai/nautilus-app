import { execFileSync } from "node:child_process";
import { createHash } from "node:crypto";
import { mkdtempSync, readFileSync, writeFileSync } from "node:fs";
import { rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { afterEach, describe, expect, it } from "vitest";
import {
  describeLinuxAppImage,
  linuxAppImageArtifact,
  linuxAppImageName,
  linuxDescriptorName,
} from "../../scripts/linux_release.mjs";

// CV-016.DS-004.TS-3: the Linux half of a release, as far as CI goes. The AppImage is built without the
// updater key; the descriptor binds its bytes to the tag and the revision, as the Windows one does.

const repositoryRoot = resolve(dirname(fileURLToPath(import.meta.url)), "..", "..");
const sha256 = (bytes) => createHash("sha256").update(bytes).digest("hex");
const version = "0.1.1-test.1";
const revision = "a".repeat(40);
const bytes = Buffer.from("appimage bytes");
const name = "Nautilus for Mirror_0.1.1-test.1_amd64.AppImage";

const temporaryRoots = [];
afterEach(async () => {
  await Promise.all(temporaryRoots.splice(0).map((root) => rm(root, { recursive: true, force: true })));
});

describe("the AppImage is the one built from the tag", () => {
  it("names it as Tauri bundles it", () => {
    expect(linuxAppImageName(version)).toBe(name);
    expect(linuxAppImageArtifact).toBe("nautilus-linux-x64-appimage");
    expect(linuxDescriptorName).toBe("linux-release.json");
  });

  it("is described with its version, revision, size and digest, and as not signed", () => {
    expect(describeLinuxAppImage({ version, revision, name, bytes })).toEqual({
      schemaVersion: "1.0.0",
      product: "Nautilus for Mirror",
      identifier: "ai.mirrormind.nautilus",
      version,
      tag: "v0.1.1-test.1",
      revision,
      platform: "linux-x86_64",
      appImage: { name, bytes: bytes.length, sha256: sha256(bytes) },
      updaterSignature: "not signed: the release route signs it on the publisher's machine",
    });
  });

  it("refuses a short revision, another name and an empty file", () => {
    expect(() => describeLinuxAppImage({ version, revision: "abc", name, bytes })).toThrow(/full Git SHA/);
    expect(() => describeLinuxAppImage({ version, revision, name: "other.AppImage", bytes })).toThrow(/must be named/);
    expect(() => describeLinuxAppImage({ version, revision, name, bytes: Buffer.alloc(0) })).toThrow(/empty/);
  });

  it("is written by the describe command next to a copy of the file", () => {
    const root = mkdtempSync(join(tmpdir(), "nautilus-linux-release-"));
    temporaryRoots.push(root);
    const current = JSON.parse(readFileSync(resolve(repositoryRoot, "src-tauri/tauri.conf.json"), "utf8")).version;
    const file = join(root, `Nautilus for Mirror_${current}_amd64.AppImage`);
    writeFileSync(file, bytes);
    execFileSync("node", ["scripts/linux_release.mjs", "describe", "--appimage", file, "--out", join(root, "out"), "--revision", revision], { cwd: repositoryRoot });
    const descriptor = JSON.parse(readFileSync(join(root, "out", linuxDescriptorName), "utf8"));
    expect(descriptor).toMatchObject({ version: current, revision, appImage: { sha256: sha256(bytes), bytes: bytes.length } });
    expect(readFileSync(join(root, "out", descriptor.appImage.name))).toEqual(bytes);
  });
});
