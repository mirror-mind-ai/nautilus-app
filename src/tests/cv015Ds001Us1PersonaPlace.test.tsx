// @ts-expect-error Vitest runs in Node; production code has no Node dependency.
import { readFileSync } from "node:fs";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import appSource from "../app/App.tsx?raw";
import { PersonaPlaceMark } from "../app/PersonaPlaceHeader";
import { personaOfSubject, personaSubjectKey } from "../domain/conversationSubject";

const cssSource: string = readFileSync(new URL("../styles/app.css", import.meta.url), "utf8");

function body(signature: string): string {
  const start = appSource.indexOf(signature);
  expect(start, signature).toBeGreaterThanOrEqual(0);
  const end = appSource.indexOf("\n  }\n", start);
  return appSource.slice(start, end);
}

describe("CV-015.DS-001.US-1: the persona a conversation is with", () => {
  it("is read from the key by the subject module, and a Journey or an unreadable key names none", () => {
    expect(personaOfSubject(personaSubjectKey("estrategista")!)).toBe("estrategista");
    expect(personaOfSubject("mirror-desktop")).toBeNull();
    expect(personaOfSubject(personaSubjectKey("estrategista")!.replace("estrategista", ""))).toBeNull();
    expect(personaOfSubject("")).toBeNull();
  });
});

describe("CV-015.DS-001.US-1: the persona's place", () => {
  it("names the persona with its image, or its glyph when it has none", () => {
    const withImage = renderToStaticMarkup(<PersonaPlaceMark personaId="estrategista" image="data:image/png;base64,AAAA" />);
    expect(withImage).toContain('src="data:image/png;base64,AAAA"');
    expect(withImage).toContain("persona-place-mark has-image");
    const bare = renderToStaticMarkup(<PersonaPlaceMark personaId="estrategista" />);
    expect(bare).toContain("◇");
    expect(bare).not.toContain("<img");
  });

  // CV-015.DS-004, revised: its views are the Journey's own switcher (CV-015.DS-004.US-4), so it has no tabs of its own.
  it("draws no tabs of its own", () => {
    expect(cssSource).not.toContain(".persona-place-views");
  });
});

describe("CV-015.DS-001.US-1: the app opens a persona's conversation on a Journey's surface", () => {
  it("opens the conversation from the Personas tab, and the prompt from a name beside an answer", () => {
    expect(appSource).toContain("onOpenPersona={selectPersonaConversation}");
    expect(appSource).toContain("openPersonaId={selectedPersonaId ?? openPersonaId}");
    expect(appSource).toContain("<PersonaOpenerContext.Provider value={openPersona}>");
    const select = body("function selectPersonaConversation(");
    expect(select).toContain("personaSubjectKey(personaId)");
    expect(select).toContain("selectJourney(key)");
  });

  it("never takes another Journey's name, folder, colour or language for the persona", () => {
    const item = appSource.slice(appSource.indexOf("const selectedJourneyItem ="), appSource.indexOf("const selectedJourneyVisual ="));
    expect(item.indexOf("selectedPersonaEntry ?")).toBeGreaterThanOrEqual(0);
    expect(item.indexOf("selectedPersonaEntry ?")).toBeLessThan(item.indexOf("findJourneyById(journeyRegistry, selectedJourney)"));
    expect(appSource).toMatch(/const selectedPersonaEntry = selectedPersonaId\s*\?/);
  });

  // CV-015.DS-004, revised: the persona's place draws the Field Chamber's views where a Journey's stand.
  it("shows the persona's own views in place of the altitudes, decided by the chamber", () => {
    expect(appSource).toMatch(/const presentedJourneySurface = personaSurface\s*\? \{ altitude: "operational" as const, operationalSurface: personaSurface \}/);
    expect(appSource).toContain("{selectedPersonaId ? null : (\n              <JourneyAltitudeSwitcher");
    expect(appSource).toContain("const setupOffer = selectedPersonaId ? \"plain\" : journeySetupOffer(");
  });

  it("does not keep the persona as the active Journey, nor as a recent Journey", () => {
    const select = body("function selectJourney(");
    expect(select).toMatch(/if \(!personaOfSubject\(journeyId\)\) \{\s*setJourneyPreferences/);
    // CV-015.DS-006.US-2 keeps a persona's last work under its key, for its row in Activity; the Journeys' recency
    // is still never given a persona.
    const admitted = body("function recordAdmittedJourneyActivity(");
    expect(admitted.indexOf("if (personaOfSubject(ownerJourneyId)) return;")).toBeGreaterThan(-1);
    expect(admitted.indexOf("if (personaOfSubject(ownerJourneyId)) return;")).toBeLessThan(admitted.indexOf("markJourneyRecent"));
    expect(admitted.indexOf("if (personaOfSubject(ownerJourneyId)) return;")).toBeLessThan(admitted.indexOf("followRecentJourneyAdmission"));
  });

  it("keeps the persona selected when the Journey tree is reloaded", () => {
    const keeps = appSource.match(/selectionChanged && !selectedPersonaId/g) ?? [];
    expect(keeps.length).toBe(1);
    expect(appSource).toContain("if (reconciled.selectedJourneyId !== selectedJourney && !selectedPersonaId) setSelectedJourney(reconciled.selectedJourneyId);");
  });

  it("asks nothing of a Journey's briefing or projections for a persona", () => {
    expect(appSource).toContain("if (!runtimeBindingReady || !selectedJourney || !registryLoaded || selectedPersonaId) return;\n    let cancelled = false;\n    setJourneyProjections(undefined);");
    expect(appSource).toContain("if (!runtimeBindingReady || !selectedJourney || !registryLoaded || !levelBriefingWanted || selectedPersonaId) return;");
  });

  // CV-015.DS-004.US-3: the persona's menu sets its desk up again where a Journey's sets the Journey up again.
  it("offers no Journey setup in the persona's menu", () => {
    expect(appSource).toMatch(/\{selectedPersonaId \? \(\s*<button\s*type="button"\s*role="menuitem"\s*onClick=\{\(\) => \{ setJourneyMenuOpen\(false\); setUpPersonaDeskAgain\(selectedPersonaId\); \}\}/);
  });
});
