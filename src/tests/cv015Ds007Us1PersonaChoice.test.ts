import { describe, expect, it } from "vitest";
import {
  choicesAfterPersonaList,
  choosePersona,
  lastTurnPersona,
  parsePersonaChoices,
  persistedPersonaChoices,
  whoAnswers,
} from "../domain/personaChoice";

// CV-015.DS-007.US-1 (D3): the persona a person fixes for a conversation, kept by the app per
// conversation, with Mirror choosing wherever nothing is kept.

describe("CV-015.DS-007.US-1: the persona chosen for a conversation", () => {
  it("is kept per conversation and cleared by giving the choice back", () => {
    let choices = choosePersona({}, "mirror-desktop", "strategist");
    choices = choosePersona(choices, "mirror-desktop__conversation_6162", "coach");
    expect(choices).toEqual({ "mirror-desktop": "strategist", "mirror-desktop__conversation_6162": "coach" });
    expect(choosePersona(choices, "mirror-desktop", null)).toEqual({ "mirror-desktop__conversation_6162": "coach" });
  });

  it("reads back what it wrote, and anything else as nothing chosen", () => {
    const choices = { "mirror-desktop": "strategist" };
    expect(persistedPersonaChoices(choices)).toEqual({ schemaVersion: "1.0.0", choices });
    expect(parsePersonaChoices(JSON.parse(JSON.stringify(persistedPersonaChoices(choices))))).toEqual(choices);
    for (const bad of [null, "x", { schemaVersion: "2.0.0", choices }, { schemaVersion: "1.0.0" }, { schemaVersion: "1.0.0", choices: [] }]) {
      expect(parsePersonaChoices(bad)).toEqual({});
    }
    // An entry that is not a conversation key and a persona's id is dropped alone.
    expect(parsePersonaChoices({ schemaVersion: "1.0.0", choices: { "mirror-desktop": "strategist", "../x": "coach", journey: "Not An Id", other: 3 } }))
      .toEqual({ "mirror-desktop": "strategist" });
  });

  it("goes back to Mirror choosing when its persona is no longer a persona, and says which", () => {
    const choices = { "mirror-desktop": "strategist", "nautilus-site": "coach" };
    expect(choicesAfterPersonaList(choices, ["coach", "writer"])).toEqual({
      choices: { "nautilus-site": "coach" },
      gone: { "mirror-desktop": "strategist" },
    });
    expect(choicesAfterPersonaList(choices, ["coach", "strategist"])).toEqual({ choices, gone: {} });
  });

  it("knows the persona the Core certified for the last answer", () => {
    expect(lastTurnPersona([])).toBeUndefined();
    expect(lastTurnPersona([
      { role: "assistant", content: "✦ Persona: coach\n\nFirst." },
      { role: "user", content: "And now?" },
      { role: "assistant", content: "✦ Persona: ai-engineer\n\nSecond." },
    ])).toBe("ai-engineer");
    // A last answer without a persona has none, whatever came before it.
    expect(lastTurnPersona([
      { role: "assistant", content: "✦ Persona: coach\n\nFirst." },
      { role: "assistant", content: "No persona here." },
    ])).toBeUndefined();
  });

  it("says who answers on the button, in the plan's words", () => {
    const known: Record<string, string> = { strategist: "Strategist", "ai-engineer": "AI Engineer" };
    const names = (id: string) => known[id] ?? id;
    expect(whoAnswers({}, names)).toEqual({ chosen: undefined, label: "Who answers: Mirror chooses", title: "Who answers: Mirror chooses" });
    expect(whoAnswers({ lastTurn: "ai-engineer" }, names)).toEqual({
      chosen: undefined,
      label: "Who answers: Mirror chooses",
      title: "Who answers: Mirror chooses\nLast turn: AI Engineer",
    });
    expect(whoAnswers({ chosen: "strategist", lastTurn: "ai-engineer" }, names)).toEqual({
      chosen: "strategist",
      label: "Strategist",
      title: "Strategist answers in this conversation",
    });
    expect(whoAnswers({ gone: "strategist" }, names)).toEqual({
      chosen: undefined,
      label: "Who answers: Mirror chooses",
      title: "Strategist is no longer a persona.",
    });
  });
});
