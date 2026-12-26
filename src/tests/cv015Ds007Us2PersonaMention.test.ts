import { describe, expect, it } from "vitest";
import { insertMention, mentionQueryAt, personaMentions, turnMention } from "../domain/personaMention";
import { turnNamedPersona } from "../domain/personaChoice";
import type { PersonaListEntry } from "../domain/personaList";

// CV-015.DS-007.US-2 (D4): a persona named with @ answers the message it is sent in. The app reads
// the @ itself, with no model: at the start of a word, a persona's id or its name without spaces,
// letter case aside; the last one counts; the text goes as written.

const personas: PersonaListEntry[] = [
  { id: "ai-engineer", name: "AI Engineer", description: null },
  { id: "coach", name: "Coach", description: null },
  { id: "writer", name: "Writer", description: null },
  { id: "software-engineer", name: "Software Engineer", description: null },
];

describe("CV-015.DS-007.US-2: reading an @", () => {
  it("names a persona by its id or its name without spaces, letter case aside", () => {
    expect(turnMention("@coach what do you think?", personas)).toBe("coach");
    expect(turnMention("What does @Coach think?", personas)).toBe("coach");
    expect(turnMention("ask @software-engineer, please", personas)).toBe("software-engineer");
    expect(turnMention("(@writer) a line", personas)).toBe("writer");
  });

  it("leaves an @ inside a word, one followed by no persona, and a name with spaces as text", () => {
    expect(turnMention("write to voce@gmail.com", personas)).toBeUndefined();
    expect(turnMention("@someone said so", personas)).toBeUndefined();
    expect(turnMention("@AI Engineer, look", personas)).toBeUndefined();
    expect(turnMention("@coaching is not a persona", personas)).toBeUndefined();
    expect(turnMention("just text", personas)).toBeUndefined();
  });

  it("counts the last @ when a message names two", () => {
    expect(turnMention("@coach and then @writer", personas)).toBe("writer");
    expect(personaMentions("@coach and then @writer", personas)).toEqual([
      { start: 0, end: 6, personaId: "coach" },
      { start: 16, end: 23, personaId: "writer" },
    ]);
  });
});

describe("CV-015.DS-007.US-2: the list at the @", () => {
  it("opens while the caret is in an @ word at the start of a word", () => {
    expect(mentionQueryAt("@", 1)).toEqual({ start: 0, end: 1, query: "" });
    expect(mentionQueryAt("ask @co", 7)).toEqual({ start: 4, end: 7, query: "co" });
    expect(mentionQueryAt("ask @co now", 7)).toEqual({ start: 4, end: 7, query: "co" });
    expect(mentionQueryAt("voce@gm", 7)).toBeUndefined();
    expect(mentionQueryAt("ask @co now", 11)).toBeUndefined();
    expect(mentionQueryAt("ask co", 6)).toBeUndefined();
  });

  it("writes the persona chosen as @<id> and a space, and puts the caret after it", () => {
    expect(insertMention("ask @co now", { start: 4, end: 7 }, "coach")).toEqual({ text: "ask @coach now", caret: 11 });
    expect(insertMention("@", { start: 0, end: 1 }, "ai-engineer")).toEqual({ text: "@ai-engineer ", caret: 13 });
  });
});

describe("CV-015.DS-007.US-2: the @ against the button", () => {
  const personaIds = personas.map((entry) => entry.id);

  it("wins over the persona fixed for the conversation, for its message", () => {
    expect(turnNamedPersona({ mentioned: "coach", chosen: "writer", personaIds })).toEqual({ namedPersona: "coach" });
  });

  // RS045 CR422 calls any other persona there; its own stays text.
  it("is text in a persona's own place when it names that persona", () => {
    expect(turnNamedPersona({ heldPersona: "coach", mentioned: "coach", personaIds })).toEqual({});
  });
});
