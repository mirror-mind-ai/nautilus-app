import { personaSubjectKey } from "./conversationSubject";
import type { Persona } from "./personaEditing";

/**
 * RS045 CR423: a persona's id, and its name when asked, changed in one act (Core CR248). The Core moves its
 * records behind a backup; Nautilus then moves what it keeps under the old id, and the desk folder when asked.
 */

/** The new id and name as typed, both prefilled from the persona. */
export type PersonaRenameDraft = { id: string; name: string };

/** The Core's request: the name only when it changed. */
export type PersonaRenameRequest = { persona: string; newPersona: string; name?: string };

/** What happens to the desk: none, gone, a folder not named by the id, a folder that can be renamed, or why it cannot. */
export type PersonaRenameDesk =
  | { state: "none" }
  | { state: "gone"; desk: string }
  | { state: "stays"; desk: string }
  | { state: "rename"; desk: string; to: string }
  | { state: "blocked"; desk: string; to: string; reason: string };

/** The native preview: the Core's, what Nautilus moves, why not now, and the desk. */
export type PersonaRenamePreview = {
  mirror: {
    persona: string;
    newPersona: string;
    name: string | null;
    heirs: string[];
    moved: Record<string, number>;
    journey_defaults: string[];
    sticky_default: boolean;
    digest: string;
  };
  nautilus: { moves: Record<string, number>; conflict: string | null };
  busy: string | null;
  desk: PersonaRenameDesk;
};

/** What finishing a rename answered: nothing pending, finished now, or what is left. */
export type PersonaRenameFinish = { pending: boolean; from?: string; to?: string; problems?: string[] };

/** Held identical to the native sentence by a test: a stale preview is reviewed again. */
export const PERSONA_RENAME_CHANGED = "This persona changed in Mirror since the change was reviewed. Review it again and confirm.";

/** What is wrong with the draft, in a sentence, before the Core is asked. */
export function personaRenameDraftProblem(currentId: string, draft: PersonaRenameDraft): string | undefined {
  if (draft.id === currentId) return "Type the persona's new id.";
  // The longest id a conversation can be kept under: its subject key is at most 80 characters.
  if (personaSubjectKey(draft.id) === null) return "The id takes lowercase letters, digits and single hyphens, at most 71 characters.";
  if (!draft.name.trim()) return "A persona needs a name.";
  return undefined;
}

export function personaRenameRequest(persona: Persona, draft: PersonaRenameDraft): PersonaRenameRequest {
  const name = draft.name.trim();
  const request: PersonaRenameRequest = { persona: persona.id, newPersona: draft.id };
  if (name && name !== (persona.name ?? "")) request.name = name;
  return request;
}

const isObject = (value: unknown): value is Record<string, unknown> =>
  typeof value === "object" && value !== null && !Array.isArray(value);
const isCount = (value: unknown): value is number => Number.isInteger(value) && (value as number) >= 0;
const isCounts = (value: unknown): value is Record<string, number> => isObject(value) && Object.values(value).every(isCount);
const isIdList = (value: unknown): value is string[] => Array.isArray(value) && value.every((item) => typeof item === "string");
const isTextOrNull = (value: unknown): value is string | null => value === null || typeof value === "string";
const isText = (value: unknown): value is string => typeof value === "string" && value.length > 0;

function isDesk(value: unknown): value is PersonaRenameDesk {
  if (!isObject(value)) return false;
  switch (value.state) {
    case "none": return true;
    case "gone":
    case "stays": return isText(value.desk);
    case "rename": return isText(value.desk) && isText(value.to);
    case "blocked": return isText(value.desk) && isText(value.to) && isText(value.reason);
    default: return false;
  }
}

export function sanitizePersonaRenamePreview(value: unknown): PersonaRenamePreview | undefined {
  if (!isObject(value) || !isObject(value.mirror) || !isObject(value.nautilus)) return undefined;
  const { mirror, nautilus } = value;
  const valid = personaSubjectKey(String(mirror.persona)) !== null && personaSubjectKey(String(mirror.newPersona)) !== null
    && isTextOrNull(mirror.name) && isIdList(mirror.heirs) && isCounts(mirror.moved) && isIdList(mirror.journey_defaults)
    && typeof mirror.sticky_default === "boolean" && isText(mirror.digest)
    && isCounts(nautilus.moves) && isTextOrNull(nautilus.conflict)
    && isTextOrNull(value.busy) && isDesk(value.desk);
  return valid ? (value as PersonaRenamePreview) : undefined;
}

const counted = (count: number, singular: string, plural: string) => `${count} ${count === 1 ? singular : plural}`;

/** The confirmation's lines: what moves in Mirror, what follows it there, what moves here, and what stays. */
export function personaRenameSummary(
  preview: PersonaRenamePreview,
  nameOfJourney: (id: string) => string,
  nameOfPersona: (id: string) => string,
): { mirror: string[]; follows: string[]; here: string[]; stays: string[] } {
  const { mirror: core, nautilus } = preview;
  const briefing = (core.moved.persona_briefing ?? 0) > 0 ? " and its briefing" : "";
  const named = core.name ? `, named ${core.name}` : "";
  const mirror = [`Its definition${briefing}, under the id ${core.newPersona}${named}`];
  const conversations = core.moved.conversations ?? 0;
  const memories = core.moved.memories ?? 0;
  if (conversations > 0) mirror.push(counted(conversations, "conversation", "conversations"));
  if (memories > 0) mirror.push(counted(memories, "memory", "memories"));
  if (conversations === 0 && memories === 0) mirror.push("No conversation or memory was recorded with it.");
  const follows = [
    ...core.heirs.map((heir) => `${nameOfPersona(heir)}, which inherits from it, now names ${core.newPersona}`),
    ...core.journey_defaults.map((journey) => `The default persona of ${nameOfJourney(journey)}`),
    ...(core.sticky_default ? ["Mirror's sticky default persona"] : []),
  ];
  const here: string[] = [];
  const { image = 0, ...conversationFiles } = nautilus.moves;
  if (Object.values(conversationFiles).some((count) => count > 0)) {
    here.push("Its conversations on this device, who answers them, its drafts and the model chosen for them");
  }
  if (image > 0) here.push("Its image");
  const stays = [
    "Words already written keep the old id: messages, titles and the text of memories.",
    "Its next turn receives its prompt and briefing again, under the new id.",
    "Its colour is taken from its id, so it changes with it.",
  ];
  return { mirror, follows, here, stays };
}

/** Why the change cannot go ahead now, or nothing when it can. */
export function personaRenameRefusal(preview: PersonaRenamePreview): string | undefined {
  return preview.busy ?? preview.nautilus.conflict ?? undefined;
}

/** The desk's line when its folder is not offered for renaming; none for a persona with no desk. */
export function personaRenameDeskLine(desk: PersonaRenameDesk): string | undefined {
  switch (desk.state) {
    case "none":
    case "rename": return undefined;
    case "gone": return `The desk recorded at ${desk.desk} is not there; it stays recorded as it is.`;
    case "stays": return `The desk stays at ${desk.desk}: its folder is not named by the id.`;
    case "blocked": return desk.reason;
  }
}

/** What the app says after trying a rename again when it opens: nothing when there was none or it is done. */
export function personaRenameFinishNotice(finish: PersonaRenameFinish): string | undefined {
  const problems = finish.problems ?? [];
  if (problems.length === 0) return undefined;
  if (!finish.pending) return problems.join(" ");
  return `Mirror changed ${finish.from} to ${finish.to}, and Nautilus has not finished moving what it keeps: ${problems.join(" ")} It tries again each time the app opens.`;
}

export function sanitizePersonaRenameFinish(value: unknown): PersonaRenameFinish {
  if (!isObject(value) || typeof value.pending !== "boolean") return { pending: false };
  const finish: PersonaRenameFinish = { pending: value.pending };
  if (typeof value.from === "string") finish.from = value.from;
  if (typeof value.to === "string") finish.to = value.to;
  if (isIdList(value.problems)) finish.problems = value.problems;
  return finish;
}
