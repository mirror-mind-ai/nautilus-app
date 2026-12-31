import type { NautilusJourneyThread, NautilusJourneyThreadReadiness, NautilusThreadGeneration } from "./nautilusJourneyThread";

/**
 * CV-021.DS-005: the messages a phone sent, as the window reads them from the computer's record
 * (`pocket_pending_messages`), and the window's choices about them. A message the window cannot run
 * yet waits for the next reading; one it can never run is refused with a reason the phone shows.
 */
export type PendingPocketMessage = {
  messageId: string;
  subjectKey: string;
  text: string;
  receivedAt: number;
};

export type PocketDrainView = {
  /** The home is bound, the native registry was read and the agent's settings are loaded. */
  ready: boolean;
  /** Another turn is between its admission and its reservation. */
  reserving: boolean;
  /** Subjects with a turn running or finishing in the window. */
  busySubjects: ReadonlySet<string>;
  /** Messages the window is admitting now. */
  inFlight: ReadonlySet<string>;
};

/** The oldest message the window can run now, one at a time. */
export function nextPocketMessage(
  pending: readonly PendingPocketMessage[],
  view: PocketDrainView,
): PendingPocketMessage | undefined {
  if (!view.ready || view.reserving) return undefined;
  return [...pending]
    .sort((left, right) => left.receivedAt - right.receivedAt || left.messageId.localeCompare(right.messageId))
    .find((message) => !view.inFlight.has(message.messageId) && !view.busySubjects.has(message.subjectKey));
}

export const POCKET_SUBJECT_NOT_STARTED = "This conversation has not been started on the computer. Open it there once, then send again.";
export const POCKET_SUBJECT_UNREADABLE = "The computer cannot read this conversation. Open it there to see why.";

export type PocketSubjectReading =
  | { kind: "ready"; thread: NautilusJourneyThread; activeGeneration: NautilusThreadGeneration }
  | { kind: "refuse"; reason: string };

/** Whether the subject's own conversation can take a turn, from its thread as the window classifies it. */
export function pocketSubjectReading(readiness: NautilusJourneyThreadReadiness): PocketSubjectReading {
  if (readiness.kind === "ready") return readiness;
  return { kind: "refuse", reason: readiness.kind === "absent" ? POCKET_SUBJECT_NOT_STARTED : POCKET_SUBJECT_UNREADABLE };
}
