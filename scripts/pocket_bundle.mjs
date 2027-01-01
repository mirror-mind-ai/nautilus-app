// CV-021.DS-009: the Mirror Pocket's pages (its own Vite build, `dist-pocket/`) travel inside the macOS
// app as `pocket/` in its resources, where the Door reads them. Windows and Linux builds carry neither
// the Door nor its pages, so for them this adds nothing.
import { existsSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";

const repositoryRoot = resolve(dirname(fileURLToPath(import.meta.url)), "..");

export class PocketBuildMissing extends Error {}

/** `--config <json>` that adds the Pocket's pages to the bundle on macOS; nothing on any other system. */
export function pocketBundleConfig(platform = process.platform) {
  if (platform !== "darwin") return [];
  return ["--config", JSON.stringify({ bundle: { resources: { "../dist-pocket/": "pocket/" } } })];
}

/** The build's entry page must exist, or the app would ship a Door that answers `404` to the phone. */
export function requirePocketBuild(directory = join(repositoryRoot, "dist-pocket")) {
  if (!existsSync(join(directory, "index.html"))) {
    throw new PocketBuildMissing(`The Mirror Pocket's build is missing at ${directory}; run \`npm run pocket:build\`.`);
  }
}

/** Builds the Pocket's pages, checks them, and returns the extra `tauri build` arguments (none off macOS). */
export function preparePocketBuild(root = repositoryRoot, platform = process.platform) {
  if (platform !== "darwin") return [];
  const result = spawnSync("npm", ["run", "pocket:build"], { cwd: root, stdio: "inherit" });
  if (result.error || result.status !== 0) throw new PocketBuildMissing("The Mirror Pocket's build failed; see its output above.");
  requirePocketBuild(join(root, "dist-pocket"));
  return pocketBundleConfig(platform);
}
