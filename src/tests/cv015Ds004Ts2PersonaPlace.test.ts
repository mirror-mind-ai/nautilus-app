import { describe, expect, it } from "vitest";
import {
  EMPTY_PERSONA_PLACE_MEMORY,
  PERSONA_SURFACES,
  personaFieldOf,
  personaSurfaceLabel,
  personaSurfacesShown,
  personaSurfaceToPresent,
  rememberPersonaField,
  rememberPersonaSurface,
} from "../domain/personaPlace";
import { DEFAULT_APP_CHAMBERS, withChamberOn } from "../domain/appChambers";

// CV-015.DS-004.TS-2, revised (approved 2026-12-22): the persona's place, decided in one pure module. It draws the
// Field Chamber's positions, named for a Role, and remembers the view and the Desk's tree for the session.
describe("the place draws the chamber's views", () => {
  const on = withChamberOn(DEFAULT_APP_CHAMBERS, "journey", true);

  it("shows Conversation alone while the Field Chamber is off", () => {
    expect(personaSurfacesShown(DEFAULT_APP_CHAMBERS)).toEqual(["chat"]);
  });

  it("shows Conversation, Desk, Journal, Memory and Briefing, in the Journey's order, with it on, and never Ariad", () => {
    expect(personaSurfacesShown(on)).toEqual(["chat", "artifacts", "canvas", "memory", "briefing"]);
    expect(personaSurfacesShown(on).map(personaSurfaceLabel)).toEqual(["Conversation", "Desk", "Journal", "Memory", "Briefing"]);
    expect(PERSONA_SURFACES).not.toContain("ariad");
  });

  it("follows each view's own switch under the chamber, as a Journey's does", () => {
    const withoutCanvas = { journey: { ...on.journey, views: { ...on.journey.views, canvas: false } } };
    expect(personaSurfacesShown(withoutCanvas)).toEqual(["chat", "artifacts", "memory", "briefing"]);
  });
});

describe("the view and the Desk's tree, remembered for the session", () => {
  const on = withChamberOn(DEFAULT_APP_CHAMBERS, "journey", true);
  const tree = { expandedPaths: ["work"], place: { kind: "node" as const, relativePath: "work/plano.md" }, previewExpanded: false };

  it("open on Conversation the first time, and give back the view a persona was left on, for that persona only", () => {
    expect(personaSurfaceToPresent(EMPTY_PERSONA_PLACE_MEMORY, "strategist", on)).toBe("chat");
    const memory = rememberPersonaSurface(EMPTY_PERSONA_PLACE_MEMORY, "strategist", "canvas");
    expect(personaSurfaceToPresent(memory, "strategist", on)).toBe("canvas");
    expect(personaSurfaceToPresent(memory, "coach", on)).toBe("chat");
  });

  it("give back Conversation while the remembered view is not shown, and the view again when it is", () => {
    const memory = rememberPersonaSurface(EMPTY_PERSONA_PLACE_MEMORY, "strategist", "canvas");
    expect(personaSurfaceToPresent(memory, "strategist", DEFAULT_APP_CHAMBERS)).toBe("chat");
    expect(personaSurfaceToPresent(memory, "strategist", on)).toBe("canvas");
  });

  it("keep the Desk's tree beside the view, each without costing the other", () => {
    const viewed = rememberPersonaSurface(EMPTY_PERSONA_PLACE_MEMORY, "strategist", "artifacts");
    const both = rememberPersonaField(viewed, "strategist", tree);
    expect(personaFieldOf(both, "strategist")).toEqual(tree);
    expect(personaSurfaceToPresent(both, "strategist", on)).toBe("artifacts");
    expect(personaFieldOf(both, "coach")).toBeUndefined();
    expect(rememberPersonaSurface(both, "strategist", "artifacts")).toBe(both);
  });
});
