import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import appSource from "../app/App.tsx?raw";
import editorSource from "../app/PersonaPlaceEditor.tsx?raw";
import { PersonaPlaceViews } from "../app/PersonaPlaceHeader";
import { PersonaPromptView, PersonaSettingsView, type PersonaSettingsViewProps } from "../app/PersonaPlaceEditor";
import { settingsDraftOf } from "../domain/personaPlace";
import type { Persona } from "../domain/personaEditing";

// CV-015.DS-004.US-2: the persona shaped in its own place: Prompt holds the prompt alone, Settings the rest
// and the desk, in the words the plan's appendix holds.

const strategist: Persona = {
  id: "strategist",
  name: "Strategist",
  description: "Weighs the fronts.",
  prompt: "You are the Strategist.",
  routingKeywords: ["strategy", "runway"],
  updatedAt: "2026-12-22T10:00:00Z",
};

const noop = () => undefined;

function settings(overrides: Partial<PersonaSettingsViewProps> = {}): string {
  return renderToStaticMarkup(
    <PersonaSettingsView
      persona={strategist}
      personaName="Strategist"
      settings={settingsDraftOf(strategist)}
      unsaved={false}
      state="idle"
      stale={false}
      image={{ busy: false, saved: false, onChoose: noop, onChooseMedal: noop, onRemove: noop }}
      desk={{ kind: "ready", folder: "/Users/ana/Mirror Personas/strategist" }}
      briefing={{ status: "read", content: "## Description\n\nThe Strategist weighs the fronts." }}
      onSettings={noop}
      onSave={noop}
      onDiscard={noop}
      onReadAgain={noop}
      onOpenFolder={noop}
      onSetUpAgain={noop}
      onStartSetup={noop}
      onDelete={noop}
      {...overrides}
    />,
  );
}

describe("the place's four tabs", () => {
  it("are Conversation, Journal, Prompt and Settings, the shown one selected and an unsaved one marked", () => {
    const html = renderToStaticMarkup(
      <PersonaPlaceViews personaName="Strategist" view="settings" onView={noop} unsaved={{ prompt: true, settings: false }} />,
    );
    const labels = [...html.matchAll(/role="tab"[^>]*>([A-Za-z]+)/g)].map((match) => match[1]);
    expect(labels).toEqual(["Conversation", "Journal", "Prompt", "Settings"]);
    expect(html).toMatch(/aria-selected="true"[^>]*>Settings/);
    expect(html).toMatch(/>Prompt<span class="persona-place-view-unsaved" aria-label="not saved"><\/span>/);
  });
});

describe("Prompt", () => {
  it("holds the prompt alone, with its title and line", () => {
    const html = renderToStaticMarkup(
      <PersonaPromptView personaName="Strategist" prompt={strategist.prompt} unsaved={false} state="idle" stale={false}
        onPrompt={noop} onSave={noop} onDiscard={noop} onReadAgain={noop} />,
    );
    expect(html).toContain("<h2>Prompt</h2>");
    expect(html).toContain("Who Strategist is. Mirror loads it on every turn Strategist answers.");
    expect(html).toContain("You are the Strategist.");
    expect(html).not.toContain("Routing keywords");
    expect(html).not.toContain(">Description<");
    expect(html).toMatch(/<button[^>]*disabled=""[^>]*>Save<\/button>/);
  });

  it("says an unsaved change, and refuses a stale save in words with Read again", () => {
    const html = renderToStaticMarkup(
      <PersonaPromptView personaName="Strategist" prompt="Changed." unsaved state="error" stale
        onPrompt={noop} onSave={noop} onDiscard={noop} onReadAgain={noop} />,
    );
    expect(html).toContain("Changed, not saved.");
    expect(html).toContain(">Discard<");
    expect(html).toContain("Strategist was changed elsewhere since it was read. Read it again to see the change before saving yours.");
    expect(html).toContain(">Read again<");
  });
});

describe("Settings", () => {
  it("holds the persona, how Mirror chooses it, the desk, the briefing and the deletion, in that order", () => {
    const html = settings();
    const order = ["<h3>Persona</h3>", "<h3>How Mirror chooses it</h3>", "<h3>Desk</h3>", "<h3>Briefing</h3>", "Delete persona…"].map((part) => html.indexOf(part));
    expect(order.every((at) => at >= 0)).toBe(true);
    expect([...order].sort((left, right) => left - right)).toEqual(order);
    expect(html).toContain("The image is kept on this device, never in Mirror.");
    expect(html).toContain("<label>Name<");
    expect(html).toContain("Mirror chooses a turn&#x27;s persona by this description.");
    expect(html).toContain("Separated by commas or lines.");
    expect(html).not.toContain("You are the Strategist.");
    expect(html).toContain("/Users/ana/Mirror Personas/strategist");
    expect(html).toContain(">Open desk folder<");
    expect(html).toContain(">Set up desk again<");
    expect(html).toContain("The Strategist weighs the fronts.");
    expect(html).toContain("Written by the agent at the desk&#x27;s setup and as it works. Set up desk again brings it up to date.");
    expect(html).not.toMatch(/<textarea[^>]*>[^<]*The Strategist weighs/);
    expect(html).toContain("The desk folder is kept.");
  });

  it("says a desk that is not there yet, or gone, and a briefing not yet written", () => {
    const none = settings({ desk: { kind: "none" }, briefing: { status: "read", content: "" } });
    expect(none).toContain("No desk yet.");
    expect(none).toContain(">Start and set up<");
    expect(none).not.toContain("Open desk folder");
    expect(none).toContain("No briefing yet: it is written when the desk is set up.");
    const gone = settings({ desk: { kind: "gone", desk: "/d/strategist" } });
    expect(gone).toContain("The desk was at /d/strategist and is gone.");
  });

  it("says an unsaved change of its fields, apart from the image", () => {
    const html = settings({ unsaved: true, settings: { ...settingsDraftOf(strategist), description: "New." } });
    expect(html).toContain("Changed, not saved.");
    expect(html).toContain("New.");
  });
});

describe("each view sends only what it holds", () => {
  it("saves Prompt with the prompt's changes, and Settings with its fields', from the reading", () => {
    expect(editorSource).toContain("updatePersona(persona.id, persona.updatedAt, promptChanges(persona, prompt))");
    expect(editorSource).toContain("updatePersona(persona.id, persona.updatedAt, settingsChanges(persona, draft))");
  });

  it("is drawn in the place for Prompt and Settings, and Prompt no longer opens the dialog", () => {
    expect(appSource).toContain('{selectedPersonaId && (personaPlaceView === "prompt" || personaPlaceView === "settings") ? (');
    expect(appSource).not.toContain("onOpenPrompt={() => openPersona(selectedPersonaId)}");
  });
});
