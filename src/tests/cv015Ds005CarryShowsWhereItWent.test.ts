import { describe, expect, it } from "vitest";
import appSource from "../app/App.tsx?raw";

function body(signature: string): string {
  const start = appSource.indexOf(signature);
  expect(start, signature).toBeGreaterThanOrEqual(0);
  return appSource.slice(start, appSource.indexOf("\n  }\n", start));
}

// Found validating DS-005, step 5: the carry opened the conversation but the sidebar stayed on Personas, so
// nothing showed where the thread had gone.
describe("CV-015.DS-005.US-2: a carry shows the conversation it went to", () => {
  it("moves the sidebar to the Journeys and discloses the Journey's conversations, after selecting the destination", () => {
    const carry = body("async function performCarry(");
    const shown = carry.indexOf('setSidebarView("journeys")');
    expect(shown).toBeGreaterThan(carry.lastIndexOf("dispatchConversationSelection("));
    expect(carry).toContain('dispatchConversationExpansion({ type: "expand", journeyId })');
    expect(carry.indexOf("setCarryDialog(undefined)")).toBeGreaterThan(shown);
  });
});
