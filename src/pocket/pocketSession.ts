import { UnpairedError } from "./subjectList";

// CV-021.DS-003 slice 3: which screen the Pocket shows. A phone without a token pairs; a phone the
// Door no longer knows forgets its token and pairs again, told why. Any other failure keeps the
// list, with its own message and a way to try again.
export type PocketScreen = { screen: "pairing"; notice: string | null } | { screen: "list" };

export const UNPAIRED_NOTICE =
  "This phone is no longer paired with the computer. Ask the computer for a new code.";

export function openingScreen(token: string | null): PocketScreen {
  return token ? { screen: "list" } : { screen: "pairing", notice: null };
}

export function screenAfterLoadFailure(error: unknown): PocketScreen {
  return error instanceof UnpairedError ? { screen: "pairing", notice: UNPAIRED_NOTICE } : { screen: "list" };
}
