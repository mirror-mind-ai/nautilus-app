#!/usr/bin/env node
import { existsSync, readFileSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import process from "node:process";
import { CURRENT_RELEASE_LINE } from "./release_line.mjs";

const repositoryRoot = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const REQUIRED_STATIC_TARGETS = ["darwin", "darwin-x86_64"];
// CV-018.DS-001.TS-2: the updater installs an archive after checking its signature, not its architecture, so
// the lane an app polls is what keeps an x64 archive from an arm64 app. The arm64 build polls a fixed lane
// that only holds arm64 manifests; every other build polls the shared {{target}} lane and never this one.
const ARM64_LANE = "macos-arm64";
const BUILD_KINDS = ["user", "arm64"];

function readJson(path) {
  return JSON.parse(readFileSync(path, "utf8"));
}

function isRecord(value) {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

export function mergeConfig(base, overlay) {
  if (!isRecord(base) || !isRecord(overlay)) return overlay;
  const merged = { ...base };
  for (const [key, value] of Object.entries(overlay)) {
    merged[key] = key in merged ? mergeConfig(merged[key], value) : value;
  }
  return merged;
}

export function parseArguments(argv) {
  const result = { json: false, configs: [], kind: "user" };
  for (let index = 0; index < argv.length; index += 1) {
    const arg = argv[index];
    if (arg === "--json") result.json = true;
    else if (arg === "--config") {
      const value = argv[index + 1];
      if (!value) throw new Error("--config requires a path.");
      result.configs.push(value);
      index += 1;
    } else if (arg === "--kind") {
      const value = argv[index + 1];
      if (!value) throw new Error("--kind requires a build kind.");
      result.kind = value;
      index += 1;
    } else throw new Error(`Unsupported self-update preflight argument ${arg}.`);
  }
  return result;
}

export function loadMergedTauriConfig(root = repositoryRoot, configPaths = []) {
  let config = readJson(resolve(root, "src-tauri", "tauri.conf.json"));
  for (const configPath of configPaths) {
    const absolute = resolve(root, configPath);
    if (!existsSync(absolute)) throw new Error(`Config overlay not found: ${configPath}`);
    config = mergeConfig(config, readJson(absolute));
  }
  return config;
}

function validateUpdaterPubkey(pubkey, findings) {
  if (typeof pubkey !== "string" || pubkey.trim() === "") {
    findings.push("plugins.updater.pubkey is required.");
    return;
  }
  try {
    const decoded = Buffer.from(pubkey, "base64").toString("utf8");
    if (!decoded.includes("minisign public key")) findings.push("plugins.updater.pubkey must be a minisign public key.");
  } catch {
    findings.push("plugins.updater.pubkey must be base64-encoded.");
  }
}

function inspectEndpoint(endpoint, kind, findings) {
  if (typeof endpoint !== "string" || !endpoint.startsWith("https://")) {
    findings.push("plugins.updater.endpoints may only contain HTTPS URLs.");
  }
  if (typeof endpoint !== "string") return;
  const armLane = endpoint.includes(`/${ARM64_LANE}/`);
  if (kind === "arm64") {
    if (!armLane || endpoint.includes("{{target}}") || !endpoint.includes("{{current_version}}")) {
      findings.push(`An arm64 build must poll the fixed ${ARM64_LANE} lane with {{current_version}} and no {{target}}.`);
    }
    return;
  }
  if (!endpoint.includes("{{target}}") || !endpoint.includes("{{current_version}}")) {
    findings.push("plugins.updater.endpoints should include {{target}} and {{current_version}} to bind update selection to the running app.");
  }
  if (armLane) findings.push(`Only the arm64 build may poll the ${ARM64_LANE} lane.`);
}

export function inspectSelfUpdateConfig(config, { kind = "user" } = {}) {
  if (!BUILD_KINDS.includes(kind)) throw new Error(`Unknown build kind "${kind}"; expected ${BUILD_KINDS.join(" or ")}.`);
  const findings = [];
  const line = CURRENT_RELEASE_LINE;
  if (config.productName !== line.productName) findings.push(`productName must remain ${line.productName}.`);
  if (config.identifier !== line.identifier) findings.push(`identifier must remain ${line.identifier}.`);
  const createUpdaterArtifacts = config.bundle?.createUpdaterArtifacts;
  if (createUpdaterArtifacts !== true && createUpdaterArtifacts !== "v1Compatible") {
    findings.push("bundle.createUpdaterArtifacts must be true for self-update rehearsal builds.");
  }
  const updater = config.plugins?.updater;
  if (!isRecord(updater)) {
    findings.push("plugins.updater is required for release self-update validation.");
  } else {
    if (!Array.isArray(updater.endpoints) || updater.endpoints.length === 0) {
      findings.push("plugins.updater.endpoints must contain at least one HTTPS endpoint.");
    } else {
      for (const endpoint of updater.endpoints) inspectEndpoint(endpoint, kind, findings);
    }
    validateUpdaterPubkey(updater.pubkey, findings);
    for (const flag of ["dangerousInsecureTransportProtocol", "dangerousAcceptInvalidCerts", "dangerousAcceptInvalidHostnames"]) {
      if (updater[flag]) findings.push(`plugins.updater.${flag} must not be enabled.`);
    }
  }
  return {
    status: findings.length === 0 ? "ready" : "blocked",
    product: config.productName,
    identifier: config.identifier,
    version: config.version,
    expectedManifestTargets: kind === "arm64" ? [ARM64_LANE] : REQUIRED_STATIC_TARGETS,
    boundaries: {
      publishesRelease: false,
      createsSigningKeys: false,
      touchesMirrorHome: false,
      touchesMemoryDatabase: false,
    },
    findings,
  };
}

export function inspectSelfUpdatePreflight({ root = repositoryRoot, configs = [], kind = "user" } = {}) {
  return inspectSelfUpdateConfig(loadMergedTauriConfig(root, configs), { kind });
}

function human(report) {
  const lines = [
    `Nautilus self-update preflight: ${report.status === "ready" ? "READY" : "BLOCKED"}`,
    `Product: ${report.product}`,
    `Identifier: ${report.identifier}`,
    `Version: ${report.version}`,
    `Expected manifest targets: ${report.expectedManifestTargets.join(", ")}`,
    "Boundary: validation only; no signing key, release, tag, push, publication, app data or Mirror data was created or changed.",
  ];
  if (report.findings.length > 0) lines.push("Findings:", ...report.findings.map((finding) => `- ${finding}`));
  return lines.join("\n");
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  try {
    const options = parseArguments(process.argv.slice(2));
    const report = inspectSelfUpdatePreflight({ configs: options.configs, kind: options.kind });
    console.log(options.json ? JSON.stringify(report, null, 2) : human(report));
    if (report.status !== "ready") process.exit(1);
  } catch (error) {
    console.error(`Nautilus self-update preflight: BLOCKED\n${error.message}`);
    process.exit(1);
  }
}
