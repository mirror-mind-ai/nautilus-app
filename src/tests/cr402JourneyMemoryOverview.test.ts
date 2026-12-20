import { describe, expect, it } from "vitest";
import {
  boardColumns,
  groupByMonth,
  memoriesNewSince,
  memoryOverview,
  weeklyRhythm,
} from "../domain/journeyMemoryOverview";
import type { JourneyMemory } from "../domain/journeyMemory";
import { parseJourneyViewMemory, rememberJourneyView } from "../domain/journeyViewMemory";

// CR402 (RS040): what the Mirror keeps of a Journey, seen as a whole before it is read one by one.

const memory = (id: string, createdAt: string, memoryType = "decision"): JourneyMemory => ({
  id, memoryType, layer: "ego", title: `Title ${id}`, content: `Content ${id}`, persona: null, conversationId: null, createdAt, readinessState: null,
});

describe("CR402 the overview of what is kept", () => {
  const kept = [
    memory("a", "2026-12-18T10:00:00Z", "decision"),
    memory("b", "2026-12-16T10:00:00Z", "decision"),
    memory("c", "2026-12-02T10:00:00Z", "learning"),
    memory("d", "2026-09-12T10:00:00Z", "commitment"),
  ];

  it("counts what is kept, says since when, and gives each kind its share in the order a person acts on them", () => {
    const overview = memoryOverview(kept);
    expect(overview.total).toBe(4);
    expect(overview.since).toBe("2026-09-12T10:00:00Z");
    expect(overview.kinds.map((kind) => [kind.kind, kind.count])).toEqual([["commitment", 1], ["decision", 2], ["learning", 1]]);
    expect(overview.kinds.find((kind) => kind.kind === "decision")?.share).toBeCloseTo(0.5);
  });

  it("says nothing of a Journey that kept nothing", () => {
    expect(memoryOverview([])).toEqual({ total: 0, since: undefined, kinds: [] });
  });

  it("ignores a date it cannot read when saying since when", () => {
    expect(memoryOverview([memory("x", "not a date"), memory("y", "2026-12-01T00:00:00Z")]).since).toBe("2026-12-01T00:00:00Z");
  });
});

describe("CR402 the rhythm by week", () => {
  it("stacks the weeks by kind, from the first memory's week to the last, with empty weeks between", () => {
    const weeks = weeklyRhythm([
      memory("a", "2026-12-18T10:00:00Z", "decision"),
      memory("b", "2026-12-16T10:00:00Z", "learning"),
      memory("c", "2026-12-02T10:00:00Z", "decision"),
    ]);
    // Mondays: 2026-11-30, 12-07, 12-14.
    expect(weeks.map((week) => week.start)).toEqual(["2026-11-30", "2026-12-07", "2026-12-14"]);
    expect(weeks.map((week) => week.total)).toEqual([1, 0, 2]);
    expect(weeks[2].counts).toMatchObject({ decision: 1, learning: 1 });
    expect(weeks[2].latest).toBe(true);
    expect(weeks[0].latest).toBe(false);
  });

  it("keeps only the last weeks of a long history, and is empty for one week or none", () => {
    const long = Array.from({ length: 60 }, (_, index) => memory(`m${index}`, new Date(Date.UTC(2026, 0, 5 + index * 7)).toISOString()));
    expect(weeklyRhythm(long)).toHaveLength(26);
    expect(weeklyRhythm([memory("a", "2026-12-18T10:00:00Z"), memory("b", "2026-12-17T10:00:00Z")])).toEqual([]);
    expect(weeklyRhythm([])).toEqual([]);
  });
});

describe("CR402 new since the last visit", () => {
  const list = [memory("new", "2026-12-18T10:00:00Z"), memory("old", "2026-12-10T10:00:00Z")];

  it("marks what was created after the last visit", () => {
    expect([...memoriesNewSince(list, "2026-12-15T00:00:00Z")]).toEqual(["new"]);
  });

  it("marks nothing on a first visit, when everything would be new", () => {
    expect(memoriesNewSince(list, undefined).size).toBe(0);
    expect(memoriesNewSince(list, "not a date").size).toBe(0);
  });
});

describe("CR402 the board and the month", () => {
  const many = Array.from({ length: 11 }, (_, index) => memory(`d${index}`, `2026-12-${String(20 - index).padStart(2, "0")}T10:00:00Z`));

  it("shows eight titles of a kind, newest first, and says how many more", () => {
    const [column] = boardColumns([...many, memory("l", "2026-12-01T00:00:00Z", "learning")]);
    expect(column.kind).toBe("decision");
    expect(column.shown.map((item) => item.id)).toEqual(many.slice(0, 8).map((item) => item.id));
    expect(column.more).toBe(3);
  });

  it("leaves a short column whole", () => {
    const columns = boardColumns([memory("a", "2026-12-01T00:00:00Z"), memory("l", "2026-12-01T00:00:00Z", "learning")]);
    expect(columns.map((column) => [column.kind, column.more])).toEqual([["decision", 0], ["learning", 0]]);
  });

  it("groups a kind by month, newest month first", () => {
    const months = groupByMonth([memory("a", "2026-12-18T10:00:00Z"), memory("b", "2026-11-30T10:00:00Z"), memory("c", "2026-12-02T10:00:00Z")], "en-US");
    expect(months.map((month) => [month.key, month.memories.map((item) => item.id)])).toEqual([["2026-12", ["a", "c"]], ["2026-11", ["b"]]]);
    expect(months[0].label).toBe("December 2026");
  });
});

describe("CR402 the last visit is remembered like the other views", () => {
  it("is kept per Journey, read back, and discarded when it is not a date", () => {
    const remembered = rememberJourneyView({}, "a-journey", { memoryVisitedAt: "2026-12-19T12:00:00.000Z" });
    expect(parseJourneyViewMemory(remembered)?.["a-journey"]?.memoryVisitedAt).toBe("2026-12-19T12:00:00.000Z");
    expect(parseJourneyViewMemory({ "a-journey": { memoryVisitedAt: "yesterday", operationalSurface: "chat" } })?.["a-journey"]?.memoryVisitedAt).toBeUndefined();
  });
});
