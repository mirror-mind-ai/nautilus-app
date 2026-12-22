import { draftFromPersona, personaChanges, type Persona, type PersonaChanges, type PersonaDraft } from "./personaEditing";
import type { PersonaDeskRead } from "./personaDeskSetup";
import type { OperationalSurface } from "../app/OperationalWorkspaceSwitcher";
import { isJourneyChamberView, isJourneyChamberViewShown, type AppChambers } from "./appChambers";
import type { RememberedFieldView } from "./journeyViewMemory";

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

/**
 * CV-015.DS-004, revised (2026-12-22): Journeys and personas are places; a chamber grows in every place. The
 * persona's place draws the Field Chamber's positions with the Journey's switcher, in the Journey's order and
 * under the same switches, each named for what it holds in a Role: Desk where a Journey has its Field, Journal
 * where it has its Canvas. Ariad, a Journey's method, has no position here.
 */
export const PERSONA_SURFACES = ["chat", "artifacts", "canvas", "memory", "briefing"] as const satisfies readonly OperationalSurface[];
export type PersonaSurface = (typeof PERSONA_SURFACES)[number];

const PERSONA_SURFACE_LABELS: Record<PersonaSurface, string> = {
  chat: "Conversation",
  artifacts: "Desk",
  canvas: "Journal",
  memory: "Memory",
  briefing: "Briefing",
};

export function personaSurfaceLabel(surface: PersonaSurface): string {
  return PERSONA_SURFACE_LABELS[surface];
}

export function isPersonaSurface(surface: OperationalSurface): surface is PersonaSurface {
  return (PERSONA_SURFACES as readonly OperationalSurface[]).includes(surface);
}

export function isPersonaSurfaceShown(surface: PersonaSurface, chambers: Readonly<AppChambers>): boolean {
  return isJourneyChamberView(surface) ? isJourneyChamberViewShown(chambers, surface) : true;
}

export function personaSurfacesShown(chambers: Readonly<AppChambers>): PersonaSurface[] {
  return PERSONA_SURFACES.filter((surface) => isPersonaSurfaceShown(surface, chambers));
}

/** Where the person was in each persona's place while the app is open (D8): the view and the Desk's tree. */
export type PersonaPlaceMemory = Readonly<Record<string, { surface?: PersonaSurface; field?: RememberedFieldView }>>;
export const EMPTY_PERSONA_PLACE_MEMORY: PersonaPlaceMemory = Object.freeze({});

/** The view a persona was left on, while it is shown; Conversation otherwise, and at a launch. */
export function personaSurfaceToPresent(memory: PersonaPlaceMemory, personaId: string, chambers: Readonly<AppChambers>): PersonaSurface {
  const surface = memory[personaId]?.surface;
  return surface && isPersonaSurfaceShown(surface, chambers) ? surface : "chat";
}

export function rememberPersonaSurface(memory: PersonaPlaceMemory, personaId: string, surface: PersonaSurface): PersonaPlaceMemory {
  if (memory[personaId]?.surface === surface) return memory;
  return { ...memory, [personaId]: { ...memory[personaId], surface } };
}

export function rememberPersonaField(memory: PersonaPlaceMemory, personaId: string, field: RememberedFieldView): PersonaPlaceMemory {
  return { ...memory, [personaId]: { ...memory[personaId], field } };
}

export function personaFieldOf(memory: PersonaPlaceMemory, personaId: string): RememberedFieldView | undefined {
  return memory[personaId]?.field;
}
