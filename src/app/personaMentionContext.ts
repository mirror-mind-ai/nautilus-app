import { createContext } from "react";
import type { PersonaListEntry } from "../domain/personaList";

/**
 * CV-015.DS-007.US-2: the personas an @ in the transcript can name. Provided around the
 * conversation only, so an @ in a file's preview or a release note stays text.
 */
export const PersonaMentionListContext = createContext<readonly PersonaListEntry[]>([]);
