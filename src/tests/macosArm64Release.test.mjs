import { spawnSync } from "node:child_process";
import { mkdirSync, mkdtempSync, readFileSync, writeFileSync } from "node:fs";
import { rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { afterEach, describe, expect, it } from "vitest";
import {
  assertArchiveMembers,
  assertArchiveShape,
  describeMacosArm64Release,
  macosArm64ArchiveName,
  macosArm64DescriptorName,
  macosArm64DmgName,
  verifyMacosArm64Directory,
  verifyMacosArm64Release,
} from "../../scripts/macos_arm64_release.mjs";

const VERSION = "0.4.0-alpha.36";
const REVISION = "a".repeat(40);
const X86_64 = 0x01000007;
const ARM64 = 0x0100000c;
const roots = [];

afterEach(async () => {
  await Promise.all(roots.splice(0).map((root) => rm(root, { recursive: true, force: true })));
});

function scratch() {
  const root = mkdtempSync(join(tmpdir(), "nautilus-arm64-release-"));
  roots.push(root);
  return root;
}

function machO(cpuType) {
  const header = Buffer.alloc(32);
  header.writeUInt32LE(0xfeedfacf, 0);
  header.writeUInt32LE(cpuType, 4);
  return header;
}

// A folder as the workflow leaves it: the archive, the DMG and the descriptor.
function bundleFolder({ cpu = ARM64, extra, topName = "Nautilus for Mirror.app", version = VERSION } = {}) {
  const root = scratch();
  const source = join(root, "source");
  const macos = join(source, topName, "Contents", "MacOS");
  mkdirSync(macos, { recursive: true });
  writeFileSync(join(macos, "mirror_desktop"), machO(cpu));
  if (extra) writeFileSync(join(source, topName, extra), "x");
  const dir = join(root, "bundle");
  mkdirSync(dir);
  const archive = join(dir, macosArm64ArchiveName(version));
  spawnSync("tar", ["-czf", archive, "-C", source, topName], { env: { ...process.env, COPYFILE_DISABLE: "1" } });
  writeFileSync(join(dir, macosArm64DmgName(version)), "dmg bytes");
  const descriptor = describeMacosArm64Release({
    version, revision: REVISION,
    archive: { name: macosArm64ArchiveName(version), bytes: readFileSync(archive) },
    dmg: { name: macosArm64DmgName(version), bytes: readFileSync(join(dir, macosArm64DmgName(version))) },
  });
  writeFileSync(join(dir, macosArm64DescriptorName), JSON.stringify(descriptor));
  return { root, dir, archive, descriptor };
}

// CV-018.DS-002.TS-2: the publisher signs bytes, so the bytes must be the ones a tag produced, in the shape the updater
// extracts, of the architecture of their lane.
describe("the arm64 release descriptor", () => {
  it("names the archive and the DMG with the architecture, as the plan says", () => {
    expect(macosArm64ArchiveName(VERSION)).toBe("Nautilus for Mirror_0.4.0-alpha.36_arm64.app.tar.gz");
    expect(macosArm64DmgName(VERSION)).toBe("Nautilus for Mirror_0.4.0-alpha.36_arm64.dmg");
    expect(macosArm64DescriptorName).toBe("macos-arm64-release.json");
  });

  it("binds digest, size, name, version, revision and architecture, and says it is not signed", () => {
    const { descriptor } = bundleFolder();
    expect(descriptor).toMatchObject({
      schemaVersion: "1.0.0", identifier: "ai.mirrormind.nautilus", architecture: "arm64",
      version: VERSION, tag: `v${VERSION}`, revision: REVISION,
      archive: { name: macosArm64ArchiveName(VERSION) }, dmg: { name: macosArm64DmgName(VERSION), bytes: 9 },
    });
    expect(descriptor.archive.sha256).toMatch(/^[0-9a-f]{64}$/);
    expect(descriptor.updaterSignature).toContain("not signed");
  });

  it("refuses to describe a short revision, a wrong name or an empty file", () => {
    const bytes = Buffer.from("x");
    const names = { archive: { name: macosArm64ArchiveName(VERSION), bytes }, dmg: { name: macosArm64DmgName(VERSION), bytes } };
    expect(() => describeMacosArm64Release({ version: VERSION, revision: "abc", ...names })).toThrow(/revision/);
    expect(() => describeMacosArm64Release({ version: VERSION, revision: REVISION, ...names, dmg: { name: "x.dmg", bytes } })).toThrow(/DMG must be named/);
    expect(() => describeMacosArm64Release({ version: VERSION, revision: REVISION, ...names, archive: { name: names.archive.name, bytes: Buffer.alloc(0) } })).toThrow(/empty/);
  });
});

describe("verifying a downloaded arm64 bundle", () => {
  it("accepts the folder the workflow leaves, reporting the app at the top of the archive", () => {
    const { dir } = bundleFolder();
    expect(verifyMacosArm64Directory({ dir, version: VERSION, revision: REVISION })).toMatchObject({ app: "Nautilus for Mirror.app" });
  });

  it("refuses another tag's revision or version", () => {
    const { dir } = bundleFolder();
    expect(() => verifyMacosArm64Directory({ dir, version: VERSION, revision: "b".repeat(40) })).toThrow(/built from/);
    expect(() => verifyMacosArm64Directory({ dir, version: "0.4.0-alpha.37", revision: REVISION })).toThrow();
  });

  it("refuses a file altered after it was described", () => {
    const { dir, descriptor } = bundleFolder();
    const dmg = join(dir, macosArm64DmgName(VERSION));
    writeFileSync(dmg, "other bytes!");
    expect(() => verifyMacosArm64Directory({ dir, version: VERSION, revision: REVISION })).toThrow(/dmg/);
    expect(() => verifyMacosArm64Release({
      descriptor, version: VERSION, revision: REVISION,
      archive: { name: macosArm64ArchiveName(VERSION), bytes: readFileSync(join(dir, macosArm64ArchiveName(VERSION))) },
      dmg: { name: macosArm64DmgName(VERSION), bytes: Buffer.from("other bytes!") },
    })).toThrow(/describes/);
  });

  it("refuses a descriptor of another architecture", () => {
    const { dir, descriptor } = bundleFolder();
    writeFileSync(join(dir, macosArm64DescriptorName), JSON.stringify({ ...descriptor, architecture: "x64" }));
    expect(() => verifyMacosArm64Directory({ dir, version: VERSION, revision: REVISION })).toThrow(/x64, not arm64/);
  });

  it("refuses an archive whose app is of the other architecture, even when the descriptor agrees with it", () => {
    const { dir } = bundleFolder({ cpu: X86_64 });
    expect(() => verifyMacosArm64Directory({ dir, version: VERSION, revision: REVISION })).toThrow(/x64 code/);
  });

  it("refuses an archive that does not hold one app at its top, or holds files the app does not own", () => {
    expect(() => assertArchiveShape(bundleFolder({ topName: "Nautilus for Mirror" }).archive)).toThrow(/\.app at its top/);
    expect(() => assertArchiveShape(bundleFolder({ extra: ".DS_Store" }).archive)).toThrow(/does not own/);
    expect(assertArchiveShape(bundleFolder().archive)).toBe("Nautilus for Mirror.app");
  });

  // `tar -t` on Windows ends each line with a carriage return, which must not hide a file the app does not own.
  it("reads the members of an archive listing the same with LF or CRLF line ends", () => {
    const listing = ["Nautilus for Mirror.app/", "Nautilus for Mirror.app/Contents/", "Nautilus for Mirror.app/Contents/MacOS/mirror_desktop"];
    expect(assertArchiveMembers(listing.join("\n"))).toBe("Nautilus for Mirror.app");
    expect(assertArchiveMembers(listing.join("\r\n"))).toBe("Nautilus for Mirror.app");
    expect(() => assertArchiveMembers([...listing, "Nautilus for Mirror.app/.DS_Store"].join("\r\n"))).toThrow(/does not own/);
    expect(() => assertArchiveMembers([...listing, "Nautilus for Mirror.app/Contents/._mirror_desktop"].join("\r\n"))).toThrow(/does not own/);
    expect(() => assertArchiveMembers([...listing, "Other.app/x"].join("\r\n"))).toThrow(/one \.app at its top/);
  });

  it("is reachable from the command line and stops with a non-zero status on a mismatch", () => {
    const { dir } = bundleFolder();
    const run = (revision) => spawnSync("node", ["scripts/macos_arm64_release.mjs", "verify", "--dir", dir, "--version", VERSION, "--revision", revision], { encoding: "utf8", env: { PATH: process.env.PATH } });
    expect(run(REVISION).status).toBe(0);
    const refused = run("c".repeat(40));
    expect(refused.status).toBe(1);
    expect(refused.stderr).toContain("BLOCKED");
  });

  // The route that signs and publishes lives in the same file since DS-003, and runs only on the publisher's machine. What
  // CI runs, `describe` and `verify`, reads and checks and holds no key.
  it("holds no key, signs nothing and publishes nothing in what CI and the publisher's check run", () => {
    const source = readFileSync("scripts/macos_arm64_release.mjs", "utf8");
    const part = (from, to) => source.slice(source.indexOf(from), source.indexOf(to));
    const checked = [
      part("export function assertArchiveShape", "// ---- CV-018.DS-003"),
    ].join("\n");
    expect(checked.length).toBeGreaterThan(1000);
    expect(checked).not.toMatch(/TAURI_SIGNING|codesign|\bssh\b|\bscp\b|updater\.key|signer/);
  });
});
