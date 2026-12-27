import type { AgentStreamEvent } from "../agent/agentStream";

/**
 * CR431, first use (CR430's phase 3): a short phrase of what the last turn did, written by the app's own model from the
 * agent's final answer and said on the Activity line. It is kept by subject (a Journey's id or a persona's subject key)
 * with the instant its turn was sent, so a phrase is said only while its turn is the last one.
 */
export type TurnPhrase = { phrase: string; turnAt: string };
export type TurnPhrases = Record<string, TurnPhrase>;

const PHRASE_LIMIT = 160;

/**
 * The agent's messages as they stream: the one being written and the last one that was closed. Pi closes every assistant
 * message with a boundary, the last included, so the final answer is the last message that said something, not what
 * follows the last boundary.
 */
export type FinalAnswerState = { open: string; closed: string };
export const emptyFinalAnswer: FinalAnswerState = { open: "", closed: "" };

/** The comments before the last message, the thinking and the tools are not taken in (the Navigator, 2026-12-27). */
export function reduceFinalAnswer(current: FinalAnswerState, event: AgentStreamEvent): FinalAnswerState {
  if (event.type === "agent_comment_boundary") return current.open.trim() ? { open: "", closed: current.open } : current;
  if (event.type === "message_delta") return { ...current, open: `${current.open}${event.content}` };
  return current;
}

/** The final answer: the message still open when the turn ends, else the last one closed. */
export function finalAnswerOf(state: FinalAnswerState): string {
  return (state.open.trim() ? state.open : state.closed).trim();
}

/** Keep `phrase` for the turn sent at `turnAt`; a phrase of an older turn, arriving late, never replaces a newer one's. */
export function recordTurnPhrase(current: TurnPhrases, subject: string, phrase: string, turnAt: string): TurnPhrases {
  const kept = current[subject];
  if (kept && Date.parse(kept.turnAt) > Date.parse(turnAt)) return current;
  return { ...current, [subject]: { phrase, turnAt } };
}

/** The phrase of the subject's last turn, only while that turn is still the last one sent. */
export function currentTurnPhrase(phrases: TurnPhrases, subject: string, lastWorkedAt: string | undefined): string | undefined {
  const kept = phrases[subject];
  return kept && lastWorkedAt !== undefined && kept.turnAt === lastWorkedAt ? kept.phrase : undefined;
}

/** What the preferences file holds of the phrases; an entry that cannot be read is dropped alone. */
export function parseTurnPhrases(value: unknown): TurnPhrases {
  if (!value || typeof value !== "object" || Array.isArray(value)) return {};
  const phrases: TurnPhrases = {};
  for (const [subject, entry] of Object.entries(value as Record<string, unknown>)) {
    if (!entry || typeof entry !== "object") continue;
    const { phrase, turnAt } = entry as Record<string, unknown>;
    if (typeof phrase !== "string" || !phrase.trim() || phrase.length > PHRASE_LIMIT) continue;
    if (typeof turnAt !== "string" || Number.isNaN(Date.parse(turnAt))) continue;
    phrases[subject] = { phrase, turnAt };
  }
  return phrases;
}

/** The phrases of subjects that still exist. */
export function sanitizeTurnPhrases(phrases: TurnPhrases, exists: (subject: string) => boolean): TurnPhrases {
  return Object.fromEntries(Object.entries(phrases).filter(([subject]) => exists(subject)));
}
