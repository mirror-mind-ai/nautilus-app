import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { crNumbers, findCrText, manualLineWarnings } from "../../scripts/manual_line_check.mjs";
import { confirmationPayload, renderConfirmation } from "../../scripts/release_deploy.mjs";

// CV-019.DS-006.TS-2: the Manual line of a Change Request, looked for at release. It lists, it never blocks (the Navigator, 2026-12-20).
const withLine = "# CR1\n\n**Status:** done\n**Manual:** guide/settings.md\n";
const crs = { 396: withLine, 397: "# CR397\n\n**Manual:** none: a refactoring\n", 398: "# CR398\n\n**Status:** done\n", 399: "# CR399\n\n**Manual:** none:\n", 380: "# CR380\n" };
const readCr = (n) => crs[n];

describe("the Change Requests a release note names", () => {
  it("are read from CR numbers once each, in order", () => {
    expect(crNumbers("Fix (CR398), and CR396 again; CR398. Not CRM12 or CR.")).toEqual([396, 398]);
  });
});

describe("the Manual line at a release", () => {
  const from = 396;

  it("is quiet for a CR that names pages or says none with a reason", () => {
    expect(manualLineWarnings({ noteText: "CR396 CR397", readCr, from })).toEqual([]);
  });

  it("names a CR without the line, and one whose none has no reason", () => {
    expect(manualLineWarnings({ noteText: "CR398 CR399", readCr, from })).toEqual([
      { cr: 398, problem: "has no Manual line" },
      { cr: 399, problem: "says none with no reason" },
    ]);
  });

  it("never asks it of a CR from before the rule", () => {
    expect(manualLineWarnings({ noteText: "CR380", readCr, from })).toEqual([]);
  });

  it("says when the file of a CR cannot be found", () => {
    expect(manualLineWarnings({ noteText: "CR450", readCr, from })).toEqual([{ cr: 450, problem: "has no file to read its Manual line from" }]);
  });
});

describe("the CR files of the repository", () => {
  it("are found by their number, once", () => {
    expect(findCrText(403)).toMatch(/^# CR403/m);
    expect(findCrText(99999)).toBeUndefined();
  });
});

describe("the confirmation a release prepares", () => {
  const input = () => ({
    version: "0.4.0-alpha.44", tag: "v0.4.0-alpha.44", revision: "a".repeat(40), baseUrl: "https://updates.example/x",
    manifestPaths: ["a/latest.json"], artifacts: [{ name: "a.dmg", sha256: "b".repeat(64) }], gates: { tests: "passed" },
    actions: ["publish"], releaseNote: { title: "T", text: "Body" },
  });

  it("carries the warnings and shows them, and says they block nothing", () => {
    const rendered = renderConfirmation(confirmationPayload({ ...input(), manualWarnings: [{ cr: 398, problem: "has no Manual line" }] }));
    expect(rendered).toContain("Manual line");
    expect(rendered).toContain("CR398 has no Manual line");
    expect(rendered).toMatch(/blocks nothing/i);
  });

  it("says nothing of the line when there is nothing to say", () => {
    expect(renderConfirmation(confirmationPayload(input()))).not.toContain("Manual line");
  });

  it("is prepared by a release that reads the line", () => {
    expect(readFileSync("scripts/release_deploy.mjs", "utf8")).toContain("manualLineWarnings(");
  });
});
