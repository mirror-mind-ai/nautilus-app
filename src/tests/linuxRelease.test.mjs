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
  githubAppImageAssetName,
  latestLinuxAppImageUrl,
  latestLinuxChecksumsUrl,
  latestLinuxDownloadManifestUrl,
  linuxAppImageArtifact,
  linuxAppImageName,
  linuxAppImageUrl,
  linuxChecksums,
  linuxChecksumsName,
  linuxDescriptorName,
  linuxManifestFor,
  linuxManifestPaths,
  linuxTargets,
  verifyLinuxAppImageDescriptor,
} from "../../scripts/linux_release.mjs";
import { CURRENT_RELEASE_LINE } from "../../scripts/release_line.mjs";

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

// CV-016.DS-005.TS-1: what the Linux route publishes, named and addressed as the Windows route does it.
const base = "https://updates.mirrormind.sh/nautilus";

describe("what a Linux release publishes", () => {
  it("addresses the AppImage where the other artifacts are, and offers a stable download beside its checksums", () => {
    expect(linuxAppImageUrl(version)).toBe(`${base}/artifacts/Nautilus%20for%20Mirror_0.1.1-test.1_amd64.AppImage`);
    expect(CURRENT_RELEASE_LINE.linuxDownloadAlias).toBe("nautilus-latest-amd64.AppImage");
    expect(latestLinuxAppImageUrl()).toBe(`${base}/downloads/linux/nautilus-latest-amd64.AppImage`);
    expect(latestLinuxDownloadManifestUrl()).toBe(`${base}/downloads/linux/latest.json`);
    expect(latestLinuxChecksumsUrl()).toBe(`${base}/downloads/linux/SHA256SUMS`);
    expect(linuxChecksumsName).toBe("SHA256SUMS");
  });

  it("writes a sha256sum line under the name the file has where it is published, and refuses a made-up digest", () => {
    expect(linuxChecksums({ name: "nautilus-latest-amd64.AppImage", sha256: "a".repeat(64) })).toBe(`${"a".repeat(64)}  nautilus-latest-amd64.AppImage\n`);
    expect(() => linuxChecksums({ name: "x.AppImage", sha256: "abc" })).toThrow(/real SHA-256/);
    // GitHub replaces an asset's spaces with periods; the AppImage is uploaded under that name.
    expect(githubAppImageAssetName(version)).toBe("Nautilus.for.Mirror_0.1.1-test.1_amd64.AppImage");
  });

  // `{{target}}` is `linux` in the application as built; the architecture-qualified path is published as well.
  it("writes a manifest for every path an installed Linux application can poll", () => {
    expect([...linuxTargets]).toEqual(["linux", "linux-x86_64"]);
    expect(linuxManifestPaths({ currentVersions: ["0.1.1-test.0", version] })).toEqual([
      "linux/0.1.1-test.0/latest.json",
      "linux/0.1.1-test.1/latest.json",
      "linux-x86_64/0.1.1-test.0/latest.json",
      "linux-x86_64/0.1.1-test.1/latest.json",
    ]);
    expect(() => linuxManifestPaths({ currentVersions: [] })).toThrow(/At least one current version/);
  });

  it("gives the updater the AppImage itself, with the fields the other manifests have", () => {
    expect(linuxManifestFor({ version, signature: " abc\n", pubDate: "2026-12-06T12:00:00Z" })).toEqual({
      version,
      notes: `${base}/releases/v0.1.1-test.1.md`,
      pub_date: "2026-12-06T12:00:00Z",
      url: `${base}/artifacts/Nautilus%20for%20Mirror_0.1.1-test.1_amd64.AppImage`,
      signature: "abc",
    });
    expect(() => linuxManifestFor({ version, signature: " " })).toThrow(/signature is required/);
  });
});

describe("the AppImage is checked against the tag before it is signed", () => {
  const descriptor = describeLinuxAppImage({ version, revision, name, bytes });

  it("is accepted when the descriptor, the tag and the downloaded bytes agree", () => {
    expect(verifyLinuxAppImageDescriptor({ descriptor, version, revision, bytes })).toEqual({ name, sha256: sha256(bytes), bytes: bytes.length });
  });

  it("is refused when it was built from another revision, as another version, for another channel, as another file, or is not these bytes", () => {
    const refuse = (patch, given = bytes) => () => verifyLinuxAppImageDescriptor({ descriptor: { ...descriptor, ...patch }, version, revision, bytes: given });
    expect(refuse({ revision: "b".repeat(40) })).toThrow(/built from b{40}, not the tag's a{40}/);
    expect(refuse({ version: "0.1.1-test.0" })).toThrow(/built as 0\.1\.1-test\.0/);
    expect(refuse({ identifier: "ai.mirrormind.nautilus.dev" })).toThrow(/built for ai\.mirrormind\.nautilus\.dev/);
    expect(refuse({ platform: "linux-aarch64" })).toThrow(/built for linux-aarch64, not linux-x86_64/);
    expect(refuse({ appImage: { ...descriptor.appImage, name: "other.AppImage" } })).toThrow(/names other\.AppImage/);
    expect(refuse({}, Buffer.from("other bytes"))).toThrow(/the downloaded AppImage is/);
    expect(refuse({ appImage: { ...descriptor.appImage, bytes: 1 } })).toThrow(/describes 1 bytes/);
    expect(refuse({ schemaVersion: "9" })).toThrow(/unknown descriptor schema/);
    expect(() => verifyLinuxAppImageDescriptor({ descriptor: undefined, version, revision, bytes })).toThrow(/not the one built from this release/);
  });

  it("names every difference at once, so the publisher sees the whole mismatch", () => {
    expect(() => verifyLinuxAppImageDescriptor({ descriptor: { ...descriptor, revision: "b".repeat(40), version: "0.1.1-test.0" }, version, revision, bytes }))
      .toThrow(/built as 0\.1\.1-test\.0[\s\S]*built from b{40}/);
  });
});
