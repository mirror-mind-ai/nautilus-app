// The Linux half of a release: the AppImage, the descriptor that binds it to the tag it was built from,
// and what the route publishes (names, addresses, manifests), as windows_release.mjs does for the installer.
//
//   describe   (CI)          writes the descriptor next to a copy of the AppImage
//   plan                     dry run
//   prepare                  fetch from CI, check, sign, check the signature, stage, confirm
//   publish --yes            GitHub release asset, endpoint, blocking verification, evidence
//   reset                    discards the prepared state
//
// The updater key signs on the publisher's machine and never enters CI.
import { spawnSync } from "node:child_process";
import { createHash } from "node:crypto";
import { copyFileSync, existsSync, mkdirSync, readFileSync, readdirSync, rmSync, statSync, writeFileSync } from "node:fs";
import { basename, dirname, resolve } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import process from "node:process";
import { parseSemver, releaseVersionAt } from "./release_candidate.mjs";
import { releaseNotesUrl, releaseReadingFromSource } from "./release_notes.mjs";
import { assertReleaseLine, CURRENT_RELEASE_LINE } from "./release_line.mjs";
import { defaultBaseUrl, manifestFor, manifestPaths, webRootForBaseUrl } from "./private_update_publish.mjs";
import { assertBaseUrlAgreement, deriveRetainedVersions, evidenceSlug } from "./release_deploy.mjs";
import { defaultFetchBinary, defaultFetchJson, defaultSigningKey, shellQuote, verifyUpdaterSignature } from "./windows_release.mjs";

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
  const revision = options.revision ?? capture("git", ["rev-parse", "HEAD"]);
  const appImagePath = resolve(options.appimage);
  const descriptor = describeLinuxAppImage({ version, revision, name: basename(appImagePath), bytes: readFileSync(appImagePath) });
  mkdirSync(resolve(options.out), { recursive: true });
  copyFileSync(appImagePath, resolve(options.out, descriptor.appImage.name));
  writeFileSync(resolve(options.out, linuxDescriptorName), `${JSON.stringify(descriptor, null, 2)}\n`);
  console.log(`${descriptor.appImage.name}  sha256=${descriptor.appImage.sha256}  ${statSync(appImagePath).size} bytes  revision=${revision}`);
}

/// The workflow run that built this revision's AppImage. A run still going, or one that failed, stops the
/// route with what to do next instead of signing something else.
export function selectLinuxReleaseRun(runs, revision) {
  const ofRevision = runs.filter((candidate) => candidate.headSha === revision);
  const passed = ofRevision.find((candidate) => candidate.status === "completed" && candidate.conclusion === "success");
  if (passed) return passed;
  const running = ofRevision.find((candidate) => candidate.status !== "completed");
  if (running) throw new Error(`The Linux release workflow is still running for ${revision}: ${running.url}. Run prepare again when it has finished.`);
  if (ofRevision.length > 0) throw new Error(`The Linux release workflow did not succeed for ${revision}: ${ofRevision[0].url}. Nothing was signed.`);
  throw new Error(`No Linux release workflow run exists for ${revision}. It starts when the tag is pushed; it can also be started by hand: gh workflow run ${linuxReleaseWorkflow} --ref <tag>.`);
}

export function stageLinuxPublication({ version, currentVersions, appImage, signature, baseUrl = defaultBaseUrl, stageDir, releaseNote, pubDate }) {
  const releaseVersion = parseSemver(version);
  const appImageBytes = readFileSync(appImage);
  const signatureText = readFileSync(signature, "utf8").trim();
  const noteSource = readFileSync(releaseNote ?? resolve(repositoryRoot, "docs", "releases", `v${releaseVersion}.md`), "utf8");
  const releaseReading = releaseReadingFromSource({ version: releaseVersion, source: noteSource, baseUrl: `${root(baseUrl)}/releases` });
  const manifest = linuxManifestFor({ version: releaseVersion, signature: signatureText, baseUrl, pubDate, releaseReading });
  const paths = linuxManifestPaths({ currentVersions });
  const name = linuxAppImageName(releaseVersion);

  rmSync(stageDir, { recursive: true, force: true });
  const artifactsDir = resolve(stageDir, "artifacts");
  const downloadsDir = resolve(stageDir, "downloads", "linux");
  const githubDir = resolve(stageDir, "github");
  for (const dir of [artifactsDir, downloadsDir, githubDir]) mkdirSync(dir, { recursive: true });
  writeFileSync(resolve(artifactsDir, name), appImageBytes);
  writeFileSync(resolve(artifactsDir, `${name}.sig`), `${signatureText}\n`);
  writeFileSync(resolve(downloadsDir, CURRENT_RELEASE_LINE.linuxDownloadAlias), appImageBytes);
  writeFileSync(resolve(downloadsDir, linuxChecksumsName), linuxChecksums({ name: CURRENT_RELEASE_LINE.linuxDownloadAlias, sha256: sha256(appImageBytes) }));
  writeFileSync(resolve(githubDir, githubAppImageAssetName(releaseVersion)), appImageBytes);
  writeFileSync(resolve(githubDir, linuxChecksumsName), linuxChecksums({ name: githubAppImageAssetName(releaseVersion), sha256: sha256(appImageBytes) }));
  writeFileSync(resolve(downloadsDir, "latest.json"), `${JSON.stringify({
    version: releaseVersion,
    appImage: latestLinuxAppImageUrl(baseUrl),
    artifact: linuxAppImageUrl(releaseVersion, baseUrl),
    sha256: sha256(appImageBytes),
    bytes: appImageBytes.length,
    releaseNotes: releaseNotesUrl(`v${releaseVersion}`, `${root(baseUrl)}/releases`),
  }, null, 2)}\n`);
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
    appImageName: name,
    appImageUrl: linuxAppImageUrl(releaseVersion, baseUrl),
    latestLinuxAppImageUrl: latestLinuxAppImageUrl(baseUrl),
    githubAssets: [resolve(githubDir, githubAppImageAssetName(releaseVersion)), resolve(githubDir, linuxChecksumsName)],
    manifestPaths: paths,
    webRoot: webRootForBaseUrl(baseUrl),
  };
}

/// The same host, folder scheme and permissions as the other publications. Manifests go last: until they land,
/// no installed application is told of an AppImage that is not there yet.
export function linuxPublicationCommands({ stageDir, sshHost = "szen-vps", webRoot = webRootForBaseUrl(defaultBaseUrl), manifestPaths: paths }) {
  const remoteDirs = ["artifacts", "downloads/linux", ...paths.map((path) => dirname(path))].map((path) => `${webRoot}/${path}`);
  return [
    ["ssh", [sshHost, `set -e; sudo mkdir -p ${remoteDirs.map(shellQuote).join(" ")}; sudo chown -R $USER:$USER ${shellQuote(webRoot)}`]],
    ["bash", ["-lc", `scp ${shellQuote(resolve(stageDir, "artifacts"))}/* ${shellQuote(`${sshHost}:${webRoot}/artifacts/`)}`]],
    ["bash", ["-lc", `scp ${shellQuote(resolve(stageDir, "downloads", "linux"))}/* ${shellQuote(`${sshHost}:${webRoot}/downloads/linux/`)}`]],
    ...paths.map((path) => ["scp", [resolve(stageDir, "manifests", path), `${sshHost}:${webRoot}/${path}`]]),
    ["ssh", [sshHost, `set -e; sudo find ${shellQuote(webRoot)} -type d -exec chmod 755 {} +; sudo find ${shellQuote(webRoot)} -type f -exec chmod 644 {} +`]],
  ];
}

/// Blocking: every URL a Linux installation polls or a person downloads must serve this release, signed by
/// the confirmed signature, with the confirmed bytes.
export async function verifyPublishedLinuxEndpoints({
  baseUrl, version, retainedVersions, expectedAppImageSha256, expectedSignature,
  fetchJson = defaultFetchJson, fetchBinary = defaultFetchBinary,
}) {
  const releaseVersion = parseSemver(version);
  if (!/^[0-9a-f]{64}$/.test(expectedAppImageSha256 ?? "")) throw new Error("Post-publication verification requires the confirmed AppImage digest.");
  if (!expectedSignature?.trim()) throw new Error("Post-publication verification requires the confirmed updater signature.");
  const checks = [];
  const failures = [];
  const unreachable = (url, error) => `${url} is unreachable: ${error instanceof Error ? error.message : String(error)}`;
  const artifactUrl = linuxAppImageUrl(releaseVersion, baseUrl);
  for (const path of linuxManifestPaths({ currentVersions: retainedVersions })) {
    const url = `${root(baseUrl)}/${path}`;
    try {
      const manifest = await fetchJson(url);
      if (manifest?.version !== releaseVersion) failures.push(`${url} serves ${manifest?.version ?? "no version"} instead of ${releaseVersion}.`);
      else if (manifest.url !== artifactUrl) failures.push(`${url} points at ${manifest.url ?? "nothing"} instead of ${artifactUrl}.`);
      else if (String(manifest.signature ?? "").trim() !== expectedSignature.trim()) failures.push(`${url} serves a signature other than the confirmed one.`);
      else checks.push({ url, version: manifest.version, signatureBytes: manifest.signature.trim().length });
    } catch (error) {
      failures.push(unreachable(url, error));
    }
  }
  const served = async (url) => {
    try {
      const bytes = await fetchBinary(url);
      const digest = sha256(bytes);
      if (digest !== expectedAppImageSha256) failures.push(`${url} serves ${digest} instead of the confirmed ${expectedAppImageSha256}.`);
      return { url, sha256: digest, bytes: bytes.length };
    } catch (error) {
      failures.push(unreachable(url, error));
      return { url };
    }
  };
  const artifact = await served(artifactUrl);
  const aliasUrl = latestLinuxDownloadManifestUrl(baseUrl);
  let alias;
  try {
    alias = await fetchJson(aliasUrl);
    if (alias?.version !== releaseVersion) failures.push(`${aliasUrl} announces ${alias?.version ?? "no version"} instead of ${releaseVersion}.`);
    if (alias?.appImage !== latestLinuxAppImageUrl(baseUrl)) failures.push(`${aliasUrl} points at ${alias?.appImage ?? "nothing"} instead of ${latestLinuxAppImageUrl(baseUrl)}.`);
    if (alias?.sha256 !== expectedAppImageSha256) failures.push(`${aliasUrl} announces ${alias?.sha256 ?? "no digest"} instead of the confirmed ${expectedAppImageSha256}.`);
  } catch (error) {
    failures.push(unreachable(aliasUrl, error));
  }
  const download = await served(latestLinuxAppImageUrl(baseUrl));
  // What a person checks a hand download against: it must name the stable download and these bytes.
  const checksumsUrl = latestLinuxChecksumsUrl(baseUrl);
  const expectedChecksums = linuxChecksums({ name: CURRENT_RELEASE_LINE.linuxDownloadAlias, sha256: expectedAppImageSha256 });
  try {
    const servedChecksums = (await fetchBinary(checksumsUrl)).toString("utf8");
    if (servedChecksums.trim() !== expectedChecksums.trim()) failures.push(`${checksumsUrl} does not name ${CURRENT_RELEASE_LINE.linuxDownloadAlias} with the confirmed digest.`);
  } catch (error) {
    failures.push(unreachable(checksumsUrl, error));
  }
  if (failures.length > 0) throw new Error(`Post-publication verification failed:\n${failures.join("\n")}`);
  return { status: "verified", checks, artifact, downloadAlias: { ...download, url: aliasUrl, version: alias.version, appImageUrl: download.url, checksumsUrl } };
}

export function linuxConfirmationPayload({ version, tag, revision, baseUrl, workflowRun, appImage, signature, manifestPaths: paths, actions }) {
  parseSemver(version);
  if (tag !== `v${version}`) throw new Error(`Release tag must be v${version}.`);
  if (!/^[0-9a-f]{40}$/.test(revision ?? "")) throw new Error("The tag's revision must be a full Git SHA.");
  if (!/^[0-9a-f]{64}$/.test(appImage?.sha256 ?? "")) throw new Error("The AppImage requires a real SHA-256 digest.");
  if (!signature?.keyId || !signature?.value?.trim()) throw new Error("A verified updater signature is required.");
  if (!workflowRun?.url) throw new Error("The workflow run that built the AppImage is required.");
  if (!Array.isArray(paths) || paths.length === 0) throw new Error("Derived manifest paths are required.");
  if (!Array.isArray(actions) || actions.length === 0) throw new Error("The confirmed action list is required.");
  return {
    decision: "publish-linux-release",
    version, tag, revision,
    baseUrl: root(baseUrl),
    workflowRun: { ...workflowRun },
    appImage: { ...appImage },
    signature: { ...signature },
    manifestPaths: [...paths],
    actions: [...actions],
  };
}

export function renderLinuxConfirmation(payload) {
  return [
    "Nautilus Linux release: PREPARED — one confirmation required",
    `Version: ${payload.version}`,
    `Tag: ${payload.tag} at ${payload.revision}`,
    `Built by: ${payload.workflowRun.url}`,
    `AppImage: ${payload.appImage.name}  sha256=${payload.appImage.sha256}  ${payload.appImage.bytes} bytes`,
    `Updater signature: made here, verified against the application's public key ${payload.signature.keyId}`,
    `Publication base URL (derived from the application updater endpoint): ${payload.baseUrl}`,
    `Manifest paths: ${payload.manifestPaths.join(", ")}`,
    "On confirmation, without further questions:",
    ...payload.actions.map((action) => `  - ${action}`),
  ].join("\n");
}

export function renderLinuxPublicationEvidence({ version, tag, revision, date, baseUrl, workflowRun, appImage, signature, verification, githubReleaseUrl }) {
  return [
    `# Linux Release Publication — v${version}`,
    "",
    `**Release:** \`${tag}\``,
    `**Date:** ${date}`,
    `**Tag target:** \`${revision}\``,
    `**Publication base URL (derived):** \`${baseUrl}\``,
    `**GitHub release:** ${githubReleaseUrl}`,
    "",
    "Generated by `scripts/linux_release.mjs` from the data the route actually used.",
    "",
    "## AppImage",
    "",
    `- Built by ${workflowRun.url} from the tag's revision, without the updater key.`,
    `- \`${appImage.name}\`, ${appImage.bytes} bytes, SHA-256 \`${appImage.sha256}\`.`,
    `- Updater signature made on the publisher's machine and verified against the application's public key \`${signature.keyId}\` before publication.`,
    "",
    "## Post-Publication Verification",
    "",
    "Every URL below is exactly what an installed Linux application polls. Each served the released version, the confirmed signature and the AppImage's address; any failure would have blocked the route.",
    "",
    "| Polled URL | Served version | Signature bytes |",
    "|------------|----------------|-----------------|",
    ...verification.checks.map((check) => `| \`${check.url}\` | \`${check.version}\` | ${check.signatureBytes} |`),
    "",
    "## Served AppImage",
    "",
    "The bytes an update downloads and the bytes the site's stable address serves, each compared with the confirmed digest.",
    "",
    `- Update artifact \`${verification.artifact.url}\`: \`${verification.artifact.sha256}\`, ${verification.artifact.bytes} bytes`,
    `- Announced by \`${verification.downloadAlias.url}\`: \`${verification.downloadAlias.version}\``,
    `- Site download \`${verification.downloadAlias.appImageUrl}\`: \`${verification.downloadAlias.sha256}\`, ${verification.downloadAlias.bytes} bytes`,
    `- \`${verification.downloadAlias.checksumsUrl}\` names that download with that digest`,
    "",
    "## Boundary",
    "",
    "The updater key signed on this machine and was not given to CI. No Mirror data or app data was mutated.",
    "",
  ].join("\n");
}

/// What the route touches outside itself, in one place so a test can stand in for it: commands (`git`, `gh`, the
/// signer), the copy to the update host, the fetches that verify it, and the clock.
function realDependencies() {
  return {
    exec: (command, args, options = {}) => run(command, args, { stdio: "pipe", ...options }),
    upload: ({ stageDir, sshHost, webRoot, manifestPaths: paths }, exec) => {
      for (const [command, args] of linuxPublicationCommands({ stageDir, sshHost, webRoot, manifestPaths: paths })) exec(command, args, { stdio: "inherit" });
    },
    tauriCli: resolve(repositoryRoot, "node_modules", "@tauri-apps", "cli", "tauri.js"),
    fetchJson: defaultFetchJson,
    fetchBinary: defaultFetchBinary,
    now: () => new Date(),
  };
}

function run(command, args, options = {}) {
  const result = spawnSync(command, args, {
    cwd: options.cwd ?? repositoryRoot,
    encoding: "utf8",
    stdio: options.stdio ?? "inherit",
    env: options.env ?? process.env,
  });
  if (result.error || result.status !== 0) {
    throw new Error(`${command} ${args.join(" ")} failed${result.stderr ? `: ${String(result.stderr).trim()}` : ""}`);
  }
  return typeof result.stdout === "string" ? result.stdout.trim() : "";
}

export function linuxWorkDirFor(version, base = repositoryRoot) {
  return resolve(base, ".tmp", "linux-release", `v${version}`);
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
  if (state.stages[name]?.status === "done") {
    console.log(`[linux-release] ${name}: already done, skipping`);
    return state.stages[name].detail;
  }
  console.log(`[linux-release] ${name}: running`);
  const detail = (await execute()) ?? null;
  state.stages[name] = { status: "done", completedAt: new Date().toISOString(), detail };
  saveState(ctx, state);
  return detail;
}

function actionsFor(ctx) {
  return [
    `add ${githubAppImageAssetName(ctx.version)} and ${linuxChecksumsName} to the GitHub release ${ctx.tag}`,
    `publish the AppImage, its signature, the stable download with its ${linuxChecksumsName} and the Linux manifests to ${ctx.baseUrl}`,
    "verify every polled Linux manifest URL and the served AppImage bytes (blocking)",
    "emit and commit publication evidence",
  ];
}

/// Fetch the workflow's AppImage, check it against the tag, sign it here, check the signature the way the
/// application will, stage everything, and leave one confirmation. Publishes nothing.
export async function prepareLinuxRelease(ctx, { signingKey, deps = realDependencies() }) {
  if (!existsSync(signingKey)) throw new Error(`The updater signing key is unavailable at ${signingKey}.`);
  const revision = deps.exec("git", ["rev-parse", `${ctx.tag}^{commit}`]);
  const state = loadState(ctx);
  if (state.revision && state.revision !== revision) throw new Error(`Prepared state is for ${state.revision}, but ${ctx.tag} is at ${revision}. Run reset first.`);
  state.revision = revision;

  const workflowRun = await runStage(ctx, state, "workflow-run", () => {
    const runs = JSON.parse(deps.exec("gh", ["run", "list", "--workflow", linuxReleaseWorkflow, "--commit", revision, "--json", "databaseId,status,conclusion,headSha,url,event"]));
    const selected = selectLinuxReleaseRun(runs, revision);
    return { id: selected.databaseId, url: selected.url, event: selected.event };
  });
  const downloadDir = resolve(ctx.work, "ci");
  const appImage = await runStage(ctx, state, "appimage", () => {
    rmSync(downloadDir, { recursive: true, force: true });
    deps.exec("gh", ["run", "download", String(workflowRun.id), "--name", linuxAppImageArtifact, "--dir", downloadDir], { stdio: "inherit" });
    const name = linuxAppImageName(ctx.version);
    for (const required of [name, linuxDescriptorName]) {
      if (!existsSync(resolve(downloadDir, required))) throw new Error(`The workflow artifact holds no ${required} (found: ${readdirSync(downloadDir).join(", ") || "nothing"}).`);
    }
    return verifyLinuxAppImageDescriptor({
      descriptor: JSON.parse(readFileSync(resolve(downloadDir, linuxDescriptorName), "utf8")),
      version: ctx.version,
      revision,
      bytes: readFileSync(resolve(downloadDir, name)),
    });
  });
  const appImagePath = resolve(downloadDir, appImage.name);
  const signature = await runStage(ctx, state, "signature", () => {
    rmSync(`${appImagePath}.sig`, { force: true });
    deps.exec(process.execPath, [deps.tauriCli, "signer", "sign", appImagePath], {
      env: { ...process.env, TAURI_SIGNING_PRIVATE_KEY: readFileSync(signingKey, "utf8"), TAURI_SIGNING_PRIVATE_KEY_PASSWORD: "" },
    });
    const value = readFileSync(`${appImagePath}.sig`, "utf8").trim();
    const verified = verifyUpdaterSignature({ data: readFileSync(appImagePath), signature: value, pubkey: ctx.pubkey });
    return { keyId: verified.keyId, value };
  });
  await runStage(ctx, state, "stage", () => {
    const staged = stageLinuxPublication({
      version: ctx.version,
      currentVersions: ctx.retainedVersions,
      appImage: appImagePath,
      signature: `${appImagePath}.sig`,
      baseUrl: ctx.baseUrl,
      stageDir: resolve(ctx.work, "stage"),
    });
    return { stageDir: staged.stageDir, manifestPaths: staged.manifestPaths };
  });
  state.confirmation = linuxConfirmationPayload({
    version: ctx.version, tag: ctx.tag, revision, baseUrl: ctx.baseUrl,
    workflowRun, appImage, signature, manifestPaths: ctx.paths, actions: actionsFor(ctx),
  });
  saveState(ctx, state);
  return state;
}

/// Without `yes` it only shows the confirmation. With it, in order: the GitHub release asset, the update host
/// (manifests last), the blocking verification, and the evidence.
export async function publishLinuxRelease(ctx, { yes = false, sshHost = "szen-vps", deps = realDependencies() }) {
  const state = loadState(ctx);
  if (!state.confirmation) throw new Error("No prepared confirmation exists for this version. Run prepare first.");
  if (!yes) return { published: false, confirmation: state.confirmation };
  const { revision, appImage, signature, workflowRun } = state.confirmation;
  const stageDir = resolve(ctx.work, "stage");
  if (sha256(readFileSync(resolve(stageDir, "artifacts", appImage.name))) !== appImage.sha256) {
    throw new Error("The staged AppImage is not the confirmed one. Run reset, then prepare again.");
  }
  const githubReleaseUrl = await runStage(ctx, state, "github-release-asset", () => {
    deps.exec("gh", ["release", "upload", ctx.tag, resolve(stageDir, "github", githubAppImageAssetName(ctx.version)), resolve(stageDir, "github", linuxChecksumsName), "--clobber"], { stdio: "inherit" });
    return deps.exec("gh", ["release", "view", ctx.tag, "--json", "url", "-q", ".url"]);
  });
  await runStage(ctx, state, "endpoint-publish", () => {
    deps.upload({ stageDir, sshHost, webRoot: webRootForBaseUrl(ctx.baseUrl), manifestPaths: ctx.paths }, deps.exec);
    return { manifestPaths: ctx.paths };
  });
  const verification = await runStage(ctx, state, "verify-endpoints", () => verifyPublishedLinuxEndpoints({
    baseUrl: ctx.baseUrl,
    version: ctx.version,
    retainedVersions: ctx.retainedVersions,
    expectedAppImageSha256: appImage.sha256,
    expectedSignature: signature.value,
    fetchJson: deps.fetchJson,
    fetchBinary: deps.fetchBinary,
  }));
  const date = deps.now().toISOString().slice(0, 10);
  const evidencePath = await runStage(ctx, state, "publication-evidence", () => {
    const path = `docs/update/${evidenceSlug(ctx.version)}-linux-publication-${date}.md`;
    mkdirSync(dirname(resolve(ctx.repositoryRoot, path)), { recursive: true });
    writeFileSync(resolve(ctx.repositoryRoot, path), renderLinuxPublicationEvidence({
      version: ctx.version, tag: ctx.tag, revision, date, baseUrl: ctx.baseUrl,
      workflowRun, appImage, signature, verification, githubReleaseUrl,
    }));
    deps.exec("git", ["add", path], { cwd: ctx.repositoryRoot });
    deps.exec("git", ["commit", "-m", `Record ${ctx.tag} Linux publication evidence`], { cwd: ctx.repositoryRoot });
    deps.exec("git", ["push", "origin", "HEAD"], { cwd: ctx.repositoryRoot });
    return path;
  });
  return { published: true, githubReleaseUrl, verification, evidencePath };
}

function context(options) {
  const version = releaseVersionAt(repositoryRoot);
  const tag = `v${version}`;
  const baseUrl = assertBaseUrlAgreement(defaultBaseUrl, options.baseUrl);
  const tauriConfig = JSON.parse(readFileSync(resolve(repositoryRoot, "src-tauri", "tauri.conf.json"), "utf8"));
  assertReleaseLine({ version, baseUrl, identifier: tauriConfig.identifier, productName: tauriConfig.productName });
  const tags = run("git", ["tag", "--list", "v*"], { stdio: "pipe" }).split("\n").filter(Boolean);
  const retainedVersions = deriveRetainedVersions({ version, tags });
  const updaterConfig = JSON.parse(readFileSync(resolve(repositoryRoot, CURRENT_RELEASE_LINE.updaterConfig), "utf8"));
  return {
    version, tag, baseUrl, tags, retainedVersions, repositoryRoot,
    pubkey: updaterConfig.plugins.updater.pubkey,
    paths: linuxManifestPaths({ currentVersions: retainedVersions }),
    work: linuxWorkDirFor(version),
  };
}

function plan(options) {
  const ctx = context(options);
  console.log([
    "Nautilus Linux release plan (dry run — nothing executes)",
    `Version: ${ctx.version}`,
    `Tag: ${ctx.tag}`,
    `AppImage: ${linuxAppImageName(ctx.version)}, built by ${linuxReleaseWorkflow} on the tag`,
    `Publication base URL (derived from the application updater endpoint): ${ctx.baseUrl}`,
    `Retained current versions (derived from tags): ${ctx.retainedVersions.join(", ")}`,
    `Manifest paths: ${ctx.paths.join(", ")}`,
    `Stable download: ${latestLinuxAppImageUrl(ctx.baseUrl)}`,
    "Route: prepare (fetch the workflow's AppImage, check it against the tag, sign, check the signature, stage) → one confirmation → publish --yes (GitHub release asset, endpoint publish, blocking verification, evidence).",
  ].join("\n"));
}

function parseArguments(argv) {
  const options = { command: undefined, json: false, yes: false };
  for (let index = 0; index < argv.length; index += 1) {
    const arg = argv[index];
    if (["describe", "plan", "prepare", "publish", "reset"].includes(arg) && !options.command) options.command = arg;
    else if (arg === "--json") options.json = true;
    else if (arg === "--yes") options.yes = true;
    else if (["--base-url", "--ssh-host", "--signing-key", "--appimage", "--out", "--revision"].includes(arg)) {
      const value = argv[index + 1];
      if (!value) throw new Error(`${arg} requires a value.`);
      options[arg.slice(2).replace(/-([a-z])/g, (_, letter) => letter.toUpperCase())] = value;
      index += 1;
    } else throw new Error(`Unsupported Linux release argument ${arg}.`);
  }
  return options;
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const fail = (error) => {
    console.error(`Nautilus Linux release: BLOCKED\n${error.message}`);
    process.exit(1);
  };
  try {
    const options = parseArguments(process.argv.slice(2));
    if (options.command === "describe") describe(options);
    else if (options.command === "prepare") {
      const ctx = context(options);
      if (!ctx.tags.includes(ctx.tag)) throw new Error(`Tag ${ctx.tag} does not exist. Publish the release first (release:deploy publish); the Linux AppImage is built from the tag.`);
      const signingKey = options.signingKey ?? process.env.MIRROR_DESKTOP_UPDATER_SIGNING_KEY ?? defaultSigningKey;
      const state = await prepareLinuxRelease(ctx, { signingKey }).catch(fail);
      console.log(options.json ? JSON.stringify(state.confirmation, null, 2) : renderLinuxConfirmation(state.confirmation));
      console.log("\nBoundary: nothing was uploaded or published. Run `publish --yes` after confirmation.");
    } else if (options.command === "publish") {
      const ctx = context(options);
      const result = await publishLinuxRelease(ctx, { yes: options.yes, sshHost: options.sshHost ?? "szen-vps" }).catch(fail);
      if (!result.published) {
        console.log(renderLinuxConfirmation(result.confirmation));
        console.log("\nDry run: pass --yes after confirmation to execute the publication route.");
      } else {
        console.log("\nNautilus Linux release: PUBLISHED AND VERIFIED");
        console.log(`Version: ${ctx.version}`);
        console.log(`GitHub release: ${result.githubReleaseUrl}`);
        console.log(`Verified polled URLs: ${result.verification.checks.length}`);
        console.log(`Stable download: ${result.verification.downloadAlias.appImageUrl}`);
        console.log(`Publication evidence: ${result.evidencePath}`);
      }
    } else if (options.command === "reset") {
      const version = releaseVersionAt(repositoryRoot);
      rmSync(linuxWorkDirFor(version), { recursive: true, force: true });
      console.log(`Linux release state reset for v${version}.`);
    } else plan(options);
  } catch (error) {
    fail(error);
  }
}
