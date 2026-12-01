import { describe, expect, it } from "vitest";
import { BRIEFING_LONG_AT, checkBriefing } from "../domain/journeyBriefingCheck";
import { languageSection, withFixedSections } from "../domain/journeyWorkingAgreement";

// CV-017.DS-002.TS-3: a pure check over the briefing the panel already reads (CR263). It reports which
// of the six sections are there, whether the app's two are the text the app writes for this Journey,
// which language the Language section names, and the size, with a nudge above 12,000 characters. It
// returns findings and nothing that asks for approval.

const CORE_NEW = "# Reading List\n**Status:** active\n**Stage:** Starting\n\n## Description\n\nBooks.\n\n## Current focus\n\nClarify the next concrete movement.";
const WHOLE = withFixedSections(CORE_NEW, "reading-list")
  .replace("## Current focus", "## Agentic Field\n\n- `project/`: why.\n\n## Trails\n\n- Weekly reading.\n\n## Current focus");

const present = (content: string, slug = "reading-list") =>
  checkBriefing(content, slug).sections.filter((section) => section.present).map((section) => section.name);

describe("CV-017.DS-002.TS-3: the briefing check", () => {
  it("finds the six sections of a whole briefing, the app's two as written, and its language", () => {
    const check = checkBriefing(WHOLE, "reading-list");
    expect(check.sections.map((section) => [section.name, section.present])).toEqual([
      ["Description", true], ["Language", true], ["Working Agreement", true],
      ["Agentic Field", true], ["Trails", true], ["Current focus", true],
    ]);
    expect(check.missing).toEqual([]);
    expect(check.fixed).toEqual({ language: "as_written", workingAgreement: "as_written" });
    expect(check.language).toEqual({ code: "en", name: "English" });
    expect(check.characters).toBe(Array.from(WHOLE).length);
    expect(check.long).toBe(false);
  });

  it("says what a new Journey still lacks: the agent's two sections", () => {
    const check = checkBriefing(withFixedSections(CORE_NEW, "reading-list"), "reading-list");
    expect(check.missing).toEqual(["Agentic Field", "Trails"]);
    expect(check.fixed).toEqual({ language: "as_written", workingAgreement: "as_written" });
  });

  it("accepts the names the person's briefings already use, in any case", () => {
    const portuguese = "# X\n\n## Descrição\n\nTexto.\n\n## Campo Agêntico\n\n- a\n\n## Trilhas\n\n- b\n\n## Current Focus\n\nNow.";
    expect(present(portuguese)).toEqual(["Description", "Agentic Field", "Trails", "Current focus"]);
    expect(checkBriefing(portuguese, "x").sections.find((section) => section.name === "Agentic Field")?.heading).toBe("Campo Agêntico");
  });

  it("tells an edited Working Agreement, and one written for another Journey, from the app's text", () => {
    const edited = WHOLE.replace("- Say when unsure.\n", "");
    expect(checkBriefing(edited, "reading-list").fixed).toEqual({ language: "as_written", workingAgreement: "changed" });
    expect(checkBriefing(WHOLE, "another-journey").fixed.workingAgreement).toBe("changed");
  });

  // CV-017.DS-003.TS-3 gave Brazilian Portuguese a text of its own, so a language with none stands in here.
  it("reads another language from its section, and an unreadable section as changed", () => {
    const spanish = WHOLE.replace(languageSection({ code: "en", name: "English" }), languageSection({ code: "es", name: "Spanish" }));
    const check = checkBriefing(spanish, "reading-list");
    expect(check.language).toEqual({ code: "es", name: "Spanish" });
    expect(check.fixed.language).toBe("as_written");
    const unreadable = WHOLE.replace(/This Journey's language is English \(`en`\)\./, "We write in English.");
    expect(checkBriefing(unreadable, "reading-list").fixed.language).toBe("changed");
    expect(checkBriefing(unreadable, "reading-list").language).toBeUndefined();
  });

  it("finds no app sections in a briefing the app never wrote, without asking for anything", () => {
    const check = checkBriefing(CORE_NEW, "reading-list");
    expect(check.fixed).toEqual({ language: "missing", workingAgreement: "missing" });
    expect(check.missing).toEqual(["Language", "Working Agreement", "Agentic Field", "Trails"]);
    expect(Object.keys(check).sort()).toEqual(["characters", "fixed", "language", "long", "missing", "sections"].sort());
  });

  it("does not mind Windows line endings or spaces at the ends of lines", () => {
    const crlf = WHOLE.replace(/\n/g, "  \r\n");
    expect(checkBriefing(crlf, "reading-list").fixed).toEqual({ language: "as_written", workingAgreement: "as_written" });
  });

  it("nudges above 12,000 characters, and only there", () => {
    expect(BRIEFING_LONG_AT).toBe(12_000);
    const filler = (length: number) => "x".repeat(length - Array.from(WHOLE).length - 2);
    expect(checkBriefing(`${WHOLE}\n\n${filler(12_000)}`, "reading-list").long).toBe(false);
    expect(checkBriefing(`${WHOLE}\n\n${filler(12_001)}`, "reading-list").long).toBe(true);
  });

  it("counts characters, not bytes", () => {
    expect(checkBriefing("## Descrição\n\nação", "x").characters).toBe(18);
  });

  it("does not take a heading inside a fenced block for a section", () => {
    expect(present("# X\n\n## Description\n\n```\n## Trails\n```\n")).toEqual(["Description"]);
  });
});
