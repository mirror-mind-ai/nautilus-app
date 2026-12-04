#!/usr/bin/env node
import { spawnSync } from "node:child_process";
import { copyFileSync, existsSync, mkdirSync, mkdtempSync, openSync, closeSync, readSync, readFileSync, readdirSync, rmSync, statSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { basename, dirname, resolve } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import process from "node:process";
import { parseSemver } from "./release_candidate.mjs";
import { releaseNotesUrl, releaseReadingFromSource } from "./release_notes.mjs";
import { CURRENT_RELEASE_LINE } from "./release_line.mjs";

const repositoryRoot = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const channelUpdaterConfigPath = resolve(repositoryRoot, CURRENT_RELEASE_LINE.updaterConfig);

export function deriveBaseUrlFromUpdaterConfig(config) {
  const endpoint = config?.plugins?.updater?.endpoints?.[0];
  const polledSuffix = "/{{target}}/{{current_version}}/latest.json";
  if (typeof endpoint !== "string" || !endpoint.endsWith(polledSuffix)) {
    throw new Error(`Application updater endpoint must end with ${polledSuffix}.`);
  }
  const baseUrl = endpoint.slice(0, -polledSuffix.length);
  if (!/^https:\/\/[^/]+\/.+$/.test(baseUrl)) {
    throw new Error("Application updater endpoint must be an HTTPS URL with a path prefix.");
  }
  return baseUrl;
}

export const defaultBaseUrl = deriveBaseUrlFromUpdaterConfig(JSON.parse(readFileSync(channelUpdaterConfigPath, "utf8")));
// The update host serves this folder at its root; a channel's base URL path is its folder inside.
const updateHostRoot = "/var/www/mirror-desktop-updates";
// The lanes the x64 archive is offered on: `darwin` is the one every installed app polls (the updater resolves
// {{target}} to it), `darwin-x86_64` the explicit one. The archive is x64 and the updater checks its signature, not
// its architecture, so no lane an arm64 app may poll is listed here (CV-018.DS-001).
export const defaultTargets = ["darwin", "darwin-x86_64"];
// The arm64 lane is a name no release ever wrote; `darwin-aarch64` holds x64 manifests of earlier releases.
export const architectureLanes = { x64: defaultTargets, arm64: ["macos-arm64"] };

function lanesFor(architecture) {
  const lanes = architectureLanes[architecture];
  if (!lanes) throw new Error(`Unknown architecture "${architecture}"; expected ${Object.keys(architectureLanes).join(" or ")}.`);
  return lanes;
}

function requireFile(path, label) {
  if (!existsSync(path)) throw new Error(`${label} is unavailable at ${path}`);
  return path;
}

function shellQuote(value) {
  return `'${String(value).replace(/'/g, `'"'"'`)}'`;
}

function run(command, args, options = {}) {
  const result = spawnSync(command, args, { cwd: repositoryRoot, encoding: "utf8", stdio: options.stdio ?? "pipe" });
  if (result.error || result.status !== 0) {
    const stderr = result.stderr?.trim();
    throw new Error(`${command} ${args.join(" ")} failed${stderr ? `: ${stderr}` : ""}`);
  }
  return result.stdout?.trim() ?? "";
}

// The x64 archive keeps the name it has always had; the arm64 one carries its architecture.
export function updaterArtifactName(version, architecture = "x64") {
  lanesFor(architecture);
  return `${CURRENT_RELEASE_LINE.artifactName}_${parseSemver(version)}${architecture === "x64" ? "" : `_${architecture}`}.app.tar.gz`;
}

export function updaterArtifactUrl(version, baseUrl = defaultBaseUrl, architecture = "x64") {
  return `${baseUrl.replace(/\/$/, "")}/artifacts/${encodeURIComponent(updaterArtifactName(version, architecture))}`;
}

// Mach-O cpu types, read from the executable's header without running it.
const MACH_O_CPU = new Map([[0x01000007, "x64"], [0x0100000c, "arm64"]]);

/// An app's executables live in `Contents/MacOS`. The path is read with either separator: a Windows runner builds it with
/// backslashes, and this check runs wherever the suite does.
export function isBundleExecutable(path) {
  return path.replaceAll("\\", "/").includes("/Contents/MacOS/");
}

function executablesOf(directory) {
  const found = [];
  for (const entry of readdirSync(directory, { withFileTypes: true })) {
    const path = resolve(directory, entry.name);
    if (entry.isDirectory()) found.push(...executablesOf(path));
    else if (entry.isFile() && isBundleExecutable(path)) found.push(path);
  }
  return found;
}

function architectureOfExecutable(path) {
  const header = Buffer.alloc(8);
  const descriptor = openSync(path, "r");
  try {
    if (readSync(descriptor, header, 0, 8, 0) < 8) return undefined;
  } finally {
    closeSync(descriptor);
  }
  return header.readUInt32LE(0) === 0xfeedfacf ? MACH_O_CPU.get(header.readUInt32LE(4)) : undefined;
}

/// The updater installs an archive after checking its signature, not what is in it, so a lane is only as safe as
/// the archive put on it. This unpacks the archive in a throwaway folder, reads the header of every executable in
/// the app's `Contents/MacOS` and runs none of them. Returns the architecture when it is the expected one.
export function assertArchiveArchitecture(archivePath, expected) {
  lanesFor(expected);
  const scratch = mkdtempSync(resolve(tmpdir(), "nautilus-archive-"));
  try {
    run("tar", ["-xzf", resolve(archivePath), "-C", scratch]);
    const executables = executablesOf(scratch);
    if (executables.length === 0) throw new Error(`The archive ${basename(archivePath)} holds no executable under Contents/MacOS.`);
    const found = executables.map((path) => ({ name: basename(path), architecture: architectureOfExecutable(path) }));
    const unreadable = found.find((entry) => entry.architecture === undefined);
    if (unreadable) throw new Error(`The executable ${unreadable.name} of ${basename(archivePath)} is not a Mach-O file of a known architecture.`);
    const other = found.find((entry) => entry.architecture !== expected);
    if (other) throw new Error(`The archive ${basename(archivePath)} holds ${other.architecture} code (${other.name}) but this publication is ${expected}.`);
    return expected;
  } finally {
    rmSync(scratch, { recursive: true, force: true });
  }
}

export function latestMacosDmgUrl(baseUrl = defaultBaseUrl) {
  return `${baseUrl.replace(/\/$/, "")}/downloads/macos/${CURRENT_RELEASE_LINE.downloadAlias}`;
}

export function latestMacosDownloadManifestUrl(baseUrl = defaultBaseUrl) {
  return `${baseUrl.replace(/\/$/, "")}/downloads/macos/latest.json`;
}

export function manifestFor({ version, signature, baseUrl = defaultBaseUrl, pubDate = new Date().toISOString(), releaseReading, architecture = "x64" }) {
  parseSemver(version);
  if (!signature?.trim()) throw new Error("Updater signature is required.");
  return {
    version,
    notes: releaseNotesUrl(`v${version}`, `${baseUrl.replace(/\/$/, "")}/releases`),
    pub_date: pubDate,
    url: updaterArtifactUrl(version, baseUrl, architecture),
    signature: signature.trim(),
    ...(releaseReading ? { release_reading: releaseReading } : {}),
  };
}

export function manifestPaths({ targets = defaultTargets, currentVersions }) {
  if (!Array.isArray(currentVersions) || currentVersions.length === 0) throw new Error("At least one current version is required.");
  return targets.flatMap((target) => currentVersions.map((currentVersion) => `${target}/${parseSemver(currentVersion)}/latest.json`));
}

export function webRootForBaseUrl(baseUrl = defaultBaseUrl, rootWebRoot = updateHostRoot) {
  // CV-013.DS-002: the folder follows the URL path, so every line's channel lands
  // under the host's root. Read before URL parsing, which would silently resolve dot segments.
  const rawPath = String(baseUrl).replace(/^https?:\/\/[^/]+/, "");
  const segments = rawPath.split("/").filter(Boolean);
  if (segments.length === 0 || segments.some((segment) => segment === "." || segment === ".." || !/^[A-Za-z0-9._-]+$/.test(segment))) {
    throw new Error(`Private update base URL needs a plain channel path, not ${baseUrl}.`);
  }
  return `${rootWebRoot.replace(/\/$/, "")}/${segments.join("/")}`;
}

export function planPrivateUpdatePublication({ version, currentVersions, architecture = "x64", targets = lanesFor(architecture), baseUrl = defaultBaseUrl, webRoot }) {
  const releaseVersion = parseSemver(version);
  const stray = targets.filter((target) => !lanesFor(architecture).includes(target));
  if (stray.length > 0) throw new Error(`A ${architecture} publication cannot go to ${stray.join(", ")}; its lanes are ${lanesFor(architecture).join(", ")}.`);
  return {
    version: releaseVersion,
    baseUrl: baseUrl.replace(/\/$/, ""),
    ...(architecture === "x64" ? {} : { architecture }),
    artifactName: updaterArtifactName(releaseVersion, architecture),
    artifactUrl: updaterArtifactUrl(releaseVersion, baseUrl, architecture),
    releaseNotesUrl: releaseNotesUrl(`v${releaseVersion}`, `${baseUrl.replace(/\/$/, "")}/releases`),
    // The download alias is the x64 build's; an arm64 publication has none until it has an alias of its own.
    ...(architecture === "x64" ? { latestMacosDmgUrl: latestMacosDmgUrl(baseUrl), latestMacosDownloadManifestUrl: latestMacosDownloadManifestUrl(baseUrl) } : {}),
    manifestPaths: manifestPaths({ targets, currentVersions }),
    webRoot: webRoot ?? webRootForBaseUrl(baseUrl),
    boundaries: {
      privateEndpointOnly: true,
      gitTagCreated: false,
      githubReleaseCreated: false,
      notarizationClaimed: false,
      mirrorDataMutated: false,
    },
  };
}

function parseArguments(argv) {
  const args = {
    version: undefined,
    currentVersions: [],
    targets: undefined,
    baseUrl: defaultBaseUrl,
    stageDir: undefined,
    publish: false,
    sshHost: "szen-vps",
    webRoot: undefined,
  };
  for (let index = 0; index < argv.length; index += 1) {
    const arg = argv[index];
    if (arg === "--publish") args.publish = true;
    else if (arg === "--plan") args.plan = true;
    else if (arg === "--json") args.json = true;
    else if (["--version", "--artifact", "--signature", "--dmg", "--release-note", "--release-index", "--current-version", "--target", "--architecture", "--base-url", "--stage-dir", "--ssh-host", "--web-root"].includes(arg)) {
      const value = argv[index + 1];
      if (!value) throw new Error(`${arg} requires a value.`);
      if (arg === "--current-version") args.currentVersions.push(value);
      else if (arg === "--target") {
        args.targets = [...(args.targets ?? []), value];
      } else args[arg.slice(2).replace(/-([a-z])/g, (_, letter) => letter.toUpperCase())] = value;
      index += 1;
    } else throw new Error(`Unsupported private update publication argument ${arg}.`);
  }
  return args;
}

export function stagePrivateUpdatePublication(options) {
  const version = parseSemver(options.version);
  // An architecture named outright is checked against the archive before anything is written. Left unnamed, the
  // publication is the x64 one it has always been and is staged as before.
  const architecture = options.architecture ?? "x64";
  lanesFor(architecture);
  if (options.architecture !== undefined) {
    if (architecture !== "x64" && options.dmg) {
      throw new Error(`A ${architecture} download is not staged yet: its alias would overwrite the x64 one. Stage the archive alone.`);
    }
    assertArchiveArchitecture(requireFile(resolve(repositoryRoot, options.artifact), "Updater artifact"), architecture);
  }
  const stageDir = resolve(repositoryRoot, options.stageDir ?? `.tmp/private-update-publication/v${version}`);
  const signature = readFileSync(requireFile(resolve(repositoryRoot, options.signature), "Updater signature"), "utf8");
  const releaseNotePath = requireFile(resolve(repositoryRoot, options.releaseNote ?? `docs/releases/v${version}.md`), "Release note");
  const releaseNoteSource = readFileSync(releaseNotePath, "utf8");
  const baseUrl = options.baseUrl ?? defaultBaseUrl;
  const releaseReading = releaseReadingFromSource({
    version,
    source: releaseNoteSource,
    baseUrl: `${baseUrl.replace(/\/$/, "")}/releases`,
  });
  const manifest = manifestFor({ version, signature, baseUrl, pubDate: options.pubDate, releaseReading, architecture });
  const plan = planPrivateUpdatePublication({ version, currentVersions: options.currentVersions, architecture, targets: options.targets, baseUrl, webRoot: options.webRoot });

  const artifactsDir = resolve(stageDir, "artifacts");
  const releasesDir = resolve(stageDir, "releases");
  const manifestsDir = resolve(stageDir, "manifests");
  const downloadsDir = resolve(stageDir, "downloads", "macos");
  mkdirSync(artifactsDir, { recursive: true });
  mkdirSync(releasesDir, { recursive: true });
  mkdirSync(manifestsDir, { recursive: true });
  mkdirSync(downloadsDir, { recursive: true });

  copyFileSync(requireFile(resolve(repositoryRoot, options.artifact), "Updater artifact"), resolve(artifactsDir, plan.artifactName));
  copyFileSync(resolve(repositoryRoot, options.signature), resolve(artifactsDir, `${plan.artifactName}.sig`));
  if (options.dmg) {
    const dmgArtifactName = basename(options.dmg);
    copyFileSync(requireFile(resolve(repositoryRoot, options.dmg), "DMG artifact"), resolve(artifactsDir, dmgArtifactName));
    copyFileSync(requireFile(resolve(repositoryRoot, options.dmg), "DMG artifact"), resolve(downloadsDir, CURRENT_RELEASE_LINE.downloadAlias));
    writeFileSync(resolve(downloadsDir, "latest.json"), `${JSON.stringify({
      version,
      dmg: plan.latestMacosDmgUrl,
      artifact: `${plan.baseUrl}/artifacts/${encodeURIComponent(dmgArtifactName)}`,
      releaseNotes: plan.releaseNotesUrl,
    }, null, 2)}\n`);
  }
  copyFileSync(releaseNotePath, resolve(releasesDir, `v${version}.md`));
  copyFileSync(requireFile(resolve(repositoryRoot, options.releaseIndex ?? "docs/releases/index.md"), "Release index"), resolve(releasesDir, "index.md"));

  const manifestSource = `${JSON.stringify(manifest, null, 2)}\n`;
  writeFileSync(resolve(manifestsDir, "latest.json"), manifestSource);
  for (const path of plan.manifestPaths) {
    const destination = resolve(manifestsDir, path);
    mkdirSync(dirname(destination), { recursive: true });
    writeFileSync(destination, manifestSource);
  }
  return { ...plan, stageDir };
}

export function publishStagedPrivateUpdate({ stageDir, sshHost = "szen-vps", webRoot = webRootForBaseUrl(defaultBaseUrl), manifestPaths }) {
  const downloadsDir = resolve(stageDir, "downloads", "macos");
  const remoteDirs = ["artifacts", "releases", "downloads/macos", ...manifestPaths.map((path) => dirname(path))].map((path) => `${webRoot}/${path}`);
  run("ssh", [sshHost, `set -e; sudo mkdir -p ${remoteDirs.map(shellQuote).join(" ")}; sudo chown -R $USER:$USER ${shellQuote(webRoot)}`], { stdio: "inherit" });
  run("bash", ["-lc", `scp ${shellQuote(resolve(stageDir, "artifacts"))}/* ${shellQuote(`${sshHost}:${webRoot}/artifacts/`)}`], { stdio: "inherit" });
  run("bash", ["-lc", `scp ${shellQuote(resolve(stageDir, "releases"))}/* ${shellQuote(`${sshHost}:${webRoot}/releases/`)}`], { stdio: "inherit" });
  if (existsSync(resolve(downloadsDir, CURRENT_RELEASE_LINE.downloadAlias))) {
    run("bash", ["-lc", `scp ${shellQuote(downloadsDir)}/* ${shellQuote(`${sshHost}:${webRoot}/downloads/macos/`)}`], { stdio: "inherit" });
  }
  for (const path of manifestPaths) {
    run("scp", [resolve(stageDir, "manifests", path), `${sshHost}:${webRoot}/${path}`], { stdio: "inherit" });
  }
  run("ssh", [sshHost, `set -e; sudo find ${shellQuote(webRoot)} -type d -exec chmod 755 {} +; sudo find ${shellQuote(webRoot)} -type f -exec chmod 644 {} +`], { stdio: "inherit" });
}

function human(plan, published) {
  return [
    `Nautilus private update publication: ${published ? "PUBLISHED" : "STAGED"}`,
    `Version: ${plan.version}${plan.architecture ? ` (${plan.architecture})` : ""}`,
    `Stage: ${plan.stageDir}`,
    `Artifact: ${plan.artifactUrl}`,
    `Release notes: ${plan.releaseNotesUrl}`,
    ...(plan.latestMacosDmgUrl ? [`Latest macOS DMG: ${plan.latestMacosDmgUrl}`] : []),
    `Manifest paths: ${plan.manifestPaths.join(", ")}`,
    `Web root: ${plan.webRoot}`,
    "Boundary: private endpoint only; no Git tag, GitHub Release, notarization, push, Mirror data or app data mutation is implied.",
  ].join("\n");
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  try {
    const options = parseArguments(process.argv.slice(2));
    if (!options.version) throw new Error("--version is required.");
    if (options.plan) {
      // A dry run: the plan of one architecture's publication, read from the version alone. Nothing is staged.
      if (options.currentVersions.length === 0) throw new Error("--current-version is required.");
      const planned = planPrivateUpdatePublication({ version: options.version, currentVersions: options.currentVersions, architecture: options.architecture ?? "x64", targets: options.targets, baseUrl: options.baseUrl, webRoot: options.webRoot });
      console.log(options.json ? JSON.stringify({ ...planned, planned: true }, null, 2) : human({ ...planned, stageDir: "(none, dry run)" }, false).replace("STAGED", "PLANNED"));
      process.exit(0);
    }
    const plan = stagePrivateUpdatePublication(options);
    if (options.publish) publishStagedPrivateUpdate({ ...plan, sshHost: options.sshHost, webRoot: options.webRoot ?? plan.webRoot });
    console.log(options.json ? JSON.stringify({ ...plan, published: options.publish }, null, 2) : human(plan, options.publish));
  } catch (error) {
    console.error(`Nautilus private update publication: BLOCKED\n${error.message}`);
    process.exit(1);
  }
}
