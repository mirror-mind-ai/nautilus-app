import type { OperationalSurface } from "../app/OperationalWorkspaceSwitcher";
import { isJourneyChamberView, isJourneyChamberViewShown, type AppChambers } from "./appChambers";
import type { RememberedFieldView } from "./journeyViewMemory";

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
