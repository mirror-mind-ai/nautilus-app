import { describe, expect, it } from "vitest";
import { existsSync, readFileSync } from "node:fs";
import { dirname, join, normalize } from "node:path";

// CV-019.DS-003.US-2: the chapter on Journeys and Conversations (Q11 to Q15). The alphas it names are
// compared with the release notes that name the Change Request, and the screens with their source.
const read = (path) => readFileSync(path, "utf8");
const chapterPath = join("docs", "manual", "guide", "journeys-and-conversations.md");
const chapter = () => read(chapterPath);
const relativeLinks = (file) =>
  [...read(file).matchAll(/\]\(([^)\s]+)\)/g)].map(([, target]) => target).filter((target) => !/^[a-z][a-z0-9+.-]*:/i.test(target) && !target.startsWith("#"));
const note = (alpha) => read(join("docs", "releases", `v0.4.0-alpha.${alpha}.md`));

describe("the chapter on Journeys and Conversations", () => {
  it("is reached from the manual's index and indexed by the skill", () => {
    expect(relativeLinks(join("docs", "manual", "index.md"))).toContain("guide/journeys-and-conversations.md");
    expect(read(join("docs", "manual", "_skill", "SKILL.md"))).toContain("](guide/journeys-and-conversations.md)");
  });

  it("opens with covers:, naming files that exist, and has relative links that resolve", () => {
    const header = chapter().match(/^---\n([\s\S]*?)\n---\n/);
    expect(header, "a front matter").not.toBeNull();
    const covers = [...header[1].matchAll(/^\s+-\s+(\S+)\s*$/gm)].map(([, path]) => path);
    for (const path of covers) expect(existsSync(path), path).toBe(true);
    for (const source of ["src/app/ActiveJourneyHeading.tsx", "src/app/JourneyAgentStatusIndicator.tsx", "src/domain/journeyViewMemory.ts"]) expect(covers).toContain(source);
    for (const target of relativeLinks(chapterPath)) expect(existsSync(normalize(join(dirname(chapterPath), target.split("#")[0]))), target).toBe(true);
  });

  it("names, for each feature, the alpha whose notes name its Change Request", () => {
    // Read alpha.30's own note before saying "since alpha.30" (acceptance Q13).
    const since = [["alpha.30", "CR308"], ["alpha.35", "CR320"], ["alpha.38", "CR341"], ["alpha.38", "CR342"]];
    for (const [alpha, cr] of since) {
      expect(note(alpha.split(".")[1]), `${alpha} ${cr}`).toContain(cr);
      expect(chapter(), `${alpha} ${cr}`).toMatch(new RegExp(`${alpha}[^]{0,400}`));
    }
    expect(chapter()).toMatch(/since alpha\.30/i);
    expect(chapter()).toMatch(/since alpha\.35/i);
    expect(chapter()).toMatch(/since alpha\.38/i);
  });

  it("says what a Journey and a Conversation are, and that a listed historical Conversation does not run by being listed", () => {
    expect(chapter()).toMatch(/Journey[^.]*durable/i);
    expect(chapter()).toMatch(/historical Conversation[^.]*(does not|is not)[^.]*(run|executable|resumed)/i);
    for (const word of ["operational", "tactical", "strategic"]) expect(chapter()).toContain(word);
  });

  it("says the end of a turn is drawn on the Conversation's line, with the Journey's row quiet", () => {
    expect(read("src/app/JourneyAgentStatusIndicator.tsx")).toContain("quietEnd");
    expect(chapter()).toMatch(/Conversation's own line/);
    expect(chapter()).toMatch(/quiet/i);
  });

  it("says a compaction holds its own Conversation only, and where its notice appears", () => {
    expect(chapter()).toMatch(/compact[^.]*another/i);
    expect(chapter()).toMatch(/Journey's own conversation|notice/i);
  });

  it("says the Conversation's title is the header's headline, with the Journey's name above", () => {
    const source = read("src/app/ActiveJourneyHeading.tsx");
    expect(source).toContain("conversation.title");
    expect(chapter()).toMatch(/headline/i);
    expect(chapter()).toMatch(/Journey's name/);
  });

  it("says what is remembered per Journey and what is not, as CR320 and CR372 record it", () => {
    for (const kept of ["open folders", "file", "tab", "altitude", "closing the app"]) expect(chapter().toLowerCase(), kept).toContain(kept);
    expect(chapter()).toMatch(/back and forward/i);
    expect(read(join("docs", "project", "refinement", "index.md"))).toMatch(/\| \[CR372\][^\n]*\| captured \|/);
    expect(chapter()).toMatch(/place you were reading/i);
  });

  it("says nothing of a persona's Conversation, which is not shipped as a Conversation", () => {
    expect(chapter()).not.toMatch(/persona/i);
    expect(chapter()).not.toContain("Software Zen");
  });
});
