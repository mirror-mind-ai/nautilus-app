import { describe, expect, it } from "vitest";
import {
  EMPTY_JOURNEY_VIEW_MEMORY,
  foldersToReadForFieldView,
  parseJourneyViewMemory,
  sanitizeJourneyViewMemory,
  surfaceToPresentForJourney,
  recallJourneyView,
  rememberJourneyView,
} from "../domain/journeyViewMemory";

describe("CR320: the app remembers where the person was in each Journey", () => {
  it("knows nothing of a Journey that was never left", () => {
    expect(recallJourneyView(EMPTY_JOURNEY_VIEW_MEMORY, "a")).toBeUndefined();
  });

  it("keeps each Journey's surface apart from the others", () => {
    let memory = rememberJourneyView(EMPTY_JOURNEY_VIEW_MEMORY, "a", { altitude: "operational", operationalSurface: "canvas" });
    memory = rememberJourneyView(memory, "b", { altitude: "operational", operationalSurface: "artifacts" });
    expect(recallJourneyView(memory, "a")?.operationalSurface).toBe("canvas");
    expect(recallJourneyView(memory, "b")?.operationalSurface).toBe("artifacts");
  });

  it("keeps the field's place when only the surface is updated, and the reverse", () => {
    const field = { expandedPaths: ["docs"], place: { kind: "node", relativePath: "docs/a.md" }, previewExpanded: true } as const;
    let memory = rememberJourneyView(EMPTY_JOURNEY_VIEW_MEMORY, "a", { field });
    memory = rememberJourneyView(memory, "a", { altitude: "operational", operationalSurface: "chat" });
    expect(recallJourneyView(memory, "a")).toEqual({ altitude: "operational", operationalSurface: "chat", field });
    memory = rememberJourneyView(memory, "a", { field: { expandedPaths: [], place: { kind: "node", relativePath: "" }, previewExpanded: false } });
    expect(recallJourneyView(memory, "a")?.operationalSurface).toBe("chat");
  });

  it("does not change the memory it was given", () => {
    const before = rememberJourneyView(EMPTY_JOURNEY_VIEW_MEMORY, "a", { operationalSurface: "chat" });
    rememberJourneyView(before, "a", { operationalSurface: "canvas" });
    expect(recallJourneyView(before, "a")?.operationalSurface).toBe("chat");
  });

  it("lists the folders to read to bring a remembered place back, shallow first and without repeats", () => {
    expect(foldersToReadForFieldView({
      expandedPaths: ["a/b/c", "x", "a"],
      place: { kind: "node", relativePath: "a/b/file.md" },
      previewExpanded: false,
    })).toEqual(["x", "a", "a/b", "a/b/c"]);
    expect(foldersToReadForFieldView({ expandedPaths: [], place: { kind: "node", relativePath: "" }, previewExpanded: false })).toEqual([]);
    expect(foldersToReadForFieldView({ expandedPaths: [], place: { kind: "node", relativePath: "" }, previewExpanded: false })).toEqual([]);
  });

  it("presents the tab a Journey was left on, and the Conversation for one never opened", () => {
    const memory = rememberJourneyView(EMPTY_JOURNEY_VIEW_MEMORY, "a", { altitude: "operational", operationalSurface: "canvas" });
    expect(surfaceToPresentForJourney(memory, "a")).toEqual({ altitude: "operational", operationalSurface: "canvas" });
    expect(surfaceToPresentForJourney(memory, "b")).toEqual({ altitude: "operational", operationalSurface: "chat" });
    const onlyField = rememberJourneyView(EMPTY_JOURNEY_VIEW_MEMORY, "c", { field: { expandedPaths: [], place: { kind: "node", relativePath: "" }, previewExpanded: false } });
    expect(surfaceToPresentForJourney(onlyField, "c")).toEqual({ altitude: "operational", operationalSurface: "chat" });
  });

  it("keeps whether the preview was expanded with the rest of the field", () => {
    const field = { expandedPaths: [], place: { kind: "node", relativePath: "" }, previewExpanded: true } as const;
    const memory = rememberJourneyView(EMPTY_JOURNEY_VIEW_MEMORY, "a", { field });
    expect(recallJourneyView(memory, "a")?.field?.previewExpanded).toBe(true);
  });

  it("returns the very memory it was given when nothing changed, so a repeated report writes nothing", () => {
    const field = { expandedPaths: ["docs"], place: { kind: "node", relativePath: "" }, previewExpanded: false } as const;
    const memory = rememberJourneyView(EMPTY_JOURNEY_VIEW_MEMORY, "a", { field });
    expect(rememberJourneyView(memory, "a", { field: { ...field, expandedPaths: ["docs"] } })).toBe(memory);
    expect(rememberJourneyView(memory, "a", { field: { ...field, previewExpanded: true } })).not.toBe(memory);
  });
});

describe("CR320: what is kept when the app closes", () => {
  const isJourney = (id: string) => id === "a" || id === "b";

  it("reads back what it wrote", () => {
    let memory = rememberJourneyView(EMPTY_JOURNEY_VIEW_MEMORY, "a", {
      altitude: "operational",
      operationalSurface: "artifacts",
      field: { expandedPaths: ["docs", "docs/x"], place: { kind: "node", relativePath: "docs/x/a.md" }, previewExpanded: true },
    });
    memory = rememberJourneyView(memory, "b", { operationalSurface: "canvas" });
    expect(parseJourneyViewMemory(JSON.parse(JSON.stringify(memory)))).toEqual(memory);
  });

  it("turns anything that is not a map into no memory, not into an error", () => {
    for (const value of [null, 3, "x", [], undefined]) expect(parseJourneyViewMemory(value)).toBeUndefined();
  });

  it("drops what it cannot read of one Journey and keeps the others", () => {
    const parsed = parseJourneyViewMemory({
      a: { operationalSurface: "nowhere", altitude: "operational" },
      b: { operationalSurface: "canvas", field: { expandedPaths: ["ok", 3], place: { kind: "node" }, previewExpanded: "yes" } },
      c: "broken",
    });
    expect(parsed).toEqual({ a: { altitude: "operational" }, b: { operationalSurface: "canvas" } });
  });

  it("refuses paths that leave the Journey or run past the bound", () => {
    const parsed = parseJourneyViewMemory({
      a: { field: { expandedPaths: ["../outside", "/abs", "ok", "x".repeat(2000)], place: { kind: "node", relativePath: "../x" }, previewExpanded: false } },
    });
    expect(parsed).toEqual({});
  });

  it("forgets Journeys the registry no longer holds and bounds what it keeps", () => {
    const many = Array.from({ length: 500 }, (_, index) => `folder-${index}`);
    const memory = rememberJourneyView(
      rememberJourneyView(EMPTY_JOURNEY_VIEW_MEMORY, "gone", { operationalSurface: "canvas" }),
      "a",
      { field: { expandedPaths: many, place: { kind: "node", relativePath: "" }, previewExpanded: false } },
    );
    const sanitized = sanitizeJourneyViewMemory(memory, isJourney);
    expect(Object.keys(sanitized)).toEqual(["a"]);
    expect(sanitized.a.field?.expandedPaths.length).toBe(200);
  });
});
