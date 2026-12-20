import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { translationState, sourceHash, sourceOf, translationReport } from "../../scripts/manual_translations.mjs";
import { confirmationPayload, renderConfirmation } from "../../scripts/release_deploy.mjs";

// CV-019.DS-007.TS-1: which Portuguese pages have fallen behind their English. It lists and never fails (the Navigator, 2026-12-20).
const english = "---\ncovers:\n  - src/a.ts\n---\n\n<!-- a note for the maintainer -->\n\n# Title\n\nSome   text,\nwrapped.\n";

describe("the hash of an English page", () => {
  it("is the same after a reformat, a changed covers: or a changed comment", () => {
    const reformatted = "---\ncovers:\n  - src/b.ts\n  - src/c.ts\n---\n\n<!-- another note -->\n\n# Title\n\nSome text, wrapped.\n\n";
    expect(sourceHash(reformatted)).toBe(sourceHash(english));
  });

  it("changes with a word", () => {
    expect(sourceHash(english.replace("text", "texts"))).not.toBe(sourceHash(english));
  });

  it("is a SHA-256 in hexadecimal", () => {
    expect(sourceHash(english)).toMatch(/^[0-9a-f]{64}$/);
  });
});

describe("the source of a Portuguese page", () => {
  it("is the source: of its front matter, and absent without one", () => {
    expect(sourceOf("---\nsource: abc123\n---\n\n# Título")).toBe("abc123");
    expect(sourceOf("# Título\n\nsource: abc123")).toBeUndefined();
  });
});

describe("the state of a pair", () => {
  const hash = sourceHash(english);

  it("is current when the hash is the English page's, stale when it is not, missing when there is no page", () => {
    expect(translationState(english, `---\nsource: ${hash}\n---\n\n# T`)).toBe("current");
    expect(translationState(english, "---\nsource: 0000\n---\n\n# T")).toBe("stale");
    expect(translationState(english, "# T with no source")).toBe("stale");
    expect(translationState(english, undefined)).toBe("missing");
  });

  it("is listed with its page, and a current one is not", () => {
    const report = translationReport({
      pages: [{ path: "a.md", text: english }, { path: "b.md", text: english }, { path: "c.md", text: english }],
      translations: { "a.md": `---\nsource: ${hash}\n---\n`, "b.md": "---\nsource: old\n---\n" },
    });
    expect(report).toEqual([{ page: "b.md", state: "stale" }, { page: "c.md", state: "missing" }]);
  });
});

describe("the confirmation a release prepares", () => {
  const input = () => ({
    version: "0.4.0-alpha.44", tag: "v0.4.0-alpha.44", revision: "a".repeat(40), baseUrl: "https://updates.example/x",
    manifestPaths: ["a/latest.json"], artifacts: [{ name: "a.dmg", sha256: "b".repeat(64) }], gates: { tests: "passed" },
    actions: ["publish"], releaseNote: { title: "T", text: "Body" },
  });

  it("lists the Portuguese pages behind, and says it blocks nothing", () => {
    const rendered = renderConfirmation(confirmationPayload({ ...input(), translationWarnings: [{ page: "guide/a.md", state: "stale" }] }));
    expect(rendered).toContain("Portuguese pages behind");
    expect(rendered).toContain("guide/a.md stale");
    expect(rendered).toMatch(/blocks nothing/i);
  });

  it("says nothing of the Portuguese when nothing is behind", () => {
    expect(renderConfirmation(confirmationPayload(input()))).not.toContain("Portuguese");
  });

  it("is prepared by a release that reads the translations", () => {
    expect(readFileSync("scripts/release_deploy.mjs", "utf8")).toContain("currentTranslationReport(");
  });
});
