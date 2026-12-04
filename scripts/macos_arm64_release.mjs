#!/usr/bin/env node
// The bytes of an arm64 macOS release (CV-018.DS-002): the updater archive and the DMG that the arm64 runner built from
// a tag, bound to that tag and revision by a descriptor, and checked before the publisher signs anything.
//
//   describe --archive <file> --dmg <file> --revision <sha> --out <dir>    (CI) writes the descriptor
//   verify   --dir <dir> --revision <sha> [--version <v>]                  (publisher) refuses what does not match
//
// Neither command signs, publishes, opens the app or reads a key. The archive's executables are read, never run.
import { createHash } from "node:crypto";
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { basename, dirname, resolve } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { spawnSync } from "node:child_process";
import process from "node:process";
import { parseSemver, releaseVersionAt } from "./release_candidate.mjs";
import { CURRENT_RELEASE_LINE } from "./release_line.mjs";
import { assertArchiveArchitecture, updaterArtifactName } from "./private_update_publish.mjs";

const repositoryRoot = resolve(dirname(fileURLToPath(import.meta.url)), "..");

export const macosArm64DescriptorName = "macos-arm64-release.json";

export function macosArm64ArchiveName(version) {
  return updaterArtifactName(version, "arm64");
}

export function macosArm64DmgName(version) {
  return `${CURRENT_RELEASE_LINE.artifactName}_${parseSemver(version)}_arm64.dmg`;
}

const sha256 = (bytes) => createHash("sha256").update(bytes).digest("hex");

/// The shape the updater extracts: one `.app` directory at the top of the archive and nothing beside it. macOS `tar`
/// adds AppleDouble `._` entries unless told not to, and they would ride into the installed app.
export function assertArchiveShape(archivePath) {
  const listing = spawnSync("tar", ["-tzf", archivePath], { encoding: "utf8" });
  if (listing.status !== 0) throw new Error(`The archive ${basename(archivePath)} cannot be read: ${listing.stderr?.trim()}`);
  const members = listing.stdout.split("\n").filter(Boolean).map((member) => member.replace(/^\.\//, ""));
  const tops = new Set(members.map((member) => member.split("/")[0]));
  if (tops.size !== 1 || ![...tops][0].endsWith(".app")) {
    throw new Error(`The archive must hold one .app at its top and nothing else, not ${[...tops].join(", ") || "nothing"}.`);
  }
  const stray = members.find((member) => member.split("/").some((part) => part.startsWith("._") || part === "__MACOSX" || part === ".DS_Store"));
  if (stray) throw new Error(`The archive carries a file the app does not own: ${stray}.`);
  return [...tops][0];
}

export function describeMacosArm64Release({ version, revision, archive, dmg }) {
  const releaseVersion = parseSemver(version);
  if (!/^[0-9a-f]{40}$/.test(revision ?? "")) throw new Error("The source revision must be a full Git SHA.");
  const expected = { archive: macosArm64ArchiveName(releaseVersion), dmg: macosArm64DmgName(releaseVersion) };
  if (archive?.name !== expected.archive) throw new Error(`The archive must be named ${expected.archive}, not ${archive?.name}.`);
  if (dmg?.name !== expected.dmg) throw new Error(`The DMG must be named ${expected.dmg}, not ${dmg?.name}.`);
  if (!archive.bytes?.length || !dmg.bytes?.length) throw new Error("The archive and the DMG must not be empty.");
  return {
    schemaVersion: "1.0.0",
    product: CURRENT_RELEASE_LINE.productName,
    identifier: CURRENT_RELEASE_LINE.identifier,
    architecture: "arm64",
    version: releaseVersion,
    tag: `v${releaseVersion}`,
    revision,
    archive: { name: archive.name, bytes: archive.bytes.length, sha256: sha256(archive.bytes) },
    dmg: { name: dmg.name, bytes: dmg.bytes.length, sha256: sha256(dmg.bytes) },
    updaterSignature: "not signed: the release route signs the archive on the publisher's machine",
  };
}

export function verifyMacosArm64Release({ descriptor, version, revision, archive, dmg }) {
  const releaseVersion = parseSemver(version);
  const problems = [];
  if (descriptor?.schemaVersion !== "1.0.0") problems.push(`unknown descriptor schema ${descriptor?.schemaVersion ?? "none"}`);
  if (descriptor?.identifier !== CURRENT_RELEASE_LINE.identifier) problems.push(`built for ${descriptor?.identifier ?? "no identifier"}, not ${CURRENT_RELEASE_LINE.identifier}`);
  if (descriptor?.architecture !== "arm64") problems.push(`describes ${descriptor?.architecture ?? "no architecture"}, not arm64`);
  if (descriptor?.version !== releaseVersion) problems.push(`built as ${descriptor?.version ?? "no version"}, not ${releaseVersion}`);
  if (descriptor?.revision !== revision) problems.push(`built from ${descriptor?.revision ?? "no revision"}, not the tag's ${revision}`);
  for (const [kind, file, expectedName] of [["archive", archive, macosArm64ArchiveName(releaseVersion)], ["dmg", dmg, macosArm64DmgName(releaseVersion)]]) {
    const entry = descriptor?.[kind];
    if (entry?.name !== expectedName) problems.push(`names ${entry?.name ?? `no ${kind}`}, not ${expectedName}`);
    if (file.name !== expectedName) problems.push(`the ${kind} on disk is ${file.name}, not ${expectedName}`);
    const digest = sha256(file.bytes);
    if (entry?.sha256 !== digest) problems.push(`describes ${entry?.sha256 ?? "no digest"} for the ${kind} but the file is ${digest}`);
    if (entry?.bytes !== file.bytes.length) problems.push(`describes ${entry?.bytes ?? "no size"} bytes for the ${kind} but the file has ${file.bytes.length}`);
  }
  if (problems.length > 0) throw new Error(`The arm64 bundle is not the one built from this release:\n${problems.map((problem) => `  - ${problem}`).join("\n")}`);
  return { archive: descriptor.archive, dmg: descriptor.dmg };
}

/// What the publisher runs on a downloaded folder: the descriptor against the files and the tag, then the archive's
/// shape and the architecture of what is inside it. Returns the report; throws on the first thing that does not hold.
export function verifyMacosArm64Directory({ dir, version, revision }) {
  const releaseVersion = parseSemver(version);
  const archivePath = resolve(dir, macosArm64ArchiveName(releaseVersion));
  const dmgPath = resolve(dir, macosArm64DmgName(releaseVersion));
  const descriptor = JSON.parse(readFileSync(resolve(dir, macosArm64DescriptorName), "utf8"));
  const report = verifyMacosArm64Release({
    descriptor, version: releaseVersion, revision,
    archive: { name: basename(archivePath), bytes: readFileSync(archivePath) },
    dmg: { name: basename(dmgPath), bytes: readFileSync(dmgPath) },
  });
  const app = assertArchiveShape(archivePath);
  assertArchiveArchitecture(archivePath, "arm64");
  return { ...report, app };
}

function parseArguments(argv) {
  const [command, ...rest] = argv;
  const options = { command };
  for (let index = 0; index < rest.length; index += 2) {
    const name = rest[index];
    if (!["--archive", "--dmg", "--revision", "--out", "--dir", "--version"].includes(name) || !rest[index + 1]) throw new Error(`Unsupported or incomplete argument ${name}.`);
    options[name.slice(2)] = rest[index + 1];
  }
  return options;
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  try {
    const options = parseArguments(process.argv.slice(2));
    if (options.command === "describe") {
      const version = options.version ?? releaseVersionAt(repositoryRoot);
      const descriptor = describeMacosArm64Release({
        version, revision: options.revision,
        archive: { name: basename(options.archive), bytes: readFileSync(options.archive) },
        dmg: { name: basename(options.dmg), bytes: readFileSync(options.dmg) },
      });
      mkdirSync(resolve(options.out), { recursive: true });
      writeFileSync(resolve(options.out, macosArm64DescriptorName), `${JSON.stringify(descriptor, null, 2)}\n`);
      console.log(`Described ${descriptor.archive.name} and ${descriptor.dmg.name} for ${descriptor.tag} at ${descriptor.revision}.`);
    } else if (options.command === "verify") {
      const version = options.version ?? releaseVersionAt(repositoryRoot);
      const report = verifyMacosArm64Directory({ dir: resolve(options.dir), version, revision: options.revision });
      console.log(`Verified ${report.archive.name} (${report.app}) and ${report.dmg.name} for v${version}.`);
    } else throw new Error("Usage: macos_arm64_release.mjs <describe|verify> ...");
  } catch (error) {
    console.error(`Nautilus macOS arm64 release: BLOCKED\n${error.message}`);
    process.exit(1);
  }
}
