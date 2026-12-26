import { describe, expect, it } from "vitest";
import { createMissionExtractionPacket, type NautilusGrammarState } from "../agent/piTaskPacket";
import { createPiInvocationPrompt } from "../agent/piProcessStream";
import { personaSubjectKey } from "../domain/conversationSubject";
import { turnNamedPersona } from "../domain/personaChoice";
import { mentionablePersonas, turnMention } from "../domain/personaMention";
import type { PersonaListEntry } from "../domain/personaList";
import appSource from "../app/App.tsx?raw";

// RS045 CR422: in a persona's conversation an @ calls another persona for that message (DS-007's D6
// reversed for the @ alone); the conversation stays with its persona, and the one called only answers.

const personas: PersonaListEntry[] = [
  { id: "coach", name: "Coach", description: null },
  { id: "professora", name: "Professora", description: null },
  { id: "ai-engineer", name: "AI Engineer", description: null },
];
const currentState: NautilusGrammarState = {
  identity: { name: "Nautilus", methodVersion: "0.1.0-experimental", protocolVersion: "0.1.0", schemaVersion: "0.1.0", grammarStatus: "experimental" },
};
const personaIds = personas.map((entry) => entry.id);

describe("CR422: the personas an @ can call", () => {
  it("are all of them in a Journey's conversation", () => {
    expect(mentionablePersonas(personas, undefined)).toEqual(personas);
  });

  it("are every persona but the conversation's own in a persona's conversation", () => {
    expect(mentionablePersonas(personas, "coach").map((entry) => entry.id)).toEqual(["professora", "ai-engineer"]);
  });

  it("leave the conversation's own persona as text, so its @ is an ordinary message", () => {
    expect(turnMention("@coach what now?", mentionablePersonas(personas, "coach"))).toBeUndefined();
    expect(turnMention("@professora explain what he just said", mentionablePersonas(personas, "coach"))).toBe("professora");
  });
});

describe("CR422: the persona a turn names in a persona's conversation", () => {
  it("is the persona its @ calls", () => {
    expect(turnNamedPersona({ heldPersona: "coach", mentioned: "professora", personaIds })).toEqual({ namedPersona: "professora" });
  });

  it("is none for an @ of the conversation's own persona, or of no persona", () => {
    expect(turnNamedPersona({ heldPersona: "coach", mentioned: "coach", personaIds })).toEqual({});
    expect(turnNamedPersona({ heldPersona: "coach", mentioned: "ghost", personaIds })).toEqual({});
  });

  it("is never the button's: the conversation belongs to its persona (decision 1)", () => {
    expect(turnNamedPersona({ heldPersona: "coach", chosen: "professora", personaIds })).toEqual({});
  });

  it("is the one a waiting message called, or says it is gone", () => {
    expect(turnNamedPersona({ heldPersona: "coach", queuedPersona: "professora", personaIds })).toEqual({ namedPersona: "professora" });
    expect(turnNamedPersona({ heldPersona: "coach", queuedPersona: "writer", personaIds })).toEqual({ gone: "writer" });
  });

  it("is none on the message after, which carries no @", () => {
    expect(turnNamedPersona({ heldPersona: "coach", personaIds })).toEqual({});
  });
});

describe("CR422: the called persona only answers (decision 4)", () => {
  const packet = (extra: Record<string, unknown> = {}) => ({
    ...createMissionExtractionPacket({
      currentState,
      conversation: [{ id: "msg-1", role: "user", content: "@professora explain what he just said", createdAt: "now" }],
      journeyId: personaSubjectKey("coach")!,
    }),
    ...extra,
  });

  it("is told in the persona's envelope that it was called for this message and writes nothing at the desk", () => {
    const prompt = createPiInvocationPrompt(packet({ calledPersona: "professora" }), "mirror");
    expect(prompt.startsWith("[Nautilus Persona authority]\nThis conversation is with the persona: coach\n")).toBe(true);
    expect(prompt).toContain(
      "For this message only, the Navigator called the persona: professora. It answers this message with the conversation in front of it; the conversation stays with coach.",
    );
    expect(prompt).toContain("The called persona only answers: it writes nothing at this desk, neither the journal, nor the agreements, nor the briefing.");
    expect(prompt.endsWith("User request:\n@professora explain what he just said")).toBe(true);
  });

  it("leaves the envelope as it was when no persona was called", () => {
    const prompt = createPiInvocationPrompt(packet(), "mirror");
    expect(prompt).not.toContain("called the persona");
    expect(prompt).not.toContain("The called persona only answers");
  });
});

describe("CR422: the app's wiring", () => {
  it("offers the @ in a persona's conversation too, never on a steer, without the conversation's own persona", () => {
    expect(appSource).toContain("const selectedMentionablePersonas = useMemo(() => mentionablePersonas(personaListReading.personas, selectedPersonaId), [personaListReading.personas, selectedPersonaId]);");
    expect(appSource).toContain("const mentionAllowed = !selectedCanSteer && selectedMentionablePersonas.length > 0;");
    expect(appSource).toContain("options={mentionOptions(selectedMentionablePersonas, mentionQuery.query)}");
    expect(appSource).not.toContain("mentionOptions(personaListReading.personas,");
  });

  it("draws the line that says who answers wherever the draft calls a persona, never on a steer", () => {
    expect(appSource).toContain("{draftMention && !selectedCanSteer ? (");
    expect(appSource).not.toContain("turnMention(text, personaListReading.personas)");
  });

  it("names the conversation's persona as held, and the one called, in the turn it sends", () => {
    expect(appSource).toContain("const mentioned = queued ? undefined : turnMention(content, selectedMentionablePersonas);");
    expect(appSource).toContain("...(heldPersona ? { heldPersona } : {}),");
    expect(appSource).toContain("...(sendingPersonaId && turnPersona.namedPersona ? { calledPersona: turnPersona.namedPersona } : {}),");
  });

  it("lets a waiting message keep the persona its @ called, and never the button's in a persona's place", () => {
    expect(appSource).toContain("const persona = heldPersona ? mentioned : mentioned ?? personaChoicesRef.current[key];");
  });
});
