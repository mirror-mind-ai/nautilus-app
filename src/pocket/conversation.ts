import { z } from "zod";
import { normalizePiResponse } from "../agent/piResponseNormalizer";
import { DOOR_UNREACHABLE, UnpairedError, doorRefusalMessage, type DoorRequest } from "./subjectList";

// CV-021.DS-004: a subject's Conversation, read from its end a page at a time. The Door keeps the
// requests and each turn's final answer, and sends the answer as Pi wrote it.

export type ConversationSubject = { kind: "journey" | "persona"; id: string; name: string };

const entrySchema = z.object({
  id: z.string(),
  role: z.enum(["user", "assistant"]),
  text: z.string(),
  createdAt: z.string(),
  persona: z.string().optional(),
  attachments: z.number().int().positive().optional(),
  chapter: z.boolean().optional(),
  unfinished: z.boolean().optional(),
});

const pageSchema = z.object({
  entries: z.array(entrySchema),
  before: z.string().nullable(),
  running: z.boolean(),
  /** CV-021.DS-007: whether this device may write, so Stop is offered only then. */
  permission: z.enum(["read", "write"]).optional(),
});

export type ConversationEntry = z.infer<typeof entrySchema>;
export type ConversationPage = z.infer<typeof pageSchema>;

// The cursor named an entry the Conversation no longer has (Pi rewrote it), so it is read again from
// the end.
export class StaleCursorError extends Error {
  constructor() {
    super("The Conversation changed on the computer.");
    this.name = "StaleCursorError";
  }
}

// The cursor is the Door's own id, made only of characters a query carries as they are.
export function conversationPath(subject: Pick<ConversationSubject, "kind" | "id">, before?: string | null): string {
  const path = `/pocket/api/v1/subjects/${subject.kind}/${encodeURIComponent(subject.id)}/conversation`;
  return before ? `${path}?before=${encodeURIComponent(before)}` : path;
}

export async function loadConversationPage(
  token: string,
  subject: Pick<ConversationSubject, "kind" | "id">,
  before: string | null,
  request: DoorRequest = fetch,
): Promise<ConversationPage> {
  let response: Response;
  try {
    response = await request(conversationPath(subject, before), { headers: { Authorization: `Bearer ${token}` } });
  } catch {
    throw new Error(DOOR_UNREACHABLE);
  }
  if (response.status === 401) throw new UnpairedError();
  const body: unknown = await response.json().catch(() => null);
  if (response.status === 409 && (body as { error?: unknown } | null)?.error === "cursor_stale") throw new StaleCursorError();
  if (!response.ok) throw new Error(doorRefusalMessage(response, body));
  return pageSchema.parse(body);
}

// An earlier page goes above what is shown; what runs now is the newer page's to say.
export function withEarlierPage(shown: ConversationPage, earlier: ConversationPage): ConversationPage {
  return { entries: [...earlier.entries, ...shown.entries], before: earlier.before, running: shown.running, permission: shown.permission };
}

// Where to scroll after the screen grew above the reader, so the same message stays in view.
export function keepPlace(previous: { height: number; top: number }, height: number): number {
  return previous.top + (height - previous.height);
}

export type PagePlace = { top: number; height: number; viewport: number };

// CV-021.DS-006: a reader within one line of the end is following it; a page shorter than the screen is all end.
export function atEnd(place: PagePlace, slack: number): boolean {
  return place.height - (place.top + place.viewport) <= slack;
}

export type PageChange = {
  /** The page is drawn for the first time. */
  opened: boolean;
  /** An earlier page arrived above. */
  earlierAbove: boolean;
  /** The reader has just sent a message. */
  sent: boolean;
  /** The page grew since it was last drawn. */
  grewBelow: boolean;
  /** The reader was at the end before the change. */
  atEnd: boolean;
};

// Where the screen goes after it changed. It follows a growing answer only for a reader at the end, and
// after a send; a reader who scrolled up keeps their place and is told there is new text below (CR372).
export function placeAfter(change: PageChange): { move: "end" | "keep" | "stay"; newBelow: boolean } {
  if (change.opened || change.sent) return { move: "end", newBelow: false };
  if (change.earlierAbove) return { move: "keep", newBelow: false };
  if (!change.grewBelow) return { move: "stay", newBelow: false };
  return change.atEnd ? { move: "end", newBelow: false } : { move: "stay", newBelow: true };
}

// The window cleans an answer with this function before drawing it, so the phone does too.
export function entryText(entry: ConversationEntry): string {
  return entry.role === "assistant" ? normalizePiResponse(entry.text).assistantMessage : entry.text;
}

export function attachmentLine(count: number): string {
  return count === 1 ? "1 file attached" : `${count} files attached`;
}
