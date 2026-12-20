import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";
import { BriefingSurface as JourneyDocumentationSurface } from "./support/briefingSurface";
import { withFixedSections } from "../domain/journeyWorkingAgreement";
import { ENGLISH, journeyLanguageByCode } from "../domain/journeyLanguages";
import type { DocumentationTree } from "../domain/journeyDocumentation";
import appSource from "../app/App.tsx?raw";
import canvasSource from "../app/JourneyCanvasSurface.tsx?raw";

// CV-017.DS-003.TS-3: the language the app keeps for a Journey (TS-2) reaches the two readers that need it
// today, the briefing panel's check and the canvas prompts. Neither reads it back from the briefing.

const PORTUGUESE = journeyLanguageByCode("pt-BR")!;
const CORE_NEW = "# Diário de leitura\n**Status:** active\n**Stage:** Starting\n\n## Description\n\nLivros.\n\n## Current focus\n\nClarify the next concrete movement.";
const PT_BRIEFING = withFixedSections(CORE_NEW, "diario-de-leitura", PORTUGUESE);
const tree: DocumentationTree = { status: "ready", rootLabel: "diario-de-leitura", items: [] };

function findings(overrides: Partial<Parameters<typeof JourneyDocumentationSurface>[0]>): string {
  const html = renderToStaticMarkup(
    <JourneyDocumentationSurface
      tree={tree}
      expandedPaths={new Set()}
      content={{ status: "idle" }}
      onToggle={vi.fn()}
      onSelect={vi.fn()}
      briefingSelected
      journeyId="diario-de-leitura"
      journeyBriefing={PT_BRIEFING}
      {...overrides}
    />,
  );
  const start = html.indexOf('<section class="journey-briefing-check"');
  return start === -1 ? "" : html.slice(start, html.indexOf("</section>", start));
}

describe("CV-017.DS-003.TS-3 the briefing panel checks against the kept language", () => {
  it("finds a Brazilian Portuguese briefing as written for a Journey kept in Brazilian Portuguese", () => {
    const html = findings({ journeyLanguage: PORTUGUESE });
    expect(html).toContain("The Language and Working Agreement sections are as the app writes them.");
    expect(html).toContain("Language: Brazilian Portuguese (pt-BR).");
  });

  it("says the sections are not the app's text for a Journey kept in another language", () => {
    const html = findings({ journeyLanguage: ENGLISH });
    expect(html).toContain("The Language section is not the text the app writes for this Journey.");
    expect(html).toContain("The Working Agreement section is not the text the app writes for this Journey.");
    expect(html).toContain("Language: English (en).");
  });

  it("reads the briefing's own sentence for a Journey the app keeps no language for", () => {
    expect(findings({})).toContain("Language: Brazilian Portuguese (pt-BR).");
  });
});

describe("CV-017.DS-003.TS-3 where the kept language is wired", () => {
  it("is held by the app, read from the preferences, saved with them and sanitized after a mutation", () => {
    expect(appSource).toContain("const [journeyLanguageById, setJourneyLanguageById] = useState<JourneyLanguageById>({});");
    expect(appSource).toContain("setJourneyLanguageById(sanitizedPreferences.journeyLanguageById ?? {});");
    const save = appSource.slice(appSource.indexOf("void saveJourneyPreferences({"), appSource.indexOf("void saveJourneyPreferences({") + 1600);
    expect(save).toContain("journeyLanguageById,");
    expect(appSource).toContain("setJourneyLanguageById((current) => sanitizeJourneyLanguageById(current, (journeyId) => Boolean(findJourneyById(result.registry, journeyId))));");
  });

  it("reaches the panel and the canvas for the selected Journey", () => {
    // CR401: the briefing's own panel takes it as `language`; the canvas as `journeyLanguage`.
    expect(appSource).toMatch(/<JourneyBriefingPanel[\s\S]{0,600}language=\{selectedJourneyLanguage\}/);
    expect(appSource.match(/journeyLanguage=\{selectedJourneyLanguage\}/g) ?? []).toHaveLength(1);
    expect(appSource).toContain("const selectedJourneyLanguage = keptJourneyLanguage(journeyLanguageById, selectedJourneyItem.id);");
  });

  it("goes into both canvas prompts", () => {
    // CR396 added the theme and the file drawn as a fourth argument.
    expect(canvasSource).toContain("composeCanvasTeachingPrompt(journeyName, journeyBriefing, journeyLanguage, { theme })");
    expect(canvasSource).toContain("composeCanvasRedrawPrompt(journeyName, journeyBriefing, journeyLanguage, { theme, drawnFile: canvas.relativePath })");
  });
});
