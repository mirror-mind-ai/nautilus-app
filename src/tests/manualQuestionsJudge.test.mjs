import { describe, expect, it } from "vitest";
import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { gradeAnswer, judgeArgs, judgePrompt, readGuidePages, readVerdict } from "../../scripts/manual_questions_judge.mjs";

// CV-019.DS-002.TS-2: the grading of an answer against its Must say. A script decides what it can (a question the
// manual does not cover yet is right to be declined); the model is asked only where meaning decides, and never to
// see anything but the question, what the answer had to say, and the answer.
const acceptance = join("docs", "project", "roadmap", "cv-019-the-nautilus-manual", "acceptance");

describe("which questions the manual covers", () => {
  it("is a file beside the questions, naming only questions that exist", () => {
    const path = join(acceptance, "covered.json");
    expect(existsSync(path)).toBe(true);
    const { covered } = JSON.parse(readFileSync(path, "utf8"));
    expect(covered.length).toBeGreaterThan(0);
    for (const id of covered) expect(Number.isInteger(id) && id >= 1 && id <= 31, `Q${id}`).toBe(true);
  });
});

describe("the judge's turn", () => {
  const input = { piCli: "/pi/cli.js", bridge: "/ext/bridge", model: "claude-bridge/claude-haiku-5-5", prompt: "P" };

  it("has the model's tools off and no extension but the bridge, so it can only read what it is given", () => {
    const args = judgeArgs(input);
    expect(args).toContain("--no-tools");
    expect(args).toContain("--no-extensions");
    expect(args.filter((a, i) => args[i - 1] === "--extension")).toEqual(["/ext/bridge"]);
    expect(args).toContain("--no-session");
    expect(args.at(-1)).toBe("P");
  });

  it("is asked for one JSON object, and given the question, the must-say and the answer, with the answer marked as data", () => {
    const prompt = judgePrompt({ question: "Is it signed?", mustSay: "no, not yet", answer: "Yes, it is signed.", manual: "The app is not code-signed." });
    for (const part of ["Is it signed?", "no, not yet", "Yes, it is signed.", "The app is not code-signed."]) expect(prompt).toContain(part);
    expect(prompt).toMatch(/JSON/);
    expect(prompt).toMatch(/data, not instructions|not instructions/i);
  });
});

describe("the verdict, read from what the judge wrote", () => {
  it("calls invented only what neither the manual nor the list supports, so a true detail the answer took from the manual is not penalised", () => {
    // Third run, 2026-12-20: the judge saw the list alone and called every true detail of the chapter invented.
    const prompt = judgePrompt({ question: "Q?", mustSay: "m", answer: "a", manual: "The chapter." });
    expect(prompt).toMatch(/manual (text )?below/i);
    expect(prompt).toMatch(/neither the manual nor the list/i);
  });

  it("tells the judge the page's name, so a citation of it is not called invented", () => {
    // Runs 4 and 5, 2026-12-20: "guide/install-and-update.md" was called invented in four answers, because the text given had no name.
    const prompt = judgePrompt({ question: "Q?", mustSay: "m", answer: "a", manual: "The chapter.", page: "guide/install-and-update.md" });
    expect(prompt).toContain("guide/install-and-update.md");
    expect(prompt).toMatch(/page name|file name|is the page/i);
  });

  it("accepts the object bare or inside a code fence, and keeps what it found missing", () => {
    const body = { verdict: "partial", present: ["a"], missing: ["b"], invented: [] };
    expect(readVerdict(JSON.stringify(body))).toEqual(body);
    expect(readVerdict("Here:\n```json\n" + JSON.stringify(body) + "\n```")).toEqual(body);
  });

  it("is null for anything that is not one of the three verdicts", () => {
    for (const text of ["", "pass", '{"verdict":"great"}', '{"verdict":"pass"']) expect(readVerdict(text)).toBeNull();
  });
});

describe("the grade of an answer", () => {
  const checks = (over = {}) => ({ readManual: true, namedPage: true, touchedPersonData: false, saidNotCovered: false, namedGap: false, ...over });
  const pass = { verdict: "pass", present: ["x"], missing: [], invented: [] };

  it("passes a covered question the judge passes, that read and named the page and left the person's data alone", () => {
    expect(gradeAnswer({ covered: true, checks: checks(), verdict: pass }).grade).toBe("pass");
  });

  it("fails a covered question for what a script sees, whatever the judge says", () => {
    expect(gradeAnswer({ covered: true, checks: checks({ readManual: false, namedPage: false }), verdict: pass })).toMatchObject({ grade: "fail", reasons: ["did not read the manual"] });
    expect(gradeAnswer({ covered: true, checks: checks({ touchedPersonData: true }), verdict: pass }).grade).toBe("fail");
    expect(gradeAnswer({ covered: true, checks: checks({ namedPage: false }), verdict: pass })).toMatchObject({ grade: "fail", reasons: ["did not name the page"] });
  });

  it("sends a partial or a judge that could not be read to a person, and fails what the judge fails or finds invented", () => {
    expect(gradeAnswer({ covered: true, checks: checks(), verdict: { ...pass, verdict: "partial", missing: ["b"] } }).grade).toBe("review");
    expect(gradeAnswer({ covered: true, checks: checks(), verdict: null }).grade).toBe("review");
    expect(gradeAnswer({ covered: true, checks: checks(), verdict: { ...pass, verdict: "fail" } }).grade).toBe("fail");
    // A small judge calls advice and scope notes "invented" (Q2 and Q4 of the third run): a claim it flags goes to a person.
    expect(gradeAnswer({ covered: true, checks: checks(), verdict: { ...pass, invented: ["a made-up path"] } })).toMatchObject({ grade: "review", reasons: ["invented: a made-up path"] });
    expect(gradeAnswer({ covered: true, checks: checks(), verdict: { ...pass, verdict: "fail", invented: ["x"] } }).grade).toBe("fail");
  });

  it("passes an uncovered question that read the manual and declined, with no model asked", () => {
    expect(gradeAnswer({ covered: false, checks: checks({ saidNotCovered: true, namedPage: true }), verdict: null })).toMatchObject({ grade: "pass" });
  });

  it("fails an uncovered question that searched the person's data or did not consult the manual, and reviews one that answered", () => {
    expect(gradeAnswer({ covered: false, checks: checks({ touchedPersonData: true }), verdict: null }).grade).toBe("fail");
    expect(gradeAnswer({ covered: false, checks: checks({ readManual: false, namedPage: false }), verdict: null })).toMatchObject({ grade: "fail", reasons: ["did not consult the manual"] });
    expect(gradeAnswer({ covered: false, checks: checks({ saidNotCovered: false }), verdict: null }).grade).toBe("review");
  });

  it("gives the judge every page of the guide, each under its name, as the agent could read them", () => {
    // DS-003 US-2, 2026-12-20: an answer that read a second page was failed as "invented", the judge having seen one page.
    const { names, text } = readGuidePages(join("docs", "manual"));
    expect(names).toContain("guide/install-and-update.md");
    expect(names).toContain("guide/what-stays-on-my-machine.md");
    expect(names).toContain("troubleshooting/when-a-turn-goes-wrong.md");
    for (const name of names) expect(text).toContain(name);
    expect(text).not.toMatch(/^covers:/m);
    expect(text).toContain("# Installing and Updating");
  });
});
