import { describe, expect, it } from "vitest";
import { existsSync, readFileSync, readdirSync } from "node:fs";
import { join, normalize, relative } from "node:path";

// CV-019.DS-001.TS-3: the skill Pi lists in every Journey turn. Its description is all Pi shows until a
// question calls for the body, so it has to say what the manual answers; the body is the index, with
// paths relative to the resource's root (`docs/manual/` in the source), and it names every shipped page.
const manualDir = join("docs", "manual");
const skill = readFileSync(join(manualDir, "_skill", "SKILL.md"), "utf8");
const [, frontMatter, body] = skill.match(/^---\n([\s\S]*?)\n---\n([\s\S]*)$/) ?? [];
const field = (name) => frontMatter?.match(new RegExp(`^${name}:\\s*(.+)$`, "m"))?.[1].trim();
const SHIPPED_PARTS = ["guide", "reference", "troubleshooting"];

function pagesUnder(dir) {
  if (!existsSync(dir)) return [];
  return readdirSync(dir, { withFileTypes: true }).flatMap((entry) =>
    entry.isDirectory() ? pagesUnder(join(dir, entry.name)) : entry.name.endsWith(".md") ? [join(dir, entry.name)] : [],
  );
}

describe("the nautilus-manual skill", () => {
  it("has a name and a description Pi accepts", () => {
    expect(field("name")).toBe("nautilus-manual");
    expect(field("name")).toMatch(/^[a-z0-9]+(-[a-z0-9]+)*$/);
    const description = field("description");
    expect(description.length).toBeGreaterThan(80);
    expect(description.length).toBeLessThanOrEqual(1024);
  });

  it("is front matter that YAML reads: no unquoted value holds a colon or a comment", () => {
    // Pi reads the front matter as YAML and does not load a skill it cannot parse. An unquoted value that
    // holds ": " is a nested mapping (measured on Pi 1.4.0, 2026-12-20, when the first description did).
    for (const line of frontMatter.split("\n")) {
      const value = line.slice(line.indexOf(":") + 1).trim();
      if (/^["']/.test(value)) continue;
      expect(value, line).not.toMatch(/: |:$| #/);
    }
  });

  it("routes the questions the manual answers by its description", () => {
    for (const word of ["install", "update", "Windows", "Linux", "macOS"]) expect(field("description"), word).toContain(word);
  });

  it("routes the questions about what the app is made of and what a turn does, by the words a person uses", () => {
    // DS-002, first run on claude-haiku-5-5, 2026-12-20: "What is the Agentic Field?" ran shell commands over the person's
    // folders, and two questions about how a turn ends were answered from memory, none opening the manual.
    const description = field("description");
    for (const words of [/Agentic Field/, /Journeys/, /Conversations/, /turn/, /ends|ending/, /Mirror Core/, /what the app is for|what it is for/])
      expect(description).toMatch(words);
  });

  it("routes a question about something that looks wrong in a turn, by the words a person uses", () => {
    // DS-004, 2026-12-20: asked whether a truncated thought meant the model stopped thinking, the agent answered from
    // memory and never opened the manual, whose new page answers it.
    const description = field("description");
    for (const words of [/Journey Field/, /thought/, /truncated|cut/, /could not be loaded/, /sent twice|twice/, /empty code box/])
      expect(description).toMatch(words);
  });

  it("routes a question about using the app, its features and settings, and says to read it first", () => {
    // US-1, 2026-12-20: asked how to change the colour theme, the agent never opened the manual and searched
    // the person's app data instead, because the description spoke only of installing, updating and failures.
    const description = field("description");
    for (const words of [/how to do something in it/, /features/, /settings/, /appearance/, /before searching the machine/i])
      expect(description).toMatch(words);
  });

  it("indexes every shipped page, by a path that exists in the resource", () => {
    const linked = [...body.matchAll(/\]\(([^)\s#]+)\)/g)].map(([, target]) => normalize(join(manualDir, target)));
    for (const path of linked) expect(existsSync(path), path).toBe(true);
    const pages = SHIPPED_PARTS.flatMap((part) => pagesUnder(join(manualDir, part)));
    expect(pages.length).toBeGreaterThan(0);
    for (const page of pages) expect(linked, relative(manualDir, page)).toContain(page);
  });

  it("asks the agent to name the page it read and to say when the manual does not cover a question", () => {
    expect(body).toMatch(/name the page/i);
    expect(body).toMatch(/does not cover/i);
  });

  it("is the first place to look, and does not send the agent through the person's data when it has no page", () => {
    expect(body).toMatch(/before searching the machine/i);
    expect(body).toMatch(/do not look through the person's data/i);
  });

  it("stops at the manual's edge: after what a page says, it adds no step, advice or offer the manual does not hold", () => {
    // DS-002, final run, 2026-12-20: Q5 was answered right from the page, then the agent added "reopen the app from
    // Applications" (against the note it had just quoted) and an offer to read the app's logs. Neither is in the manual.
    const flat = body.replace(/\s+/g, " ");
    expect(flat).toMatch(/add no (?:step|advice)/i);
    expect(flat).toMatch(/the manual (?:does not|doesn't) (?:hold|say)/i);
    expect(flat).toMatch(/offer to investigate only when no page covers/i);
  });
});
