/**
 * CV-015.DS-007.US-1: who answers in a Journey's conversation. The person may fix a persona for a
 * conversation (D3); it holds until they change it or give the choice back, and survives a
 * relaunch in the home's state (`persona-choices.v1.json`), keyed like the conversation's composer
 * draft. Nothing kept is Mirror choosing, as before. The Core is told per turn and keeps nothing.
 */

import { filterPersonaList, type PersonaListEntry } from "./personaList";

/** Conversation key (the composer draft's) to the persona's id. */
export type PersonaChoices = Readonly<Record<string, string>>;

export type PersistedPersonaChoices = { schemaVersion: "1.0.0"; choices: PersonaChoices };

export const MAX_PERSONA_CHOICES = 512;

const CONVERSATION_KEY = /^[A-Za-z0-9][A-Za-z0-9_-]*$/;
const PERSONA_ID = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

export function choosePersona(choices: PersonaChoices, key: string, personaId: string | null): PersonaChoices {
  const { [key]: _previous, ...rest } = choices;
  return personaId === null ? rest : { ...rest, [key]: personaId };
}

export function persistedPersonaChoices(choices: PersonaChoices): PersistedPersonaChoices {
  return { schemaVersion: "1.0.0", choices };
}

/** Only well-formed entries, at most the bound; anything else reads as nothing chosen. */
export function parsePersonaChoices(value: unknown): PersonaChoices {
  if (!isRecord(value) || value.schemaVersion !== "1.0.0" || !isRecord(value.choices)) return {};
  const choices: Record<string, string> = {};
  for (const [key, personaId] of Object.entries(value.choices).slice(0, MAX_PERSONA_CHOICES)) {
    if (CONVERSATION_KEY.test(key) && typeof personaId === "string" && PERSONA_ID.test(personaId)) choices[key] = personaId;
  }
  return choices;
}

/** The choices whose persona is still a persona, and, by conversation, those that went back to Mirror. */
export function choicesAfterPersonaList(
  choices: PersonaChoices,
  personaIds: readonly string[],
): { choices: PersonaChoices; gone: Record<string, string> } {
  const known = new Set(personaIds);
  const kept: Record<string, string> = {};
  const gone: Record<string, string> = {};
  for (const [key, personaId] of Object.entries(choices)) {
    if (known.has(personaId)) kept[key] = personaId;
    else gone[key] = personaId;
  }
  return { choices: kept, gone };
}

const CERTIFIED_PERSONA = /^✦ Persona: ([a-z0-9]+(?:-[a-z0-9]+)*)\s/;

/** The persona the Core certified for the conversation's last answer (CR188), if it had one. */
export function lastTurnPersona(messages: readonly { role: string; content: string }[]): string | undefined {
  for (let index = messages.length - 1; index >= 0; index -= 1) {
    if (messages[index].role !== "assistant") continue;
    return `${messages[index].content}\n`.match(CERTIFIED_PERSONA)?.[1];
  }
  return undefined;
}

export type WhoAnswers = { chosen: string | undefined; label: string; title: string };

const MIRROR_CHOOSES = "Who answers: Mirror chooses";

/** The button's words (the plan's appendix): the persona fixed, or Mirror choosing and why. */
export function whoAnswers(
  state: { chosen?: string; lastTurn?: string; gone?: string },
  nameOf: (personaId: string) => string,
): WhoAnswers {
  if (state.chosen) {
    const name = nameOf(state.chosen);
    return { chosen: state.chosen, label: name, title: `${name} answers in this conversation` };
  }
  if (state.gone) return { chosen: undefined, label: MIRROR_CHOOSES, title: `${nameOf(state.gone)} is no longer a persona.` };
  const title = state.lastTurn ? `${MIRROR_CHOOSES}\nLast turn: ${nameOf(state.lastTurn)}` : MIRROR_CHOOSES;
  return { chosen: undefined, label: MIRROR_CHOOSES, title };
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return Boolean(value) && typeof value === "object" && !Array.isArray(value);
}

export type PersonaChoiceOption =
  | { kind: "mirror" }
  | { kind: "keep"; personaId: string }
  | { kind: "persona"; personaId: string };

/**
 * D2: what the list offers, top to bottom: Mirror choosing; keeping the last turn's persona, when it
 * is a persona and not the one chosen; then the personas in the Personas tab's order. A search
 * narrows the personas and leaves Mirror at the top.
 */
export function personaChoiceOptions(
  personas: readonly PersonaListEntry[],
  state: { chosen?: string; lastTurn?: string },
  query: string,
): PersonaChoiceOption[] {
  const searching = query.trim().length > 0;
  const keep = !searching && state.lastTurn && state.lastTurn !== state.chosen && personas.some((entry) => entry.id === state.lastTurn)
    ? [{ kind: "keep" as const, personaId: state.lastTurn }]
    : [];
  return [
    { kind: "mirror" },
    ...keep,
    ...filterPersonaList(personas, query).map((entry) => ({ kind: "persona" as const, personaId: entry.id })),
  ];
}

/**
 * The persona a turn names (C11's `namedPersona`): the message's own @ first (D4, US-2); the waiting
 * messages' persona before the button's (D5); the button's while its persona is kept; else Mirror
 * chooses. A waiting persona no longer kept is reported, so the queue is held and says why instead
 * of leaving with another persona. RS045 CR422: in a persona's own conversation (`heldPersona`) only
 * an @ calls another persona, for its message; the button has no say there, and an @ of the
 * conversation's own persona names no one.
 */
export function turnNamedPersona(input: {
  heldPersona?: string;
  mentioned?: string;
  queuedPersona?: string;
  chosen?: string;
  personaIds: readonly string[];
}): { namedPersona?: string; gone?: string } {
  const known = new Set(input.personaIds);
  if (input.heldPersona) {
    const held = input.heldPersona;
    if (input.mentioned && input.mentioned !== held && known.has(input.mentioned)) return { namedPersona: input.mentioned };
    if (input.queuedPersona && input.queuedPersona !== held) return known.has(input.queuedPersona) ? { namedPersona: input.queuedPersona } : { gone: input.queuedPersona };
    return {};
  }
  if (input.mentioned && known.has(input.mentioned)) return { namedPersona: input.mentioned };
  if (input.queuedPersona) return known.has(input.queuedPersona) ? { namedPersona: input.queuedPersona } : { gone: input.queuedPersona };
  return input.chosen && known.has(input.chosen) ? { namedPersona: input.chosen } : {};
}
