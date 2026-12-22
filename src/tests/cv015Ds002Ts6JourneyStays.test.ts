import { describe, expect, it } from "vitest";
import { withFixedSections } from "../domain/journeyWorkingAgreement";
import { journeyLanguageByCode } from "../domain/journeyLanguages";
import pinned from "./fixtures/cv015Ds002JourneyPlacementPin.json";

/**
 * CV-015.DS-002.TS-6: a persona's desk shares how a Journey's briefing takes the app's sections. The
 * outputs below were taken from the code of 2026-12-21, before the sharing; a Journey's briefing must
 * come out of the shared code byte for byte as it did.
 */
describe("a Journey's briefing takes the app's sections as it did before the desk", () => {
  for (const { name, content, slug, language, expected } of pinned as Array<{ name: string; content: string; slug: string; language?: string; expected: string }>) {
    it(name, () => {
      expect(withFixedSections(content, slug, language ? journeyLanguageByCode(language) : undefined)).toBe(expected);
    });
  }

  it("covers every case the inputs name", () => {
    expect(pinned).toHaveLength(11);
  });
});
