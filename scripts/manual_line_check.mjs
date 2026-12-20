// CV-019.DS-006.TS-2: the Manual line of the Change Requests a release note names. A CR the person can see carries `**Manual:**`, the
// pages it changes or `none: <reason>`; the release lists those that do not. It warns and blocks nothing.
import { readFileSync, readdirSync } from "node:fs";
import { join } from "node:path";

/** The first Change Request that carries the line; the rule was decided on 2026-12-19 and no CR before it is asked for one. */
export const MANUAL_LINE_FROM_CR = 396;

export function crNumbers(text) {
  return [...new Set([...text.matchAll(/\bCR(\d+)\b/g)].map(([, number]) => Number(number)))].sort((a, b) => a - b);
}

export function findCrText(number, refinementDir = join("docs", "project", "refinement")) {
  for (const stage of readdirSync(refinementDir, { withFileTypes: true }).filter((entry) => entry.isDirectory())) {
    for (const file of readdirSync(join(refinementDir, stage.name)).filter((name) => name.startsWith(`cr${number}-`) && name.endsWith(".md"))) {
      return readFileSync(join(refinementDir, stage.name, file), "utf8");
    }
  }
  return undefined;
}

export function manualLineWarnings({ noteText, readCr = findCrText, from = MANUAL_LINE_FROM_CR }) {
  const warnings = [];
  for (const cr of crNumbers(noteText).filter((number) => number >= from)) {
    const text = readCr(cr);
    if (text === undefined) {
      warnings.push({ cr, problem: "has no file to read its Manual line from" });
      continue;
    }
    const line = text.match(/^\*\*Manual:\*\*[ \t]*(.*)$/m);
    if (!line || !line[1].trim()) warnings.push({ cr, problem: "has no Manual line" });
    else if (/^none:?\s*$/i.test(line[1].trim())) warnings.push({ cr, problem: "says none with no reason" });
  }
  return warnings;
}
