import type { ConversationEntry, ConversationSubject } from "./conversation";
import type { FollowEvent, LiveTurn } from "./following";
import { DOOR_UNREACHABLE, UnpairedError, doorRefusalMessage, type DoorRequest } from "./subjectList";

// CV-021.DS-007: a phone allowed to write stops the subject's running turn. The Door stops it through
// the window's own rule; the end arrives on the stream as `turn_cancelled`, like any other end.

/** Stopping kills the agent where it is, as the window's Stop does; the phone says so after a stop. */
export const STOPPED_LINE = "The agent was stopped. Check what it was changing on the computer.";
export const TURN_ENDED_LINE = "The turn had already ended.";

type Subject = Pick<ConversationSubject, "kind" | "id">;

/** The text that was written when a turn was stopped. */
export type StoppedTurn = { runId: string; text: string };

export function stopPath(subject: Subject, runId: string): string {
  return `/pocket/api/v1/subjects/${subject.kind}/${encodeURIComponent(subject.id)}/turns/${encodeURIComponent(runId)}/cancel`;
}

/** `stopping`: the Door asked for it, and the stream will say when it ended; `ended`: it had already ended. */
export async function stopTurn(token: string, subject: Subject, runId: string, request: DoorRequest = fetch): Promise<"stopping" | "ended"> {
  let response: Response;
  try {
    response = await request(stopPath(subject, runId), { method: "POST", headers: { Authorization: `Bearer ${token}` } });
  } catch {
    throw new Error(DOOR_UNREACHABLE);
  }
  if (response.status === 401) throw new UnpairedError();
  const body: unknown = await response.json().catch(() => null);
  if (response.status === 409 && (body as { error?: unknown } | null)?.error === "turn_ended") return "ended";
  if (!response.ok) throw new Error(doorRefusalMessage(response, body));
  return "stopping";
}

/** The run a Stop would stop: the turn running now, for a device allowed to write. */
export function stopOffer(runId: string | null, permission: "read" | "write" | undefined): string | null {
  return runId && permission === "write" ? runId : null;
}

/** What stays on the screen after a stop: the text written until then, until another turn starts. */
export function stoppedAfter(stopped: StoppedTurn | null, live: LiveTurn | null, event: FollowEvent): StoppedTurn | null {
  switch (event.type) {
    case "turn_cancelled":
      return { runId: event.runId, text: live?.runId === event.runId ? live.text : "" };
    case "turn_started":
      return null;
    case "turn_snapshot":
      if (event.state === "cancelled") return { runId: event.runId, text: event.text };
      return event.state === "running" ? null : stopped;
    default:
      return stopped;
  }
}

/** The stopped text stands in for the Conversation's own mark of an unfinished last turn. */
export function withoutUnfinishedEnd(entries: ConversationEntry[], stopped: StoppedTurn | null): ConversationEntry[] {
  return stopped && entries[entries.length - 1]?.unfinished ? entries.slice(0, -1) : entries;
}
