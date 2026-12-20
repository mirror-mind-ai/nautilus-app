// @ts-expect-error Vitest runs in Node; production code has no Node dependency.
import { readFileSync } from "node:fs";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";
import { BriefingSurface as JourneyDocumentationSurface } from "./support/briefingSurface";
import { briefingCheckLines, checkBriefing } from "../domain/journeyBriefingCheck";
import { withFixedSections } from "../domain/journeyWorkingAgreement";
import type { DocumentationTree } from "../domain/journeyDocumentation";
import browserSource from "../app/JourneyDocumentationBrowser.tsx?raw";

const css: string = readFileSync(new URL("../styles/app.css", import.meta.url), "utf8");

// CV-017.DS-002.US-1: the Journey Briefing panel says, under its title, what the briefing check found:
// the sections there and not yet written, whether the app's two are as it writes them, the language, and,
// for a long briefing, one quiet line. Nothing in it approves, fixes or asks.

const CORE_NEW = "# Reading List\n**Status:** active\n**Stage:** Starting\n\n## Description\n\nBooks.\n\n## Current focus\n\nClarify the next concrete movement.";
const NEW_JOURNEY = withFixedSections(CORE_NEW, "reading-list");
const WHOLE = NEW_JOURNEY.replace("## Current focus", "## Agentic Field\n\n- `project/`: why.\n\n## Trails\n\n- Weekly reading.\n\n## Current focus");
const tree: DocumentationTree = { status: "ready", rootLabel: "reading-list", items: [] };

function render(overrides: Partial<Parameters<typeof JourneyDocumentationSurface>[0]> = {}): string {
  return renderToStaticMarkup(
    <JourneyDocumentationSurface
      tree={tree}
      expandedPaths={new Set()}
      content={{ status: "idle" }}
      onToggle={vi.fn()}
      onSelect={vi.fn()}
      briefingSelected
      journeyId="reading-list"
      {...overrides}
    />,
  );
}

const findings = (html: string) => {
  const start = html.indexOf('<section class="journey-briefing-check"');
  return start === -1 ? "" : html.slice(start, html.indexOf("</section>", start) + "</section>".length);
};

describe("CV-017.DS-002.US-1: the briefing and what the check found", () => {
  it("says it at the top of the document, before the briefing itself", () => {
    const html = render({ journeyBriefing: WHOLE });
    const title = html.indexOf('<article class="journey-documentation-content journey-documentation-briefing">');
    const check = html.indexOf('<section class="journey-briefing-check" aria-label="What the check found">');
    const body = html.indexOf('class="journey-documentation-body content-markdown"');
    expect(title).toBeGreaterThan(-1);
    expect(check).toBeGreaterThan(title);
    expect(body).toBeGreaterThan(check);
  });

  it("names the sections, the app's two as written, and the language of a whole briefing", () => {
    expect(briefingCheckLines(checkBriefing(WHOLE, "reading-list"))).toEqual([
      "Sections: Description, Language, Working Agreement, Agentic Field, Trails, Current focus.",
      "The Language and Working Agreement sections are as the app writes them.",
      "Language: English (en).",
    ]);
    expect(findings(render({ journeyBriefing: WHOLE }))).toContain("<p>Language: English (en).</p>");
  });

  it("says what a new Journey has not written yet", () => {
    expect(briefingCheckLines(checkBriefing(NEW_JOURNEY, "reading-list"))).toEqual([
      "Sections: Description, Language, Working Agreement, Current focus.",
      "Not written yet: Agentic Field, Trails.",
      "The Language and Working Agreement sections are as the app writes them.",
      "Language: English (en).",
    ]);
  });

  it("says when one of the app's sections is another text, or is not there", () => {
    const edited = checkBriefing(WHOLE.replace("- Say when unsure.\n", ""), "reading-list");
    expect(briefingCheckLines(edited)).toContain("The Working Agreement section is not the text the app writes for this Journey.");
    expect(briefingCheckLines(edited)).not.toContain("The Language and Working Agreement sections are as the app writes them.");
    const older = checkBriefing("# Old\n\n## Descrição\n\nTexto.\n\n## Campo Agêntico\n\n- a\n\n## Trilhas\n\n- b\n\n## Current focus\n\nNow.", "old");
    expect(briefingCheckLines(older)).toEqual([
      "Sections: Description, Agentic Field, Trails, Current focus.",
      "No Language or Working Agreement section from the app.",
    ]);
  });

  it("adds one quiet line for a long briefing, and only for one", () => {
    const long = `${WHOLE}\n\n${"x".repeat(12_000)}`;
    const lines = briefingCheckLines(checkBriefing(long, "reading-list"));
    expect(lines[lines.length - 1]).toBe(`This briefing is long: ${Array.from(long).length.toLocaleString("en-US")} characters, and every turn receives all of it.`);
    expect(briefingCheckLines(checkBriefing(WHOLE, "reading-list")).some((line) => line.includes("long"))).toBe(false);
  });

  it("offers nothing to press", () => {
    const html = findings(render({ journeyBriefing: WHOLE.replace("- Say when unsure.\n", "") }));
    expect(html).not.toBe("");
    expect(html).not.toMatch(/<button|<a |<input|role="button"/);
    expect(html).not.toMatch(/approve|fix|repair|restore/i);
  });

  it("says nothing while the briefing is read, when it could not be, or when there is none", () => {
    expect(findings(render({ journeyBriefing: WHOLE, briefingStatus: "loading" }))).toBe("");
    expect(findings(render({ journeyBriefing: WHOLE, briefingStatus: "failed" }))).toBe("");
    expect(findings(render({ journeyBriefing: "" }))).toBe("");
    expect(findings(render({ journeyBriefing: WHOLE, journeyId: undefined }))).toBe("");
  });

  it("is given the Journey whose briefing it checks", () => {
    expect(browserSource).toMatch(/<JourneyDocumentationSurface\s+journeyId=\{journeyId\}/);
  });

  it("is quiet text in every theme, within the macOS 12 floor", () => {
    const rule = css.slice(css.indexOf(".journey-briefing-check {"), css.indexOf("}", css.indexOf(".journey-briefing-check {")));
    expect(rule).toContain("color: var(--ui-muted);");
    expect(rule).toContain("font-size: 0.78rem;");
    expect(css).toMatch(/\.journey-briefing-check p \{ margin: 0; overflow-wrap: anywhere; \}/);
  });
});
