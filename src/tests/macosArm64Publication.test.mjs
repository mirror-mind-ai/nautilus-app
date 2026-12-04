import { mkdirSync, mkdtempSync, readFileSync, readdirSync, writeFileSync, existsSync } from "node:fs";
import { rm } from "node:fs/promises";
import { createHash } from "node:crypto";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { afterEach, describe, expect, it } from "vitest";
import { CURRENT_RELEASE_LINE } from "../../scripts/release_line.mjs";
import { windowsChecksumsName, windowsInstallerName, windowsInstallerUrl, latestWindowsInstallerUrl, windowsManifestPaths } from "../../scripts/windows_release.mjs";
import { latestMacosDmgUrl, latestMacosDownloadManifestUrl, manifestPaths, updaterArtifactUrl } from "../../scripts/private_update_publish.mjs";
import {
  githubMacosArm64DmgAsset,
  latestMacosArm64ChecksumsUrl,
  latestMacosArm64DmgUrl,
  latestMacosArm64DownloadManifestUrl,
  macosArm64ArchiveName,
  macosArm64ChecksumsName,
  macosArm64DmgName,
  macosArm64ManifestPaths,
  macosArm64PublicationCommands,
  retainedMacosArm64Versions,
  stageMacosArm64Publication,
} from "../../scripts/macos_arm64_release.mjs";

const base = "https://updates.mirrormind.sh/nautilus";
const VERSION = "0.4.0-alpha.36";
const roots = [];
afterEach(async () => { await Promise.all(roots.splice(0).map((root) => rm(root, { recursive: true, force: true }))); });
const scratch = () => { const root = mkdtempSync(join(tmpdir(), "nautilus-arm64-publication-")); roots.push(root); return root; };
const sha = (bytes) => createHash("sha256").update(bytes).digest("hex");

// CV-018.DS-003.TS-1: the arm64 publication has names, lanes and a download of its own. The x64 alias and its
// `latest.json` are read by the site and the Windows ones by `get.ps1`, so nothing the arm64 route writes may share a
// name with them.
describe("the arm64 names, lanes and download", () => {
  it("has a download, a manifest and checksums of its own, beside the x64 and Windows ones", () => {
    expect(CURRENT_RELEASE_LINE.macosArm64DownloadAlias).toBe("nautilus-latest-arm64.dmg");
    expect(latestMacosArm64DmgUrl(base)).toBe(`${base}/downloads/macos/nautilus-latest-arm64.dmg`);
    expect(latestMacosArm64DownloadManifestUrl(base)).toBe(`${base}/downloads/macos/latest-arm64.json`);
    expect(macosArm64ChecksumsName).toBe("SHA256SUMS-macos-arm64.txt");
    expect(latestMacosArm64ChecksumsUrl(base)).toBe(`${base}/downloads/macos/SHA256SUMS-macos-arm64.txt`);
  });

  it("shares no published name or address with the x64 and Windows routes", () => {
    const arm = [
      latestMacosArm64DmgUrl(base), latestMacosArm64DownloadManifestUrl(base), latestMacosArm64ChecksumsUrl(base),
      updaterArtifactUrl(VERSION, base, "arm64"), macosArm64ArchiveName(VERSION), macosArm64DmgName(VERSION),
      githubMacosArm64DmgAsset(VERSION), macosArm64ChecksumsName,
      ...macosArm64ManifestPaths({ currentVersions: [VERSION] }),
    ];
    const others = [
      latestMacosDmgUrl(base), latestMacosDownloadManifestUrl(base), updaterArtifactUrl(VERSION, base),
      `Nautilus for Mirror_${VERSION}.app.tar.gz`, windowsInstallerName(VERSION), windowsInstallerUrl(VERSION, base),
      latestWindowsInstallerUrl(base), windowsChecksumsName, CURRENT_RELEASE_LINE.windowsDownloadAlias,
      ...manifestPaths({ currentVersions: [VERSION] }), ...windowsManifestPaths({ currentVersions: [VERSION] }),
    ];
    expect(arm.filter((name) => others.includes(name))).toEqual([]);
    expect(arm.every((name) => /arm64/.test(name))).toBe(true);
  });

  it("names the GitHub asset as GitHub will, with periods for spaces", () => {
    expect(githubMacosArm64DmgAsset(VERSION)).toBe("Nautilus.for.Mirror_0.4.0-alpha.36_arm64.dmg");
  });

  it("writes the manifests of the arm64 lane only", () => {
    expect(macosArm64ManifestPaths({ currentVersions: ["0.4.0-alpha.35", VERSION] })).toEqual([
      "macos-arm64/0.4.0-alpha.35/latest.json",
      "macos-arm64/0.4.0-alpha.36/latest.json",
    ]);
  });

  describe("the versions an arm64 app can be on", () => {
    const releases = [
      { tag: "v0.4.0-alpha.34", assets: ["Nautilus.for.Mirror_0.4.0-alpha.34.dmg"] },
      { tag: "v0.4.0-alpha.35", assets: [githubMacosArm64DmgAsset("0.4.0-alpha.35"), "SHA256SUMS-macos-arm64.txt"] },
      { tag: "v0.4.0-alpha.37", assets: [githubMacosArm64DmgAsset("0.4.0-alpha.37")] },
      { tag: "v0.2.0-alpha.9", assets: [githubMacosArm64DmgAsset("0.2.0-alpha.9")] },
    ];

    it("are the releases of this line that carry an arm64 DMG, before this one, then this one", () => {
      expect(retainedMacosArm64Versions({ version: VERSION, releases })).toEqual(["0.4.0-alpha.35", VERSION]);
    });

    it("are only this version when no earlier release has an arm64 asset", () => {
      expect(retainedMacosArm64Versions({ version: VERSION, releases: [releases[0]] })).toEqual([VERSION]);
    });
  });

  describe("staging", () => {
    function fixtures() {
      const root = scratch();
      const archive = join(root, macosArm64ArchiveName(VERSION));
      const dmg = join(root, macosArm64DmgName(VERSION));
      const signature = join(root, "archive.sig");
      writeFileSync(archive, "archive bytes");
      writeFileSync(dmg, "dmg bytes");
      writeFileSync(signature, "SIGNATURE\n");
      return { root, archive, dmg, signature };
    }
    const stage = (f, extra = {}) => stageMacosArm64Publication({
      version: "0.4.0-alpha.34", currentVersions: ["0.4.0-alpha.33", "0.4.0-alpha.34"],
      archive: f.archive.replace(VERSION, "0.4.0-alpha.34"), dmg: f.dmg.replace(VERSION, "0.4.0-alpha.34"), signature: f.signature,
      stageDir: join(f.root, "stage"), releaseNote: "docs/releases/v0.4.0-alpha.34.md", pubDate: "2026-12-04T00:00:00Z", ...extra,
    });

    it("writes the archive, its signature, the DMG, the download with its manifest and checksums, the GitHub assets and the lane", () => {
      const f = fixtures();
      writeFileSync(f.archive.replace(VERSION, "0.4.0-alpha.34"), "archive bytes");
      writeFileSync(f.dmg.replace(VERSION, "0.4.0-alpha.34"), "dmg bytes");
      const staged = stage(f);
      const dir = staged.stageDir;
      expect(readdirSync(join(dir, "artifacts")).sort()).toEqual([
        "Nautilus for Mirror_0.4.0-alpha.34_arm64.app.tar.gz",
        "Nautilus for Mirror_0.4.0-alpha.34_arm64.app.tar.gz.sig",
        "Nautilus for Mirror_0.4.0-alpha.34_arm64.dmg",
      ]);
      expect(readdirSync(join(dir, "downloads", "macos")).sort()).toEqual(["SHA256SUMS-macos-arm64.txt", "latest-arm64.json", "nautilus-latest-arm64.dmg"]);
      expect(readFileSync(join(dir, "downloads", "macos", "SHA256SUMS-macos-arm64.txt"), "utf8")).toBe(`${sha("dmg bytes")}  nautilus-latest-arm64.dmg\n`);
      expect(JSON.parse(readFileSync(join(dir, "downloads", "macos", "latest-arm64.json"), "utf8"))).toMatchObject({
        version: "0.4.0-alpha.34", dmg: latestMacosArm64DmgUrl(base), sha256: sha("dmg bytes"), bytes: 9,
      });
      expect(readdirSync(join(dir, "github")).sort()).toEqual(["Nautilus.for.Mirror_0.4.0-alpha.34_arm64.dmg", "SHA256SUMS-macos-arm64.txt"]);
      expect(readFileSync(join(dir, "github", "SHA256SUMS-macos-arm64.txt"), "utf8")).toBe(`${sha("dmg bytes")}  Nautilus.for.Mirror_0.4.0-alpha.34_arm64.dmg\n`);
      expect(staged.manifestPaths).toEqual(["macos-arm64/0.4.0-alpha.33/latest.json", "macos-arm64/0.4.0-alpha.34/latest.json"]);
      const manifest = JSON.parse(readFileSync(join(dir, "manifests", "macos-arm64", "0.4.0-alpha.33", "latest.json"), "utf8"));
      expect(manifest).toMatchObject({ version: "0.4.0-alpha.34", signature: "SIGNATURE", url: updaterArtifactUrl("0.4.0-alpha.34", base, "arm64") });
      expect(existsSync(join(dir, "manifests", "darwin"))).toBe(false);
      expect(existsSync(join(dir, "downloads", "macos", "latest.json"))).toBe(false);
      expect(existsSync(join(dir, "downloads", "macos", "nautilus-latest.dmg"))).toBe(false);
    });

    it("refuses an archive or a DMG that is not named as the arm64 release names them", () => {
      const f = fixtures();
      expect(() => stage(f, { dmg: join(f.root, "other.dmg") })).toThrow();
      writeFileSync(join(f.root, "wrong_0.4.0-alpha.34.app.tar.gz"), "x");
      expect(() => stage(f, { archive: join(f.root, "wrong_0.4.0-alpha.34.app.tar.gz") })).toThrow(/named/);
    });

    it("publishes the files before the manifests that point at them, and copies only what it staged", () => {
      const commands = macosArm64PublicationCommands({ stageDir: "/stage", sshHost: "host", webRoot: "/var/www/x", manifestPaths: ["macos-arm64/0.4.0-alpha.34/latest.json"] });
      const text = commands.map(([command, args]) => `${command} ${args.join(" ")}`);
      const manifestAt = text.findIndex((line) => line.includes("manifests/macos-arm64"));
      expect(text.findIndex((line) => line.includes("/stage/artifacts"))).toBeLessThan(manifestAt);
      expect(text.findIndex((line) => line.includes("/stage/downloads/macos"))).toBeLessThan(manifestAt);
      expect(text.join("\n")).not.toMatch(/nautilus-latest\.dmg|downloads\/macos\/latest\.json|darwin|windows/);
      expect(text.at(-1)).toContain("chmod");
    });
  });
});
