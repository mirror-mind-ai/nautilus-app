#!/usr/bin/env node
// The bytes of an arm64 macOS release (CV-018.DS-002): the updater archive and the DMG that the arm64 runner built from
// a tag, bound to that tag and revision by a descriptor, and checked before the publisher signs anything.
//
//   describe --archive <file> --dmg <file> --revision <sha> --out <dir>    (CI) writes the descriptor
//   verify   --dir <dir> --revision <sha> [--version <v>]                  (publisher) refuses what does not match
//
// Neither command signs, publishes, opens the app or reads a key. The archive's executables are read, never run.
import { createHash } from "node:crypto";
import { existsSync, mkdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { basename, dirname, resolve } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { spawnSync } from "node:child_process";
import process from "node:process";
import { parseSemver, releaseVersionAt } from "./release_candidate.mjs";
import { CURRENT_RELEASE_LINE } from "./release_line.mjs";
import { architectureLanes, assertArchiveArchitecture, defaultBaseUrl, manifestFor, manifestPaths, updaterArtifactName, updaterArtifactUrl, webRootForBaseUrl } from "./private_update_publish.mjs";
import { releaseNotesUrl, releaseReadingFromSource } from "./release_notes.mjs";
import { assertBaseUrlAgreement, compareReleaseVersions, evidenceSlug, verifyPublishedLane } from "./release_deploy.mjs";
import { verifyUpdaterSignature } from "./windows_release.mjs";
import { assertReleaseLine, releaseLineFor } from "./release_line.mjs";

const repositoryRoot = resolve(dirname(fileURLToPath(import.meta.url)), "..");

export const macosArm64DescriptorName = "macos-arm64-release.json";
export const macosArm64Workflow = "macos-arm64-release.yml";
export const macosArm64Artifact = "nautilus-macos-arm64-bundle";
// Published beside the download, in the format `sha256sum` reads, and on the GitHub release.
export const macosArm64ChecksumsName = "SHA256SUMS-macos-arm64.txt";

const root = (baseUrl) => String(baseUrl).replace(/\/+$/, "");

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
  return assertArchiveMembers(listing.stdout);
}

/// The listing is read with either line end: `tar -t` on Windows ends every line with a carriage return, which would
/// otherwise stick to a name and hide a file the app does not own.
export function assertArchiveMembers(listing) {
  const members = listing.split(/\r?\n/).filter(Boolean).map((member) => member.replace(/^\.\//, ""));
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

// ---- CV-018.DS-003: what the arm64 publication writes. Every name carries the architecture, because the x64 download
// and its `latest.json` are read by the site and the Windows ones by `get.ps1`, and nothing here may overwrite them.

export function latestMacosArm64DmgUrl(baseUrl = defaultBaseUrl) {
  return `${root(baseUrl)}/downloads/macos/${CURRENT_RELEASE_LINE.macosArm64DownloadAlias}`;
}

export function latestMacosArm64DownloadManifestUrl(baseUrl = defaultBaseUrl) {
  return `${root(baseUrl)}/downloads/macos/latest-arm64.json`;
}

export function latestMacosArm64ChecksumsUrl(baseUrl = defaultBaseUrl) {
  return `${root(baseUrl)}/downloads/macos/${macosArm64ChecksumsName}`;
}

/// GitHub replaces the spaces of an asset's name with periods. The DMG is uploaded already renamed, so the name in the
/// release's checksums is the asset's name by construction.
export function githubMacosArm64DmgAsset(version) {
  return macosArm64DmgName(version).replace(/ /g, ".");
}

export function macosArm64ManifestPaths({ currentVersions }) {
  return manifestPaths({ targets: architectureLanes.arm64, currentVersions });
}

export function macosArm64Checksums({ name, sha256: digest }) {
  if (!/^[0-9a-f]{64}$/.test(digest ?? "")) throw new Error("A checksum line requires a real SHA-256 digest.");
  return `${digest}  ${name}\n`;
}

/// The apps an arm64 publication must answer are the ones that exist: the releases of this line that carried an arm64
/// DMG, and this release. The x64 route retains every earlier tag; arm64 has no apps before its first release.
/// `releases` is `[{ tag, assets: [names] }]`, as GitHub lists them.
export function retainedMacosArm64Versions({ version, releases }) {
  const releaseVersion = parseSemver(version);
  const line = releaseLineFor(releaseVersion);
  const earlier = releases
    .filter((release) => {
      const candidate = String(release.tag).replace(/^v/, "");
      try {
        parseSemver(candidate);
        return releaseLineFor(candidate) === line
          && compareReleaseVersions(candidate, releaseVersion) < 0
          && (release.assets ?? []).includes(githubMacosArm64DmgAsset(candidate));
      } catch {
        return false;
      }
    })
    .map((release) => String(release.tag).replace(/^v/, ""))
    .sort(compareReleaseVersions);
  return [...earlier, releaseVersion];
}

export function stageMacosArm64Publication({ version, currentVersions, archive, dmg, signature, baseUrl = defaultBaseUrl, stageDir, releaseNote, pubDate }) {
  const releaseVersion = parseSemver(version);
  const archiveName = macosArm64ArchiveName(releaseVersion);
  const dmgName = macosArm64DmgName(releaseVersion);
  if (basename(archive) !== archiveName) throw new Error(`The archive must be named ${archiveName}, not ${basename(archive)}.`);
  if (basename(dmg) !== dmgName) throw new Error(`The DMG must be named ${dmgName}, not ${basename(dmg)}.`);
  const archiveBytes = readFileSync(archive);
  const dmgBytes = readFileSync(dmg);
  const signatureText = readFileSync(signature, "utf8").trim();
  const noteSource = readFileSync(releaseNote ?? resolve(repositoryRoot, "docs", "releases", `v${releaseVersion}.md`), "utf8");
  const releaseReading = releaseReadingFromSource({ version: releaseVersion, source: noteSource, baseUrl: `${root(baseUrl)}/releases` });
  const manifest = manifestFor({ version: releaseVersion, signature: signatureText, baseUrl, pubDate, releaseReading, architecture: "arm64" });
  const paths = macosArm64ManifestPaths({ currentVersions });

  rmSync(stageDir, { recursive: true, force: true });
  const artifactsDir = resolve(stageDir, "artifacts");
  const downloadsDir = resolve(stageDir, "downloads", "macos");
  const githubDir = resolve(stageDir, "github");
  for (const directory of [artifactsDir, downloadsDir, githubDir]) mkdirSync(directory, { recursive: true });
  writeFileSync(resolve(artifactsDir, archiveName), archiveBytes);
  writeFileSync(resolve(artifactsDir, `${archiveName}.sig`), `${signatureText}\n`);
  writeFileSync(resolve(artifactsDir, dmgName), dmgBytes);
  const dmgDigest = sha256(dmgBytes);
  writeFileSync(resolve(downloadsDir, CURRENT_RELEASE_LINE.macosArm64DownloadAlias), dmgBytes);
  writeFileSync(resolve(downloadsDir, macosArm64ChecksumsName), macosArm64Checksums({ name: CURRENT_RELEASE_LINE.macosArm64DownloadAlias, sha256: dmgDigest }));
  writeFileSync(resolve(downloadsDir, "latest-arm64.json"), `${JSON.stringify({
    version: releaseVersion,
    dmg: latestMacosArm64DmgUrl(baseUrl),
    artifact: `${root(baseUrl)}/artifacts/${encodeURIComponent(dmgName)}`,
    sha256: dmgDigest,
    bytes: dmgBytes.length,
    releaseNotes: releaseNotesUrl(`v${releaseVersion}`, `${root(baseUrl)}/releases`),
  }, null, 2)}\n`);
  writeFileSync(resolve(githubDir, githubMacosArm64DmgAsset(releaseVersion)), dmgBytes);
  writeFileSync(resolve(githubDir, macosArm64ChecksumsName), macosArm64Checksums({ name: githubMacosArm64DmgAsset(releaseVersion), sha256: dmgDigest }));
  const manifestSource = `${JSON.stringify(manifest, null, 2)}\n`;
  for (const path of paths) {
    const destination = resolve(stageDir, "manifests", path);
    mkdirSync(dirname(destination), { recursive: true });
    writeFileSync(destination, manifestSource);
  }
  return {
    version: releaseVersion,
    baseUrl: root(baseUrl),
    stageDir,
    archiveName,
    dmgName,
    archiveUrl: `${root(baseUrl)}/artifacts/${encodeURIComponent(archiveName)}`,
    latestDmgUrl: latestMacosArm64DmgUrl(baseUrl),
    githubAssets: [resolve(githubDir, githubMacosArm64DmgAsset(releaseVersion)), resolve(githubDir, macosArm64ChecksumsName)],
    manifestPaths: paths,
    webRoot: webRootForBaseUrl(baseUrl),
  };
}

function shellQuote(value) {
  return `'${String(value).replace(/'/g, `'"'"'`)}'`;
}

/// The host, folder scheme and permissions of the other routes. The files go first and the manifests last: until they
/// land, no installed application is told of an archive that is not there yet. Only what was staged is copied, so no
/// file of the x64 or Windows publications is touched.
export function macosArm64PublicationCommands({ stageDir, sshHost = "szen-vps", webRoot = webRootForBaseUrl(defaultBaseUrl), manifestPaths: paths }) {
  const remoteDirs = ["artifacts", "downloads/macos", ...paths.map((path) => dirname(path))].map((path) => `${webRoot}/${path}`);
  return [
    ["ssh", [sshHost, `set -e; sudo mkdir -p ${remoteDirs.map(shellQuote).join(" ")}; sudo chown -R $USER:$USER ${shellQuote(webRoot)}`]],
    ["bash", ["-lc", `scp ${shellQuote(resolve(stageDir, "artifacts"))}/* ${shellQuote(`${sshHost}:${webRoot}/artifacts/`)}`]],
    ["bash", ["-lc", `scp ${shellQuote(resolve(stageDir, "downloads", "macos"))}/* ${shellQuote(`${sshHost}:${webRoot}/downloads/macos/`)}`]],
    ...paths.map((path) => ["scp", [resolve(stageDir, "manifests", path), `${sshHost}:${webRoot}/${path}`]]),
    ["ssh", [sshHost, `set -e; sudo find ${shellQuote(webRoot)} -type d -exec chmod 755 {} +; sudo find ${shellQuote(webRoot)} -type f -exec chmod 644 {} +`]],
  ];
}

async function defaultFetchJson(url) {
  const response = await fetch(url, { headers: { "cache-control": "no-cache" } });
  if (!response.ok) throw new Error(`HTTP ${response.status}`);
  return response.json();
}

async function defaultFetchBinary(url) {
  const response = await fetch(url, { headers: { "cache-control": "no-cache" } });
  if (!response.ok) throw new Error(`HTTP ${response.status}`);
  return Buffer.from(await response.arrayBuffer());
}

/// Blocking, like the other routes: every URL an arm64 app polls or a person downloads must serve this release, with the
/// confirmed signature and the confirmed bytes. It fetches the arm64 lane and the arm64 download and nothing of x64.
export async function verifyPublishedMacosArm64({
  baseUrl, version, retainedVersions, expectedArchiveSha256, expectedDmgSha256, expectedSignature,
  fetchJson = defaultFetchJson, fetchBinary = defaultFetchBinary,
}) {
  const releaseVersion = parseSemver(version);
  for (const [label, digest] of [["archive", expectedArchiveSha256], ["DMG", expectedDmgSha256]]) {
    if (!/^[0-9a-f]{64}$/.test(digest ?? "")) throw new Error(`Post-publication verification requires the confirmed ${label} digest.`);
  }
  if (!expectedSignature?.trim()) throw new Error("Post-publication verification requires the confirmed updater signature.");
  const failures = [];
  let checks = [];
  try {
    ({ checks } = await verifyPublishedLane({ baseUrl, version: releaseVersion, architecture: "arm64", retainedVersions, expectedSignature, fetchJson }));
  } catch (error) {
    failures.push(error instanceof Error ? error.message : String(error));
  }
  const served = async (url, expected) => {
    try {
      const bytes = await fetchBinary(url);
      const digest = sha256(bytes);
      if (digest !== expected) failures.push(`${url} serves ${digest} instead of the confirmed ${expected}.`);
      return { url, sha256: digest, bytes: bytes.length };
    } catch (error) {
      failures.push(`${url} is unreachable: ${error instanceof Error ? error.message : String(error)}`);
      return { url };
    }
  };
  const archive = await served(updaterArtifactUrl(releaseVersion, baseUrl, "arm64"), expectedArchiveSha256);
  const aliasUrl = latestMacosArm64DownloadManifestUrl(baseUrl);
  let alias;
  try {
    alias = await fetchJson(aliasUrl);
    if (alias?.version !== releaseVersion) failures.push(`${aliasUrl} announces ${alias?.version ?? "no version"} instead of ${releaseVersion}.`);
    if (alias?.dmg !== latestMacosArm64DmgUrl(baseUrl)) failures.push(`${aliasUrl} points at ${alias?.dmg ?? "nothing"} instead of ${latestMacosArm64DmgUrl(baseUrl)}.`);
    if (alias?.sha256 !== expectedDmgSha256) failures.push(`${aliasUrl} announces ${alias?.sha256 ?? "no digest"} instead of the confirmed ${expectedDmgSha256}.`);
  } catch (error) {
    failures.push(`${aliasUrl} is unreachable: ${error instanceof Error ? error.message : String(error)}`);
  }
  const download = await served(latestMacosArm64DmgUrl(baseUrl), expectedDmgSha256);
  const checksumsUrl = latestMacosArm64ChecksumsUrl(baseUrl);
  const expectedChecksums = macosArm64Checksums({ name: CURRENT_RELEASE_LINE.macosArm64DownloadAlias, sha256: expectedDmgSha256 });
  try {
    if ((await fetchBinary(checksumsUrl)).toString("utf8").trim() !== expectedChecksums.trim()) {
      failures.push(`${checksumsUrl} does not name ${CURRENT_RELEASE_LINE.macosArm64DownloadAlias} with the confirmed digest (checksums).`);
    }
  } catch (error) {
    failures.push(`${checksumsUrl} is unreachable: ${error instanceof Error ? error.message : String(error)}`);
  }
  if (failures.length > 0) throw new Error(`Post-publication verification of the arm64 publication failed:\n${failures.join("\n")}`);
  return { status: "verified", checks, archive, download: { ...download, manifestUrl: aliasUrl, version: alias.version, checksumsUrl } };
}

// ---- CV-018.DS-003: the route, run on the publisher's machine after the macOS x64 route has published the tag.
//
//   plan                 dry run: what would be published, and nothing is read or written
//   prepare              fetch the workflow's bundle, verify it, sign the archive, check the signature, stage, confirm
//   publish [--yes]      GitHub release assets, the host, blocking verification, evidence; without --yes it only shows
//   reset                forget the prepared state for this version
//
// The outside world (git, gh, the signer, the host, the clock) comes in as `deps`, so the route is tested with fakes and
// the real ones are built only at the command line. The updater key is read by `deps.sign` alone and never held here.

export function macosArm64Context({ version, baseUrl = defaultBaseUrl, pubkey, work, evidenceDir, tags, releases }) {
  const releaseVersion = parseSemver(version);
  const retainedVersions = retainedMacosArm64Versions({ version: releaseVersion, releases });
  return {
    version: releaseVersion,
    tag: `v${releaseVersion}`,
    baseUrl: root(baseUrl),
    tags,
    releases,
    retainedVersions,
    pubkey,
    paths: macosArm64ManifestPaths({ currentVersions: retainedVersions }),
    work,
    evidenceDir,
  };
}

export function planMacosArm64Release(ctx) {
  return [
    "Nautilus macOS arm64 release plan (dry run: nothing is written or published)",
    `Version: ${ctx.version}`,
    `Tag: ${ctx.tag}, which the macOS x64 route must have published first`,
    `Archive: ${macosArm64ArchiveName(ctx.version)}, DMG: ${macosArm64DmgName(ctx.version)}, built by ${macosArm64Workflow} on the tag`,
    `Publication base URL (derived from the application updater endpoint): ${ctx.baseUrl}`,
    `Retained arm64 versions (releases that carry an arm64 DMG, then this one): ${ctx.retainedVersions.join(", ")}`,
    `Manifest paths: ${ctx.paths.join(", ")}`,
    `Stable arm64 download: ${latestMacosArm64DmgUrl(ctx.baseUrl)}`,
    "Route: prepare (fetch the bundle, verify it against the tag, sign here, check the signature, stage) then one confirmation, then publish --yes (GitHub release assets, the host, blocking verification, evidence).",
  ].join("\n");
}

/// The workflow run that built this revision's bundle. A run still going, or one that failed, stops the route with what to
/// do next instead of signing something else.
export function selectMacosArm64Run(runs, revision) {
  const ofRevision = runs.filter((candidate) => candidate.headSha === revision);
  const passed = ofRevision.find((candidate) => candidate.status === "completed" && candidate.conclusion === "success");
  if (passed) return passed;
  const running = ofRevision.find((candidate) => candidate.status !== "completed");
  if (running) throw new Error(`The arm64 release workflow is still running for ${revision}: ${running.url}. Run prepare again when it has finished.`);
  if (ofRevision.length > 0) throw new Error(`The arm64 release workflow did not succeed for ${revision}: ${ofRevision[0].url}. Nothing was signed.`);
  throw new Error(`No arm64 release workflow run exists for ${revision}. It starts when the tag is pushed; it can also be started by hand: gh workflow run ${macosArm64Workflow} --ref <tag>.`);
}

function actionsFor(ctx) {
  return [
    `add ${githubMacosArm64DmgAsset(ctx.version)} and ${macosArm64ChecksumsName} to the GitHub release ${ctx.tag}`,
    `publish the arm64 archive, its signature, the DMG, the stable arm64 download with its checksums and the manifests of ${architectureLanes.arm64.join(", ")} to ${ctx.baseUrl}, the manifests last`,
    "verify every polled arm64 manifest URL and the served archive and DMG bytes (blocking)",
    "emit and commit publication evidence",
  ];
}

function loadState(ctx) {
  const path = resolve(ctx.work, "state.json");
  return existsSync(path) ? JSON.parse(readFileSync(path, "utf8")) : { version: ctx.version, stages: {} };
}

function saveState(ctx, state) {
  mkdirSync(ctx.work, { recursive: true });
  writeFileSync(resolve(ctx.work, "state.json"), `${JSON.stringify(state, null, 2)}\n`);
}

async function runStage(ctx, state, name, execute) {
  if (state.stages[name]?.status === "done") return state.stages[name].detail;
  const detail = (await execute()) ?? null;
  state.stages[name] = { status: "done", completedAt: new Date().toISOString(), detail };
  saveState(ctx, state);
  return detail;
}

export function renderMacosArm64Confirmation(payload) {
  return [
    "Nautilus macOS arm64 release: PREPARED, one confirmation required",
    `Version: ${payload.version}`,
    `Tag: ${payload.tag} at ${payload.revision}`,
    `Built by: ${payload.workflowRun.url}`,
    `Archive: ${payload.archive.name}  sha256=${payload.archive.sha256}  ${payload.archive.bytes} bytes`,
    `DMG: ${payload.dmg.name}  sha256=${payload.dmg.sha256}  ${payload.dmg.bytes} bytes`,
    `Updater signature: made here, verified against the application's public key ${payload.signature.keyId}`,
    `Publication base URL (derived from the application updater endpoint): ${payload.baseUrl}`,
    `Manifest paths: ${payload.manifestPaths.join(", ")}`,
    `Evidence will be committed on branch ${payload.evidence.branch}, from ${payload.evidence.head}, and pushed`,
    "On confirmation, without further questions:",
    ...payload.actions.map((action) => `  - ${action}`),
  ].join("\n");
}

export async function prepareMacosArm64Release(ctx, deps) {
  if (!ctx.tags.includes(ctx.tag)) {
    throw new Error(`Tag ${ctx.tag} does not exist. Publish the macOS x64 release first (release:deploy publish); the arm64 bundle is built from the tag.`);
  }
  const revision = deps.capture("git", ["rev-parse", `${ctx.tag}^{commit}`]);
  const state = loadState(ctx);
  if (state.revision && state.revision !== revision) throw new Error(`Prepared state is for ${state.revision}, but ${ctx.tag} is at ${revision}. Run reset first.`);
  state.revision = revision;

  const workflowRun = await runStage(ctx, state, "workflow-run", () => {
    const runs = JSON.parse(deps.capture("gh", ["run", "list", "--workflow", macosArm64Workflow, "--commit", revision, "--json", "databaseId,status,conclusion,headSha,url,event"]));
    const selected = selectMacosArm64Run(runs, revision);
    return { id: selected.databaseId, url: selected.url, event: selected.event };
  });
  const downloadDir = resolve(ctx.work, "ci");
  const bundle = await runStage(ctx, state, "bundle", () => {
    rmSync(downloadDir, { recursive: true, force: true });
    deps.run("gh", ["run", "download", String(workflowRun.id), "--name", macosArm64Artifact, "--dir", downloadDir]);
    const report = verifyMacosArm64Directory({ dir: downloadDir, version: ctx.version, revision });
    return { archive: report.archive, dmg: report.dmg, app: report.app };
  });
  const archivePath = resolve(downloadDir, bundle.archive.name);
  const signature = await runStage(ctx, state, "signature", () => {
    const value = String(deps.sign(archivePath)).trim();
    const verified = deps.verifySignature({ data: readFileSync(archivePath), signature: value, pubkey: ctx.pubkey });
    return { keyId: verified.keyId, value };
  });
  await runStage(ctx, state, "stage", () => {
    writeFileSync(`${archivePath}.sig`, `${signature.value}\n`);
    const staged = stageMacosArm64Publication({
      version: ctx.version, currentVersions: ctx.retainedVersions,
      archive: archivePath, dmg: resolve(downloadDir, bundle.dmg.name), signature: `${archivePath}.sig`,
      baseUrl: ctx.baseUrl, stageDir: resolve(ctx.work, "stage"), releaseNote: ctx.releaseNote,
    });
    return { stageDir: staged.stageDir, manifestPaths: staged.manifestPaths };
  });
  const evidence = await runStage(ctx, state, "evidence-target", () => ({
    branch: deps.capture("git", ["rev-parse", "--abbrev-ref", "HEAD"]),
    head: deps.capture("git", ["rev-parse", "HEAD"]),
  }));
  state.confirmation = {
    decision: "publish-macos-arm64-release",
    version: ctx.version, tag: ctx.tag, revision,
    baseUrl: ctx.baseUrl,
    workflowRun: { ...workflowRun },
    archive: { ...bundle.archive },
    dmg: { ...bundle.dmg },
    signature: { ...signature },
    manifestPaths: [...ctx.paths],
    evidence,
    actions: actionsFor(ctx),
  };
  saveState(ctx, state);
  return state.confirmation;
}

export function renderMacosArm64PublicationEvidence({ version, tag, revision, date, baseUrl, workflowRun, archive, dmg, signature, verification, githubReleaseUrl }) {
  return [
    `# macOS arm64 Release Publication: v${version}`,
    "",
    `**Release:** \`${tag}\``,
    `**Date:** ${date}`,
    `**Tag target:** \`${revision}\``,
    `**Publication base URL (derived):** \`${baseUrl}\``,
    `**GitHub release:** ${githubReleaseUrl}`,
    "",
    "Generated by `scripts/macos_arm64_release.mjs` from the data the route actually used.",
    "",
    "## Bundle",
    "",
    `- Built by ${workflowRun.url} from the tag's revision, without the updater key.`,
    `- \`${archive.name}\`, ${archive.bytes} bytes, SHA-256 \`${archive.sha256}\`.`,
    `- \`${dmg.name}\`, ${dmg.bytes} bytes, SHA-256 \`${dmg.sha256}\`.`,
    `- Updater signature made on the publisher's machine and verified against the application's public key \`${signature.keyId}\` before publication.`,
    "- Sealed ad hoc only: not notarized, so Gatekeeper warns on a downloaded copy. No voice component yet.",
    "",
    "## Post-Publication Verification",
    "",
    "Every URL below is exactly what an installed arm64 application polls. Each served the released version, the confirmed signature and the arm64 archive's address; any failure would have blocked the route.",
    "",
    "| Polled URL | Served version |",
    "|------------|----------------|",
    ...verification.checks.map((check) => `| \`${check.url}\` | \`${check.version}\` |`),
    "",
    "## Served Bytes",
    "",
    `- Update archive \`${verification.archive.url}\`: \`${verification.archive.sha256}\`, ${verification.archive.bytes} bytes`,
    `- Announced by \`${verification.download.manifestUrl}\`: \`${verification.download.version}\``,
    `- Site download \`${verification.download.url}\`: \`${verification.download.sha256}\`, ${verification.download.bytes} bytes`,
    `- \`${verification.download.checksumsUrl}\` names that download with that digest`,
    "",
    "## Boundary",
    "",
    "The updater key signed on this machine and was not given to CI. The x64 and Windows publications were not touched. No Mirror data or app data was mutated.",
    "",
  ].join("\n");
}

export async function publishMacosArm64Release(ctx, deps, { yes = false } = {}) {
  const state = loadState(ctx);
  if (!state.confirmation) throw new Error("No prepared confirmation exists for this version. Run prepare first.");
  const confirmation = state.confirmation;
  if (!yes) return { published: false, confirmation, text: `${renderMacosArm64Confirmation(confirmation)}\n\nDry run: pass --yes after confirmation to execute the publication route.` };

  const stageDir = resolve(ctx.work, "stage");
  const staged = readFileSync(resolve(stageDir, "artifacts", confirmation.archive.name));
  if (sha256(staged) !== confirmation.archive.sha256) throw new Error("The staged archive is not the confirmed one. Run reset, then prepare again.");

  const githubReleaseUrl = await runStage(ctx, state, "github-release-assets", () => {
    deps.run("gh", ["release", "upload", ctx.tag, resolve(stageDir, "github", githubMacosArm64DmgAsset(ctx.version)), resolve(stageDir, "github", macosArm64ChecksumsName), "--clobber"]);
    return deps.capture("gh", ["release", "view", ctx.tag, "--json", "url", "-q", ".url"]);
  });
  await runStage(ctx, state, "endpoint-publish", () => {
    for (const [command, args] of macosArm64PublicationCommands({ stageDir, sshHost: deps.sshHost, webRoot: webRootForBaseUrl(ctx.baseUrl), manifestPaths: confirmation.manifestPaths })) deps.run(command, args);
    return { manifestPaths: confirmation.manifestPaths };
  });
  const verification = await runStage(ctx, state, "verify-endpoints", () => verifyPublishedMacosArm64({
    baseUrl: ctx.baseUrl, version: ctx.version, retainedVersions: ctx.retainedVersions,
    expectedArchiveSha256: confirmation.archive.sha256, expectedDmgSha256: confirmation.dmg.sha256, expectedSignature: confirmation.signature.value,
    fetchJson: deps.fetchJson, fetchBinary: deps.fetchBinary,
  }));
  const evidencePath = await runStage(ctx, state, "publication-evidence", () => {
    const date = deps.today();
    const path = resolve(ctx.evidenceDir, `${evidenceSlug(ctx.version)}-macos-arm64-publication-${date}.md`);
    writeFileSync(path, renderMacosArm64PublicationEvidence({
      version: ctx.version, tag: ctx.tag, revision: confirmation.revision, date, baseUrl: ctx.baseUrl,
      workflowRun: confirmation.workflowRun, archive: confirmation.archive, dmg: confirmation.dmg, signature: confirmation.signature, verification, githubReleaseUrl,
    }));
    deps.commitEvidence(path);
    return path;
  });
  return { published: true, confirmation, githubReleaseUrl, verification, evidencePath };
}

const defaultSigningKey = `${process.env.HOME}/.mirror-desktop-updater/alpha/updater.key`;
const valueOptions = ["--archive", "--dmg", "--revision", "--out", "--dir", "--version", "--base-url", "--ssh-host", "--signing-key"];
const flagOptions = ["--yes", "--json"];

function parseArguments(argv) {
  const [command, ...rest] = argv;
  const options = { command };
  for (let index = 0; index < rest.length; index += 1) {
    const name = rest[index];
    if (flagOptions.includes(name)) options[name.slice(2)] = true;
    else if (valueOptions.includes(name) && rest[index + 1]) {
      options[name.slice(2).replace(/-([a-z])/g, (_, letter) => letter.toUpperCase())] = rest[index + 1];
      index += 1;
    } else throw new Error(`Unsupported or incomplete argument ${name}.`);
  }
  return options;
}

function runCommand(command, args, { capture = false } = {}) {
  const result = spawnSync(command, args, { cwd: repositoryRoot, encoding: "utf8", stdio: capture ? "pipe" : "inherit" });
  if (result.error || result.status !== 0) {
    throw new Error(`${command} ${args.join(" ")} failed${result.stderr ? `: ${String(result.stderr).trim()}` : ""}`);
  }
  return typeof result.stdout === "string" ? result.stdout.trim() : "";
}

/// The real world the route runs against. The key is read here, inside `sign`, and nowhere else.
function realDeps(options) {
  const signingKey = options.signingKey ?? process.env.MIRROR_DESKTOP_UPDATER_SIGNING_KEY ?? defaultSigningKey;
  return {
    capture: (command, args) => runCommand(command, args, { capture: true }),
    run: (command, args) => { runCommand(command, args); },
    sshHost: options.sshHost ?? "szen-vps",
    sign(archivePath) {
      if (!existsSync(signingKey)) throw new Error(`The updater signing key is unavailable at ${signingKey}.`);
      rmSync(`${archivePath}.sig`, { force: true });
      const result = spawnSync(process.execPath, [resolve(repositoryRoot, "node_modules", "@tauri-apps", "cli", "tauri.js"), "signer", "sign", archivePath], {
        cwd: repositoryRoot, encoding: "utf8", stdio: "pipe",
        env: { ...process.env, TAURI_SIGNING_PRIVATE_KEY: readFileSync(signingKey, "utf8"), TAURI_SIGNING_PRIVATE_KEY_PASSWORD: "" },
      });
      if (result.error || result.status !== 0) throw new Error("Signing the archive failed.");
      return readFileSync(`${archivePath}.sig`, "utf8");
    },
    verifySignature: verifyUpdaterSignature,
    fetchJson: defaultFetchJson,
    fetchBinary: defaultFetchBinary,
    commitEvidence(path) {
      runCommand("git", ["add", path]);
      runCommand("git", ["commit", "-m", `Record the macOS arm64 publication evidence of ${CURRENT_RELEASE_LINE.productName} ${basename(path)}`]);
      runCommand("git", ["push", "origin", "HEAD"]);
    },
    today: () => new Date().toISOString().slice(0, 10),
  };
}

function realContext(options, deps) {
  const version = options.version ?? releaseVersionAt(repositoryRoot);
  const baseUrl = assertBaseUrlAgreement(defaultBaseUrl, options.baseUrl);
  const tauriConfig = JSON.parse(readFileSync(resolve(repositoryRoot, "src-tauri", "tauri.conf.json"), "utf8"));
  assertReleaseLine({ version, baseUrl, identifier: tauriConfig.identifier, productName: tauriConfig.productName });
  const tags = deps.capture("git", ["tag", "--list", "v*"]).split("\n").filter(Boolean);
  const releases = deps.capture("gh", ["api", "repos/{owner}/{repo}/releases", "--paginate", "--jq", ".[] | {tag: .tag_name, assets: [.assets[].name]}"])
    .split("\n").filter(Boolean).map((line) => JSON.parse(line));
  const updaterConfig = JSON.parse(readFileSync(resolve(repositoryRoot, CURRENT_RELEASE_LINE.updaterConfig), "utf8"));
  return macosArm64Context({
    version, baseUrl, pubkey: updaterConfig.plugins.updater.pubkey, tags, releases,
    work: resolve(repositoryRoot, ".tmp", "macos-arm64-release", `v${parseSemver(version)}`),
    evidenceDir: resolve(repositoryRoot, "docs", "update"),
  });
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const fail = (error) => {
    console.error(`Nautilus macOS arm64 release: BLOCKED\n${error.message}`);
    process.exit(1);
  };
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
    } else if (["plan", "prepare", "publish", "reset"].includes(options.command)) {
      const deps = realDeps(options);
      const ctx = realContext(options, deps);
      if (options.command === "plan") console.log(planMacosArm64Release(ctx));
      else if (options.command === "reset") {
        rmSync(ctx.work, { recursive: true, force: true });
        console.log(`macOS arm64 release state reset for v${ctx.version}.`);
      } else if (options.command === "prepare") {
        const confirmation = await prepareMacosArm64Release(ctx, deps).catch(fail);
        console.log(options.json ? JSON.stringify(confirmation, null, 2) : renderMacosArm64Confirmation(confirmation));
        console.log("\nBoundary: nothing was uploaded or published. Run `publish --yes` after confirmation, from a dedicated worktree.");
      } else {
        const result = await publishMacosArm64Release(ctx, deps, { yes: options.yes === true }).catch(fail);
        if (!result.published) console.log(result.text);
        else console.log(`\nNautilus macOS arm64 release: PUBLISHED AND VERIFIED\nVersion: ${ctx.version}\nGitHub release: ${result.githubReleaseUrl}\nVerified polled URLs: ${result.verification.checks.length}\nStable download: ${result.verification.download.url}\nPublication evidence: ${result.evidencePath}`);
      }
    } else throw new Error("Usage: macos_arm64_release.mjs <describe|verify|plan|prepare|publish|reset> ...");
  } catch (error) {
    fail(error);
  }
}
