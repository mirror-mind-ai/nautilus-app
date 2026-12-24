import { createContext } from "react";

/**
 * CR217: opens a persona's screen by its id. A persona's name beside an answer is a way in only
 * where the app provides this; elsewhere it stays a label.
 */
export const PersonaOpenerContext = createContext<((personaId: string) => void) | null>(null);

/**
 * CV-015.DS-004.US-3: whether a persona's name leads anywhere. A name whose persona is no longer in Mirror stays a
 * name; with no answer here, every name the opener reaches is a way in.
 */
export const PersonaOpenableContext = createContext<((personaId: string) => boolean) | null>(null);
