import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
// @ts-expect-error Vitest runs in Node; production code has no Node dependency.
import { existsSync, readFileSync } from "node:fs";
import appSource from "../app/App.tsx?raw";
import speechSource from "../app/Speech.tsx?raw";
import placeSource from "../domain/personaPlace.ts?raw";
import { BriefingDocument } from "../app/JourneyBriefingPanel";
import { PersonaBriefingView } from "../app/PersonaBriefingView";
import { PersonaContextMenu } from "../app/PersonaContextMenu";
import { NewPersonaForm, PersonaForm } from "../app/PersonaScreen";
import { draftFromPersona, type Persona } from "../domain/personaEditing";
import { newPersonaDraft } from "../domain/personaLifecycle";

// CV-015.DS-004.US-3: the Briefing in view, the rest behind a door. The persona's briefing is a view; the persona is
// changed through the Journey's two doors, Edit… on its row's right-click and Set up desk again… in the header's ⋯,
// with one form that creates and edits (D6, as the Navigator corrected it); its name beside an answer in a Journey's
// conversation leads to its place (D7, corrected). The first round's Prompt and Settings views are gone (D9).

const strategist: Persona = {
  id: "strategist",
  name: "Strategist",
  description: "Weighs the fronts against each other.",
  prompt: "You are the Strategist.",
  routingKeywords: ["strategy", "runway"],
  updatedAt: "2026-12-22T10:00:00Z",
};
const exists = (path: string) => existsSync(new URL(path, import.meta.url)) as boolean;
const manual = (path: string) => readFileSync(new URL(`../../docs/manual/${path}`, import.meta.url), "utf8") as string;

describe("the persona's Briefing view", () => {
  const draw = (status: "ready" | "loading" | "failed", briefing = "# Strategist\n\n## Description\n\nA mesa da Strategist.\n") => renderToStaticMarkup(
    <PersonaBriefingView personaName="Strategist" briefing={briefing} status={status} onReload={() => undefined} setUpAgain={{ onSetUpAgain: () => undefined }} />,
  );

  it("draws the briefing the agent wrote, read only, with the persona's line, ↻ and Set up desk again", () => {
    const html = draw("ready");
    expect(html).toContain('id="operational-briefing-panel"');
    expect(html).toContain("Kept by Mirror for Strategist, written by the agent at its desk");
    expect(html).toContain('aria-label="Reload the briefing"');
    expect(html).toContain("A mesa da Strategist.");
    expect(html).toContain(">Set up desk again<");
    expect(html).toContain("The agent compares it with what this desk already has and changes only what differs.");
    expect(html).not.toContain("Set up this Journey again");
    expect(html).not.toContain("<textarea");
  });

  it("draws none of the Journey's checks, and says an empty briefing in the persona's words", () => {
    expect(draw("ready")).not.toContain("journey-briefing-check");
    expect(draw("ready", "")).toContain("Strategist records no briefing text yet. It is written when the desk is set up.");
  });

  it("leaves a Journey's briefing document as it was", () => {
    const html = renderToStaticMarkup(<BriefingDocument briefing="" status="ready" setUpAgain={{ onSetUpAgain: () => undefined }} />);
    expect(html).toContain("This Journey records no briefing text yet.");
    expect(html).toContain(">Set up this Journey again<");
  });

  it("is drawn in the Briefing position, read while it is shown, with the desk's absence said as the Desk says it", () => {
    expect(appSource).toContain('{selectedPersonaId && personaSurface === "briefing" ? (');
    expect(appSource).toContain("readPersonaBriefing(personaId).then(");
    expect(appSource).toContain('if (!personaId || personaSurface !== "briefing") return;');
    expect(appSource).toMatch(/<PersonaDeskAbsent\s+view="Briefing"/);
  });
});

describe("the two doors", () => {
  const menu = renderToStaticMarkup(
    <PersonaContextMenu personaId="strategist" label="Strategist" x={0} y={0} returnFocusTo={null}
      onOpen={() => undefined} onEdit={() => undefined} onSetUpDeskAgain={() => undefined} onDelete={() => undefined} onDismiss={() => undefined} />,
  );

  it("offers Open, Edit…, Set up desk again and Delete on the row's right-click, in that order", () => {
    const items = [...menu.matchAll(/role="menuitem"[^>]*>([^<]+)</g)].map((match) => match[1]);
    expect(items).toEqual(["Open", "Edit…", "Set up desk again", "Delete persona…"]);
  });

  it("opens the persona's form from Edit…", () => {
    expect(appSource).toContain("onEdit={(personaId) => { setPersonaMenu(null); setOpenPersonaId(personaId); }}");
    expect(appSource).toMatch(/\{openPersonaId \? \(\s*<PersonaScreen/);
  });

  it("shows Set up desk again… in the header's ⋯ where a Journey's shows Set up this Journey again…", () => {
    const menuStart = appSource.indexOf("CR375 (CV-017.DS-006.US-1): the setup message again, after the app has changed.");
    const header = appSource.slice(menuStart, appSource.indexOf("Reset agent context…", menuStart));
    expect(header).toContain("Set up this Journey again…");
    expect(header).toContain("Set up desk again…");
    expect(header).toContain("setUpPersonaDeskAgain(selectedPersonaId)");
  });
});

describe("one form creates and edits a persona", () => {
  const edit = renderToStaticMarkup(
    <PersonaForm persona={strategist} draft={draftFromPersona(strategist)} state="idle" onDraft={() => undefined} onSave={() => undefined}
      onClose={() => undefined} onChooseImage={() => undefined} onRemoveImage={() => undefined} onDelete={() => undefined} />,
  );
  const create = renderToStaticMarkup(
    <NewPersonaForm draft={newPersonaDraft()} state="idle" onDraft={() => undefined} onCreate={() => undefined} onClose={() => undefined} />,
  );
  const labels = (html: string) => [...html.matchAll(/<label>([A-Za-z ]+)</g)].map((match) => match[1]);

  it("carries the same fields, in the same order, in both modes", () => {
    expect(labels(edit)).toEqual(["Name", "Id", "Description", "Prompt", "Routing keywords"]);
    expect(labels(create)).toEqual(labels(edit));
    expect(edit).toContain('class="settings-window journey-admin-dialog persona-screen"');
    expect(create).toContain('class="settings-window journey-admin-dialog persona-screen"');
  });

  it("keeps the id read only when editing, and says why", () => {
    expect(edit).toMatch(/<label>Id<input readOnly=""[^>]*value="strategist"/);
    expect(edit).toContain("The id is this persona&#x27;s id in Mirror. Its Conversation and memories are kept under it, so it cannot be changed here.");
  });

  it("lets the id be typed when creating, with the image waiting for the persona to exist", () => {
    expect(create).not.toMatch(/<label>Id<input readOnly/);
    expect(create).toContain("Cannot be changed once the persona is created.");
    expect(create).toContain("An image can be chosen later, from the persona&#x27;s Edit….");
    expect(create).toContain(">Create persona<");
    expect(edit).toContain("Delete persona…");
  });
});

describe("a persona's name beside an answer leads to its place", () => {
  it("selects the persona's place, on the view it was last on, as its row does", () => {
    expect(appSource).toContain("const openPersona = useCallback((personaId: string) => selectPersonaConversationRef.current(personaId), []);");
    expect(appSource).toContain("<PersonaOpenerContext.Provider value={openPersona}>");
  });

  it("stays a name when its persona is no longer in Mirror", () => {
    expect(speechSource).toContain("PersonaOpenableContext");
    expect(speechSource).toMatch(/openPersona && personaId && \(canOpenPersona\?\.\(personaId\) \?\? true\)/);
    expect(appSource).toContain("<PersonaOpenableContext.Provider value={personaOpenable}>");
  });
});

describe("the first round's Prompt and Settings views are gone", () => {
  it("leaves no editor in the place, no drafts and no own tabs", () => {
    expect(exists("../app/PersonaPlaceEditor.tsx")).toBe(false);
    expect(appSource).not.toContain("PersonaPlaceEditor");
    expect(appSource).not.toContain("personaPlaceDrafts");
    for (const gone of ["PERSONA_PLACE_VIEWS", "withPromptDraft", "PERSONA_STALE_MESSAGE", "deskSectionOf"]) expect(placeSource).not.toContain(gone);
  });

  it("no longer opens the desk from a view: the header's folder link does", () => {
    expect(appSource).not.toContain("openSelectedPersonaDesk");
    expect(appSource).not.toContain("openPersonaDesk");
  });
});

describe("the manual says where the persona is changed", () => {
  it("in English and in its Portuguese pair", () => {
    const english = manual("guide/personas.md");
    expect(english).toContain("Right-click the persona's row and choose **Edit…**");
    expect(english).not.toContain("**Prompt** holds the prompt alone");
    expect(manual("pt-BR/guide/personas.md")).toContain("clique com o botão direito na linha da persona e escolha **Edit…**");
  });
});
