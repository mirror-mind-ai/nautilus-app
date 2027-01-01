import { z } from "zod";
import { DOOR_UNREACHABLE, UnpairedError, doorRefusalMessage, type DoorRequest } from "./subjectList";
import type { ConversationSubject } from "./conversation";

// CV-021.DS-005: the phone sends a message to a subject. The computer keeps it before anything
// else and the window runs it as a turn; the phone follows it by the Door's id until the turn
// settles, and keeps the text whenever the computer did not take it.

/** The window composer's ceiling, which the Door applies too. */
export const MESSAGE_TEXT_MAX_CHARS = 51_200;
/** How often the phone asks what became of a message it follows. */
export const FOLLOW_INTERVAL_MS = 2_000;

const statusSchema = z.object({
  messageId: z.string(),
  state: z.enum(["sent", "waiting", "running", "settled", "refused"]),
  runId: z.string().optional(),
  reason: z.string().optional(),
});

export type MessageStatus = z.infer<typeof statusSchema>;
export type SentState = MessageStatus["state"];

type Subject = Pick<ConversationSubject, "kind" | "id">;

export function messagesPath(subject: Subject): string {
  return `/pocket/api/v1/subjects/${subject.kind}/${encodeURIComponent(subject.id)}/messages`;
}

export function messagePath(subject: Subject, messageId: string): string {
  return `${messagesPath(subject)}/${encodeURIComponent(messageId)}`;
}

/** An id the Door accepts (8 to 64 of `[A-Za-z0-9_-]`); a retry of the same text sends it again. */
export function newClientMessageId(): string {
  if (typeof crypto.randomUUID === "function") return crypto.randomUUID();
  const bytes = crypto.getRandomValues(new Uint8Array(16));
  return Array.from(bytes, (byte) => byte.toString(16).padStart(2, "0")).join("");
}

async function answered(response: Response): Promise<MessageStatus> {
  if (response.status === 401) throw new UnpairedError();
  const body: unknown = await response.json().catch(() => null);
  if (!response.ok) throw new Error(doorRefusalMessage(response, body));
  return statusSchema.parse(body);
}

export async function sendMessage(
  token: string,
  subject: Subject,
  clientMessageId: string,
  text: string,
  request: DoorRequest = fetch,
): Promise<MessageStatus> {
  let response: Response;
  try {
    response = await request(messagesPath(subject), {
      method: "POST",
      headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json" },
      body: JSON.stringify({ clientMessageId, text }),
    });
  } catch {
    throw new Error(DOOR_UNREACHABLE);
  }
  return answered(response);
}

export async function readMessageStatus(
  token: string,
  subject: Subject,
  messageId: string,
  request: DoorRequest = fetch,
): Promise<MessageStatus> {
  let response: Response;
  try {
    response = await request(messagePath(subject, messageId), { headers: { Authorization: `Bearer ${token}` } });
  } catch {
    throw new Error(DOOR_UNREACHABLE);
  }
  return answered(response);
}

/**
 * What is typed, the id it goes under, and what became of it. The id is kept until the computer
 * answers the text for good, so pressing Send again after no answer is the same message, never two.
 */
export type Composer = {
  text: string;
  clientMessageId: string | null;
  phase: "idle" | "sending" | "following";
  status: MessageStatus | null;
  error: string | null;
};

export const emptyComposer: Composer = { text: "", clientMessageId: null, phase: "idle", status: null, error: null };

/** A changed text is a new message. */
export function composerTyped(composer: Composer, text: string): Composer {
  if (composer.phase !== "idle" || text === composer.text) return composer;
  return { ...composer, text, clientMessageId: null, error: null };
}

export function composerSending(composer: Composer, newId: string): Composer {
  return { ...composer, phase: "sending", clientMessageId: composer.clientMessageId ?? newId, error: null };
}

/** Not taken, or no answer: the text and its id stay for another press of Send. */
export function composerAfterFailure(composer: Composer, message: string): Composer {
  return { ...composer, phase: "idle", status: null, error: message };
}

export function composerAfterAnswer(composer: Composer, status: MessageStatus): Composer {
  if (status.state === "settled") return emptyComposer;
  if (status.state === "refused") {
    // The Door keeps the refusal under that id, so the text goes back as a new message.
    return { ...composer, phase: "idle", clientMessageId: null, status: null, error: status.reason ?? "The computer did not run this message." };
  }
  return { ...composer, phase: "following", status, error: null };
}

export function sentStateLine(state: SentState): string {
  switch (state) {
    case "sent":
      return "Sent. The computer has it.";
    case "waiting":
      return "Waiting for the computer's window.";
    case "running":
      return "A turn is running on the computer.";
    default:
      return "";
  }
}

/** The message shows below the Conversation only until the computer starts it; then the Conversation holds it. */
export function pendingMessage(composer: Composer): { text: string; line: string } | null {
  const state = composer.status?.state;
  return composer.phase === "following" && (state === "sent" || state === "waiting")
    ? { text: composer.text, line: sentStateLine(state) }
    : null;
}
