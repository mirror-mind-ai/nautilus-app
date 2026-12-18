import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { ModelUsageLimits } from "../app/ModelUsageLimits";
import { UsageLimitsInline, UsageLimitsRing } from "../app/ComposerUsageLimits";
import {
  USAGE_LIMITS_DISPLAYS,
  fullestUsageWindow,
  usageLimitsDisplayShows,
  parseUsageLimitsDisplay,
} from "../domain/usageLimitsDisplay";
import type { ProviderUsageLimits, UsageWindow } from "../domain/usageLimits";
import appSource from "../app/App.tsx?raw";
import footerSource from "../app/ComposerRuntimeFooter.tsx?raw";
import storageSource from "../app/sidebarPresentationStorage.ts?raw";

// How the usage limits of the selected model's account are shown is the person's choice, in
// Settings > Advanced, and nothing is shown until they choose (Navigator, 2026-12-16, reading #52).

const NOW = Math.floor(new Date("2026-12-10T21:45:00").getTime() / 1000);
const TONIGHT = Math.floor(new Date("2026-12-10T23:20:00").getTime() / 1000);
const NEXT_WEEK = Math.floor(new Date("2026-12-17T04:00:00").getTime() / 1000);

function limitsWith(session: Partial<UsageWindow> = {}, week: Partial<UsageWindow> = {}): ProviderUsageLimits {
  return {
    reading: {
      provider: "anthropic",
      readAt: NOW - 60,
      windows: [
        { id: "5h", usedFraction: 0.66, resetsAt: TONIGHT, status: "allowed", ...session },
        { id: "7d", usedFraction: 0.29, resetsAt: NEXT_WEEK, status: "allowed", ...week },
      ],
    },
  };
}

function text(markup: string) {
  return markup.replace(/<[^>]+>/g, " ").replace(/&#x27;/g, "'").replace(/\s+/g, " ").trim();
}

describe("the choice of how usage limits are shown", () => {
  it("is None unless the person chose another, and an unknown value is None", () => {
    expect(USAGE_LIMITS_DISPLAYS[0]).toEqual({ id: "none", label: "None" });
    expect(parseUsageLimitsDisplay(null)).toBe("none");
    expect(parseUsageLimitsDisplay("bars-of-gold")).toBe("none");
    expect(parseUsageLimitsDisplay("ring")).toBe("ring");
    expect(USAGE_LIMITS_DISPLAYS.map((display) => display.id)).toEqual(["none", "line", "line-near-limit", "inline", "ring"]);
  });

  it("is kept per runtime channel beside the other presentation choices, None by default", () => {
    expect(storageSource).toContain('const USAGE_LIMITS_DISPLAY_KEY = "mirror-desktop:usage-limits-display:v1";');
    expect(storageSource).toContain("export function loadUsageLimitsDisplay(channel: string): UsageLimitsDisplay");
    expect(storageSource).toContain("export function saveUsageLimitsDisplay(channel: string, display: UsageLimitsDisplay)");
  });

  it("is chosen in Settings > Advanced", () => {
    const advanced = appSource.slice(appSource.indexOf('id="settings-panel-advanced"'), appSource.indexOf('id="settings-panel-diagnostics"'));
    expect(advanced).toContain("Usage limits");
    expect(advanced).toContain("USAGE_LIMITS_DISPLAYS.map");
    expect(advanced).toContain("chooseUsageLimitsDisplay(parseUsageLimitsDisplay(event.target.value))");
  });

  it("puts the line under the composer only for the line displays, and the compact ones in its footer", () => {
    expect(appSource).toContain('usageLimitsShown && (usageLimitsDisplay === "line" || usageLimitsDisplay === "line-near-limit")');
    expect(appSource).toContain('onlyNearLimit={usageLimitsDisplay === "line-near-limit"}');
    expect(appSource).toContain("usageLimits={composerUsageLimits}");
    expect(footerSource).toContain("{usageLimits ? (");
  });
});

describe("the fullest window", () => {
  it("is the one nearest its limit, a reached one first", () => {
    expect(fullestUsageWindow([
      { id: "5h", label: "Current Session", usedPercent: 66, resetsAt: TONIGHT, state: "normal" },
      { id: "7d", label: "Week", usedPercent: 80, resetsAt: NEXT_WEEK, state: "normal" },
    ])?.id).toBe("7d");
    expect(fullestUsageWindow([
      { id: "5h", label: "Current Session", usedPercent: 40, resetsAt: TONIGHT, state: "limit" },
      { id: "7d", label: "Week", usedPercent: 80, resetsAt: NEXT_WEEK, state: "normal" },
    ])?.id).toBe("5h");
    expect(fullestUsageWindow([])).toBeUndefined();
  });
});

describe("whether a display draws anything", () => {
  const calm = { readAt: NOW, windows: [{ id: "5h", label: "Current Session", usedPercent: 40, resetsAt: TONIGHT, state: "normal" as const }] };
  const warned = { readAt: NOW, windows: [{ id: "5h", label: "Current Session", usedPercent: 93, resetsAt: TONIGHT, state: "warning" as const }] };
  it("is never for None or without a reading, and for the near-limit line only near a limit", () => {
    expect(usageLimitsDisplayShows("none", warned)).toBe(false);
    expect(usageLimitsDisplayShows("ring", undefined)).toBe(false);
    expect(usageLimitsDisplayShows("line-near-limit", calm)).toBe(false);
    expect(usageLimitsDisplayShows("line-near-limit", warned)).toBe(true);
    expect(usageLimitsDisplayShows("inline", calm)).toBe(true);
  });
});

describe("the line, shown only near a limit", () => {
  it("says nothing while every window is calm", () => {
    expect(renderToStaticMarkup(<ModelUsageLimits limits={limitsWith()} now={NOW} onlyNearLimit />)).toBe("");
  });

  it("shows every window once one is warned about", () => {
    const markup = renderToStaticMarkup(<ModelUsageLimits limits={limitsWith({ usedFraction: 0.93, status: "warning" })} now={NOW} onlyNearLimit />);
    expect(text(markup)).toContain("Current Session");
    expect(text(markup)).toContain("Week");
  });
});

describe("the compact displays in the composer's footer", () => {
  it("say the windows in words, without bars", () => {
    const markup = renderToStaticMarkup(<UsageLimitsInline limits={limitsWith()} now={NOW} />);
    expect(text(markup)).toBe("Current Session 66% · Week 29%");
    expect(markup).not.toContain("usage-window-track");
  });

  it("mark a warned or reached window with its sign, never by colour alone", () => {
    expect(text(renderToStaticMarkup(<UsageLimitsInline limits={limitsWith({ usedFraction: 0.93, status: "warning" })} now={NOW} />))).toContain("▲ Current Session 93%");
    expect(text(renderToStaticMarkup(<UsageLimitsInline limits={limitsWith({ usedFraction: 1, status: "rejected" })} now={NOW} />))).toContain("■ Current Session back");
  });

  it("draw the fullest window as a ring, with every window in its accessible name", () => {
    const markup = renderToStaticMarkup(<UsageLimitsRing limits={limitsWith()} now={NOW} />);
    expect(markup).toContain("<svg");
    expect(markup).toContain('data-state="normal"');
    expect(markup).toMatch(/aria-label="Usage limits: Current Session 66% used, resets [^"]+; Week 29% used, resets [^"]+"/);
    expect(text(markup)).toBe("66%");
  });

  it("show nothing without a reading", () => {
    expect(renderToStaticMarkup(<UsageLimitsInline limits={undefined} now={NOW} />)).toBe("");
    expect(renderToStaticMarkup(<UsageLimitsRing limits={undefined} now={NOW} />)).toBe("");
  });
});
