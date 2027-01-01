import { journeySystemIcons } from "../domain/journeyAppearance";
import { personaHue } from "../app/personaColour";
import type { ConversationSubject } from "./conversation";
import type { Subject, SubjectList } from "./subjectList";

// CV-021.DS-008: the Pocket's home, shaped like a messenger's chat list. Activity holds the subjects
// used most recently; Journeys and Personas hold them all.

export type Section = "activity" | "journeys" | "personas";

export type Row = { kind: ConversationSubject["kind"]; subject: Subject };

/** What a row says while its subject's turn runs, as a messenger says someone is typing. */
export const WORKING = "working…";

const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
const DAY_MS = 24 * 60 * 60 * 1000;
const RECENT_DAYS = 180;

const rowsOf = (list: SubjectList): Row[] => [
  ...list.journeys.map((subject) => ({ kind: "journey" as const, subject })),
  ...list.personas.map((subject) => ({ kind: "persona" as const, subject })),
];

const timeOf = (row: Row) => Date.parse(row.subject.lastTurnAt ?? "");

export function sectionRows(list: SubjectList, section: Section): Row[] {
  switch (section) {
    case "activity":
      return rowsOf(list).filter((row) => Number.isFinite(timeOf(row))).sort((left, right) => timeOf(right) - timeOf(left));
    case "journeys":
      return list.journeys.map((subject) => ({ kind: "journey", subject }));
    case "personas":
      return list.personas
        .map((subject) => ({ kind: "persona" as const, subject }))
        .sort((left, right) => left.subject.name.localeCompare(right.subject.name));
  }
}

/** A name as a search compares it: no case, no accents. */
function folded(text: string): string {
  return text.normalize("NFD").replace(/\p{Diacritic}/gu, "").toLocaleLowerCase().trim();
}

export function searchRows(rows: Row[], query: string): Row[] {
  const wanted = folded(query);
  return wanted ? rows.filter((row) => folded(row.subject.name).includes(wanted)) : rows;
}

const pad = (value: number) => String(value).padStart(2, "0");

function startOfDay(date: Date): number {
  return new Date(date.getFullYear(), date.getMonth(), date.getDate()).getTime();
}

/** When the last turn was, on the phone's clock: the time today, Yesterday, then the date. */
export function rowTime(lastTurnAt: string | undefined, now: Date): string {
  const when = new Date(lastTurnAt ?? "");
  if (Number.isNaN(when.getTime())) return "";
  const days = Math.round((startOfDay(now) - startOfDay(when)) / DAY_MS);
  if (days <= 0) return `${pad(when.getHours())}:${pad(when.getMinutes())}`;
  if (days === 1) return "Yesterday";
  const date = `${MONTHS[when.getMonth()]} ${when.getDate()}`;
  // The year shows only for a turn from long ago, so a recent turn across New Year reads as recent.
  return days < RECENT_DAYS ? date : `${date}, ${when.getFullYear()}`;
}

export function rowLine(subject: Subject): string {
  return subject.running ? WORKING : subject.phrase ?? "";
}

export type AvatarOwner =
  | { kind: "me" }
  | { kind: "persona"; id: string; name: string }
  | { kind: "journey"; id: string; name: string; icon?: string };

/** The mark of a subject with no picture, as the window draws it: a persona's ◇ in its colour, a Journey's system icon; else an initial. */
export function avatarMark(owner: AvatarOwner): { glyph: string; hue: number } {
  if (owner.kind === "me") return { glyph: "Y", hue: 210 };
  const hue = personaHue(owner.id);
  if (owner.kind === "persona") return { glyph: "◇", hue };
  const icon = journeySystemIcons.find((candidate) => candidate.id === owner.icon);
  return { glyph: icon?.glyph ?? (owner.name.trim()[0] ?? "•").toLocaleUpperCase(), hue };
}
