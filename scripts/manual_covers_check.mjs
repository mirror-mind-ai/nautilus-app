#!/usr/bin/env node
// CV-019.DS-006.TS-1: lists the manual pages a change may have left behind. A page covers the files its `covers:` header names; when a
// change touches one of them and no page that covers it changed too, the page is named. It warns and never fails: it proves that
// nobody passed over a page without looking, not that a page is true.
import { execFileSync } from "node:child_process";
import { readFileSync, readdirSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";

// The parts the check reads: those the app ships, and `technical/`, which stays on GitHub (CV-019.DS-005.TS-1).
const READ_PARTS = ["guide", "reference", "troubleshooting", "technical"];

export function readCovers(text) {
  const header = text.match(/^---\n([\s\S]*?)\n---\n/);
  if (!header) return [];
  return [...header[1].matchAll(/^\s+-\s+(\S+)\s*$/gm)].map(([, path]) => path);
}

const covers = (entry, path) => (entry.endsWith("/") ? path.startsWith(entry) : path === entry);

export function pagesToReview({ changed, pages, manualDir = "docs/manual" }) {
  const changedPages = new Set(changed.filter((path) => path.startsWith(`${manualDir}/`)).map((path) => path.slice(manualDir.length + 1)));
  const review = [];
  for (const page of pages) {
    const because = changed.filter((path) => page.covers.some((entry) => covers(entry, path)));
    if (because.length === 0) continue;
    const looked = pages.some((other) => changedPages.has(other.path) && other.covers.some((entry) => because.some((path) => covers(entry, path))));
    if (!looked) review.push({ page: page.path, because });
  }
  return review;
}

export function readPages(manualRoot) {
  return READ_PARTS.flatMap((part) => {
    try {
      return readdirSync(join(manualRoot, part)).filter((file) => file.endsWith(".md")).sort().map((file) => `${part}/${file}`);
    } catch {
      return [];
    }
  }).map((path) => ({ path, covers: readCovers(readFileSync(join(manualRoot, path), "utf8")) }));
}

function changedAgainstMain() {
  for (const base of ["origin/main", "main"]) {
    try {
      return execFileSync("git", ["diff", "--name-only", `${base}...HEAD`], { encoding: "utf8" }).split("\n").filter(Boolean);
    } catch {
      // try the next base
    }
  }
  throw new Error("No origin/main or main to compare this branch with; pass --changed a,b.");
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const flag = process.argv.indexOf("--changed");
  const changed = flag === -1 ? changedAgainstMain() : (process.argv[flag + 1] ?? "").split(",").filter(Boolean);
  const pages = readPages(join("docs", "manual"));
  const review = pagesToReview({ changed, pages });
  console.log(`pages read: ${pages.length}; paths changed: ${changed.length}`);
  if (review.length === 0) console.log("no page to look at");
  for (const entry of review) console.log(`look at ${entry.page}: it covers ${entry.because.join(", ")}`);
}
