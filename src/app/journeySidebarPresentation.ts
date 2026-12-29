import { isMyMirror } from "../domain/myMirrorStart";
import type { SidebarView } from "./sidebarView";

/**
 * A new Journey is placed under the selected one only from the Journeys view, where the tree is. RS034
 * CR404: My Mirror, where a person asks about the Mirror, is never proposed as the parent of their Journey.
 */
export function defaultNewJourneyParentId(view: SidebarView, selectedJourneyId: string): string {
  return view === "journeys" && !isMyMirror(selectedJourneyId) ? selectedJourneyId : "";
}

export function sidebarToggleLabel(sidebarCompact: boolean): string {
  return sidebarCompact ? "Expand Journey sidebar" : "Collapse Journey sidebar";
}

export type KeyboardPlatform = "mac" | "other";

/** CR258: which modifier is primary for app shortcuts here. macOS uses the Command key. */
export function keyboardPlatformFrom(probe: { platform?: string; userAgent?: string }): KeyboardPlatform {
  const text = `${probe.platform ?? ""} ${probe.userAgent ?? ""}`;
  return /mac|iphone|ipad/i.test(text) ? "mac" : "other";
}

/**
 * CR258: the key that expands or collapses the Journey sidebar, the same move the toggle button
 * runs: Command+B on macOS, Ctrl+B elsewhere. Ctrl+B on macOS moves the text cursor, so it is
 * deliberately not ours there, and a second modifier or another key is never a match.
 */
export function matchesSidebarToggleShortcut(
  event: Pick<KeyboardEvent, "key" | "metaKey" | "ctrlKey" | "altKey" | "shiftKey">,
  platform: KeyboardPlatform,
): boolean {
  if (event.altKey || event.shiftKey) return false;
  if (event.key !== "b" && event.key !== "B") return false;
  return platform === "mac" ? event.metaKey && !event.ctrlKey : event.ctrlKey && !event.metaKey;
}

/** CR258: the toggle button's tooltip, naming the shortcut so the key is discoverable. */
export function sidebarToggleTooltip(sidebarCompact: boolean, platform: KeyboardPlatform): string {
  const glyph = platform === "mac" ? "\u2318B" : "Ctrl+B";
  return `${sidebarToggleLabel(sidebarCompact)} (${glyph})`;
}

/** CR258: the same shortcut declared to assistive technology, in the ARIA key spelling. */
export function sidebarToggleKeyshortcuts(platform: KeyboardPlatform): string {
  return platform === "mac" ? "Meta+B" : "Control+B";
}
