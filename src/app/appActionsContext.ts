import { createContext } from "react";
import type { NewJourneyPrefill } from "../domain/appActionLink";

/**
 * RS034 CR404: what a link in a message may ask of the app, given by the one place that can do it. Without a
 * provider (a message drawn elsewhere), such a link stays text, so nothing the agent wrote is hidden.
 */
export type AppActions = { openNewJourney: (prefill: NewJourneyPrefill) => void };

export const AppActionsContext = createContext<AppActions | undefined>(undefined);
