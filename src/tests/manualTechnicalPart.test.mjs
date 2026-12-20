import { describe, expect, it } from "vitest";
import { existsSync, mkdirSync, mkdtempSync, readFileSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { readPages } from "../../scripts/manual_covers_check.mjs";
import { shippedPageTexts } from "../../scripts/manual_facts.mjs";
import { readEnglishPages } from "../../scripts/manual_translations.mjs";
import { stageManual } from "../../scripts/manual_questions.mjs";

// CV-019.DS-005.TS-1: `technical/` is a part of the manual that the manual's checks read and the app does not carry.
const read = (path) => readFileSync(path, "utf8");
const manualDir = join("docs", "manual");

function manualWithTechnicalPage() {
  const root = mkdtempSync(join(tmpdir(), "manual-technical-"));
  for (const part of ["_skill", "guide", "technical"]) mkdirSync(join(root, part));
  writeFileSync(join(root, "_skill", "SKILL.md"), "# skill\n");
  writeFileSync(join(root, "guide", "a.md"), "---\ncovers:\n  - src/a.ts\n---\n\n# A\n");
  writeFileSync(join(root, "technical", "b.md"), "---\ncovers:\n  - src/b.ts\n---\n\n# B\n");
  return root;
}

describe("the checks of the manual", () => {
  it("read the pages of technical/ beside the shipped ones: covers, facts", () => {
    const root = manualWithTechnicalPage();
    expect(readPages(root).map((page) => page.path)).toEqual(["guide/a.md", "technical/b.md"]);
    expect(readPages(root)[1].covers).toEqual(["src/b.ts"]);
    expect(shippedPageTexts(root).map((page) => page.path)).toEqual(["guide/a.md", "technical/b.md"]);
  });
});

describe("technical/ stays on GitHub", () => {
  it("is not staged for the questions the agent is asked", () => {
    const root = manualWithTechnicalPage();
    const { root: staged, pages } = stageManual(mkdtempSync(join(tmpdir(), "stage-")), root);
    expect(pages.map((page) => page.path)).toEqual(["guide/a.md"]);
    expect(existsSync(join(staged, "technical"))).toBe(false);
  });

  it("is not declared as a resource of the bundle", () => {
    const resources = JSON.parse(read(join("src-tauri", "tauri.conf.json"))).bundle.resources;
    for (const [source, target] of Object.entries(resources)) expect(`${source} ${target}`, source).not.toContain("technical");
  });

  it("is not a page the Portuguese answers", () => {
    const root = manualWithTechnicalPage();
    writeFileSync(join(root, "index.md"), "# index\n");
    expect(readEnglishPages(root).map((page) => page.path)).toEqual(["index.md", "guide/a.md"]);
  });

  it("is not linked from the skill, which the agent reads", () => {
    expect(read(join(manualDir, "_skill", "SKILL.md"))).not.toContain("technical/");
  });
});
