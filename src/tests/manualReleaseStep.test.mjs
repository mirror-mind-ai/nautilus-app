import { describe, expect, it } from "vitest";
import { existsSync, readFileSync } from "node:fs";

// CV-019.DS-006.TS-4: the step of the release guide that asks the manual's questions before a release is prepared.
const guide = readFileSync("docs/release/versioned-macos-release.md", "utf8");
const step = guide.match(/## The manual, before a release\n([\s\S]*?)(?=\n## |$)/)?.[1] ?? "";

describe("the release guide's step for the manual", () => {
  it("exists, before the build, and says it is a hand step run once per release", () => {
    expect(step.length).toBeGreaterThan(200);
    expect(guide.indexOf("## The manual, before a release")).toBeLessThan(guide.indexOf("## Build and verify"));
    expect(step).toMatch(/once per\s+release/i);
  });

  it("names the commands that exist, with the scripts and the package entry they run", () => {
    for (const command of ["npm run manual:covers", "scripts/manual_questions_run.mjs", "scripts/manual_questions_judge.mjs"]) expect(step, command).toContain(command);
    expect(existsSync("scripts/manual_questions_run.mjs")).toBe(true);
    expect(existsSync("scripts/manual_questions_judge.mjs")).toBe(true);
    expect(JSON.parse(readFileSync("package.json", "utf8")).scripts["manual:covers"]).toBeDefined();
  });

  it("says what a failure is: the manual's, and a review that names an invented fact, not every review", () => {
    expect(step).toMatch(/invented/i);
    expect(step).toMatch(/a review/i);
    expect(step).toMatch(/blocks nothing|does not block/i);
  });

  it("says what prepare lists on its own, and that it stops nothing", () => {
    expect(step).toMatch(/release:deploy prepare|prepare/);
    expect(step).toMatch(/Manual line/);
  });
});
