// The Linux half of a release, as far as CI goes: the AppImage and the descriptor that binds it to the
// tag it was built from. The route that signs and publishes it is DS-005's.
//
//   describe   (CI)   writes the descriptor next to a copy of the AppImage
import { execFileSync } from "node:child_process";
import { createHash } from "node:crypto";
import { copyFileSync, mkdirSync, readFileSync, statSync, writeFileSync } from "node:fs";
import { basename, dirname, resolve } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import process from "node:process";
import { parseSemver, releaseVersionAt } from "./release_candidate.mjs";
import { CURRENT_RELEASE_LINE } from "./release_line.mjs";

const repositoryRoot = resolve(dirname(fileURLToPath(import.meta.url)), "..");

export const linuxReleaseWorkflow = "linux-release.yml";
export const linuxAppImageArtifact = "nautilus-linux-x64-appimage";
export const linuxDescriptorName = "linux-release.json";

const sha256 = (bytes) => createHash("sha256").update(bytes).digest("hex");

/// The name Tauri gives the AppImage of the user channel.
export function linuxAppImageName(version) {
  return `${CURRENT_RELEASE_LINE.productName}_${parseSemver(version)}_amd64.AppImage`;
}

/// Written by the workflow next to the AppImage. It is what lets the signing machine refuse a file
/// that is not the one built from the tag being released.
export function describeLinuxAppImage({ version, revision, name, bytes }) {
  const releaseVersion = parseSemver(version);
  if (!/^[0-9a-f]{40}$/.test(revision ?? "")) throw new Error("The AppImage's source revision must be a full Git SHA.");
  if (name !== linuxAppImageName(releaseVersion)) {
    throw new Error(`The AppImage must be named ${linuxAppImageName(releaseVersion)}, not ${name}.`);
  }
  if (!bytes?.length) throw new Error("The AppImage is empty.");
  return {
    schemaVersion: "1.0.0",
    product: CURRENT_RELEASE_LINE.productName,
    identifier: CURRENT_RELEASE_LINE.identifier,
    version: releaseVersion,
    tag: `v${releaseVersion}`,
    revision,
    platform: "linux-x86_64",
    appImage: { name, bytes: bytes.length, sha256: sha256(bytes) },
    updaterSignature: "not signed: the release route signs it on the publisher's machine",
  };
}

function describe(options) {
  if (!options.appimage || !options.out) throw new Error("describe requires --appimage and --out.");
  const version = releaseVersionAt(repositoryRoot);
  const revision = options.revision ?? execFileSync("git", ["rev-parse", "HEAD"], { cwd: repositoryRoot, encoding: "utf8" }).trim();
  const appImagePath = resolve(options.appimage);
  const descriptor = describeLinuxAppImage({ version, revision, name: basename(appImagePath), bytes: readFileSync(appImagePath) });
  mkdirSync(resolve(options.out), { recursive: true });
  copyFileSync(appImagePath, resolve(options.out, descriptor.appImage.name));
  writeFileSync(resolve(options.out, linuxDescriptorName), `${JSON.stringify(descriptor, null, 2)}\n`);
  console.log(`${descriptor.appImage.name}  sha256=${descriptor.appImage.sha256}  ${statSync(appImagePath).size} bytes  revision=${revision}`);
}

function parseArguments(argv) {
  const options = { command: undefined };
  for (let index = 0; index < argv.length; index += 1) {
    const arg = argv[index];
    if (arg === "describe" && !options.command) options.command = arg;
    else if (["--appimage", "--out", "--revision"].includes(arg)) {
      const value = argv[index + 1];
      if (!value) throw new Error(`${arg} requires a value.`);
      options[arg.slice(2)] = value;
      index += 1;
    } else throw new Error(`Unsupported Linux release argument ${arg}.`);
  }
  return options;
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  try {
    const options = parseArguments(process.argv.slice(2));
    if (options.command !== "describe") throw new Error("Usage: linux_release.mjs describe --appimage <file> --out <dir> [--revision <sha>]");
    describe(options);
  } catch (error) {
    console.error(`Nautilus Linux release: BLOCKED\n${error.message}`);
    process.exit(1);
  }
}
