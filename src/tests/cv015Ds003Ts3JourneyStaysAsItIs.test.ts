import { describe, expect, it } from "vitest";
import appSource from "../app/App.tsx?raw";

// CV-015.DS-003.TS-3: the Journey side stays as it is. A persona's conversation is found through the
// persona's own thread; its key is never handed to a read that belongs to the Journeys.

describe("the persona key stays away from the Journey's memory read", () => {
  const start = appSource.indexOf("the persona conversations behind the memories shown");
  const effect = appSource.slice(start, appSource.indexOf("}, [journeyMemoryRead, selectedJourney]);", start));

  it("finds that block", () => {
    expect(effect.length).toBeGreaterThan(200);
  });

  it("reads a persona's thread through the thread read alone, never the Journey's memory or registry reads", () => {
    expect(effect).toContain("loadNautilusJourneyThread(key)");
    expect(effect).not.toContain("readJourneyMemories");
    expect(effect).not.toContain("selectJourney");
    expect(effect).not.toContain("provisionNautilusJourneyThread");
  });

  it("reads a Journey's memories by the selected Journey's id, as before", () => {
    expect(appSource).toContain("void readJourneyMemories(journeyId)");
    expect(appSource).not.toMatch(/readJourneyMemories\(\s*personaSubjectKey/);
  });
});
