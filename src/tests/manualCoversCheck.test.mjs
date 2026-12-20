import { describe, expect, it } from "vitest";
import { execFileSync } from "node:child_process";
import { pagesToReview, readCovers } from "../../scripts/manual_covers_check.mjs";

// CV-019.DS-006.TS-1: the pages a change may have left behind. It proves that nobody passed over a page without
// looking, never that a page is true; a page that is right and unchanged is a warning to read, not a failure.
const page = (path, covers) => ({ path, covers });

describe("the covers: of a page", () => {
  it("are the paths listed in its front matter, and none when it has no front matter", () => {
    expect(readCovers("---\ncovers:\n  - src/a.ts\n  - docs/b.md\n---\n\n# T")).toEqual(["src/a.ts", "docs/b.md"]);
    expect(readCovers("# T\n\ncovers:\n  - src/a.ts")).toEqual([]);
  });
});

describe("the pages a change leaves unlooked-at", () => {
  const pages = [page("guide/a.md", ["src/a.ts", "docs/x/"]), page("guide/b.md", ["src/a.ts"]), page("guide/c.md", ["src/c.ts"])];

  it("names every page that covers a changed path when none of them changed", () => {
    expect(pagesToReview({ changed: ["src/a.ts"], pages }).map((entry) => entry.page)).toEqual(["guide/a.md", "guide/b.md"]);
  });

  it("names the changed paths that made it a candidate", () => {
    expect(pagesToReview({ changed: ["src/a.ts", "src/z.ts"], pages })[0].because).toEqual(["src/a.ts"]);
  });

  it("is quiet when a page that covers the path changed with it, since it was looked at", () => {
    expect(pagesToReview({ changed: ["src/a.ts", "docs/manual/guide/a.md"], pages, manualDir: "docs/manual" })).toEqual([]);
  });

  it("counts a folder in covers: as covering what is under it", () => {
    expect(pagesToReview({ changed: ["docs/x/y/z.md"], pages }).map((entry) => entry.page)).toEqual(["guide/a.md"]);
    expect(pagesToReview({ changed: ["docs/xy.md"], pages })).toEqual([]);
  });

  it("is quiet for a change that touches no covered path", () => {
    expect(pagesToReview({ changed: ["src/unrelated.ts"], pages })).toEqual([]);
  });
});

describe("the check on this repository", () => {
  it("reads every shipped page and reports no page for a change to nothing", () => {
    const out = execFileSync("node", ["scripts/manual_covers_check.mjs", "--changed", "package-lock.json"], { encoding: "utf8" });
    expect(out).toMatch(/pages read: \d+/);
    expect(out).toMatch(/no page to look at/);
  });

  it("names the page for a change to a file a page covers", () => {
    const out = execFileSync("node", ["scripts/manual_covers_check.mjs", "--changed", "src/domain/sendAdmissionGate.ts"], { encoding: "utf8" });
    expect(out).toContain("troubleshooting/when-a-turn-goes-wrong.md");
  });
});
