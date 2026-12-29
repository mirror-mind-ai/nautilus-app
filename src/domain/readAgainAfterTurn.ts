/**
 * RS034 CR404, found in the Navigator's validation on 2026-12-29: a Journey the agent makes with the
 * `mirror` command reaches the list only when the tree is read again, which until then only Reload Journey
 * tree did. The app now reads it when a turn ends, which costs a few milliseconds (about 4 to 8 ms on copies
 * of two homes, measured the same day), and changes the list only when the Journeys did. The personas are
 * read again at the same moment, since people often make them with the agent (the Navigator, the same day;
 * about 3 to 5 ms on the same copies).
 */

import type { JourneyRegistry } from "./journeyRegistry";

/** A turn ended when a Journey that was running no longer is. */
export function journeyTurnsEnded(before: readonly string[], now: readonly string[]): boolean {
  return before.some((journeyId) => !now.includes(journeyId));
}

/** The Journeys themselves, not the time they were read, decide whether the list changes. */
export function personaListChanged<T>(current: readonly T[], next: readonly T[]): boolean {
  return JSON.stringify(current) !== JSON.stringify(next);
}

export function journeyTreeChanged(current: JourneyRegistry, refreshed: JourneyRegistry): boolean {
  return JSON.stringify(current.roots) !== JSON.stringify(refreshed.roots);
}
