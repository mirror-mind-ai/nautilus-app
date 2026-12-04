import { describe, expect, it } from "vitest";
import {
  EMPTY_JOURNEY_VIEW_MEMORY,
  foldersToReadForFieldView,
  surfaceToPresentForJourney,
  recallJourneyView,
  rememberJourneyView,
} from "../app/journeyViewMemory";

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
    const field = { expandedPaths: ["docs"], place: { kind: "node", relativePath: "docs/a.md" } } as const;
    let memory = rememberJourneyView(EMPTY_JOURNEY_VIEW_MEMORY, "a", { field });
    memory = rememberJourneyView(memory, "a", { altitude: "operational", operationalSurface: "chat" });
    expect(recallJourneyView(memory, "a")).toEqual({ altitude: "operational", operationalSurface: "chat", field });
    memory = rememberJourneyView(memory, "a", { field: { expandedPaths: [], place: { kind: "briefing" } } });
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
    })).toEqual(["x", "a", "a/b", "a/b/c"]);
    expect(foldersToReadForFieldView({ expandedPaths: [], place: { kind: "briefing" } })).toEqual([]);
    expect(foldersToReadForFieldView({ expandedPaths: [], place: { kind: "node", relativePath: "" } })).toEqual([]);
  });

  it("presents the tab a Journey was left on, and the Conversation for one never opened", () => {
    const memory = rememberJourneyView(EMPTY_JOURNEY_VIEW_MEMORY, "a", { altitude: "operational", operationalSurface: "canvas" });
    expect(surfaceToPresentForJourney(memory, "a")).toEqual({ altitude: "operational", operationalSurface: "canvas" });
    expect(surfaceToPresentForJourney(memory, "b")).toEqual({ altitude: "operational", operationalSurface: "chat" });
    const onlyField = rememberJourneyView(EMPTY_JOURNEY_VIEW_MEMORY, "c", { field: { expandedPaths: [], place: { kind: "briefing" } } });
    expect(surfaceToPresentForJourney(onlyField, "c")).toEqual({ altitude: "operational", operationalSurface: "chat" });
  });
});
