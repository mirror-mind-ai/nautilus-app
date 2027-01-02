// CV-021.DS-009 and DS-010: the Mirror Pocket's pages (its own Vite build, `dist-pocket/`) travel inside
// the app as `pocket/` in its resources, where the Door reads them, on macOS, Windows and Linux.
import { existsSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";

const repositoryRoot = resolve(dirname(fileURLToPath(import.meta.url)), "..");

export class PocketBuildMissing extends Error {}

/** `--config <json>` that adds the Pocket's pages to the bundle. The platform is kept so a caller names it. */
export function pocketBundleConfig(_platform = process.platform) {
  return ["--config", JSON.stringify({ bundle: { resources: { "../dist-pocket/": "pocket/" } } })];
}

/** The build's entry page must exist, or the app would ship a Door that answers `404` to the phone. */
export function requirePocketBuild(directory = join(repositoryRoot, "dist-pocket")) {
  if (!existsSync(join(directory, "index.html"))) {
    throw new PocketBuildMissing(`The Mirror Pocket's build is missing at ${directory}; run \`npm run pocket:build\`.`);
  }
}

/** `npm` is a `.cmd` file on Windows, which Node starts only through a shell. */
export function pocketBuildSpawn(platform = process.platform) {
  return { command: "npm", shell: platform === "win32" };
}

/** Builds the Pocket's pages, checks them, and returns the extra `tauri build` arguments. */
export function preparePocketBuild(root = repositoryRoot, platform = process.platform) {
  const { command, shell } = pocketBuildSpawn(platform);
  const result = spawnSync(command, ["run", "pocket:build"], { cwd: root, stdio: "inherit", shell });
  if (result.error || result.status !== 0) throw new PocketBuildMissing("The Mirror Pocket's build failed; see its output above.");
  requirePocketBuild(join(root, "dist-pocket"));
  return pocketBundleConfig(platform);
}
