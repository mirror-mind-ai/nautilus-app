import { describe, expect, it } from "vitest";
import briefingPlacement from "../domain/briefingSectionPlacement.ts?raw";
import journeyAgreement from "../domain/journeyWorkingAgreement.ts?raw";
import deskAgreement from "../domain/personaDeskAgreement.ts?raw";
import deskMessage from "../domain/personaDeskOpeningMessage.ts?raw";
import deskSetupDomain from "../domain/personaDeskSetup.ts?raw";
import deskSetupContainer from "../app/PersonaDeskSetup.tsx?raw";
import deskSetupView from "../app/PersonaDeskSetupView.tsx?raw";
import deskStorage from "../app/personaDeskStorage.ts?raw";
import journeyBriefingRs from "../../src-tauri/src/journey_briefing.rs?raw";
import mirrorContextRs from "../../src-tauri/src/mirror_context.rs?raw";
import personaBriefingRs from "../../src-tauri/src/persona_briefing.rs?raw";
import personaDeskRs from "../../src-tauri/src/persona_desk.rs?raw";

/**
 * CV-015.DS-002.TS-6: the desk adds a place and moves nothing that exists. A desk's briefing never takes a
 * Journey's write path, a Journey's never takes the desk's, and the desk's modules read no Journey registry,
 * so no persona key can reach one through them. That the briefing reaches only its persona's turn is the
 * Core's to prove (C5): the app asks for a held persona's context and adds no briefing of its own.
 */
const production = (source: string) => {
  const tests = source.indexOf("#[cfg(test)]");
  return tests === -1 ? source : source.slice(0, tests);
};

describe("the desk's briefing and a Journey's keep their own paths", () => {
  it("a persona's briefing is written through the Core's call, never as a Journey identity", () => {
    const native = production(personaBriefingRs);
    expect(native).toContain("WRITE_PERSONA_BRIEFING_METHOD");
    for (const journeyPath of ["briefing_write_command", "identity\", \"set\", \"journey", "readJourney", "journey_briefing::"]) {
      expect(native).not.toContain(journeyPath);
    }
  });

  it("a Journey's briefing never reaches the persona briefing calls", () => {
    const journey = production(journeyBriefingRs);
    for (const personaPath of ["readPersonaBriefing", "writePersonaBriefing", "persona_briefing"]) {
      expect(journey).not.toContain(personaPath);
    }
    expect(journeyAgreement).not.toContain("persona_briefing");
  });

  it("the turn's context asks for a Journey or a held persona and carries no briefing of the app's", () => {
    const context = production(mirrorContextRs);
    expect(context).toContain("\"journeyId\": journey_id");
    expect(context).toContain("\"personaId\": persona_id");
    for (const added of ["persona_briefing", "PersonaBriefing", "deskPath"]) {
      expect(context).not.toContain(added);
    }
  });
});

describe("the desk's modules read no Journey registry", () => {
  for (const [path, source] of [
    ["personaDeskAgreement.ts", deskAgreement],
    ["personaDeskOpeningMessage.ts", deskMessage],
    ["briefingSectionPlacement.ts", briefingPlacement],
    ["personaDeskSetup.ts", deskSetupDomain],
    ["PersonaDeskSetup.tsx", deskSetupContainer],
    ["PersonaDeskSetupView.tsx", deskSetupView],
    ["personaDeskStorage.ts", deskStorage],
    ["persona_desk.rs", production(personaDeskRs)],
    ["persona_briefing.rs", production(personaBriefingRs)],
  ] as const) {
    it(path, () => {
      for (const registry of ["journeyRegistry", "JourneyRegistry", "journey_registry", "registered_journey_root", "journey-registry"]) {
        expect(source).not.toContain(registry);
      }
    });
  }
});
