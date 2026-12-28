import type { RunningJourneyScope } from "./journeyTreeAvailability";

/**
 * RS034 CR369 and CR370: adding or switching a Mirror rebinds the app and reloads the window, which
 * would cut a turn that is running. So it waits, with a sentence, while an agent works anywhere in the
 * Mirror that is open, and when Nautilus cannot tell (the Navigator, 2026-12-28). The native side
 * refuses the bind too (CR174); this answer comes first, before the person fills a screen for nothing.
 */
export type MirrorSwitchAvailability = { allowed: true } | { allowed: false; reason: string };

export function mirrorSwitchAvailability({ scope, starting, nameOf }: {
  scope: RunningJourneyScope;
  /** A turn reserved and not yet running. */
  starting: boolean;
  /** The name of a Journey or a persona's conversation, by its key. */
  nameOf: (journeyId: string) => string | undefined;
}): MirrorSwitchAvailability {
  if (scope.uncertain) {
    return { allowed: false, reason: "Nautilus cannot tell whether an agent is working right now. Try again in a moment." };
  }
  if (!starting && scope.runningJourneyIds.length === 0) return { allowed: true };
  const name = scope.runningJourneyIds.map(nameOf).find((candidate) => candidate);
  return {
    allowed: false,
    reason: `An agent is working in ${name ?? "this Mirror"}. Wait for its turn to end, or stop it, then open another Mirror.`,
  };
}
