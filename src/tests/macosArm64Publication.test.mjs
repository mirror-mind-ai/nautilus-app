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
  verifyPublishedMacosArm64,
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

// CV-018.DS-003.TS-2: after publishing, every URL an arm64 app polls or a person downloads is read from the host and
// compared with what was confirmed, because the updater installs whatever a manifest names.
describe("verifying what the host serves for arm64", () => {
  const archiveBytes = Buffer.from("archive bytes");
  const dmgBytes = Buffer.from("dmg bytes");
  const retainedVersions = ["0.4.0-alpha.35", VERSION];
  const confirmed = { expectedArchiveSha256: sha(archiveBytes), expectedDmgSha256: sha(dmgBytes), expectedSignature: "SIG" };
  const archiveUrl = updaterArtifactUrl(VERSION, base, "arm64");
  const aliasManifest = (overrides = {}) => ({ version: VERSION, dmg: latestMacosArm64DmgUrl(base), sha256: sha(dmgBytes), ...overrides });

  function host(overrides = {}) {
    const files = {
      [`${base}/macos-arm64/0.4.0-alpha.35/latest.json`]: { version: VERSION, signature: "SIG", url: archiveUrl },
      [`${base}/macos-arm64/${VERSION}/latest.json`]: { version: VERSION, signature: "SIG", url: archiveUrl },
      [latestMacosArm64DownloadManifestUrl(base)]: aliasManifest(),
      [archiveUrl]: archiveBytes,
      [latestMacosArm64DmgUrl(base)]: dmgBytes,
      [latestMacosArm64ChecksumsUrl(base)]: Buffer.from(`${sha(dmgBytes)}  nautilus-latest-arm64.dmg\n`),
      ...overrides,
    };
    const fetched = [];
    return {
      fetched,
      fetchJson: async (url) => { fetched.push(url); if (!(url in files)) throw new Error("HTTP 404"); return files[url]; },
      fetchBinary: async (url) => { fetched.push(url); if (!(url in files)) throw new Error("HTTP 404"); return files[url]; },
    };
  }
  const verify = (h, extra = {}) => verifyPublishedMacosArm64({ baseUrl: base, version: VERSION, retainedVersions, ...confirmed, fetchJson: h.fetchJson, fetchBinary: h.fetchBinary, ...extra });

  it("passes when every lane manifest, the archive, the download and its checksums are what was confirmed, reading nothing of x64", async () => {
    const h = host();
    const report = await verify(h);
    expect(report.status).toBe("verified");
    expect(report.checks).toHaveLength(2);
    expect(report.archive).toMatchObject({ sha256: sha(archiveBytes), bytes: 13 });
    expect(report.download).toMatchObject({ sha256: sha(dmgBytes), url: latestMacosArm64DmgUrl(base) });
    expect(h.fetched.filter((url) => /darwin|windows|nautilus-latest\.dmg|downloads\/macos\/latest\.json/.test(url))).toEqual([]);
  });

  it("fails closed on a stale lane manifest or a signature other than the confirmed one", async () => {
    await expect(verify(host({ [`${base}/macos-arm64/0.4.0-alpha.35/latest.json`]: { version: "0.4.0-alpha.35", signature: "SIG", url: archiveUrl } }))).rejects.toThrow(/0\.4\.0-alpha\.35\/latest\.json serves 0\.4\.0-alpha\.35/);
    await expect(verify(host({ [`${base}/macos-arm64/${VERSION}/latest.json`]: { version: VERSION, signature: "OTHER", url: archiveUrl } }))).rejects.toThrow(/signature other than the confirmed/);
  });

  it("fails closed when a lane names the x64 archive", async () => {
    const x64 = updaterArtifactUrl(VERSION, base);
    await expect(verify(host({ [`${base}/macos-arm64/${VERSION}/latest.json`]: { version: VERSION, signature: "SIG", url: x64 } }))).rejects.toThrow(/macos-arm64.*archive/s);
  });

  it("fails closed on bytes that are not the confirmed ones, an unreachable file or a download manifest of another release", async () => {
    await expect(verify(host({ [archiveUrl]: Buffer.from("tampered") }))).rejects.toThrow(/instead of the confirmed/);
    await expect(verify(host({ [latestMacosArm64DmgUrl(base)]: Buffer.from("other") }))).rejects.toThrow(/instead of the confirmed/);
    await expect(verify(host({ [latestMacosArm64ChecksumsUrl(base)]: Buffer.from(`${"0".repeat(64)}  nautilus-latest-arm64.dmg\n`) }))).rejects.toThrow(/checksums/i);
    await expect(verify(host({ [latestMacosArm64DownloadManifestUrl(base)]: aliasManifest({ version: "0.4.0-alpha.35" }) }))).rejects.toThrow(/announces 0\.4\.0-alpha\.35/);
    const missing = host(); await expect(verify({ ...missing, fetchBinary: async () => { throw new Error("HTTP 503"); } })).rejects.toThrow(/unreachable/);
  });

  it("refuses to run without the confirmed digests and signature", async () => {
    await expect(verify(host(), { expectedArchiveSha256: "abc" })).rejects.toThrow(/digest/);
    await expect(verify(host(), { expectedSignature: " " })).rejects.toThrow(/signature/);
  });
});
