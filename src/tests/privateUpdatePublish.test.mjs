import { execFileSync, spawnSync } from "node:child_process";
import { existsSync, mkdtempSync, readFileSync, writeFileSync } from "node:fs";
import { mkdir, rm } from "node:fs/promises";
import { join } from "node:path";
import { tmpdir } from "node:os";
import { afterEach, describe, expect, it } from "vitest";
import {
  assertArchiveArchitecture,
  defaultTargets,
  isBundleExecutable,
  latestMacosDmgUrl,
  latestMacosDownloadManifestUrl,
  manifestFor,
  manifestPaths,
  planPrivateUpdatePublication,
  stagePrivateUpdatePublication,
  updaterArtifactName,
  updaterArtifactUrl,
  webRootForBaseUrl,
} from "../../scripts/private_update_publish.mjs";

const temporaryRoots = [];

function temporaryPath() {
  const root = mkdtempSync(join(tmpdir(), "mirror-desktop-private-update-"));
  temporaryRoots.push(root);
  return root;
}

afterEach(async () => {
  await Promise.all(temporaryRoots.splice(0).map((root) => rm(root, { recursive: true, force: true })));
});

describe("private update publication", () => {
  it("derives updater artifact names and encoded HTTPS URLs from the application channel", () => {
    expect(updaterArtifactName("0.1.1-test.1")).toBe("Nautilus for Mirror_0.1.1-test.1.app.tar.gz");
    expect(updaterArtifactUrl("0.1.1-test.1")).toBe("https://updates.mirrormind.sh/nautilus/artifacts/Nautilus%20for%20Mirror_0.1.1-test.1.app.tar.gz");
    expect(latestMacosDmgUrl()).toBe("https://updates.mirrormind.sh/nautilus/downloads/macos/nautilus-latest.dmg");
    expect(latestMacosDownloadManifestUrl("https://updates.mirrormind.sh/mirror-desktop/alpha")).toBe("https://updates.mirrormind.sh/mirror-desktop/alpha/downloads/macos/latest.json");
  });

  it("renders Tauri updater manifest fields with release notes", () => {
    expect(manifestFor({ version: "0.1.1-test.1", signature: "abc", pubDate: "2026-09-08T15:05:00Z" })).toEqual({
      version: "0.1.1-test.1",
      notes: "https://updates.mirrormind.sh/nautilus/releases/v0.1.1-test.1.md",
      pub_date: "2026-09-08T15:05:00Z",
      url: "https://updates.mirrormind.sh/nautilus/artifacts/Nautilus%20for%20Mirror_0.1.1-test.1.app.tar.gz",
      signature: "abc",
    });
  });

  it("maps alpha base URLs to matching remote web roots", () => {
    expect(webRootForBaseUrl("https://updates.mirrormind.sh/mirror-desktop/alpha")).toBe("/var/www/mirror-desktop-updates/mirror-desktop/alpha");
    expect(webRootForBaseUrl("https://updates.mirrormind.sh/mirror-desktop")).toBe("/var/www/mirror-desktop-updates/mirror-desktop");
  });

  it("plans manifest copies for all targets and current versions", () => {
    expect(manifestPaths({ targets: ["darwin", "darwin-x86_64"], currentVersions: ["0.1.1-test.0", "0.1.1-test.1"] })).toEqual([
      "darwin/0.1.1-test.0/latest.json",
      "darwin/0.1.1-test.1/latest.json",
      "darwin-x86_64/0.1.1-test.0/latest.json",
      "darwin-x86_64/0.1.1-test.1/latest.json",
    ]);
  });

  // CV-018.DS-001.TS-1: the archive is x64, so it is offered only on the lanes of x64 apps. The
  // updater checks an archive's signature and not its architecture, so a lane that an arm64 app may
  // poll must never hold this manifest. `darwin-aarch64` was published here until then, and nothing
  // polls it; the arm64 lane gets a name no release ever wrote.
  it("offers the x64 archive on the lanes of x64 apps only, and never as darwin-aarch64", () => {
    expect(defaultTargets).toEqual(["darwin", "darwin-x86_64"]);
    expect(manifestPaths({ currentVersions: ["0.4.0-alpha.1"] })).toEqual([
      "darwin/0.4.0-alpha.1/latest.json",
      "darwin-x86_64/0.4.0-alpha.1/latest.json",
    ]);
    const plan = planPrivateUpdatePublication({ version: "0.4.0-alpha.2", currentVersions: ["0.4.0-alpha.1"] });
    expect(plan.manifestPaths.join("\n")).not.toContain("aarch64");
  });

  it("stages artifacts, release notes, index and manifests without publishing", async () => {
    const root = temporaryPath();
    await mkdir(join(root, "fake"), { recursive: true });
    writeFileSync(join(root, "fake", "app.tar.gz"), "artifact");
    writeFileSync(join(root, "fake", "app.tar.gz.sig"), "signature");
    writeFileSync(join(root, "fake", "app.dmg"), "dmg");
    const stage = join(root, "stage");

    const plan = stagePrivateUpdatePublication({
      version: "0.1.1-test.1",
      currentVersions: ["0.1.1-test.0"],
      targets: ["darwin"],
      artifact: join(root, "fake", "app.tar.gz"),
      signature: join(root, "fake", "app.tar.gz.sig"),
      dmg: join(root, "fake", "app.dmg"),
      releaseNote: "docs/releases/v0.1.1-test.1.md",
      releaseIndex: "docs/releases/index.md",
      stageDir: stage,
      pubDate: "2026-09-08T15:05:00Z",
    });

    expect(plan).toMatchObject(planPrivateUpdatePublication({ version: "0.1.1-test.1", currentVersions: ["0.1.1-test.0"], targets: ["darwin"] }));
    expect(plan.webRoot).toBe("/var/www/mirror-desktop-updates/nautilus");
    expect(readFileSync(join(stage, "artifacts", "Nautilus for Mirror_0.1.1-test.1.app.tar.gz"), "utf8")).toBe("artifact");
    expect(readFileSync(join(stage, "downloads", "macos", "nautilus-latest.dmg"), "utf8")).toBe("dmg");
    expect(JSON.parse(readFileSync(join(stage, "downloads", "macos", "latest.json"), "utf8"))).toMatchObject({
      version: "0.1.1-test.1",
      dmg: "https://updates.mirrormind.sh/nautilus/downloads/macos/nautilus-latest.dmg",
      artifact: "https://updates.mirrormind.sh/nautilus/artifacts/app.dmg",
      releaseNotes: "https://updates.mirrormind.sh/nautilus/releases/v0.1.1-test.1.md",
    });
    expect(JSON.parse(readFileSync(join(stage, "manifests", "darwin", "0.1.1-test.0", "latest.json"), "utf8"))).toMatchObject({
      version: "0.1.1-test.1",
      signature: "signature",
      release_reading: {
        schema_version: "1.0.0",
        product: "Mirror Desktop",
        version: "0.1.1-test.1",
        release_notes_url: "https://updates.mirrormind.sh/nautilus/releases/v0.1.1-test.1.md",
      },
    });
    expect(readFileSync(join(stage, "releases", "v0.1.1-test.1.md"), "utf8")).toContain("# v0.1.1-test.1");
  });

  // CV-018.DS-001.TS-3: a publication per architecture. What the x64 route wrote before must not change by a
  // byte; the arm64 one gets a lane, an archive name and a manifest of its own, and an archive is read before it
  // is staged, because the updater would install whatever the lane names.
  describe("a publication per architecture", () => {
    const x64PlanBeforeCv018 = {
      version: "0.4.0-alpha.36",
      baseUrl: "https://updates.mirrormind.sh/nautilus",
      artifactName: "Nautilus for Mirror_0.4.0-alpha.36.app.tar.gz",
      artifactUrl: "https://updates.mirrormind.sh/nautilus/artifacts/Nautilus%20for%20Mirror_0.4.0-alpha.36.app.tar.gz",
      releaseNotesUrl: "https://updates.mirrormind.sh/nautilus/releases/v0.4.0-alpha.36.md",
      latestMacosDmgUrl: "https://updates.mirrormind.sh/nautilus/downloads/macos/nautilus-latest.dmg",
      latestMacosDownloadManifestUrl: "https://updates.mirrormind.sh/nautilus/downloads/macos/latest.json",
      manifestPaths: [
        "darwin/0.4.0-alpha.35/latest.json",
        "darwin/0.4.0-alpha.36/latest.json",
        "darwin-x86_64/0.4.0-alpha.35/latest.json",
        "darwin-x86_64/0.4.0-alpha.36/latest.json",
      ],
      webRoot: "/var/www/mirror-desktop-updates/nautilus",
      boundaries: {
        privateEndpointOnly: true,
        gitTagCreated: false,
        githubReleaseCreated: false,
        notarizationClaimed: false,
        mirrorDataMutated: false,
      },
    };
    const versions = { version: "0.4.0-alpha.36", currentVersions: ["0.4.0-alpha.35", "0.4.0-alpha.36"] };

    it("plans the x64 publication exactly as before, by default and when asked for", () => {
      expect(planPrivateUpdatePublication(versions)).toEqual(x64PlanBeforeCv018);
      expect(planPrivateUpdatePublication({ ...versions, architecture: "x64" })).toEqual(x64PlanBeforeCv018);
      expect(manifestFor({ version: "0.4.0-alpha.36", signature: "sig", pubDate: "2026-12-04T00:00:00Z" })).toEqual({
        version: "0.4.0-alpha.36",
        notes: "https://updates.mirrormind.sh/nautilus/releases/v0.4.0-alpha.36.md",
        pub_date: "2026-12-04T00:00:00Z",
        url: x64PlanBeforeCv018.artifactUrl,
        signature: "sig",
      });
    });

    it("plans the arm64 publication on its own lane and archive, sharing no path with x64", () => {
      const arm = planPrivateUpdatePublication({ ...versions, architecture: "arm64" });
      expect(arm.architecture).toBe("arm64");
      expect(arm.manifestPaths).toEqual(["macos-arm64/0.4.0-alpha.35/latest.json", "macos-arm64/0.4.0-alpha.36/latest.json"]);
      expect(arm.artifactName).toBe("Nautilus for Mirror_0.4.0-alpha.36_arm64.app.tar.gz");
      expect(arm.artifactUrl).toBe("https://updates.mirrormind.sh/nautilus/artifacts/Nautilus%20for%20Mirror_0.4.0-alpha.36_arm64.app.tar.gz");
      expect(arm).not.toHaveProperty("latestMacosDmgUrl");
      expect(arm).not.toHaveProperty("latestMacosDownloadManifestUrl");
      expect(arm.manifestPaths.filter((path) => x64PlanBeforeCv018.manifestPaths.includes(path))).toEqual([]);
      expect(arm.artifactName).not.toBe(x64PlanBeforeCv018.artifactName);
      const manifest = manifestFor({ version: "0.4.0-alpha.36", signature: "sig", architecture: "arm64" });
      expect(manifest.url).toBe(arm.artifactUrl);
    });

    it("prints the plan of an architecture from the command line, writing nothing and needing no archive", () => {
      const run = (...args) => JSON.parse(execFileSync("node", ["scripts/private_update_publish.mjs", "--plan", "--json", "--version", "0.4.0-alpha.36", "--current-version", "0.4.0-alpha.35", ...args], { encoding: "utf8", env: { PATH: process.env.PATH } }));
      expect(run().manifestPaths).toEqual(["darwin/0.4.0-alpha.35/latest.json", "darwin-x86_64/0.4.0-alpha.35/latest.json"]);
      const arm = run("--architecture", "arm64");
      expect(arm).toMatchObject({ architecture: "arm64", manifestPaths: ["macos-arm64/0.4.0-alpha.35/latest.json"], planned: true });
      expect(existsSync(".tmp/private-update-publication/v0.4.0-alpha.36")).toBe(false);
    });

    it("refuses a lane that is not the architecture's own, so an arm64 plan cannot be pointed at an x64 lane", () => {
      expect(() => planPrivateUpdatePublication({ ...versions, architecture: "arm64", targets: ["darwin"] })).toThrow(/arm64.*darwin/);
      expect(() => planPrivateUpdatePublication({ ...versions, targets: ["macos-arm64"] })).toThrow(/x64.*macos-arm64/);
      expect(() => planPrivateUpdatePublication({ ...versions, targets: ["darwin-aarch64"] })).toThrow(/darwin-aarch64/);
    });

    it("refuses an architecture it does not know", () => {
      expect(() => planPrivateUpdatePublication({ ...versions, architecture: "arm" })).toThrow(/architecture/);
    });

    // The CI of Windows runs this suite, where a path has backslashes; the check cannot depend on the separator.
    it("recognizes an app's executable by its place in the bundle, whatever the path separator", () => {
      expect(isBundleExecutable("/tmp/x/Nautilus for Mirror.app/Contents/MacOS/mirror_desktop")).toBe(true);
      expect(isBundleExecutable("C:\\Users\\runner\\x\\Nautilus for Mirror.app\\Contents\\MacOS\\mirror_desktop")).toBe(true);
      expect(isBundleExecutable("/tmp/x/Nautilus for Mirror.app/Contents/Resources/mirror-host/node/bin/node")).toBe(false);
    });

    describe("reading the architecture of an archive", () => {
      const machO = (cpuType) => {
        const header = Buffer.alloc(32);
        header.writeUInt32LE(0xfeedfacf, 0);
        header.writeUInt32LE(cpuType, 4);
        return header;
      };
      const X86_64 = 0x01000007;
      const ARM64 = 0x0100000c;
      function archiveWith(executable) {
        const root = temporaryPath();
        const app = join(root, "src", "Nautilus for Mirror.app", "Contents", "MacOS");
        spawnSync("mkdir", ["-p", app]);
        writeFileSync(join(app, "mirror_desktop"), executable);
        const archive = join(root, "app.tar.gz");
        spawnSync("tar", ["-czf", archive, "-C", join(root, "src"), "Nautilus for Mirror.app"]);
        return { root, archive };
      }

      it("accepts an archive whose executable is of the expected architecture", () => {
        expect(assertArchiveArchitecture(archiveWith(machO(ARM64)).archive, "arm64")).toBe("arm64");
        expect(assertArchiveArchitecture(archiveWith(machO(X86_64)).archive, "x64")).toBe("x64");
      });

      it("refuses an archive of the other architecture, naming both", () => {
        expect(() => assertArchiveArchitecture(archiveWith(machO(X86_64)).archive, "arm64")).toThrow(/x64.*arm64|arm64.*x64/);
        expect(() => assertArchiveArchitecture(archiveWith(machO(ARM64)).archive, "x64")).toThrow(/arm64.*x64|x64.*arm64/);
      });

      it("refuses an archive with no executable it can read", () => {
        expect(() => assertArchiveArchitecture(archiveWith(Buffer.from("not a binary")).archive, "arm64")).toThrow(/executable/);
      });

      it("stages an arm64 publication only from an archive that is arm64, and writes only its own lane", async () => {
        const { root, archive } = archiveWith(machO(ARM64));
        writeFileSync(join(root, "app.tar.gz.sig"), "signature");
        const stage = join(root, "stage");
        const plan = stagePrivateUpdatePublication({
          ...versions, version: "0.4.0-alpha.34", currentVersions: ["0.4.0-alpha.33"], architecture: "arm64",
          artifact: archive, signature: join(root, "app.tar.gz.sig"),
          releaseNote: "docs/releases/v0.4.0-alpha.34.md", releaseIndex: "docs/releases/index.md",
          stageDir: stage, pubDate: "2026-12-04T00:00:00Z",
        });
        expect(plan.manifestPaths).toEqual(["macos-arm64/0.4.0-alpha.33/latest.json"]);
        expect(existsSync(join(stage, "artifacts", "Nautilus for Mirror_0.4.0-alpha.34_arm64.app.tar.gz"))).toBe(true);
        expect(existsSync(join(stage, "manifests", "darwin"))).toBe(false);
        expect(JSON.parse(readFileSync(join(stage, "manifests", "macos-arm64", "0.4.0-alpha.33", "latest.json"), "utf8")).url).toBe(plan.artifactUrl);

        const wrong = archiveWith(machO(X86_64));
        writeFileSync(join(wrong.root, "app.tar.gz.sig"), "signature");
        expect(() => stagePrivateUpdatePublication({
          ...versions, version: "0.4.0-alpha.34", currentVersions: ["0.4.0-alpha.33"], architecture: "arm64",
          artifact: wrong.archive, signature: join(wrong.root, "app.tar.gz.sig"),
          releaseNote: "docs/releases/v0.4.0-alpha.34.md", releaseIndex: "docs/releases/index.md",
          stageDir: join(wrong.root, "stage"),
        })).toThrow(/x64/);
        expect(existsSync(join(wrong.root, "stage"))).toBe(false);
      });

      it("does not stage a download for arm64 yet, so it cannot overwrite the x64 alias", () => {
        const { root, archive } = archiveWith(machO(ARM64));
        writeFileSync(join(root, "app.tar.gz.sig"), "signature");
        writeFileSync(join(root, "app.dmg"), "dmg");
        expect(() => stagePrivateUpdatePublication({
          ...versions, version: "0.4.0-alpha.34", currentVersions: ["0.4.0-alpha.33"], architecture: "arm64",
          artifact: archive, signature: join(root, "app.tar.gz.sig"), dmg: join(root, "app.dmg"),
          releaseNote: "docs/releases/v0.4.0-alpha.34.md", releaseIndex: "docs/releases/index.md",
          stageDir: join(root, "stage"),
        })).toThrow(/download/);
      });
    });
  });
});
