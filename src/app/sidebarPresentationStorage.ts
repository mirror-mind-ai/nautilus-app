/**
 * Choices about how the app looks and what it says, kept in the renderer's own storage like the Agentic Field
 * split (`agenticFieldDividerStorage`), and deliberately NOT in the Journey preferences file: that
 * file is discarded whole when a field it knows holds a value it does not, so a build without
 * these choices would reset the Navigator's pins, recents, theme and Journey icons on reading
 * them. Here an older build simply never looks.
 */

import type { JourneyListSort } from "../domain/journeyActivity";
import type { PersonaListSort } from "../domain/personaList";
import { parseJourneyListSort, parseJourneysLayout, parseSidebarView, type JourneysLayout, type SidebarView } from "./sidebarView";
import { parseUsageLimitsDisplay, type UsageLimitsDisplay } from "../domain/usageLimitsDisplay";
import { parseConversationWidth, type ConversationWidth } from "../domain/conversationWidth";
import { parseIntentChoiceForm, type IntentChoiceForm } from "../domain/sendIntentChoice";

export type ApplicationLayout = "classic" | "compact";

const SIDEBAR_VIEW_KEY = "mirror-desktop:sidebar-view:v1";
const JOURNEYS_LAYOUT_KEY = "mirror-desktop:journeys-layout:v1";
const JOURNEY_LIST_SORT_KEY = "mirror-desktop:journey-list-sort:v1";
const PERSONA_LIST_SORT_KEY = "mirror-desktop:persona-list-sort:v1";
const LAYOUT_KEY = "mirror-desktop:application-layout:v1";
const PROMPT_CACHE_KEY = "mirror-desktop:prompt-cache-notices:v1";
const USAGE_LIMITS_DISPLAY_KEY = "mirror-desktop:usage-limits-display:v1";
const CONVERSATION_WIDTH_KEY = "mirror-desktop:conversation-width:v1";
const INTENT_CHOICE_FORM_KEY = "mirror-desktop:intent-choice-form:v1";

/**
 * CR365: the view the full sidebar shows. Activity until another is chosen: the choice the earlier
 * builds kept (Activity on or off) is not read, because "off" could have meant Recent, which is gone.
 */
export function loadSidebarView(channel: string): SidebarView {
  try {
    return parseSidebarView(window.localStorage.getItem(`${SIDEBAR_VIEW_KEY}:${channel}`)) ?? "activity";
  } catch {
    return "activity";
  }
}

export function saveSidebarView(channel: string, view: SidebarView): void {
  try {
    window.localStorage.setItem(`${SIDEBAR_VIEW_KEY}:${channel}`, view);
  } catch {
    // The choice in memory remains usable when persistence is unavailable.
  }
}

/** CR368: the Journeys tab as a list or a tree. The tree until another is chosen, as it was before. */
export function loadJourneysLayout(channel: string): JourneysLayout {
  try {
    return parseJourneysLayout(window.localStorage.getItem(`${JOURNEYS_LAYOUT_KEY}:${channel}`)) ?? "tree";
  } catch {
    return "tree";
  }
}

export function saveJourneysLayout(channel: string, layout: JourneysLayout): void {
  try {
    window.localStorage.setItem(`${JOURNEYS_LAYOUT_KEY}:${channel}`, layout);
  } catch {
    // The choice in memory remains usable when persistence is unavailable.
  }
}

/** CR368: the list's order, Recent until another is chosen. */
export function loadJourneyListSort(channel: string): JourneyListSort {
  try {
    return parseJourneyListSort(window.localStorage.getItem(`${JOURNEY_LIST_SORT_KEY}:${channel}`)) ?? "recent";
  } catch {
    return "recent";
  }
}

export function saveJourneyListSort(channel: string, sort: JourneyListSort): void {
  try {
    window.localStorage.setItem(`${JOURNEY_LIST_SORT_KEY}:${channel}`, sort);
  } catch {
    // The choice in memory remains usable when persistence is unavailable.
  }
}

/** CR421: the Personas tab's order, its own, A–Z until another is chosen (D2). */
export function loadPersonaListSort(channel: string): PersonaListSort {
  try {
    return parseJourneyListSort(window.localStorage.getItem(`${PERSONA_LIST_SORT_KEY}:${channel}`)) ?? "name";
  } catch {
    return "name";
  }
}

export function savePersonaListSort(channel: string, sort: PersonaListSort): void {
  try {
    window.localStorage.setItem(`${PERSONA_LIST_SORT_KEY}:${channel}`, sort);
  } catch {
    // The choice in memory remains usable when persistence is unavailable.
  }
}

/** Prompt cache notices (Settings › Advanced): an advanced reading, off until asked for. */
export function loadPromptCacheNotices(channel: string): boolean {
  try {
    return window.localStorage.getItem(`${PROMPT_CACHE_KEY}:${channel}`) === "on";
  } catch {
    return false;
  }
}

export function savePromptCacheNotices(channel: string, shown: boolean): void {
  try {
    window.localStorage.setItem(`${PROMPT_CACHE_KEY}:${channel}`, shown ? "on" : "off");
  } catch {
    // The choice in memory remains usable when persistence is unavailable.
  }
}

/** How the usage limits are shown (Settings › Advanced): None until the person chooses another. */
export function loadUsageLimitsDisplay(channel: string): UsageLimitsDisplay {
  try {
    return parseUsageLimitsDisplay(window.localStorage.getItem(`${USAGE_LIMITS_DISPLAY_KEY}:${channel}`));
  } catch {
    return "none";
  }
}

export function saveUsageLimitsDisplay(channel: string, display: UsageLimitsDisplay): void {
  try {
    window.localStorage.setItem(`${USAGE_LIMITS_DISPLAY_KEY}:${channel}`, display);
  } catch {
    // The choice in memory remains usable when persistence is unavailable.
  }
}

/** How wide the conversation's column is (Settings › Appearance): Reading until the person chooses another. */
export function loadConversationWidth(channel: string): ConversationWidth {
  try {
    return parseConversationWidth(window.localStorage.getItem(`${CONVERSATION_WIDTH_KEY}:${channel}`));
  } catch {
    return "reading";
  }
}

export function saveConversationWidth(channel: string, width: ConversationWidth): void {
  try {
    window.localStorage.setItem(`${CONVERSATION_WIDTH_KEY}:${channel}`, width);
  } catch {
    // The choice in memory remains usable when persistence is unavailable.
  }
}

export function parseApplicationLayout(value: unknown): ApplicationLayout {
  return value === "compact" ? "compact" : "classic";
}

export function loadApplicationLayout(channel: string): ApplicationLayout {
  try {
    return parseApplicationLayout(window.localStorage.getItem(`${LAYOUT_KEY}:${channel}`));
  } catch {
    return "classic";
  }
}

export function saveApplicationLayout(channel: string, layout: ApplicationLayout): void {
  try {
    window.localStorage.setItem(`${LAYOUT_KEY}:${channel}`, layout);
  } catch {
    // The choice in memory remains usable when persistence is unavailable.
  }
}

// CR433: where the Model Intent is chosen, below the composer unless the person chose at sending.
export function loadIntentChoiceForm(channel: string): IntentChoiceForm {
  try {
    return parseIntentChoiceForm(window.localStorage.getItem(`${INTENT_CHOICE_FORM_KEY}:${channel}`)) ?? "composer";
  } catch {
    return "composer";
  }
}

export function saveIntentChoiceForm(channel: string, form: IntentChoiceForm): void {
  try {
    window.localStorage.setItem(`${INTENT_CHOICE_FORM_KEY}:${channel}`, form);
  } catch {
    // The choice in memory remains usable when persistence is unavailable.
  }
}
