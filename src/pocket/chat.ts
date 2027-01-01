import { RECENT_DAYS, clockTime, daysBefore, readDate, sameDay } from "./clock";
import type { ConversationEntry, ConversationSubject } from "./conversation";
import type { AvatarOwner } from "./home";

// CV-021.DS-008: a Conversation shown as a chat: a time on each message and a day between days.

const MONTHS = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];

export function bubbleTime(createdAt: string): string {
  const when = readDate(createdAt);
  return when ? clockTime(when) : "";
}

export function dayLabel(createdAt: string, now: Date): string {
  const when = readDate(createdAt);
  if (!when) return "";
  const days = daysBefore(when, now);
  if (days <= 0) return "Today";
  if (days === 1) return "Yesterday";
  const date = `${MONTHS[when.getMonth()]} ${when.getDate()}`;
  return days < RECENT_DAYS ? date : `${date}, ${when.getFullYear()}`;
}

export type ChatItem = { kind: "day"; label: string; key: string } | { kind: "entry"; entry: ConversationEntry };

/** The entries with a day before the first message of each day; a message with no readable date stays in the day before it. */
export function withDays(entries: ConversationEntry[], now: Date): ChatItem[] {
  const items: ChatItem[] = [];
  let day: Date | null = null;
  for (const entry of entries) {
    const when = readDate(entry.createdAt);
    if (when && (!day || !sameDay(when, day))) {
      day = when;
      items.push({ kind: "day", label: dayLabel(entry.createdAt, now), key: `day-${entry.id}` });
    }
    items.push({ kind: "entry", entry });
  }
  return items;
}

/** Whose picture an answer carries: the persona that signed it, or else the subject's own. */
export function answerOwner(
  entry: Pick<ConversationEntry, "persona">,
  subject: ConversationSubject,
  personaName: (personaId: string) => string,
  subjectIcon?: string,
): AvatarOwner {
  if (entry.persona) return { kind: "persona", id: entry.persona, name: personaName(entry.persona) };
  if (subject.kind === "persona") return { kind: "persona", id: subject.id, name: subject.name };
  return { kind: "journey", id: subject.id, name: subject.name, ...(subjectIcon ? { icon: subjectIcon } : {}) };
}
