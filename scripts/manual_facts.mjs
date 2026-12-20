// CV-019.DS-006.TS-3: readers of the facts a manual page states that a script can check against their sources.
import { readFileSync, readdirSync } from "node:fs";
import { join } from "node:path";

// The parts whose facts are checked: those the app ships, and `technical/`, which stays on GitHub (CV-019.DS-005.TS-1).
const READ_PARTS = ["guide", "reference", "troubleshooting", "technical"];
const REPO_ROOTS = ["src", "src-tauri", "scripts", "docs", "mirror-host", "config"];

export function shippedPageTexts(manualRoot) {
  return READ_PARTS.flatMap((part) => {
    try {
      return readdirSync(join(manualRoot, part)).filter((file) => file.endsWith(".md")).sort().map((file) => `${part}/${file}`);
    } catch {
      return [];
    }
  }).map((path) => ({ path, text: readFileSync(join(manualRoot, path), "utf8") }));
}

export function hostsOf(text) {
  return [...text.matchAll(/https?:\/\/([A-Za-z0-9.-]+)/g)].map(([, host]) => host.replace(/\.$/, ""));
}

export function appIdentifiers(text) {
  return [...text.matchAll(/ai\.mirrormind\.[a-z]+(?:\.dev)?/g)].map(([identifier]) => identifier);
}

export function repoPathsIn(text) {
  return [...text.matchAll(/`([^`\s]+)`/g)]
    .map(([, token]) => token)
    .filter((token) => !/[<>*~]/.test(token) && REPO_ROOTS.some((root) => token.startsWith(`${root}/`)));
}
