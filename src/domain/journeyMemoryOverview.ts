import { groupJourneyMemories, memoryKindOf, type JourneyMemory, type JourneyMemoryKind } from "./journeyMemory";

// CR402 (RS040): the Journey's memory seen as a whole before it is read one by one. Everything here
// is computed from the memories the app already read; nothing is asked of the Core.

const WEEKS_SHOWN = 26;
const TITLES_PER_COLUMN = 8;
const DAY = 24 * 60 * 60 * 1000;

export type MemoryOverview = {
  total: number;
  /** The oldest date that could be read, as stored. */
  since: string | undefined;
  /** Each kind kept, in the order a person acts on them, with its share of the whole. */
  kinds: { kind: JourneyMemoryKind; label: string; count: number; share: number }[];
};

export function memoryOverview(memories: readonly JourneyMemory[]): MemoryOverview {
  const groups = groupJourneyMemories(memories);
  const total = memories.length;
  let since: { at: number; text: string } | undefined;
  for (const memory of memories) {
    const at = Date.parse(memory.createdAt);
    if (!Number.isNaN(at) && (!since || at < since.at)) since = { at, text: memory.createdAt };
  }
  return {
    total,
    since: since?.text,
    kinds: groups.map((group) => ({ kind: group.kind, label: group.label, count: group.memories.length, share: total === 0 ? 0 : group.memories.length / total })),
  };
}

export type MemoryWeek = {
  /** The Monday that opens the week, UTC, as YYYY-MM-DD. */
  start: string;
  total: number;
  counts: Partial<Record<JourneyMemoryKind, number>>;
  latest: boolean;
};

function mondayOf(at: number): number {
  const day = new Date(at);
  const sinceMonday = (day.getUTCDay() + 6) % 7;
  return Date.UTC(day.getUTCFullYear(), day.getUTCMonth(), day.getUTCDate()) - sinceMonday * DAY;
}

/**
 * The weeks from the first memory's to the last, empty ones included, the last {@link WEEKS_SHOWN}
 * of them. One week or none is no rhythm, so it is empty.
 */
export function weeklyRhythm(memories: readonly JourneyMemory[]): MemoryWeek[] {
  const dated = memories.map((memory) => ({ memory, at: Date.parse(memory.createdAt) })).filter((item) => !Number.isNaN(item.at));
  if (dated.length === 0) return [];
  const first = mondayOf(Math.min(...dated.map((item) => item.at)));
  const last = mondayOf(Math.max(...dated.map((item) => item.at)));
  if (first === last) return [];
  const weeks: MemoryWeek[] = [];
  for (let start = first; start <= last; start += 7 * DAY) {
    weeks.push({ start: new Date(start).toISOString().slice(0, 10), total: 0, counts: {}, latest: start === last });
  }
  for (const { memory, at } of dated) {
    const week = weeks[Math.round((mondayOf(at) - first) / (7 * DAY))];
    const kind = memoryKindOf(memory.memoryType);
    week.counts[kind] = (week.counts[kind] ?? 0) + 1;
    week.total += 1;
  }
  return weeks.slice(-WEEKS_SHOWN);
}

/** What was created after the last visit. A first visit, or a date that cannot be read, marks nothing. */
export function memoriesNewSince(memories: readonly JourneyMemory[], visitedAt: string | undefined): Set<string> {
  const since = visitedAt === undefined ? Number.NaN : Date.parse(visitedAt);
  if (Number.isNaN(since)) return new Set();
  return new Set(memories.filter((memory) => Date.parse(memory.createdAt) > since).map((memory) => memory.id));
}

export type MemoryColumn = {
  kind: JourneyMemoryKind;
  label: string;
  hint: string;
  shown: JourneyMemory[];
  /** How many more of the kind the column does not show. */
  more: number;
  total: number;
};

export function boardColumns(memories: readonly JourneyMemory[]): MemoryColumn[] {
  return groupJourneyMemories(memories).map((group) => ({
    kind: group.kind,
    label: group.label,
    hint: group.hint,
    shown: group.memories.slice(0, TITLES_PER_COLUMN),
    more: Math.max(0, group.memories.length - TITLES_PER_COLUMN),
    total: group.memories.length,
  }));
}

/** A kind in full, by month, newest month first; a date that cannot be read goes last. */
export function groupByMonth(memories: readonly JourneyMemory[], locale?: string): { key: string; label: string; memories: JourneyMemory[] }[] {
  const months = new Map<string, JourneyMemory[]>();
  for (const memory of memories) {
    const at = Date.parse(memory.createdAt);
    const key = Number.isNaN(at) ? "undated" : new Date(at).toISOString().slice(0, 7);
    months.set(key, [...(months.get(key) ?? []), memory]);
  }
  return [...months.entries()]
    .sort(([left], [right]) => (left === "undated" ? 1 : right === "undated" ? -1 : right.localeCompare(left)))
    .map(([key, list]) => ({
      key,
      label: key === "undated" ? "Undated" : new Intl.DateTimeFormat(locale, { month: "long", year: "numeric", timeZone: "UTC" }).format(new Date(`${key}-01T00:00:00Z`)),
      memories: list,
    }));
}
