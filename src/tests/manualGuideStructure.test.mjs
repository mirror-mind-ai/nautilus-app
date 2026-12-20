import { describe, expect, it } from "vitest";
import { existsSync, readFileSync, readdirSync } from "node:fs";
import { dirname, join, normalize } from "node:path";

// CV-019.DS-003: what every shipped page of the manual owes, checked by structure, not by wording (the Navigator, 2026-12-20).
const read = (path) => readFileSync(path, "utf8");
const manual = join("docs", "manual");
const pages = ["guide", "troubleshooting"].flatMap((part) =>
  existsSync(join(manual, part)) ? readdirSync(join(manual, part)).filter((file) => file.endsWith(".md")).map((file) => `${part}/${file}`) : [],
);
const relativeLinks = (file) =>
  [...read(file).matchAll(/\]\(([^)\s]+)\)/g)].map(([, target]) => target).filter((target) => !/^[a-z][a-z0-9+.-]*:/i.test(target) && !target.startsWith("#"));
const covered = JSON.parse(read(join("docs", "project", "roadmap", "cv-019-the-nautilus-manual", "acceptance", "covered.json")));

describe("every shipped page of the manual", () => {
  it("is the page of every question covered.json gives it", () => {
    for (const [id, page] of Object.entries(covered.pages)) expect(pages, `Q${id}`).toContain(page);
  });

  for (const page of pages) {
    const path = join(manual, page);
    it(`${page} is linked from the index and the skill`, () => {
      expect(relativeLinks(join(manual, "index.md"))).toContain(page);
      expect(read(join(manual, "_skill", "SKILL.md"))).toContain(`](${page})`);
    });

    it(`${page} names in covers: files that exist, and its links resolve`, () => {
      const header = read(path).match(/^---\n([\s\S]*?)\n---\n/);
      expect(header, "a front matter").not.toBeNull();
      for (const [, source] of header[1].matchAll(/^\s+-\s+(\S+)\s*$/gm)) expect(existsSync(source), source).toBe(true);
      for (const target of relativeLinks(path)) expect(existsSync(normalize(join(dirname(path), target.split("#")[0]))), target).toBe(true);
    });

    it(`${page} names only alphas that have release notes, and no brand`, () => {
      for (const [, n] of read(path).matchAll(/alpha\.(\d+)/g)) expect(existsSync(join("docs", "releases", `v0.4.0-alpha.${n}.md`)), `alpha.${n}`).toBe(true);
      expect(read(path)).not.toContain("Software Zen");
    });
  }
});
