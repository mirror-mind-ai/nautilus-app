import { draftFromPersona, personaChanges, type Persona, type PersonaChanges, type PersonaDraft } from "./personaEditing";
import type { PersonaDeskRead } from "./personaDeskSetup";

/**
 * CV-015.DS-004.TS-2: a persona's place, decided here and drawn by the app. Four views stand where a
 * Journey's altitudes do; the one a persona was left on is remembered while the app is open (D9), never in
 * a file nor in the Journey view memory; an unsaved change in Prompt or Settings survives a switch (D7).
 */
export const PERSONA_PLACE_VIEWS = ["conversation", "journal", "prompt", "settings"] as const;
export type PersonaPlaceView = (typeof PERSONA_PLACE_VIEWS)[number];

const LABELS: Record<PersonaPlaceView, string> = {
  conversation: "Conversation",
  journal: "Journal",
  prompt: "Prompt",
  settings: "Settings",
};

export function personaPlaceViewLabel(view: PersonaPlaceView): string {
  return LABELS[view];
}

export type PersonaViewMemory = Readonly<Record<string, PersonaPlaceView>>;
export const EMPTY_PERSONA_VIEW_MEMORY: PersonaViewMemory = Object.freeze({});

export function personaViewToPresent(memory: PersonaViewMemory, personaId: string): PersonaPlaceView {
  return memory[personaId] ?? "conversation";
}

export function rememberPersonaView(memory: PersonaViewMemory, personaId: string, view: PersonaPlaceView): PersonaViewMemory {
  if (memory[personaId] === view) return memory;
  return { ...memory, [personaId]: view };
}

/** What Settings' Desk section says, from what has been read of the desk. */
export type DeskSection =
  | { kind: "loading" }
  | { kind: "failed"; reason: string }
  | { kind: "none" }
  | { kind: "ready"; folder: string }
  | { kind: "gone"; desk: string };

export function deskSectionOf(read: PersonaDeskRead | undefined): DeskSection {
  if (!read || read.status === "loading") return { kind: "loading" };
  if (read.status === "failed") return { kind: "failed", reason: read.reason };
  const { state } = read;
  if (state.state === "none") return { kind: "none" };
  return state.state === "ready" ? { kind: "ready", folder: state.desk } : { kind: "gone", desk: state.desk };
}

/** Settings' fields, saved together; the prompt is Prompt's alone (D4). */
export type PersonaSettingsDraft = Pick<PersonaDraft, "name" | "description" | "routingKeywords">;
export type PersonaPlaceDraft = { prompt?: string; settings?: PersonaSettingsDraft };
export type PersonaPlaceDrafts = Readonly<Record<string, PersonaPlaceDraft>>;
export const EMPTY_PERSONA_PLACE_DRAFTS: PersonaPlaceDrafts = Object.freeze({});

export function settingsDraftOf(persona: Persona): PersonaSettingsDraft {
  const { name, description, routingKeywords } = draftFromPersona(persona);
  return { name, description, routingKeywords };
}

export function promptChanges(persona: Persona, prompt: string): PersonaChanges {
  return personaChanges(persona, { ...draftFromPersona(persona), prompt });
}

export function settingsChanges(persona: Persona, settings: PersonaSettingsDraft): PersonaChanges {
  return personaChanges(persona, { ...draftFromPersona(persona), ...settings });
}

function withDraft(drafts: PersonaPlaceDrafts, personaId: string, draft: PersonaPlaceDraft): PersonaPlaceDrafts {
  const { [personaId]: _previous, ...others } = drafts;
  return draft.prompt === undefined && draft.settings === undefined ? others : { ...others, [personaId]: draft };
}

/** The prompt as typed; none when it is what Mirror holds. */
export function withPromptDraft(drafts: PersonaPlaceDrafts, persona: Persona, prompt: string): PersonaPlaceDrafts {
  const { prompt: _previous, ...rest } = drafts[persona.id] ?? {};
  return withDraft(drafts, persona.id, prompt === persona.prompt ? rest : { ...rest, prompt });
}

/** Settings' fields as typed; none when they would change nothing. */
export function withSettingsDraft(drafts: PersonaPlaceDrafts, persona: Persona, settings: PersonaSettingsDraft): PersonaPlaceDrafts {
  const { settings: _previous, ...rest } = drafts[persona.id] ?? {};
  const unchanged = Object.keys(settingsChanges(persona, settings)).length === 0;
  return withDraft(drafts, persona.id, unchanged ? rest : { ...rest, settings });
}

export function withoutDraft(drafts: PersonaPlaceDrafts, personaId: string, which: "prompt" | "settings"): PersonaPlaceDrafts {
  const { [which]: _dropped, ...rest } = drafts[personaId] ?? {};
  return withDraft(drafts, personaId, rest);
}

export function unsavedViews(drafts: PersonaPlaceDrafts, personaId: string): { prompt: boolean; settings: boolean } {
  const draft = drafts[personaId];
  return { prompt: draft?.prompt !== undefined, settings: draft?.settings !== undefined };
}

/** Held identical to the native side's `PERSONA_STALE_MESSAGE` (`src-tauri/src/persona_admin.rs`). */
export const PERSONA_STALE_MESSAGE = "This persona changed in Mirror after it was opened. Reopen it and try again.";

export function isStalePersonaRefusal(message: string | undefined): boolean {
  return message === PERSONA_STALE_MESSAGE;
}
