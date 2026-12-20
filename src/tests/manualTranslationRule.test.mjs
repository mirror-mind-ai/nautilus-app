import { describe, expect, it } from "vitest";
import { existsSync, readFileSync, readdirSync } from "node:fs";
import { dirname, join, normalize } from "node:path";
import { sourceHash, sourceOf } from "../../scripts/manual_translations.mjs";

// CV-019.DS-007.TS-2: the rule that keeps the Portuguese in step, the door to it, and the fact that it never ships with the app.
const read = (path) => readFileSync(path, "utf8");
const manual = join("docs", "manual");

describe("the rule that keeps the Portuguese in step", () => {
  const rule = () => read("AGENTS.md").split("\n").find((line) => line.includes("docs/manual/pt-BR/"));

  it("is a rule of the repository, beside the one that keeps the manual true", () => {
    expect(rule(), "a bullet naming docs/manual/pt-BR/").toBeDefined();
    expect(rule()).toMatch(/same turn/);
    expect(rule()).toContain("source:");
    expect(rule()).toContain("npm run manual:translations");
  });

  it("says the Portuguese is written by hand, that a stale page is listed and not a failure, and that it does not ship", () => {
    expect(rule()).toMatch(/by hand/);
    expect(rule()).toMatch(/blocks nothing|never fails|warns/);
    expect(rule()).toMatch(/not (part of|shipped|carried)/);
  });
});

describe("the door to the Portuguese", () => {
  it("is on the root index, and the Portuguese index links back to the English one", () => {
    const english = read(join(manual, "index.md"));
    expect(english).toContain("English · [Português](pt-BR/index.md)");
    const portuguese = read(join(manual, "pt-BR", "index.md"));
    expect(portuguese).toContain("[English](../index.md)");
  });

  it("is a Portuguese index written from the current English one, with every link resolving", () => {
    const path = join(manual, "pt-BR", "index.md");
    expect(sourceOf(read(path))).toBe(sourceHash(read(join(manual, "index.md"))));
    for (const [, target] of read(path).matchAll(/\]\(([^)\s]+)\)/g)) {
      if (/^[a-z][a-z0-9+.-]*:/i.test(target) || target.startsWith("#")) continue;
      expect(existsSync(normalize(join(dirname(path), target.split("#")[0]))), target).toBe(true);
    }
  });
});

describe("the Portuguese manual and the bundle", () => {
  it("is not a shipped part, and no resource of the bundle names it", () => {
    const resources = JSON.parse(read(join("src-tauri", "tauri.conf.json"))).bundle.resources;
    for (const [source, target] of Object.entries(resources)) {
      expect(source, source).not.toMatch(/pt-BR/);
      expect(target, target).not.toMatch(/pt-BR/);
      expect(source, source).not.toBe("../docs/manual/");
    }
  });

  it("holds no page the English tree does not hold, so a stray file cannot hide a missing pair", () => {
    const english = new Set(["index.md", ...["guide", "troubleshooting"].flatMap((part) => readdirSync(join(manual, part)).map((file) => `${part}/${file}`))]);
    for (const part of ["", "guide", "reference", "troubleshooting"]) {
      const dir = join(manual, "pt-BR", part);
      if (!existsSync(dir)) continue;
      for (const entry of readdirSync(dir, { withFileTypes: true }).filter((item) => item.isFile())) {
        expect(english, join(part, entry.name)).toContain(part ? `${part}/${entry.name}` : entry.name);
      }
    }
  });
});
