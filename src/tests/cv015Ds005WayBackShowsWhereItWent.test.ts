import { describe, expect, it } from "vitest";
import appSource from "../app/App.tsx?raw";

function body(signature: string): string {
  const start = appSource.indexOf(signature);
  expect(start, signature).toBeGreaterThanOrEqual(0);
  return appSource.slice(start, appSource.indexOf("\n  }\n", start));
}

// Found validating DS-005, step 7: Open it went to the persona's conversation and left the sidebar on the Journeys.
describe("CV-015.DS-005: a way back to a persona's conversation shows it in the sidebar", () => {
  it("moves the sidebar to the Personas and discloses a specific conversation's list", () => {
    const way = body("function openJourneyMemoryConversation(");
    const persona = way.slice(way.indexOf('target.kind === "persona_conversation"'), way.indexOf('target.kind === "journey_conversation"'));
    expect(persona).toContain('setSidebarView("personas")');
    expect(persona).toContain('dispatchConversationExpansion({ type: "expand", journeyId: key })');
  });

  it("moves the sidebar to the Journeys when a persona's memory leads into a Journey's conversation", () => {
    expect(body("async function openPersonaMemoryConversation(")).toContain('setSidebarView("journeys")');
  });
});
