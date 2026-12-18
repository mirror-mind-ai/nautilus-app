import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { UsageLimitsDetailsPanel } from "../app/UsageLimitsDetails";
import {
  parseStoredUsageLimits,
  parseUsageLimitsStatus,
  recordUsageLimitRefusal,
  usageLimitsDetails,
  type UsageLimitsByProvider,
} from "../domain/usageLimits";
import appSource from "../app/App.tsx?raw";

// A click on any display of the usage limits opens a small window with everything the app has read about
// usage: every provider's windows, the provider's own words for each, when it was read, a refusal, and the
// fields the provider sent (Navigator, 2026-12-16).

const NOW = Math.floor(new Date("2026-12-10T21:45:00").getTime() / 1000);
const TONIGHT = Math.floor(new Date("2026-12-10T23:20:00").getTime() / 1000);
const NEXT_WEEK = Math.floor(new Date("2026-12-17T04:00:00").getTime() / 1000);
const EARLIER = Math.floor(new Date("2026-12-10T18:00:00").getTime() / 1000);

function claudeStatus() {
  return JSON.stringify({
    schemaVersion: "0.1.0",
    provider: "anthropic",
    readAt: NOW - 120,
    headers: {
      "anthropic-ratelimit-unified-status": "allowed",
      "anthropic-ratelimit-unified-representative-claim": "five_hour",
      "anthropic-ratelimit-unified-5h-utilization": "0.66",
      "anthropic-ratelimit-unified-5h-reset": String(TONIGHT),
      "anthropic-ratelimit-unified-5h-status": "allowed",
      "anthropic-ratelimit-unified-7d-utilization": "0.29",
      "anthropic-ratelimit-unified-7d-reset": String(NEXT_WEEK),
      "anthropic-ratelimit-unified-overage-status": "rejected",
      "anthropic-ratelimit-unified-fallback-percentage": "0.5",
    },
  });
}

function codexStatus() {
  return JSON.stringify({
    schemaVersion: "0.1.0",
    provider: "openai-codex",
    readAt: NOW - 3 * 3600,
    codex: { allowed: true, limit_reached: false, primary: { used_percent: 10, window_minutes: 10080, reset_at: NEXT_WEEK } },
  });
}

function bothProviders(): UsageLimitsByProvider {
  const claude = parseUsageLimitsStatus(claudeStatus())!;
  const codex = parseUsageLimitsStatus(codexStatus())!;
  return { anthropic: { reading: claude }, "openai-codex": { reading: codex } };
}

function text(markup: string) {
  return markup.replace(/<[^>]+>/g, " ").replace(/&#x27;/g, "'").replace(/&quot;/g, '"').replace(/\s+/g, " ").trim();
}

describe("the fields a provider sent with its usage", () => {
  it("are kept with the reading, without their prefix, for Claude", () => {
    const reading = parseUsageLimitsStatus(claudeStatus());
    expect(reading?.providerFields).toMatchObject({
      "representative-claim": "five_hour",
      "overage-status": "rejected",
      "fallback-percentage": "0.5",
      "5h-utilization": "0.66",
    });
  });

  it("are kept flattened for Codex", () => {
    const reading = parseUsageLimitsStatus(codexStatus());
    expect(reading?.providerFields).toEqual({
      allowed: "true",
      limit_reached: "false",
      "primary.used_percent": "10",
      "primary.window_minutes": "10080",
      "primary.reset_at": String(NEXT_WEEK),
    });
  });

  it("survive a restart, and a stored reading without them is still read", () => {
    const stored = parseStoredUsageLimits(JSON.stringify(bothProviders()));
    expect(stored.anthropic?.reading?.providerFields?.["overage-status"]).toBe("rejected");
    const { providerFields: _dropped, ...older } = bothProviders().anthropic.reading!;
    expect(parseStoredUsageLimits(JSON.stringify({ anthropic: { reading: older } })).anthropic?.reading).toEqual(older);
  });
});

describe("the details of every provider read", () => {
  it("put the selected model's provider first, then the others", () => {
    const details = usageLimitsDetails(bothProviders(), "openai-codex", NOW);
    expect(details.map((provider) => [provider.provider, provider.selected])).toEqual([["openai-codex", true], ["anthropic", false]]);
  });

  it("say each window's share, the provider's own status and its reset, a reset window included", () => {
    const limits = bothProviders();
    const anthropic = { ...limits.anthropic, reading: { ...limits.anthropic.reading!, windows: [...limits.anthropic.reading!.windows, { id: "5h_old", usedFraction: 0.2, resetsAt: EARLIER }] } };
    const [details] = usageLimitsDetails({ anthropic }, "anthropic", NOW);
    expect(details.windows.map((window) => [window.id, window.label, window.usedPercent, window.providerStatus, window.running])).toEqual([
      ["5h", "Current Session", 66, "allowed", true],
      ["7d", "Week", 29, undefined, true],
      ["5h_old", "Other limit", 20, undefined, false],
    ]);
  });

  it("carry a refusal after the reading", () => {
    const limits = recordUsageLimitRefusal(bothProviders(), "anthropic", NOW - 30);
    const anthropic = usageLimitsDetails(limits, "anthropic", NOW)[0];
    expect(anthropic.refusedAt).toBe(NOW - 30);
  });
});

describe("the small window of usage details", () => {
  it("shows every window, the reading's age, and what the provider sent", () => {
    const markup = renderToStaticMarkup(<UsageLimitsDetailsPanel limits={bothProviders()} selectedProvider="anthropic" now={NOW} />);
    const said = text(markup);
    expect(markup).toContain('role="dialog"');
    expect(said).toContain("anthropic");
    expect(said).toContain("Current Session");
    expect(said).toContain("66%");
    expect(said).toContain("Provider status allowed");
    expect(said).toContain("read 2 min ago");
    expect(said).toContain("overage-status");
    expect(said).toContain("openai-codex");
    expect(said).toContain("read 3 h ago");
    expect(said).toContain("Use of the same account elsewhere is counted at the next answer");
  });

  it("says when nothing has been read yet", () => {
    expect(text(renderToStaticMarkup(<UsageLimitsDetailsPanel limits={{}} selectedProvider="anthropic" now={NOW} />))).toContain("No usage has been read yet");
  });
});

describe("every display opens it", () => {
  it("wraps the line and the compact displays in the same trigger", () => {
    expect(appSource.match(/<UsageLimitsTrigger limits=\{usageLimits\} selectedProvider=\{selectedModelProvider\}/g)).toHaveLength(2);
  });
});
