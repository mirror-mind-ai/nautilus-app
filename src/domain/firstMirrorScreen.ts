/**
 * RS034 CR439 (built in CR440, finding 10): a new Mirror's first screen shows only its start. The state is
 * deduced from what the app already reads, and nothing is stored: My Mirror, which only a Mirror the app made
 * has (CR404), is the Mirror's only Journey, with no child, and its conversation has not started. A thread
 * still being read, or starting, is not the first state, so a used Mirror never loses its sidebar while it
 * opens, and a start that fails comes back to the start screen with its retry.
 */

import { isMyMirror } from "./myMirrorStart";

type Root = { id: string; children?: readonly unknown[] };

export function firstMirrorScreen(state: {
  roots: readonly Root[];
  selectedJourney: string;
  /** True when the selected conversation is a persona's. */
  persona: boolean;
  /** The kind of the selected Journey's conversation thread. */
  thread: string;
  starting: boolean;
}): boolean {
  const [only, ...others] = state.roots;
  return !state.persona
    && only !== undefined && others.length === 0
    && isMyMirror(only.id) && (only.children?.length ?? 0) === 0
    && isMyMirror(state.selectedJourney)
    && state.thread === "absent"
    && !state.starting;
}
