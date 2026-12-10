import { describe, expect, it } from "vitest";
import {
  defaultNewJourneyParentId,
  sidebarToggleLabel,
} from "../app/journeySidebarPresentation";

describe("Journey sidebar presentation", () => {
  it("uses the selected Journey as creation parent only in the Journeys view", () => {
    expect(defaultNewJourneyParentId("journeys", "mirror-dev")).toBe("mirror-dev");
    expect(defaultNewJourneyParentId("pinned", "mirror-dev")).toBe("");
    expect(defaultNewJourneyParentId("activity", "mirror-dev")).toBe("");
  });

  it("announces the inverse sidebar action", () => {
    expect(sidebarToggleLabel(false)).toBe("Collapse Journey sidebar");
    expect(sidebarToggleLabel(true)).toBe("Expand Journey sidebar");
  });
});
