// @ts-expect-error Vitest runs in Node; production code has no Node dependency.
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { conversationDraftKey } from "../domain/conversationSpaces";
import { MIRROR_GUIDE_PERSONA_ID, withMirrorGuide } from "../domain/myMirrorStart";
import { parsePersonaChoices, persistedPersonaChoices, turnNamedPersona } from "../domain/personaChoice";

// RS034 CR420: the Mirror Guide answers in My Mirror. The Core seeds it and names it My Mirror's default
// persona; the app fixes it in My Mirror's Conversation when How do I Start is pressed, with the persona
// choice a person can make in any Journey (CV-015.DS-007), so the first turn and every later one are the
// Guide's until the person changes it.

describe("RS034 CR420 the Mirror Guide fixed in My Mirror", () => {
  const key = conversationDraftKey("my-mirror");

  it("is the persona the Core seeds as mirror-guide", () => {
    expect(MIRROR_GUIDE_PERSONA_ID).toBe("mirror-guide");
  });

  it("is chosen for My Mirror's own Conversation when nobody is chosen there", () => {
    expect(withMirrorGuide({ caderno: "writer" }, key)).toEqual({ caderno: "writer", "my-mirror": "mirror-guide" });
  });

  it("never replaces a persona the person already chose there", () => {
    expect(withMirrorGuide({ "my-mirror": "coach" }, key)).toEqual({ "my-mirror": "coach" });
  });

  it("names the Guide for the turn, even while the persona list is still being read", () => {
    const choices = withMirrorGuide({}, key);
    expect(turnNamedPersona({ chosen: choices[key], personaIds: ["coach", "mirror-guide"] })).toEqual({ namedPersona: "mirror-guide" });
    expect(turnNamedPersona({ chosen: choices[key], personaIds: [choices[key]] })).toEqual({ namedPersona: "mirror-guide" });
  });

  it("is kept across a restart, as every persona choice is", () => {
    const choices = withMirrorGuide({}, key);
    expect(parsePersonaChoices(JSON.parse(JSON.stringify(persistedPersonaChoices(choices))))).toEqual(choices);
  });
});

describe("RS034 CR420 How do I Start in App.tsx", () => {
  const app = readFileSync(new URL("../app/App.tsx", import.meta.url), "utf8");
  const start = app.slice(app.indexOf("async function startMyMirror("), app.indexOf("\n  }\n", app.indexOf("async function startMyMirror(")));

  it("fixes the Guide before the Journey starts, so the message it sends is already the Guide's", () => {
    const fixed = start.indexOf("updatePersonaChoices(withMirrorGuide(personaChoicesRef.current, conversationDraftKey(journeyId)))");
    expect(fixed).toBeGreaterThan(-1);
    expect(fixed).toBeLessThan(start.indexOf("startSelectedJourney("));
  });
});
