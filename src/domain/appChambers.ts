/**
 * CR393 (RS040): a chamber is a set of views the app has grown beside the conversation; Journeys and
 * personas are the places where chambers grow, not chambers themselves (CV-015.DS-004.US-4). Today
 * there is one, the Field Chamber, holding the views beside the Conversation in every place: Field,
 * Canvas, Memory and Briefing in a Journey; Desk, Journal, Memory and Briefing in a persona. Its stored
 * id stays `journey`, so no saved preference is migrated. The person turns a whole chamber on or off in Settings › Chambers;
 * underneath, each view keeps a switch of its own, so showing or hiding a single view later is a
 * new control, not a new model. It replaces CV-012.DS-001's two extension switches.
 */
import type { OperationalSurface } from "../app/OperationalWorkspaceSwitcher";

/** The Field Chamber's views, in the order of the tab row. Their ids are persisted surface ids. */
export const JOURNEY_CHAMBER_VIEWS = ["artifacts", "canvas", "memory", "briefing"] as const satisfies readonly OperationalSurface[];

export type JourneyChamberView = (typeof JOURNEY_CHAMBER_VIEWS)[number];

export type Chamber<View extends string> = { on: boolean; views: Record<View, boolean> };

export type AppChambers = { journey: Chamber<JourneyChamberView> };

export type ChamberId = keyof AppChambers;

const allViewsOn = Object.freeze(Object.fromEntries(JOURNEY_CHAMBER_VIEWS.map((view) => [view, true])) as Record<JourneyChamberView, boolean>);

/**
 * Off by default, with every view's own switch on (Navigator, 2026-12-20): a person starting out
 * meets the Conversation alone, and turning the chamber on shows all of its views at once. Too many
 * functions at the start makes the onboarding heavier.
 */
export const DEFAULT_APP_CHAMBERS: Readonly<AppChambers> = Object.freeze({
  journey: Object.freeze({ on: false, views: allViewsOn }),
});

export function isJourneyChamberView(surface: OperationalSurface): surface is JourneyChamberView {
  return (JOURNEY_CHAMBER_VIEWS as readonly OperationalSurface[]).includes(surface);
}

export function isJourneyChamberViewShown(chambers: Readonly<AppChambers>, view: JourneyChamberView): boolean {
  return chambers.journey.on && chambers.journey.views[view];
}

/** Turns a whole chamber on or off; the views' own switches are kept as they were. */
export function withChamberOn(chambers: Readonly<AppChambers>, chamber: ChamberId, on: boolean): AppChambers {
  return { ...chambers, [chamber]: { ...chambers[chamber], on } };
}

const recordOf = (value: unknown): Record<string, unknown> =>
  value && typeof value === "object" && !Array.isArray(value) ? value as Record<string, unknown> : {};

/** Each switch falls back to its default on its own, so one bad value costs nothing else. */
export function parseAppChambers(value: unknown): AppChambers {
  const journey = recordOf(recordOf(value).journey);
  const views = recordOf(journey.views);
  return {
    journey: {
      on: typeof journey.on === "boolean" ? journey.on : DEFAULT_APP_CHAMBERS.journey.on,
      views: Object.fromEntries(JOURNEY_CHAMBER_VIEWS.map((view) => [
        view,
        typeof views[view] === "boolean" ? views[view] : DEFAULT_APP_CHAMBERS.journey.views[view],
      ])) as Record<JourneyChamberView, boolean>,
    },
  };
}

/**
 * Preferences saved before chambers kept two switches, `extensions.agentField` and
 * `extensions.agentCanvas`. Someone who had turned either on keeps seeing the views: their chamber
 * comes up on (Navigator, 2026-12-20). The old key is read only while `chambers` does not exist;
 * from the next save it is gone.
 */
export function readSavedChambers(chambers: unknown, legacyExtensions: unknown): AppChambers {
  if (chambers !== undefined) return parseAppChambers(chambers);
  const legacy = recordOf(legacyExtensions);
  return withChamberOn(parseAppChambers(undefined), "journey", legacy.agentField === true || legacy.agentCanvas === true);
}

