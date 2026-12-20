#!/usr/bin/env node
// CV-019.DS-007.TS-1: which Portuguese pages of the manual have fallen behind their English original. Each page of `docs/manual/pt-BR/`
// opens with `source: <hash>`, the hash of the English page it was written from; the hash is taken from the page's text without its
// front matter and its HTML comments, with whitespace normalized, so a reformat or a changed `covers:` leaves a pair current and a changed
// word does not. It lists and never fails.
import { createHash } from "node:crypto";
import { existsSync, readFileSync, readdirSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";

const SHIPPED_PARTS = ["guide", "reference", "troubleshooting"];

export function sourceHash(text) {
  const visible = text.replace(/^---\n[\s\S]*?\n---\n/, "").replace(/<!--[\s\S]*?-->/g, "").replace(/\s+/g, " ").trim();
  return createHash("sha256").update(visible).digest("hex");
}

export function sourceOf(text) {
  const header = text.match(/^---\n([\s\S]*?)\n---\n/);
  return header?.[1].match(/^source:\s*(\S+)\s*$/m)?.[1];
}

export function translationState(englishText, translationText) {
  if (translationText === undefined) return "missing";
  return sourceOf(translationText) === sourceHash(englishText) ? "current" : "stale";
}

export function translationReport({ pages, translations }) {
  return pages
    .map(({ path, text }) => ({ page: path, state: translationState(text, translations[path]) }))
    .filter((entry) => entry.state !== "current");
}

/** The English pages the Portuguese answers: the root index and every shipped page. */
export function readEnglishPages(manualRoot) {
  const paths = ["index.md", ...SHIPPED_PARTS.flatMap((part) => (existsSync(join(manualRoot, part))
    ? readdirSync(join(manualRoot, part)).filter((file) => file.endsWith(".md")).sort().map((file) => `${part}/${file}`)
    : []))];
  return paths.map((path) => ({ path, text: readFileSync(join(manualRoot, path), "utf8") }));
}

export function readTranslations(manualRoot, language = "pt-BR") {
  const found = {};
  for (const { path } of readEnglishPages(manualRoot)) {
    const file = join(manualRoot, language, path);
    if (existsSync(file)) found[path] = readFileSync(file, "utf8");
  }
  return found;
}

export function currentTranslationReport(manualRoot = join("docs", "manual")) {
  return translationReport({ pages: readEnglishPages(manualRoot), translations: readTranslations(manualRoot) });
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const manualRoot = join("docs", "manual");
  const pages = readEnglishPages(manualRoot);
  const report = currentTranslationReport(manualRoot);
  console.log(`English pages: ${pages.length}; Portuguese pages behind: ${report.length}`);
  for (const entry of report) console.log(`${entry.state}: ${entry.page}`);
}
