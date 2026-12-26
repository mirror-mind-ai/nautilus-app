/**
 * CV-015.DS-007.US-2 (D4): a persona named with @ in a message answers that message alone. The app
 * reads the @ itself, with no model, so what counts is plain: an @ at the start of a word followed by
 * a persona's id, or its name when the name has no spaces, letter case aside, ending at a space or a
 * punctuation mark. An @ inside a word (an e-mail) or before anything else stays text. When a message
 * names two, the last counts. The message goes to the model as it was written.
 */
import { filterPersonaList, type PersonaListEntry } from "./personaList";

export type PersonaMention = { start: number; end: number; personaId: string };

const MENTION = /(^|[\s([{"'])@([A-Za-z0-9][A-Za-z0-9-]*)(?=$|[\s.,;:!?)\]}"'])/g;
const OPENS_A_WORD = /[\s([{"']/;
const WORD_CHARACTER = /[A-Za-z0-9-]/;

export function personaMentions(text: string, personas: readonly PersonaListEntry[]): PersonaMention[] {
  const byWord = new Map<string, string>();
  for (const entry of personas) {
    byWord.set(entry.id.toLowerCase(), entry.id);
    if (entry.name && !/\s/.test(entry.name)) byWord.set(entry.name.toLowerCase(), entry.id);
  }
  const mentions: PersonaMention[] = [];
  for (const match of text.matchAll(MENTION)) {
    const personaId = byWord.get(match[2].toLowerCase());
    if (!personaId) continue;
    const start = (match.index ?? 0) + match[1].length;
    mentions.push({ start, end: start + 1 + match[2].length, personaId });
  }
  return mentions;
}

/**
 * RS045 CR422: the personas an @ can call. In a Journey's conversation, all of them; in a persona's
 * own, every one but that persona, whose @ stays an ordinary message there.
 */
export function mentionablePersonas(personas: readonly PersonaListEntry[], heldPersona: string | null | undefined): readonly PersonaListEntry[] {
  return heldPersona ? personas.filter((entry) => entry.id !== heldPersona) : personas;
}

/** The persona a message names for itself: the last @ that names one. */
export function turnMention(text: string, personas: readonly PersonaListEntry[]): string | undefined {
  // By index: the WebKit macOS 12 first shipped lacks the newer accessor (legacyWebKitSource.test.ts).
  const mentions = personaMentions(text, personas);
  return mentions[mentions.length - 1]?.personaId;
}

/** The @ word the caret is in, when it starts a word: where the list opens, and what it searches. */
export function mentionQueryAt(text: string, caret: number): { start: number; end: number; query: string } | undefined {
  let at = caret;
  while (at > 0 && WORD_CHARACTER.test(text[at - 1])) at -= 1;
  if (at === 0 || text[at - 1] !== "@") return undefined;
  const start = at - 1;
  if (start > 0 && !OPENS_A_WORD.test(text[start - 1])) return undefined;
  return { start, end: caret, query: text.slice(at, caret) };
}

/** The personas the list at the @ offers for what was typed after it. */
export function mentionOptions(personas: readonly PersonaListEntry[], query: string): PersonaListEntry[] {
  return filterPersonaList(personas, query);
}

/** The @ word replaced by `@<id>` (D4, so a message that comes back resolves again), and a space. */
export function insertMention(text: string, at: { start: number; end: number }, personaId: string): { text: string; caret: number } {
  const before = text.slice(0, at.start);
  const after = text.slice(at.end);
  const token = `@${personaId}`;
  const spaced = /^\s/.test(after) ? token : `${token} `;
  return { text: `${before}${spaced}${after}`, caret: before.length + token.length + 1 };
}
