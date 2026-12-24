import { describe, expect, it } from "vitest";
import appSource from "../app/App.tsx?raw";
import { personaOutcomeSubjects } from "../app/journeyActivityInputs";

// CV-015.DS-006: the Coach was interrupted and stayed Idle, in Activity and in its own header (the Navigator,
// 2026-12-23). A turn's end (interrupted, failed) is read from the turn journal, and the journal was read only for the
// Journeys the sidebar shows, so no persona ever had an outcome.

describe("which personas' turn journals are read for how their turns ended", () => {
  const key = (id: string) => `persona--${id}`;

  it("reads a persona that was worked, the one that is open, and one with a turn in the runtime", () => {
    const subjects = personaOutcomeSubjects({
      personaKeys: [key("coach"), key("strategist"), key("writer"), key("critic")],
      lastWorkedAtByJourneyId: { [key("coach")]: "2026-12-23T16:00:00Z", "some-journey": "2026-12-23T16:00:00Z" },
      selectedJourney: key("writer"),
      runtimeKeys: [key("critic")],
    });
    expect(subjects).toEqual([key("coach"), key("writer"), key("critic")]);
  });

  it("reads none of the personas nobody has worked with", () => {
    expect(personaOutcomeSubjects({ personaKeys: [key("coach")], lastWorkedAtByJourneyId: {}, selectedJourney: "mirror-desktop", runtimeKeys: [] })).toEqual([]);
  });

  it("reaches the outcome read, and the header's state reads the same record", () => {
    expect(appSource).toContain("personaOutcomeSubjects({");
    expect(appSource).toMatch(/const sidebarOutcomeKey = \[\.\.\.visibleSidebarJourneys\.map\(\(journey\) => journey\.id\), \.\.\.outcomePersonas\]/);
    expect(appSource).toContain("turnOutcome: journeyTurnOutcomes[selectedJourney],");
  });
});
