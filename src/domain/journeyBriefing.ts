/**
 * CR263: a Journey's briefing is its `identity` content in Mirror, the text the runtime delivers
 * to every turn (Core CR217, `readJourney`). The panel shows all of it as markdown.
 */
export type JourneyBriefing = {
  id: string;
  name: string;
  /** The content as stored, whole. Empty when the Journey has none. */
  content: string;
  updatedAt: string;
};

/** Where a read of the briefing stands: the panel shows nothing of an old text while it reads. */
export type BriefingReadStatus = "loading" | "ready" | "failed";

export function sanitizeJourneyBriefing(value: unknown): JourneyBriefing | undefined {
  if (!value || typeof value !== "object" || Array.isArray(value)) return undefined;
  const raw = value as Record<string, unknown>;
  if (typeof raw.id !== "string" || raw.id.length === 0) return undefined;
  if (typeof raw.name !== "string" || typeof raw.content !== "string" || typeof raw.updatedAt !== "string") return undefined;
  return { id: raw.id, name: raw.name, content: raw.content, updatedAt: raw.updatedAt };
}

// The lines the app already shows beside the panel: the Journey's name in the header, its status
// and stage in the Journey's own surfaces. They sit ahead of the first `## ` section.
const TITLE_LINE = /^#\s+\S/;
const STATUS_OR_STAGE_LINE = /^\*\*(?:Status|Stage):\*\*/;
const SECTION_LINE = /^##\s/;

/** A `## ` section of a briefing, as line indexes: from its heading to the line before the next one. */
export type BriefingSection = { heading: string; start: number; end: number };

const FENCE_LINE = /^\s*(```|~~~)/;

/**
 * CV-017.DS-002: the `## ` sections of `content`, in order. A heading inside a fenced block is the
 * author's text, not a section. Lines are split on `\n`, so a `\r` stays with its line.
 */
export function briefingSections(content: string): BriefingSection[] {
  const lines = content.split("\n");
  const sections: BriefingSection[] = [];
  let fenced = false;
  lines.forEach((line, index) => {
    if (FENCE_LINE.test(line)) fenced = !fenced;
    if (fenced || !SECTION_LINE.test(line)) return;
    if (sections.length > 0) sections[sections.length - 1].end = index;
    sections.push({ heading: line.slice(3).trim(), start: index, end: lines.length });
  });
  return sections;
}

/**
 * What the panel shows of `content`: all of it, except the title, Status and Stage lines that come
 * before the first section. The same lines inside a section are the author's text and stay.
 */
export function briefingBodyOf(content: string): string {
  const lines = content.split(/\r\n|\r|\n/);
  const firstSection = lines.findIndex((line) => SECTION_LINE.test(line));
  const preambleEnd = firstSection === -1 ? lines.length : firstSection;
  const kept = [
    ...lines.slice(0, preambleEnd).filter((line) => !TITLE_LINE.test(line) && !STATUS_OR_STAGE_LINE.test(line)),
    ...lines.slice(preambleEnd),
  ];
  return kept.join("\n").trim();
}
