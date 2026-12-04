import { spawnSync } from "node:child_process";
import { mkdirSync, mkdtempSync, readFileSync, readdirSync, writeFileSync, existsSync } from "node:fs";
import { rm } from "node:fs/promises";
import { createHash } from "node:crypto";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";
import { afterEach, describe, expect, it } from "vitest";
import { CURRENT_RELEASE_LINE } from "../../scripts/release_line.mjs";
import { windowsChecksumsName, windowsInstallerName, windowsInstallerUrl, latestWindowsInstallerUrl, windowsManifestPaths } from "../../scripts/windows_release.mjs";
import { latestMacosDmgUrl, latestMacosDownloadManifestUrl, manifestPaths, updaterArtifactUrl } from "../../scripts/private_update_publish.mjs";
import {
  githubMacosArm64DmgAsset,
  latestMacosArm64ChecksumsUrl,
  latestMacosArm64DmgUrl,
  latestMacosArm64DownloadManifestUrl,
  describeMacosArm64Release,
  macosArm64ArchiveName,
  macosArm64ChecksumsName,
  macosArm64Context,
  macosArm64DescriptorName,
  macosArm64DmgName,
  macosArm64ManifestPaths,
  macosArm64PublicationCommands,
  planMacosArm64Release,
  prepareMacosArm64Release,
  publishMacosArm64Release,
  renderMacosArm64Confirmation,
  retainedMacosArm64Versions,
  selectMacosArm64Run,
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
      // A Windows runner writes its own separator into the paths; the order is read with one.
      const text = commands.map(([command, args]) => `${command} ${args.join(" ")}`.replaceAll("\\", "/"));
      const manifestAt = text.findIndex((line) => line.includes("manifests/macos-arm64"));
      // The commands carry the platform's own paths, so the expectation is built the same way.
      expect(text.findIndex((line) => line.includes(resolve("/stage", "artifacts").replaceAll("\\", "/")))).toBeLessThan(manifestAt);
      expect(text.findIndex((line) => line.includes(resolve("/stage", "downloads", "macos").replaceAll("\\", "/")))).toBeLessThan(manifestAt);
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

// CV-018.DS-003.TS-3: the route, run with fakes for `gh`, `git`, the signer, the host and HTTP. Nothing here reads the
// real key, writes to the host, creates a release or pushes.
describe("the arm64 publication route", () => {
  const RV = "0.4.0-alpha.34";
  const REV = "a".repeat(40);
  const ARM64 = 0x0100000c;
  const X86_64 = 0x01000007;
  const tag = `v${RV}`;

  function machO(cpu) {
    const header = Buffer.alloc(32);
    header.writeUInt32LE(0xfeedfacf, 0);
    header.writeUInt32LE(cpu, 4);
    return header;
  }

  // The folder the workflow's artifact leaves, written where `gh run download` is told to.
  function writeBundle(dir, { cpu = ARM64, revision = REV } = {}) {
    const work = mkdtempSync(join(tmpdir(), "nautilus-arm64-bundle-"));
    roots.push(work);
    const macos = join(work, "src", "Nautilus for Mirror.app", "Contents", "MacOS");
    mkdirSync(macos, { recursive: true });
    writeFileSync(join(macos, "mirror_desktop"), machO(cpu));
    mkdirSync(dir, { recursive: true });
    const archive = join(dir, macosArm64ArchiveName(RV));
    spawnSync("tar", ["-czf", archive, "-C", join(work, "src"), "Nautilus for Mirror.app"], { env: { ...process.env, COPYFILE_DISABLE: "1" } });
    writeFileSync(join(dir, macosArm64DmgName(RV)), "dmg bytes");
    const descriptor = describeMacosArm64Release({
      version: RV, revision,
      archive: { name: macosArm64ArchiveName(RV), bytes: readFileSync(archive) },
      dmg: { name: macosArm64DmgName(RV), bytes: readFileSync(join(dir, macosArm64DmgName(RV))) },
    });
    writeFileSync(join(dir, macosArm64DescriptorName), JSON.stringify(descriptor));
  }

  function world(options = {}) {
    const root = scratch();
    const calls = [];
    const stageDir = join(root, "work", "stage");
    const ctx = macosArm64Context({
      version: RV, baseUrl: base, pubkey: "PUBKEY", work: join(root, "work"), evidenceDir: join(root, "evidence"),
      tags: options.tags ?? [tag, "v0.4.0-alpha.33"],
      releases: options.releases ?? [{ tag: "v0.4.0-alpha.33", assets: [githubMacosArm64DmgAsset("0.4.0-alpha.33")] }, { tag, assets: [] }],
    });
    mkdirSync(ctx.evidenceDir, { recursive: true });
    const runs = options.runs ?? [{ databaseId: 7, status: "completed", conclusion: "success", headSha: REV, url: "https://github.example/run/7", event: "push" }];
    const hostPath = (url) => {
      const relative = decodeURIComponent(url.slice(base.length + 1));
      return relative.startsWith("manifests") ? undefined : join(stageDir, relative.startsWith("macos-arm64") ? join("manifests", relative) : relative);
    };
    const deps = {
      capture(command, args) {
        const line = `${command} ${args.join(" ")}`;
        calls.push(line);
        if (line.includes(`${tag}^{commit}`)) return options.tagRevision ?? REV;
        if (line.startsWith("git rev-parse --abbrev-ref HEAD")) return "release-branch";
        if (line.startsWith("git rev-parse HEAD")) return "b".repeat(40);
        if (line.startsWith("gh run list")) return JSON.stringify(runs);
        if (line.startsWith("gh release view")) return "https://github.example/release/v";
        throw new Error(`unexpected capture ${line}`);
      },
      run(command, args) {
        const line = `${command} ${args.join(" ")}`;
        calls.push(line);
        if (command === "gh" && args[0] === "run" && args[1] === "download") writeBundle(args[args.indexOf("--dir") + 1], options.bundle);
      },
      sign: () => options.signature ?? "SIG",
      verifySignature: ({ pubkey }) => { if (options.badSignature) throw new Error("The updater signature does not match the installer."); return { keyId: pubkey === "PUBKEY" ? "KEYID" : "?" }; },
      fetchJson: async (url) => { const path = hostPath(url); if (!path || !existsSync(path) || options.hostMissing?.some((part) => url.includes(part))) throw new Error("HTTP 404"); return JSON.parse(readFileSync(path, "utf8")); },
      fetchBinary: async (url) => { const path = hostPath(url); if (!path || !existsSync(path) || options.hostMissing?.some((part) => url.includes(part))) throw new Error("HTTP 404"); return readFileSync(path); },
      commitEvidence: (path) => { calls.push(`commit ${path}`); },
      today: () => "2026-12-04",
    };
    return { root, ctx, deps, calls, stageDir };
  }

  it("plans without writing or running anything, and names only arm64", () => {
    const { ctx, calls, root } = world();
    const text = planMacosArm64Release(ctx);
    expect(calls).toEqual([]);
    expect(existsSync(join(root, "work"))).toBe(false);
    expect(text).toContain(macosArm64ArchiveName(RV));
    expect(text).toContain("macos-arm64/0.4.0-alpha.33/latest.json");
    expect(text).toContain("macos-arm64/0.4.0-alpha.34/latest.json");
    expect(text).toContain(latestMacosArm64DmgUrl(base));
    expect(text).not.toMatch(/darwin|windows|nautilus-latest\.dmg|nautilus-latest-setup/);
  });

  describe("choosing the workflow run", () => {
    it("takes a successful run of the tag's revision, and says what is wrong otherwise", () => {
      expect(selectMacosArm64Run([{ headSha: REV, status: "completed", conclusion: "success", url: "u" }], REV).url).toBe("u");
      expect(() => selectMacosArm64Run([{ headSha: REV, status: "in_progress", url: "u" }], REV)).toThrow(/still running/);
      expect(() => selectMacosArm64Run([{ headSha: REV, status: "completed", conclusion: "failure", url: "u" }], REV)).toThrow(/did not succeed/);
      expect(() => selectMacosArm64Run([{ headSha: "c".repeat(40), status: "completed", conclusion: "success", url: "u" }], REV)).toThrow(/No arm64 release workflow run/);
    });
  });

  describe("prepare", () => {
    it("refuses a version whose tag does not exist, before it asks for anything", async () => {
      const { ctx, deps, calls } = world({ tags: [] });
      await expect(prepareMacosArm64Release(ctx, deps)).rejects.toThrow(/does not exist.*x64/s);
      expect(calls).toEqual([]);
    });

    it("refuses when no successful run built the tag's revision, and signs nothing", async () => {
      const { ctx, deps, calls } = world({ runs: [] });
      await expect(prepareMacosArm64Release(ctx, deps)).rejects.toThrow(/No arm64 release workflow run/);
      expect(calls.some((line) => line.startsWith("gh run download"))).toBe(false);
    });

    it("refuses a bundle built from another revision, or whose app is x64", async () => {
      const other = world({ bundle: { revision: "d".repeat(40) } });
      await expect(prepareMacosArm64Release(other.ctx, other.deps)).rejects.toThrow(/built from/);
      const wrong = world({ bundle: { cpu: X86_64 } });
      await expect(prepareMacosArm64Release(wrong.ctx, wrong.deps)).rejects.toThrow(/x64 code/);
    });

    it("refuses a signature that does not verify against the application's key, and stages nothing", async () => {
      const w = world({ badSignature: true });
      await expect(prepareMacosArm64Release(w.ctx, w.deps)).rejects.toThrow(/does not match/);
      expect(existsSync(w.stageDir)).toBe(false);
    });

    it("signs, stages and returns one confirmation naming arm64 only, with no key in it", async () => {
      const w = world();
      const confirmation = await prepareMacosArm64Release(w.ctx, w.deps);
      expect(confirmation).toMatchObject({
        decision: "publish-macos-arm64-release", version: RV, tag, revision: REV,
        workflowRun: { url: "https://github.example/run/7" },
        archive: { name: macosArm64ArchiveName(RV) }, dmg: { name: macosArm64DmgName(RV) },
        signature: { keyId: "KEYID", value: "SIG" },
        manifestPaths: ["macos-arm64/0.4.0-alpha.33/latest.json", "macos-arm64/0.4.0-alpha.34/latest.json"],
        evidence: { branch: "release-branch", head: "b".repeat(40) },
      });
      expect(Object.keys(confirmation).sort()).toEqual(["actions", "archive", "baseUrl", "decision", "dmg", "evidence", "manifestPaths", "revision", "signature", "tag", "version", "workflowRun"]);
      const rendered = renderMacosArm64Confirmation(confirmation);
      expect(rendered).toContain("release-branch");
      expect(rendered).not.toMatch(/darwin|windows|nautilus-latest\.dmg/);
      expect(existsSync(join(w.stageDir, "manifests", "macos-arm64", "0.4.0-alpha.33", "latest.json"))).toBe(true);
      expect(w.calls.some((line) => /ssh|scp|release upload|git push|git commit/.test(line))).toBe(false);
    });
  });

  describe("publish", () => {
    it("is a dry run without --yes: it shows the confirmation and does nothing", async () => {
      const w = world();
      await prepareMacosArm64Release(w.ctx, w.deps);
      const before = w.calls.length;
      const result = await publishMacosArm64Release(w.ctx, w.deps, { yes: false });
      expect(result.published).toBe(false);
      expect(w.calls.length).toBe(before);
    });

    it("refuses without a prepared confirmation, or when the staged archive is not the confirmed one", async () => {
      const w = world();
      await expect(publishMacosArm64Release(w.ctx, w.deps, { yes: true })).rejects.toThrow(/prepare first/i);
      await prepareMacosArm64Release(w.ctx, w.deps);
      writeFileSync(join(w.stageDir, "artifacts", macosArm64ArchiveName(RV)), "tampered");
      await expect(publishMacosArm64Release(w.ctx, w.deps, { yes: true })).rejects.toThrow(/not the confirmed one/);
    });

    it("uploads the assets, copies the files, then the manifests, verifies, and writes and commits the evidence, in that order", async () => {
      const w = world();
      await prepareMacosArm64Release(w.ctx, w.deps);
      const start = w.calls.length;
      const result = await publishMacosArm64Release(w.ctx, w.deps, { yes: true });
      const steps = w.calls.slice(start).map((line) => line.replaceAll("\\", "/"));
      const at = (needle) => steps.findIndex((line) => line.includes(needle));
      expect(at("gh release upload")).toBeGreaterThanOrEqual(0);
      expect(at("gh release upload")).toBeLessThan(at("downloads/macos"));
      expect(at("downloads/macos")).toBeLessThan(at("manifests/macos-arm64"));
      expect(at("manifests/macos-arm64")).toBeLessThan(steps.findIndex((line) => line.startsWith("commit ")));
      expect(steps.join("\n")).toContain(githubMacosArm64DmgAsset(RV));
      expect(steps.join("\n")).not.toMatch(/darwin|windows|nautilus-latest\.dmg/);
      expect(result.published).toBe(true);
      const evidence = readFileSync(result.evidencePath, "utf8");
      expect(evidence).toContain("macos-arm64");
      expect(evidence).toContain(macosArm64ArchiveName(RV));
      expect(evidence).toContain(sha(Buffer.from("dmg bytes")));
      expect(evidence).not.toMatch(/darwin|windows/);
      expect(result.evidencePath).toContain("macos-arm64-publication-2026-12-04");
    });

    it("stops before the evidence when the host does not serve what was confirmed, and resumes without repeating what was done", async () => {
      const w = world({ hostMissing: [macosArm64ChecksumsName] });
      await prepareMacosArm64Release(w.ctx, w.deps);
      await expect(publishMacosArm64Release(w.ctx, w.deps, { yes: true })).rejects.toThrow(/Post-publication verification/);
      expect(w.calls.some((line) => line.startsWith("commit "))).toBe(false);
      const uploads = () => w.calls.filter((line) => line.includes("gh release upload") || line.includes("sudo mkdir")).length;
      const before = uploads();
      w.deps.fetchBinary = async (url) => readFileSync(join(w.stageDir, decodeURIComponent(url.slice(base.length + 1))));
      await publishMacosArm64Release(w.ctx, w.deps, { yes: true });
      expect(uploads()).toBe(before);
      expect(w.calls.some((line) => line.startsWith("commit "))).toBe(true);
    });
  });

  it("reads the updater key in one place, the signer, and never writes it into the state, the confirmation or the evidence", () => {
    const source = readFileSync("scripts/macos_arm64_release.mjs", "utf8");
    expect(source.match(/readFileSync\(signingKey/g)).toHaveLength(1);
    expect(source.indexOf("readFileSync(signingKey")).toBeGreaterThan(source.indexOf("sign(archivePath)"));
    expect(source).not.toMatch(/console\.(log|error)\([^)]*signingKey/);
    expect(source).not.toContain("secrets.");
  });
});

// CV-018.DS-003.TS-4: the guide is the runbook of someone who did not build the route.
describe("the arm64 release guide", () => {
  const guide = readFileSync("docs/release/macos-arm64-release.md", "utf8");

  it("names the commands, the lane, the download and the checksums the route uses", () => {
    for (const command of ["plan", "prepare", "publish", "publish --yes", "reset"]) expect(guide).toContain(`macos_arm64_release.mjs ${command}`);
    expect(guide).toContain("macos-arm64/<current version>/latest.json");
    expect(guide).toContain(CURRENT_RELEASE_LINE.macosArm64DownloadAlias);
    expect(guide).toContain("latest-arm64.json");
    expect(guide).toContain(macosArm64ChecksumsName);
    expect(guide).toContain("macos-arm64-release.yml");
  });

  it("says where the route runs, where the key stays and what is not covered", () => {
    expect(guide).toContain("dedicated worktree");
    expect(guide).toContain("The updater key stays on the publisher's machine");
    expect(guide).toMatch(/Not covered here[\s\S]*CV-009[\s\S]*CR326/);
  });

  it("is linked from the macOS release guide, which the x64 route follows", () => {
    expect(readFileSync("docs/release/versioned-macos-release.md", "utf8")).toContain("macos-arm64-release.md");
  });
});

// CV-018.DS-004.TS-1: a release has a written place for arm64, after the other two routes and under the same word.
describe("the arm64 route in the release procedure", () => {
  const macosGuide = readFileSync("docs/release/versioned-macos-release.md", "utf8");
  const arm64Guide = readFileSync("docs/release/macos-arm64-release.md", "utf8");
  const section = macosGuide.slice(macosGuide.indexOf("## The Apple Silicon build"));

  it("has an npm script like the Windows route's", () => {
    const scripts = JSON.parse(readFileSync("package.json", "utf8")).scripts;
    expect(scripts["release:macos-arm64"]).toBe("node scripts/macos_arm64_release.mjs");
    expect(scripts["release:windows"]).toBe("node scripts/windows_release.mjs");
  });

  it("is the third route: after the Intel one has published the tag and the Windows one has run", () => {
    expect(section).toContain("macos-arm64-release.md");
    expect(section).toMatch(/after the Intel route and the Windows route/);
    expect(section).toContain("release:macos-arm64");
    expect(section).toContain("publique");
  });

  it("says that prepare writes nothing and may be run before the word, and that publish needs it and a dedicated worktree", () => {
    expect(section).toMatch(/prepare[\s\S]*writes nothing/);
    expect(section).toMatch(/publish --yes[\s\S]*dedicated worktree/);
  });

  it("says the arm64 release is not offered on the site until the tester has settled it", () => {
    expect(arm64Guide).toContain("Who is told");
    expect(arm64Guide).toMatch(/not offered by the site/);
  });
});
