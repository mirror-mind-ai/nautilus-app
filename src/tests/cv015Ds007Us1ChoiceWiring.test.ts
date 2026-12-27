import { describe, expect, it } from "vitest";
import { turnNamedPersona } from "../domain/personaChoice";
import appSource from "../app/App.tsx?raw";

// CV-015.DS-007.US-1: which persona a turn names, and how the app wires the button, the kept
// choice and the waiting messages into the turn it sends.

describe("CV-015.DS-007.US-1: the persona a turn names", () => {
  const personaIds = ["coach", "strategist"];

  // RS045 CR422: there only an @ calls another persona; the button has no say.
  it("names no persona from the button in a persona's own conversation, which holds its persona", () => {
    expect(turnNamedPersona({ heldPersona: "coach", chosen: "strategist", personaIds })).toEqual({});
  });

  it("names the persona the waiting messages carry, before the button's", () => {
    expect(turnNamedPersona({ queuedPersona: "coach", chosen: "strategist", personaIds })).toEqual({ namedPersona: "coach" });
  });

  it("says which persona is gone when the waiting messages carry one no longer kept", () => {
    expect(turnNamedPersona({ queuedPersona: "writer", chosen: "strategist", personaIds })).toEqual({ gone: "writer" });
  });

  it("names the persona fixed for the conversation, or nothing while Mirror chooses", () => {
    expect(turnNamedPersona({ chosen: "strategist", personaIds })).toEqual({ namedPersona: "strategist" });
    expect(turnNamedPersona({ personaIds })).toEqual({});
    expect(turnNamedPersona({ chosen: "writer", personaIds })).toEqual({});
  });
});

describe("CV-015.DS-007.US-1: the app's wiring", () => {
  it("draws the button before 📎, in a Journey's conversation only", () => {
    const actions = appSource.slice(appSource.indexOf('<div className="composer-inline-actions">'));
    const button = actions.indexOf("<PersonaChoiceButton");
    expect(button).toBeGreaterThan(-1);
    expect(button).toBeLessThan(actions.indexOf('aria-label="Anexar arquivos"'));
    expect(actions.slice(0, button)).toContain("{!selectedPersonaId ? (");
  });

  it("reads the kept choices once the home is bound, and lets go of those whose persona is gone", () => {
    expect(appSource).toContain("loadPersonaChoices().then(");
    expect(appSource).toContain("choicesAfterPersonaList(personaChoicesRef.current, personaListReading.personas.map((entry) => entry.id))");
  });

  it("sends the persona the turn names, and holds waiting messages whose persona is gone", () => {
    // CR433: on the turn's profile, the conversation's unless an intent was chosen when sending.
    expect(appSource).toContain("livePiAgentStream(packet, turnProviderConfig, runAuthority, undefined, turnChoice)");
    expect(appSource).toContain("is no longer a persona. Choose who answers, then send again.");
    expect(appSource).toContain("dropQueuePersona(holdQueue(current, queued.key, reason), queued.key)");
  });

  it("gives a waiting message the persona fixed for its conversation, and keeps it with the queue", () => {
    // US-2 put the message's own @ before it; RS045 CR422 left only the @ in a persona's conversation.
    expect(appSource).toContain("const persona = heldPersona ? mentioned : mentioned ?? personaChoicesRef.current[key];");
    expect(appSource).toContain("enqueueMessage(compactionQueuesRef.current, key, draftRef.current, persona)");
    expect(appSource).toContain("queuedPersonas: queuedPersonasForStorage(");
    expect(appSource).toContain("queuesRestoredAfterRestart(loadedComposerDrafts.queued, loadedComposerDrafts.queuedPersonas)");
  });
});
