/**
 * CV-015.DS-001.TS-1: what a conversation is about, a Journey or a persona.
 *
 * A persona's conversation travels the same machinery a Journey's does (thread, generations, run
 * authority, turn journal, outbox, provisioning leases), under a key that machinery treats as an
 * opaque Journey id. That key is the persona id behind a reserved prefix. This module and
 * `src-tauri/src/conversation_subject.rs` are the only code that knows the prefix; both read the
 * same table of cases, `conversationSubject.cases.json`, so the two sides cannot drift.
 *
 * The fields and folders that carry the key still say `journey` (`journeyId`, `journey-threads/`):
 * renaming them would touch every stabilised schema, so the debt stays named here instead.
 */
export const PERSONA_SUBJECT_PREFIX = "persona--";

export type ConversationSubject = { kind: "journey"; journeyId: string } | { kind: "persona"; personaId: string };

// The Core's grammar for a new persona id (`isKebabSlug`), so a key is never made for an id the
// Core could not hold.
const PERSONA_ID = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
// The longest Journey id the frontend's patterns accept (`agentProfile.ts`, `journeyLanguages.ts`).
const MAX_KEY_LENGTH = 80;

function isPersonaId(personaId: string): boolean {
  return PERSONA_ID.test(personaId) && PERSONA_SUBJECT_PREFIX.length + personaId.length <= MAX_KEY_LENGTH;
}

/** The key a persona's conversation uses wherever the machinery says `journeyId`, or null. */
export function personaSubjectKey(personaId: string): string | null {
  return isPersonaId(personaId) ? `${PERSONA_SUBJECT_PREFIX}${personaId}` : null;
}

/**
 * Any key without the prefix is a Journey, read exactly as before. A key with the prefix is a
 * persona, or null when what follows is not a persona id: it is never taken for a Journey.
 */
export function readSubject(key: string): ConversationSubject | null {
  if (!key.startsWith(PERSONA_SUBJECT_PREFIX)) return { kind: "journey", journeyId: key };
  const personaId = key.slice(PERSONA_SUBJECT_PREFIX.length);
  return isPersonaId(personaId) ? { kind: "persona", personaId } : null;
}

/** CV-015.DS-001.US-1: the persona a key's conversation is with, or null for a Journey or an unreadable key. */
export function personaOfSubject(key: string): string | null {
  const subject = key ? readSubject(key) : null;
  return subject?.kind === "persona" ? subject.personaId : null;
}
