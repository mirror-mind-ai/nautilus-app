// How the usage limits of the selected model's account are shown (Settings > Advanced). The reading is
// the same for every display; only where and how much of it is drawn changes. Nothing is drawn until the
// person chooses a display (Navigator, 2026-12-16, reading #52).

import type { UsageLimitsView, UsageWindowView } from "./usageLimits";

export const USAGE_LIMITS_DISPLAYS = [
  { id: "none", label: "None" },
  // The display of #52 as its author drew it: a line of bars under the composer.
  { id: "line", label: "Line under the composer" },
  { id: "line-near-limit", label: "Line, only near a limit" },
  { id: "inline", label: "Words beside the model" },
  { id: "ring", label: "Ring beside the model" },
] as const;

export type UsageLimitsDisplay = (typeof USAGE_LIMITS_DISPLAYS)[number]["id"];

export function parseUsageLimitsDisplay(value: unknown): UsageLimitsDisplay {
  return USAGE_LIMITS_DISPLAYS.find((display) => display.id === value)?.id ?? "none";
}

const STATE_RANK = { limit: 2, warning: 1, normal: 0 } as const;

/** The window nearest its limit: a reached one, then a warned one, then the most used. */
export function fullestUsageWindow(windows: readonly UsageWindowView[]): UsageWindowView | undefined {
  return windows.reduce<UsageWindowView | undefined>((most, window) => {
    if (!most) return window;
    const rank = STATE_RANK[window.state] - STATE_RANK[most.state];
    if (rank !== 0) return rank > 0 ? window : most;
    return window.usedPercent > most.usedPercent ? window : most;
  }, undefined);
}

/** Whether a display draws anything for this view: None never, the near-limit line only near a limit. */
export function usageLimitsDisplayShows(display: UsageLimitsDisplay, view: UsageLimitsView | undefined): boolean {
  if (display === "none" || !view || view.windows.length === 0) return false;
  if (display === "line-near-limit") return view.windows.some((window) => window.state !== "normal");
  return true;
}
