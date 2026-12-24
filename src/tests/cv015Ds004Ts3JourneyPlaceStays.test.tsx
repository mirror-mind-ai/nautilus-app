import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
// @ts-expect-error Vitest runs in Node; production code has no Node dependency.
import { readFileSync } from "node:fs";
import appSource from "../app/App.tsx?raw";
import speechSource from "../app/Speech.tsx?raw";
import { PersonaForm } from "../app/PersonaScreen";
import { draftFromPersona, type Persona } from "../domain/personaEditing";
import { rememberJourneyView, surfaceToPresentForJourney, EMPTY_JOURNEY_VIEW_MEMORY } from "../domain/journeyViewMemory";
import { OperationalWorkspaceSwitcher } from "../app/OperationalWorkspaceSwitcher";
import { DEFAULT_APP_CHAMBERS, withChamberOn } from "../domain/appChambers";

// CV-015.DS-004.TS-3: giving a persona four views takes nothing from a Journey. Pinned before any change:
// a Journey's header, the memory of where the person was in each Journey, and the dialog a persona's name opens.

const strategist: Persona = {
  id: "strategist",
  name: "Strategist",
  description: "Weighs the fronts against each other.",
  prompt: "You are the Strategist.",
  routingKeywords: ["strategy", "runway"],
  updatedAt: "2026-12-22T10:00:00Z",
};

function dialogMarkup(): string {
  return renderToStaticMarkup(
    <PersonaForm
      persona={strategist}
      draft={draftFromPersona(strategist)}
      state="idle"
      onDraft={() => undefined}
      onSave={() => undefined}
      onClose={() => undefined}
      onChooseImage={() => undefined}
      onRemoveImage={() => undefined}
      onDelete={() => undefined}
    />,
  );
}

describe("a Journey's header stays as it is", () => {
  // Revised with the plan (2026-12-22): a persona's place now draws the same switcher, named for a Role.
  it("draws the altitudes and the operational views when no persona is selected", () => {
    expect(appSource).toMatch(/\{selectedPersonaId \? null : \(\s*<JourneyAltitudeSwitcher\s+value=\{presentedAltitude\}/);
    expect(appSource).toMatch(/<OperationalWorkspaceSwitcher\s+place=\{selectedPersonaId \? "persona" : "journey"\}/);
    expect(appSource).toContain("if (!selectedPersonaId) setSelectedOperationalSurface(surface);");
  });

  it("presents a Journey's own altitude and surface, never the persona place's", () => {
    expect(appSource).toContain("normalizeJourneySurfaceSelection(selectedAltitude, selectedOperationalSurface, chambers)");
  });
});

// Pinned before the revision (2026-12-22): a Journey's switcher and its Field, which a persona's place now shares.
describe("a Journey's views and Field stay as they are", () => {
  const tabs = (markup: string) => [...markup.matchAll(/role="tab"[^>]*>.*?<span>([^<]+)<\/span><\/button>/g)].map((match) => match[1]);

  it("draws Conversation, Field, Canvas, Memory and Briefing with the Field Chamber on, and nothing with it off", () => {
    const on = renderToStaticMarkup(<OperationalWorkspaceSwitcher value="chat" onChange={() => undefined} chambers={withChamberOn(DEFAULT_APP_CHAMBERS, "journey", true)} />);
    expect(tabs(on)).toEqual(["Conversation", "Field", "Canvas", "Memory", "Briefing"]);
    expect(renderToStaticMarkup(<OperationalWorkspaceSwitcher value="chat" onChange={() => undefined} chambers={DEFAULT_APP_CHAMBERS} />)).toBe("");
  });

  it("roots a Journey's Field at the Journey and remembers its tree in the Journey view memory", () => {
    expect(appSource).toContain("rememberedView={recallJourneyView(journeyViewMemory, selectedJourneyItem.id)?.field}");
    expect(appSource).toContain("onViewChange={rememberFieldView}");
    expect(appSource).toContain("setJourneyViewMemory((current) => rememberJourneyView(current, journeyId, { field }));");
  });
});

describe("where the person was in each Journey is remembered as before", () => {
  it("keeps a Journey's altitude and surface and gives them back", () => {
    const memory = rememberJourneyView(EMPTY_JOURNEY_VIEW_MEMORY, "maestro", { altitude: "operational", operationalSurface: "memory" });
    expect(surfaceToPresentForJourney(memory, "maestro")).toEqual({ altitude: "operational", operationalSurface: "memory" });
    expect(surfaceToPresentForJourney(memory, "o-espelho")).toEqual({ altitude: "operational", operationalSurface: "chat" });
  });

  it("remembers the Journey being left, on its way out", () => {
    const start = appSource.indexOf("Leaving a Journey keeps the tab it was on");
    const effect = appSource.slice(start, appSource.indexOf("}, [selectedJourney, preferencesLoaded]);", start));
    expect(effect).toContain("rememberJourneyView(memory, leaving, {");
    // The Journey's own tab, never what a persona's place presents on the render that arrives at it.
    expect(effect).toContain("altitude: journeyOwnSurface.altitude,");
    expect(effect).toContain("operationalSurface: journeyOwnSurface.operationalSurface,");
    expect(appSource).toContain("const journeyOwnSurface = normalizeJourneySurfaceSelection(selectedAltitude, selectedOperationalSurface, chambers);");
  });
});

// Revised with the plan (D7, as the Navigator corrected it): a persona's name leads to its place, and the dialog
// opens from Edit…; the dialog's fields, notes and actions stay as they were.
describe("CR217's dialog keeps its fields and doors", () => {
  it("is offered to every answer through the opener, and the dialog opens from the row's Edit…", () => {
    expect(speechSource).toContain("PersonaOpenerContext");
    expect(appSource).toContain("<PersonaOpenerContext.Provider value={openPersona}>");
    expect(appSource).toMatch(/\{openPersonaId \? \(\s*<PersonaScreen/);
  });

  it("keeps the dialog's fields, in their order, its notes and its actions", () => {
    const markup = dialogMarkup();
    const order = ["Name", "Description", "Prompt", "Routing keywords"].map((label) => markup.indexOf(`<label>${label}<`));
    expect(order.every((at) => at >= 0)).toBe(true);
    expect([...order].sort((left, right) => left - right)).toEqual(order);
    expect(markup).toContain('role="dialog"');
    expect(markup).toContain("Mirror chooses a turn&#x27;s persona by this description.");
    expect(markup).toContain("A changed prompt reaches each Conversation the next time this persona speaks there, open ones included.");
    expect(markup).toContain("Separated by commas or lines.");
    expect(markup).toContain("Kept on this device, not in Mirror. Saved as soon as you choose it, apart from the Save below.");
    expect(markup).toContain("Delete persona…");
    expect(markup).toContain(">Save<");
  });
});

// After the views were built: the fences.
describe("the persona's views stay out of a Journey's", () => {
  const start = appSource.indexOf("Leaving a Journey keeps the tab it was on");
  const effect = appSource.slice(start, appSource.indexOf("}, [selectedJourney, preferencesLoaded]);", start));

  it("never remember a persona's key in the Journey view memory, which is kept in the preference file", () => {
    expect(effect).toContain("if (leaving && !personaOfSubject(leaving)) {");
  });

  it("keep the persona's view in its own memory, never written to a file", () => {
    expect(appSource).toContain("const [personaPlaceMemory, setPersonaPlaceMemory] = useState(EMPTY_PERSONA_PLACE_MEMORY);");
    expect(appSource).not.toMatch(/personaPlaceMemory[^;\n]*(journeyViewById|savePreferences|persist)/);
    expect(appSource).not.toMatch(/rememberJourneyView\([^)]*personaSurface/);
  });

  it("no longer open the dialog from the place's own tabs", () => {
    expect(appSource).not.toContain("onOpenPrompt");
  });

  // Revised: the persona's tabs are the Journey's switcher, with the switcher's own ink in every theme.
  it("are the Journey's switcher, with no tabs of their own to paint", () => {
    const css = readFileSync(new URL("../styles/app.css", import.meta.url), "utf8") as string;
    expect(css).not.toContain(".persona-place-view");
    expect(appSource).not.toContain("<PersonaPlaceViews");
  });

  it("never write a persona's Desk tree to the Journey view memory", () => {
    expect(appSource).toContain("onViewChange={rememberDeskView}");
    expect(appSource).not.toMatch(/rememberDeskView[\s\S]{0,300}setJourneyViewMemory/);
  });
});
