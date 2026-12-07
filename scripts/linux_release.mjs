// The Linux half of a release: the AppImage, the descriptor that binds it to the tag it was built from,
// and what the route publishes (names, addresses, manifests), as windows_release.mjs does for the installer.
// The stages that sign and publish are CV-016.DS-005's.
//
//   describe   (CI)   writes the descriptor next to a copy of the AppImage
import { execFileSync } from "node:child_process";
import { createHash } from "node:crypto";
import { copyFileSync, mkdirSync, readFileSync, statSync, writeFileSync } from "node:fs";
import { basename, dirname, resolve } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import process from "node:process";
import { parseSemver, releaseVersionAt } from "./release_candidate.mjs";
import { defaultBaseUrl, manifestFor, manifestPaths } from "./private_update_publish.mjs";
import { CURRENT_RELEASE_LINE } from "./release_line.mjs";

const repositoryRoot = resolve(dirname(fileURLToPath(import.meta.url)), "..");

export const linuxReleaseWorkflow = "linux-release.yml";
export const linuxAppImageArtifact = "nautilus-linux-x64-appimage";
export const linuxDescriptorName = "linux-release.json";
// `{{target}}` is `linux` in the application as built; the architecture-qualified path is published too,
// as it is for macOS and Windows.
export const linuxTargets = Object.freeze(["linux", "linux-x86_64"]);
// Published beside the AppImage wherever it can be downloaded, as the Windows route does.
export const linuxChecksumsName = "SHA256SUMS";

const root = (baseUrl) => String(baseUrl).replace(/\/+$/, "");
const sha256 = (bytes) => createHash("sha256").update(bytes).digest("hex");

/// The name Tauri gives the AppImage of the user channel.
export function linuxAppImageName(version) {
  return `${CURRENT_RELEASE_LINE.productName}_${parseSemver(version)}_amd64.AppImage`;
}

/// What an installed application downloads: the AppImage itself is the Linux updater artifact.
export function linuxAppImageUrl(version, baseUrl = defaultBaseUrl) {
  return `${root(baseUrl)}/artifacts/${encodeURIComponent(linuxAppImageName(version))}`;
}

/// The stable address a site offers to someone who does not have the application yet.
export function latestLinuxAppImageUrl(baseUrl = defaultBaseUrl) {
  return `${root(baseUrl)}/downloads/linux/${CURRENT_RELEASE_LINE.linuxDownloadAlias}`;
}

export function latestLinuxDownloadManifestUrl(baseUrl = defaultBaseUrl) {
  return `${root(baseUrl)}/downloads/linux/latest.json`;
}

export function latestLinuxChecksumsUrl(baseUrl = defaultBaseUrl) {
  return `${root(baseUrl)}/downloads/linux/${linuxChecksumsName}`;
}

/// One line in the `sha256sum` format, naming the file as it is named where the line is published.
export function linuxChecksums({ name, sha256: digest }) {
  if (!/^[0-9a-f]{64}$/.test(digest ?? "")) throw new Error("A checksum line requires a real SHA-256 digest.");
  return `${digest}  ${name}\n`;
}

/// GitHub replaces the spaces of an asset's name with periods. The AppImage is uploaded already
/// renamed, so the name in the release's SHA256SUMS is the asset's name by construction.
export function githubAppImageAssetName(version) {
  return linuxAppImageName(version).replace(/ /g, ".");
}

export function linuxManifestPaths({ currentVersions }) {
  return manifestPaths({ targets: [...linuxTargets], currentVersions });
}

export function linuxManifestFor({ version, signature, baseUrl = defaultBaseUrl, pubDate, releaseReading }) {
  return { ...manifestFor({ version, signature, baseUrl, pubDate, releaseReading }), url: linuxAppImageUrl(version, baseUrl) };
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

/// Everything the descriptor claims is read back against the tag being released, and every difference is
/// named at once, so the publisher sees the whole mismatch and signs nothing in its place.
export function verifyLinuxAppImageDescriptor({ descriptor, version, revision, bytes }) {
  const releaseVersion = parseSemver(version);
  const problems = [];
  if (descriptor?.schemaVersion !== "1.0.0") problems.push(`unknown descriptor schema ${descriptor?.schemaVersion ?? "none"}`);
  if (descriptor?.identifier !== CURRENT_RELEASE_LINE.identifier) problems.push(`built for ${descriptor?.identifier ?? "no identifier"}, not ${CURRENT_RELEASE_LINE.identifier}`);
  if (descriptor?.platform !== "linux-x86_64") problems.push(`built for ${descriptor?.platform ?? "no platform"}, not linux-x86_64`);
  if (descriptor?.version !== releaseVersion) problems.push(`built as ${descriptor?.version ?? "no version"}, not ${releaseVersion}`);
  if (descriptor?.revision !== revision) problems.push(`built from ${descriptor?.revision ?? "no revision"}, not the tag's ${revision}`);
  if (descriptor?.appImage?.name !== linuxAppImageName(releaseVersion)) problems.push(`names ${descriptor?.appImage?.name ?? "no AppImage"}, not ${linuxAppImageName(releaseVersion)}`);
  const digest = sha256(bytes);
  if (descriptor?.appImage?.sha256 !== digest) problems.push(`describes ${descriptor?.appImage?.sha256 ?? "no digest"} but the downloaded AppImage is ${digest}`);
  if (descriptor?.appImage?.bytes !== bytes.length) problems.push(`describes ${descriptor?.appImage?.bytes ?? "no size"} bytes but the downloaded AppImage has ${bytes.length}`);
  if (problems.length > 0) throw new Error(`The Linux AppImage is not the one built from this release:\n${problems.map((problem) => `  - ${problem}`).join("\n")}`);
  return { name: descriptor.appImage.name, sha256: digest, bytes: bytes.length };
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
