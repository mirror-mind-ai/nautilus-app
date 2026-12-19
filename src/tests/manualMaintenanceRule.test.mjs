import { describe, expect, it } from "vitest";
import { existsSync, readFileSync, readdirSync } from "node:fs";
import { join } from "node:path";

// CV-019.DS-001.TS-4: the rule that keeps the manual true is in force from the first page. Whoever
// changes what a person sees or does changes the manual in the same commit, or says why not in the
// Change Request's Manual line; every shipped page names the files its truth comes from. The tests that
// compare a change with those files are DS-006's.
const read = (path) => readFileSync(path, "utf8");
const manualDir = join("docs", "manual");

function pagesUnder(dir) {
  if (!existsSync(dir)) return [];
  return readdirSync(dir, { withFileTypes: true }).flatMap((entry) =>
    entry.isDirectory() ? pagesUnder(join(dir, entry.name)) : entry.name.endsWith(".md") ? [join(dir, entry.name)] : [],
  );
}

describe("the rule that keeps the manual true", () => {
  it("is a rule of the repository, beside the one that keeps the documentation aligned", () => {
    const rule = read("AGENTS.md").split("\n").find((line) => line.includes("docs/manual/"));
    expect(rule, "a bullet naming docs/manual/").toBeDefined();
    expect(rule).toMatch(/same commit/);
    expect(rule).toMatch(/\*\*Manual\*\* line/);
  });

  it("gives a Change Request its Manual line, with the pages touched or a reason", () => {
    const protocol = read("docs/project/refinement/collaboration-protocol.md");
    const section = protocol.split(/^## /m).find((part) => part.startsWith("The Manual Line"));
    expect(section, "a section The Manual Line").toBeDefined();
    expect(section).toContain("`none: <reason>`");
    expect(section).toMatch(/Pull Request/);
  });

  it("holds every shipped page to covers:, naming files that exist", () => {
    const pages = ["guide", "reference", "troubleshooting"].flatMap((part) => pagesUnder(join(manualDir, part)));
    expect(pages.length).toBeGreaterThan(0);
    for (const page of pages) {
      const header = read(page).match(/^---\n([\s\S]*?)\n---\n/)?.[1];
      expect(header, `${page} opens with a front matter`).toBeDefined();
      expect(header, page).toMatch(/^covers:$/m);
      const covers = [...header.matchAll(/^\s+-\s+(\S+)\s*$/gm)].map(([, path]) => path);
      expect(covers.length, page).toBeGreaterThan(0);
      for (const path of covers) expect(existsSync(path), `${page}: ${path}`).toBe(true);
    }
  });
});
