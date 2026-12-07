import { execFileSync } from "node:child_process";
import { createHash } from "node:crypto";
import { cpSync, existsSync, mkdirSync, mkdtempSync, readFileSync, readdirSync, writeFileSync } from "node:fs";
import { rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { afterEach, describe, expect, it } from "vitest";
import {
  describeLinuxAppImage,
  linuxAppImageName,
  linuxAppImageUrl,
  linuxChecksums,
  linuxConfirmationPayload,
  linuxDescriptorName,
  linuxPublicationCommands,
  prepareLinuxRelease,
  publishLinuxRelease,
  renderLinuxConfirmation,
  renderLinuxPublicationEvidence,
  selectLinuxReleaseRun,
  stageLinuxPublication,
  verifyPublishedLinuxEndpoints,
  latestLinuxAppImageUrl,
  latestLinuxChecksumsUrl,
  latestLinuxDownloadManifestUrl,
} from "../../scripts/linux_release.mjs";

// CV-016.DS-005.TS-2: the stages of the Linux route, run against fixtures. `gh`, `git` and the update host are
// stood in for by a fake that keeps what was uploaded in a folder; the updater key is a throwaway made by the
// Tauri CLI for the test, never the real one.

const repositoryRoot = resolve(dirname(fileURLToPath(import.meta.url)), "..", "..");
const tauriCli = join(repositoryRoot, "node_modules", "@tauri-apps", "cli", "tauri.js");
const sha256 = (bytes) => createHash("sha256").update(bytes).digest("hex");
const version = "0.1.1-test.1";
const tag = "v0.1.1-test.1";
const revision = "a".repeat(40);
const base = "https://updates.mirrormind.sh/nautilus";
const bytes = Buffer.from("appimage bytes for the route");
const name = linuxAppImageName(version);
const retainedVersions = ["0.1.1-test.0", version];

const temporaryRoots = [];
afterEach(async () => {
  await Promise.all(temporaryRoots.splice(0).map((root) => rm(root, { recursive: true, force: true })));
});
function temporaryPath() {
  const root = mkdtempSync(join(tmpdir(), "nautilus-linux-route-"));
  temporaryRoots.push(root);
  return root;
}
function throwawayKey(root, label) {
  const path = join(root, `${label}.key`);
  execFileSync("node", [tauriCli, "signer", "generate", "-w", path, "-p", "", "--ci"], { stdio: "pipe", env: { PATH: process.env.PATH, HOME: root } });
  return { path, pubkey: readFileSync(`${path}.pub`, "utf8").trim() };
}

describe("the workflow run the route signs from", () => {
  const run = (patch) => ({ databaseId: 1, headSha: revision, status: "completed", conclusion: "success", url: "https://github.com/o/r/actions/runs/1", event: "push", ...patch });

  it("is looked for in the run of the tag's revision, and nothing else is signed in its place", () => {
    expect(selectLinuxReleaseRun([run({ databaseId: 2, conclusion: "failure" }), run()], revision).databaseId).toBe(1);
    expect(() => selectLinuxReleaseRun([run({ status: "in_progress", conclusion: null })], revision)).toThrow(/still running/);
    expect(() => selectLinuxReleaseRun([run({ conclusion: "failure" })], revision)).toThrow(/did not succeed.*Nothing was signed/s);
    expect(() => selectLinuxReleaseRun([run({ headSha: "c".repeat(40) })], revision)).toThrow(/No Linux release workflow run exists/);
  });
});

describe("staging and publishing", () => {
  function staged() {
    const root = temporaryPath();
    writeFileSync(join(root, name), bytes);
    writeFileSync(join(root, `${name}.sig`), "signature-text\n");
    return stageLinuxPublication({
      version, currentVersions: retainedVersions,
      appImage: join(root, name), signature: join(root, `${name}.sig`),
      stageDir: join(root, "stage"), pubDate: "2026-12-06T12:00:00Z",
    });
  }

  it("stages the AppImage, its signature, the stable download and the manifests, publishing nothing", () => {
    const plan = staged();
    const at = (...parts) => join(plan.stageDir, ...parts);
    expect(readFileSync(at("artifacts", name))).toEqual(bytes);
    expect(readFileSync(at("artifacts", `${name}.sig`), "utf8")).toBe("signature-text\n");
    expect(readFileSync(at("downloads", "linux", "nautilus-latest-amd64.AppImage"))).toEqual(bytes);
    expect(JSON.parse(readFileSync(at("downloads", "linux", "latest.json"), "utf8"))).toEqual({
      version,
      appImage: `${base}/downloads/linux/nautilus-latest-amd64.AppImage`,
      artifact: linuxAppImageUrl(version),
      sha256: sha256(bytes),
      bytes: bytes.length,
      releaseNotes: `${base}/releases/v0.1.1-test.1.md`,
    });
    for (const path of ["linux/0.1.1-test.0", "linux/0.1.1-test.1", "linux-x86_64/0.1.1-test.0", "linux-x86_64/0.1.1-test.1"]) {
      expect(JSON.parse(readFileSync(at("manifests", path, "latest.json"), "utf8"))).toMatchObject({ version, url: linuxAppImageUrl(version), signature: "signature-text" });
    }
    expect(readFileSync(at("downloads", "linux", "SHA256SUMS"), "utf8")).toBe(`${sha256(bytes)}  nautilus-latest-amd64.AppImage\n`);
    expect(readFileSync(at("github", "Nautilus.for.Mirror_0.1.1-test.1_amd64.AppImage"))).toEqual(bytes);
    expect(readFileSync(at("github", "SHA256SUMS"), "utf8")).toBe(`${sha256(bytes)}  Nautilus.for.Mirror_0.1.1-test.1_amd64.AppImage\n`);
    // Nothing of the macOS or Windows publication is staged, so publishing this cannot overwrite it.
    for (const other of [["downloads", "macos"], ["downloads", "windows"], ["manifests", "darwin"], ["manifests", "windows"]]) expect(existsSync(at(...other))).toBe(false);
    expect(plan.webRoot).toBe("/var/www/mirror-desktop-updates/nautilus");
  });

  it("uploads the AppImage before any manifest names it, to the folders the other publications use", () => {
    const commands = linuxPublicationCommands({ stageDir: "/stage", sshHost: "host", webRoot: "/var/www/mirror-desktop-updates/nautilus", manifestPaths: ["linux/0.1.1-test.1/latest.json"] });
    const text = commands.map(([command, args]) => `${command} ${args.join(" ")}`);
    const index = (destination) => text.findIndex((line) => line.includes(`host:/var/www/mirror-desktop-updates/nautilus/${destination}`));
    expect(index("artifacts/")).toBeGreaterThan(-1);
    expect(index("downloads/linux/")).toBeGreaterThan(-1);
    expect(index("linux/0.1.1-test.1/latest.json")).toBeGreaterThan(Math.max(index("artifacts/"), index("downloads/linux/")));
    expect(text.join("\n")).not.toMatch(/downloads\/(macos|windows)|darwin/);
  });
});

describe("post-publication verification is blocking", () => {
  const signature = "confirmed-signature";
  const manifest = { version, url: linuxAppImageUrl(version, base), signature };
  const alias = { version, appImage: latestLinuxAppImageUrl(base), sha256: sha256(bytes) };
  const verify = ({ json = {}, binary = {} } = {}) => verifyPublishedLinuxEndpoints({
    baseUrl: base, version, retainedVersions, expectedAppImageSha256: sha256(bytes), expectedSignature: signature,
    fetchJson: async (url) => {
      const override = Object.entries(json).find(([part]) => url.includes(part))?.[1];
      if (override instanceof Error) throw override;
      return override ?? (url.endsWith("/downloads/linux/latest.json") ? alias : manifest);
    },
    fetchBinary: async (url) => Object.entries(binary).find(([part]) => url.includes(part))?.[1]
      ?? (url.endsWith("/SHA256SUMS") ? Buffer.from(linuxChecksums({ name: "nautilus-latest-amd64.AppImage", sha256: sha256(bytes) })) : bytes),
  });

  it("passes when every polled URL, the update artifact and the stable download serve this release", async () => {
    const result = await verify();
    expect(result.status).toBe("verified");
    expect(result.checks.map((check) => check.url)).toEqual([
      `${base}/linux/0.1.1-test.0/latest.json`, `${base}/linux/0.1.1-test.1/latest.json`,
      `${base}/linux-x86_64/0.1.1-test.0/latest.json`, `${base}/linux-x86_64/0.1.1-test.1/latest.json`,
    ]);
    expect(result.artifact).toEqual({ url: linuxAppImageUrl(version, base), sha256: sha256(bytes), bytes: bytes.length });
    expect(result.downloadAlias).toEqual({
      url: latestLinuxDownloadManifestUrl(base), version, appImageUrl: latestLinuxAppImageUrl(base),
      sha256: sha256(bytes), bytes: bytes.length, checksumsUrl: latestLinuxChecksumsUrl(base),
    });
  });

  it("fails on a stale manifest, another signature, another address, other bytes, or a stale download", async () => {
    await expect(verify({ json: { "linux/0.1.1-test.0": { ...manifest, version: "0.1.1-test.0" } } })).rejects.toThrow(/serves 0\.1\.1-test\.0 instead of 0\.1\.1-test\.1/);
    await expect(verify({ json: { "linux-x86_64/0.1.1-test.1": { ...manifest, signature: "other" } } })).rejects.toThrow(/a signature other than the confirmed one/);
    await expect(verify({ json: { "linux/0.1.1-test.1": { ...manifest, url: "https://elsewhere/x.AppImage" } } })).rejects.toThrow(/points at https:\/\/elsewhere\/x\.AppImage/);
    await expect(verify({ json: { "linux/0.1.1-test.1": new Error("HTTP 404") } })).rejects.toThrow(/unreachable: HTTP 404/);
    await expect(verify({ binary: { "/artifacts/": Buffer.from("tampered") } })).rejects.toThrow(/artifacts.*instead of the confirmed/);
    await expect(verify({ binary: { "/downloads/linux/nautilus-latest": Buffer.from("old file") } })).rejects.toThrow(/nautilus-latest-amd64\.AppImage serves/);
    await expect(verify({ binary: { "/SHA256SUMS": Buffer.from(`${"b".repeat(64)}  nautilus-latest-amd64.AppImage\n`) } })).rejects.toThrow(/SHA256SUMS does not name nautilus-latest-amd64\.AppImage with the confirmed digest/);
    await expect(verify({ json: { "/downloads/linux/latest.json": { ...alias, version: "0.1.1-test.0" } } })).rejects.toThrow(/announces 0\.1\.1-test\.0/);
  });

  it("cannot run without the confirmed digest and signature", async () => {
    await expect(verifyPublishedLinuxEndpoints({ baseUrl: base, version, retainedVersions, expectedSignature: signature })).rejects.toThrow(/confirmed AppImage digest/);
    await expect(verifyPublishedLinuxEndpoints({ baseUrl: base, version, retainedVersions, expectedAppImageSha256: sha256(bytes) })).rejects.toThrow(/confirmed updater signature/);
  });
});

describe("one confirmation, over what was fetched and signed", () => {
  const input = {
    version, tag, revision, baseUrl: `${base}/`,
    workflowRun: { id: 7, url: "https://github.com/o/r/actions/runs/7", event: "push" },
    appImage: { name, sha256: sha256(bytes), bytes: bytes.length },
    signature: { keyId: "FB7517E14B8B586C", value: "sig" },
    manifestPaths: ["linux/0.1.1-test.1/latest.json"],
    actions: ["add the AppImage to the GitHub release", "publish"],
  };

  it("shows the run, the AppImage's digest, the key and every action", () => {
    const text = renderLinuxConfirmation(linuxConfirmationPayload(input));
    for (const expected of ["PREPARED — one confirmation required", `v0.1.1-test.1 at ${revision}`, "actions/runs/7", sha256(bytes), "public key FB7517E14B8B586C", `${base}\n`, "linux/0.1.1-test.1/latest.json", "  - publish"]) expect(text).toContain(expected);
  });

  it("is refused without a real digest, a verified signature, the run or the tag of this version", () => {
    expect(() => linuxConfirmationPayload({ ...input, appImage: { ...input.appImage, sha256: "x" } })).toThrow(/real SHA-256/);
    expect(() => linuxConfirmationPayload({ ...input, signature: { value: "sig" } })).toThrow(/verified updater signature/);
    expect(() => linuxConfirmationPayload({ ...input, workflowRun: {} })).toThrow(/workflow run/);
    expect(() => linuxConfirmationPayload({ ...input, tag: "v0.1.1-test.0" })).toThrow(/Release tag must be/);
  });

  it("records what was verified, and says the key was not given to CI", () => {
    const evidence = renderLinuxPublicationEvidence({
      ...input, date: "2026-12-06", baseUrl: base, githubReleaseUrl: "https://github.com/o/r/releases/tag/v0.1.1-test.1",
      verification: {
        checks: [{ url: `${base}/linux/0.1.1-test.1/latest.json`, version, signatureBytes: 3 }],
        artifact: { url: linuxAppImageUrl(version, base), sha256: sha256(bytes), bytes: bytes.length },
        downloadAlias: { url: latestLinuxDownloadManifestUrl(base), version, appImageUrl: latestLinuxAppImageUrl(base), sha256: sha256(bytes), bytes: bytes.length, checksumsUrl: latestLinuxChecksumsUrl(base) },
      },
    });
    expect(evidence).toContain("# Linux Release Publication — v0.1.1-test.1");
    expect(evidence).toContain(`| \`${base}/linux/0.1.1-test.1/latest.json\` | \`${version}\` | 3 |`);
    expect(evidence).toContain("was not given to CI");
  });
});

// The whole route, with the outside world replaced: `gh` hands over the workflow's artifact, the "host" is a folder,
// the key is a throwaway, and the verification reads that folder as if it were the update host.
describe("the route, end to end", () => {
  function world({ descriptorPatch = {}, signWith } = {}) {
    const root = temporaryPath();
    const key = throwawayKey(root, "route");
    const ci = join(root, "ci");
    mkdirSync(ci);
    writeFileSync(join(ci, name), bytes);
    writeFileSync(join(ci, linuxDescriptorName), JSON.stringify({ ...describeLinuxAppImage({ version, revision, name, bytes }), ...descriptorPatch }));
    const host = join(root, "host");
    const repo = join(root, "repo");
    mkdirSync(join(repo, "docs", "update"), { recursive: true });
    const calls = [];
    const exec = (command, args, options = {}) => {
      calls.push([command, ...args].join(" "));
      if (command === "git" && args[0] === "rev-parse") return revision;
      if (command === "gh" && args[0] === "run" && args[1] === "list") return JSON.stringify([{ databaseId: 7, headSha: revision, status: "completed", conclusion: "success", url: "https://github.com/o/r/actions/runs/7", event: "push" }]);
      if (command === "gh" && args[0] === "run" && args[1] === "download") { cpSync(ci, args[args.indexOf("--dir") + 1], { recursive: true }); return ""; }
      if (command === "gh" && args[0] === "release" && args[1] === "view") return "https://github.com/o/r/releases/tag/v0.1.1-test.1";
      if (command === "gh" || command === "git") return "";
      return execFileSync(command, args, { encoding: "utf8", stdio: "pipe", env: options.env ?? process.env, cwd: options.cwd }).trim();
    };
    const upload = ({ stageDir }) => {
      for (const part of ["artifacts", "downloads"]) cpSync(join(stageDir, part), join(host, part), { recursive: true });
      cpSync(join(stageDir, "manifests"), host, { recursive: true });
    };
    const read = (url) => readFileSync(join(host, decodeURIComponent(url.replace(`${base}/`, ""))));
    const ctx = {
      version, tag, baseUrl: base, retainedVersions, pubkey: signWith ?? key.pubkey, work: join(root, "work"), repositoryRoot: repo,
      paths: ["linux/0.1.1-test.0/latest.json", "linux/0.1.1-test.1/latest.json", "linux-x86_64/0.1.1-test.0/latest.json", "linux-x86_64/0.1.1-test.1/latest.json"],
    };
    const deps = { exec, upload, tauriCli, fetchJson: async (url) => JSON.parse(read(url)), fetchBinary: async (url) => read(url), now: () => new Date("2026-12-06T12:00:00Z") };
    return { root, key, ctx, deps, calls, host, repo };
  }

  it("signs outside CI, asks once, publishes the AppImage before the manifests, verifies, and writes the evidence", async () => {
    const w = world();
    const state = await prepareLinuxRelease(w.ctx, { signingKey: w.key.path, deps: w.deps });
    expect(state.confirmation).toMatchObject({ decision: "publish-linux-release", version, tag, revision, appImage: { name, sha256: sha256(bytes) } });
    expect(state.confirmation.signature.keyId).toMatch(/^[0-9A-F]{16}$/);
    // Prepared is not published: nothing was uploaded and no release was touched.
    expect(existsSync(w.host)).toBe(false);
    expect(w.calls.filter((call) => /^gh release upload/.test(call))).toEqual([]);

    const result = await publishLinuxRelease(w.ctx, { yes: true, deps: w.deps });
    expect(result.verification.checks).toHaveLength(4);
    expect(readdirSync(join(w.host, "artifacts")).sort()).toEqual([name, `${name}.sig`]);
    const releaseCalls = w.calls.filter((call) => /^gh release upload/.test(call));
    expect(releaseCalls).toHaveLength(1);
    expect(releaseCalls[0]).toContain("Nautilus.for.Mirror_0.1.1-test.1_amd64.AppImage");
    expect(result.evidencePath).toBe("docs/update/v0.1.1-test.1-linux-publication-2026-12-06.md");
    expect(readFileSync(join(w.repo, result.evidencePath), "utf8")).toContain("# Linux Release Publication — v0.1.1-test.1");
    expect(w.calls.at(-1)).toMatch(/^git push origin HEAD/);
  });

  it("publishes nothing without --yes, and nothing before it was prepared", async () => {
    const w = world();
    await expect(publishLinuxRelease(w.ctx, { yes: true, deps: w.deps })).rejects.toThrow(/Run prepare first/);
    await prepareLinuxRelease(w.ctx, { signingKey: w.key.path, deps: w.deps });
    const dry = await publishLinuxRelease(w.ctx, { yes: false, deps: w.deps });
    expect(dry.published).toBe(false);
    expect(existsSync(w.host)).toBe(false);
  });

  it("refuses an AppImage whose descriptor is another tag's, and signs nothing", async () => {
    const w = world({ descriptorPatch: { revision: "b".repeat(40) } });
    await expect(prepareLinuxRelease(w.ctx, { signingKey: w.key.path, deps: w.deps })).rejects.toThrow(/built from b{40}, not the tag's a{40}/);
    expect(existsSync(join(w.ctx.work, "ci", `${name}.sig`))).toBe(false);
  });

  it("refuses a signature made by a key the application does not trust, naming both keys", async () => {
    const other = throwawayKey(temporaryPath(), "other");
    const w = world({ signWith: other.pubkey });
    await expect(prepareLinuxRelease(w.ctx, { signingKey: w.key.path, deps: w.deps })).rejects.toThrow(/made by key [0-9A-F]{16}, not by [0-9A-F]{16}/);
    expect(w.calls.filter((call) => /^gh release upload/.test(call))).toEqual([]);
  });

  it("refuses a staged AppImage that is not the confirmed one", async () => {
    const w = world();
    await prepareLinuxRelease(w.ctx, { signingKey: w.key.path, deps: w.deps });
    writeFileSync(join(w.ctx.work, "stage", "artifacts", name), "tampered");
    await expect(publishLinuxRelease(w.ctx, { yes: true, deps: w.deps })).rejects.toThrow(/not the confirmed one/);
  });
});

describe("the plan", () => {
  it("prints what the route would do and executes nothing", () => {
    const output = execFileSync("node", ["scripts/linux_release.mjs", "plan"], { cwd: repositoryRoot, encoding: "utf8" });
    expect(output).toContain("Nautilus Linux release plan (dry run");
    expect(output).toContain("linux-release.yml");
    expect(output).toContain("downloads/linux/nautilus-latest-amd64.AppImage");
    expect(output).toContain("linux-x86_64/");
  });

  it("is what `npm run release:linux` runs", () => {
    expect(JSON.parse(readFileSync(join(repositoryRoot, "package.json"), "utf8")).scripts["release:linux"]).toBe("node scripts/linux_release.mjs");
  });
});
