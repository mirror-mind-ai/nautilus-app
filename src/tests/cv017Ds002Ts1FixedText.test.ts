import { describe, expect, it } from "vitest";
import {
  DEFAULT_JOURNEY_LANGUAGE,
  fixedBriefingSections,
  languageSection,
  withFixedSections,
  workingAgreementSection,
} from "../domain/journeyWorkingAgreement";
import { briefingSections } from "../domain/journeyBriefing";

// CV-017.DS-002.TS-1: the two sections the app owns in a Journey's briefing, Language and Working
// Agreement, composed from the Journey's slug and language only. The expected text below is the plan's
// appendix as the Navigator approved it on 2026-11-30: a change to the words is a change to this test.

const EXPECTED = `## Language

This Journey's language is English (\`en\`). Write in it: replies, the written parts of this briefing, and the files under \`project/\`, \`process/\` and \`product/\`. Folder names, file names and the headings of this briefing stay as they are.

## Working Agreement

The app keeps this section as it is. How we work changes in \`process/agreements.md\`, not here.

**Where things are kept.** This briefing is the index; the files are the content.

- \`project/readme.md\`: what this Journey is and why. \`project/history.md\`: what happened, dated.
- \`process/agreements.md\`: how we work here, each agreement with its date and reason.
- \`product/readme.md\`: what the work produces. \`product/decisions.md\`: each decision with its date and reason.

**The Agentic Field.** The Agentic Field is this Journey's folder: everything you can see from it is your territory of work and your documentary memory. When the person asks you to bring something into the field, put it in the folder where it fits, tell them where, and add it to the \`## Agentic Field\` section of this briefing if it is a main path. Copy rather than move the original unless they say to move it.

**Working terms.** Defaults the person can change:

- After changing files, say what changed.
- Ask before deleting or moving anything.
- Say when unsure.
- Follow this Journey's language.
- End a turn by suggesting, in plain words, what the person could write next, never a command.

**End-of-turn review.** Before ending a turn, ask whether something durable happened: a decision, an agreement, a fact about the work, a change of direction, a new document or folder. If so, update the file it belongs to, or put the new material where it fits and point to it from the readme of its folder, and say so in one line. If not, touch nothing. When the work has a shape of its own and there is no \`canvas-instructions.md\`, write it and a first \`canvas.md\`, and say so in one line; after that, redraw \`canvas.md\` only when what it shows has changed.

**Learning.** When the person corrects how you work, record it in \`process/agreements.md\` with the date and the reason, and follow it from then on.

**Precedence.** Inside this Journey, this section and \`process/agreements.md\` come before the general guidance of the person's Mirror identity. Safety and runtime constraints come before both.

**This briefing.** Read it with \`mirror identity get journey reading-list\`. Write it whole with \`mirror identity set journey reading-list --file <file>\`, keeping the Language and Working Agreement sections exactly as they are. Do not use \`mirror journey update\` for the briefing, and never write to the Mirror database directly.`;

// What the Core 0.44.2 writes for a new Journey (`newJourneyContent`).
const CORE_NEW = "# Reading List\n**Status:** active\n**Stage:** Starting\n\n## Description\n\nBooks for the course.\n\n## Current focus\n\nClarify the next concrete movement.";

function headings(content: string): string[] {
  return content.split(/\r?\n/).filter((line) => line.startsWith("## ")).map((line) => line.slice(3).trim());
}

describe("CV-017.DS-002.TS-1: the fixed text as one constant", () => {
  it("composes the two sections exactly as the approved text, for the Journey's slug", () => {
    expect(fixedBriefingSections("reading-list", DEFAULT_JOURNEY_LANGUAGE)).toBe(EXPECTED);
    expect(fixedBriefingSections("reading-list")).toBe(EXPECTED);
    expect(languageSection(DEFAULT_JOURNEY_LANGUAGE) + "\n\n" + workingAgreementSection("reading-list")).toBe(EXPECTED);
  });

  it("defaults to English until the form gives a language (DS-003)", () => {
    expect(DEFAULT_JOURNEY_LANGUAGE).toEqual({ code: "en", name: "English" });
  });

  // CV-017.DS-003.TS-3 gave Brazilian Portuguese a text of its own, so a language with none stands in here.
  it("names the language it is given and nothing else changes", () => {
    const spanish = languageSection({ code: "es", name: "Spanish" });
    expect(spanish.split("\n")[2]).toBe(
      "This Journey's language is Spanish (`es`). Write in it: replies, the written parts of this briefing, and the files under `project/`, `process/` and `product/`. Folder names, file names and the headings of this briefing stay as they are.",
    );
    expect(workingAgreementSection("reading-list")).toBe(EXPECTED.slice(EXPECTED.indexOf("## Working Agreement")));
  });

  it("stays within 3,000 characters, even for a long slug", () => {
    const longSlug = "a".repeat(64);
    expect(fixedBriefingSections(longSlug).length).toBeLessThanOrEqual(3000);
  });

  it("carries no long dash and no placeholder but the file", () => {
    const text = fixedBriefingSections("reading-list");
    expect(text).not.toMatch(/[\u2013\u2014]/);
    expect(text.match(/<[^>]+>/g)).toEqual(["<file>"]);
  });

  it("places the sections into the Core's new Journey text before Current focus, changing no other line", () => {
    const placed = withFixedSections(CORE_NEW, "reading-list");
    expect(headings(placed)).toEqual(["Description", "Language", "Working Agreement", "Current focus"]);
    expect(placed).toBe(
      "# Reading List\n**Status:** active\n**Stage:** Starting\n\n## Description\n\nBooks for the course.\n\n"
        + EXPECTED
        + "\n\n## Current focus\n\nClarify the next concrete movement.",
    );
  });

  it("is idempotent: placing them again changes nothing", () => {
    const once = withFixedSections(CORE_NEW, "reading-list");
    expect(withFixedSections(once, "reading-list")).toBe(once);
  });

  it("replaces sections with the same names where they are, and leaves the agent's sections alone", () => {
    const written = [
      "# Reading List",
      "**Status:** active",
      "**Stage:** Starting",
      "",
      "## Description",
      "",
      "Books for the course, clearer.",
      "",
      "## Working Agreement",
      "",
      "An older text the person edited.",
      "",
      "## Agentic Field",
      "",
      "- `project/`: why.",
      "",
      "## Language",
      "",
      "Old language line.",
      "",
      "## Trails",
      "",
      "- Weekly reading.",
      "",
      "## Current focus",
      "",
      "Pick the first three books.",
    ].join("\n");
    const placed = withFixedSections(written, "reading-list");
    expect(headings(placed)).toEqual(["Description", "Working Agreement", "Agentic Field", "Language", "Trails", "Current focus"]);
    const sections = briefingSections(placed);
    const text = (heading: string) => {
      const section = sections.find((each) => each.heading === heading)!;
      return placed.split("\n").slice(section.start, section.end).join("\n").trimEnd();
    };
    expect(text("Working Agreement")).toBe(workingAgreementSection("reading-list"));
    expect(text("Language")).toBe(languageSection(DEFAULT_JOURNEY_LANGUAGE));
    expect(text("Agentic Field")).toBe("## Agentic Field\n\n- `project/`: why.");
    expect(text("Trails")).toBe("## Trails\n\n- Weekly reading.");
    expect(text("Current focus")).toBe("## Current focus\n\nPick the first three books.");
    expect(placed.startsWith("# Reading List\n**Status:** active\n**Stage:** Starting\n\n## Description\n\nBooks for the course, clearer.\n\n## Working Agreement\n")).toBe(true);
  });

  it("adds only the missing section beside the one that is there", () => {
    const halfway = withFixedSections(CORE_NEW, "reading-list").replace(languageSection(DEFAULT_JOURNEY_LANGUAGE) + "\n\n", "");
    expect(headings(halfway)).toEqual(["Description", "Working Agreement", "Current focus"]);
    const placed = withFixedSections(halfway, "reading-list");
    expect(headings(placed)).toEqual(["Description", "Working Agreement", "Language", "Current focus"]);
  });

  it("appends at the end when there is no Current focus, keeping a final newline", () => {
    expect(withFixedSections("# Plain\n\n## Description\n\nText.\n", "plain"))
      .toBe("# Plain\n\n## Description\n\nText.\n\n" + fixedBriefingSections("plain") + "\n");
    expect(withFixedSections("", "plain")).toBe(fixedBriefingSections("plain"));
  });

  it("keeps Windows line endings when the briefing has them", () => {
    const crlf = CORE_NEW.replace(/\n/g, "\r\n");
    const placed = withFixedSections(crlf, "reading-list");
    expect(placed).toBe(withFixedSections(CORE_NEW, "reading-list").replace(/\n/g, "\r\n"));
  });

  it("does not take a heading inside a fenced block for a section", () => {
    const fenced = "# X\n\n## Description\n\n```markdown\n## Language\n\nnot a section\n```\n\n## Current focus\n\nNow.";
    const placed = withFixedSections(fenced, "x");
    expect(placed).toContain("```markdown\n## Language\n\nnot a section\n```");
    expect(briefingSections(placed).map((section) => section.heading)).toEqual(["Description", "Language", "Working Agreement", "Current focus"]);
  });
});
