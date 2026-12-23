import { describe, expect, it } from "vitest";
import appSource from "../app/App.tsx?raw";

function body(signature: string): string {
  const start = appSource.indexOf(signature);
  expect(start, signature).toBeGreaterThanOrEqual(0);
  const end = appSource.indexOf("\n  }\n", start);
  return appSource.slice(start, end);
}

// Found validating DS-005, step 3: after a specific conversation, the persona's row kept it, and the persona's own
// conversation could no longer be reached. A row leads to its own conversation, as a Journey's does (CR301).
describe("CV-015.DS-005.US-1: the persona's row leads back to its own conversation", () => {
  it("selects the persona's own conversation before its place, as a Journey's row does", () => {
    const select = body("function selectPersonaConversation(");
    const root = select.indexOf('dispatchConversationSelection({ type: "select_root", journeyId: key })');
    expect(root).toBeGreaterThanOrEqual(0);
    expect(root).toBeLessThan(select.indexOf("selectJourney(key)"));
  });

  it("lets the way back from a memory or a carry still land on a specific conversation, chosen after the row's", () => {
    const memory = body("function openJourneyMemoryConversation(");
    expect(memory.indexOf("selectPersonaConversation(target.personaId)"))
      .toBeLessThan(memory.indexOf('dispatchConversationSelection({ type: "select_desktop", journeyId: key, conversationId: target.conversationId })'));
    expect(body("function openCarriedSource(")).toContain('openJourneyMemoryConversation({ kind: "persona_conversation"');
  });
});
