import { describe, expect, it } from "vitest";
import {
  USAGE_LIMITS_STATUS_KEY,
  isUsageLimitRefusal,
  parseStoredUsageLimits,
  parseUsageLimitsStatus,
  recordUsageLimitRefusal,
  recordUsageLimitsReading,
  usageLimitsView,
  usageResetLabel,
  type UsageLimitsByProvider,
} from "../domain/usageLimits";

// The usage limits of the account behind the selected model. A subscription's provider answers every
// request with how much of each window is used and when it resets; the app's Pi extension forwards
// those headers and nothing else. The readings below were recorded from a Claude subscription
// (2026-12-04 and 2026-12-11) and a ChatGPT one (2026-12-11, in the app, on Pi 1.4.0). The Anthropic
// refusal is the one recorded on 2026-12-11 when the session window ended; the other refusal texts
// are what Pi 1.4.0 and the app's Claude provider write.

const READ_AT = 1796986508;
const FIVE_HOUR_RESET = 1797003600;
const SEVEN_DAY_RESET = 1797490800;

function status(headers: Record<string, string>, over: Record<string, unknown> = {}): string {
  return JSON.stringify({ schemaVersion: "0.1.0", provider: "anthropic", readAt: READ_AT, headers, ...over });
}

const calm = {
  "anthropic-ratelimit-unified-5h-reset": String(FIVE_HOUR_RESET),
  "anthropic-ratelimit-unified-5h-status": "allowed",
  "anthropic-ratelimit-unified-5h-utilization": "0.11",
  "anthropic-ratelimit-unified-7d-reset": String(SEVEN_DAY_RESET),
  "anthropic-ratelimit-unified-7d-status": "allowed",
  "anthropic-ratelimit-unified-7d-utilization": "0.22",
  "anthropic-ratelimit-unified-status": "allowed",
  "anthropic-ratelimit-unified-representative-claim": "five_hour",
  "anthropic-ratelimit-unified-reset": String(FIVE_HOUR_RESET),
};

// Recorded on 2026-12-04: the provider warns about a third window while the two known ones are calm.
const warnedByAThirdWindow = {
  "anthropic-ratelimit-unified-5h-reset": "1796432400",
  "anthropic-ratelimit-unified-5h-status": "allowed",
  "anthropic-ratelimit-unified-5h-utilization": "0.32",
  "anthropic-ratelimit-unified-7d-reset": "1796886000",
  "anthropic-ratelimit-unified-7d-status": "allowed",
  "anthropic-ratelimit-unified-7d-utilization": "0.5",
  "anthropic-ratelimit-unified-7d_oi-reset": "1796886000",
  "anthropic-ratelimit-unified-7d_oi-status": "allowed_warning",
  "anthropic-ratelimit-unified-7d_oi-surpassed-threshold": "0.75",
  "anthropic-ratelimit-unified-7d_oi-utilization": "0.84",
  "anthropic-ratelimit-unified-fallback-percentage": "0.5",
  "anthropic-ratelimit-unified-overage-disabled-reason": "org_level_disabled",
  "anthropic-ratelimit-unified-overage-status": "rejected",
  "anthropic-ratelimit-unified-representative-claim": "seven_day_overage_included",
  "anthropic-ratelimit-unified-reset": "1796886000",
  "anthropic-ratelimit-unified-status": "allowed_warning",
  "anthropic-ratelimit-unified-upgrade-paths": "upgrade_plan,overage",
};

function stateWith(text: string): UsageLimitsByProvider {
  return recordUsageLimitsReading({}, parseUsageLimitsStatus(text)!);
}

describe("a reading of the provider's usage limits", () => {
  it("rides Pi's status channel under the app's own key", () => {
    expect(USAGE_LIMITS_STATUS_KEY).toBe("nautilus-usage-limits");
  });

  it("is each window's used share, reset time and the provider's own status", () => {
    expect(parseUsageLimitsStatus(status(calm))).toEqual({
      provider: "anthropic",
      readAt: READ_AT,
      windows: [
        { id: "5h", usedFraction: 0.11, resetsAt: FIVE_HOUR_RESET, status: "allowed" },
        { id: "7d", usedFraction: 0.22, resetsAt: SEVEN_DAY_RESET, status: "allowed" },
      ],
      providerFields: expect.any(Object),
    });
  });

  it("keeps a window the app has no name for, with what the provider said of it", () => {
    const reading = parseUsageLimitsStatus(status(warnedByAThirdWindow));
    expect(reading?.windows.map((window) => [window.id, window.usedFraction, window.status])).toEqual([
      ["5h", 0.32, "allowed"],
      ["7d", 0.5, "allowed"],
      ["7d_oi", 0.84, "warning"],
    ]);
  });

  it("reads a reset time given in milliseconds", () => {
    const reading = parseUsageLimitsStatus(status({ ...calm, "anthropic-ratelimit-unified-5h-reset": String(FIVE_HOUR_RESET * 1000) }));
    expect(reading?.windows[0].resetsAt).toBe(FIVE_HOUR_RESET);
  });

  it("gives the overall status to the window the provider names, when that window carries none", () => {
    // The app's Claude provider rebuilds these headers from Claude Code's events: no status per window.
    const reading = parseUsageLimitsStatus(status({
      "anthropic-ratelimit-unified-status": "allowed_warning",
      "anthropic-ratelimit-unified-representative-claim": "seven_day",
      "anthropic-ratelimit-unified-5h-utilization": "0.4",
      "anthropic-ratelimit-unified-5h-reset": String(FIVE_HOUR_RESET),
      "anthropic-ratelimit-unified-7d-utilization": "0.91",
      "anthropic-ratelimit-unified-7d-reset": String(SEVEN_DAY_RESET),
    }, { provider: "claude-bridge" }));
    expect(reading?.provider).toBe("claude-bridge");
    expect(reading?.windows).toEqual([
      { id: "5h", usedFraction: 0.4, resetsAt: FIVE_HOUR_RESET },
      { id: "7d", usedFraction: 0.91, resetsAt: SEVEN_DAY_RESET, status: "warning" },
    ]);
  });

  it("reads a rejected window that came without its used share as fully used", () => {
    const reading = parseUsageLimitsStatus(status({
      "anthropic-ratelimit-unified-status": "rejected",
      "anthropic-ratelimit-unified-representative-claim": "five_hour",
      "anthropic-ratelimit-unified-reset": String(FIVE_HOUR_RESET),
    }));
    expect(reading?.windows).toEqual([{ id: "5h", usedFraction: 1, resetsAt: FIVE_HOUR_RESET, status: "rejected" }]);
  });

  it.each([
    ["text that is not JSON", "Claude 5h 11%"],
    ["another schema", status(calm, { schemaVersion: "9.0.0" })],
    ["no provider", status(calm, { provider: "" })],
    ["no time of reading", status(calm, { readAt: "now" })],
    ["no quota header", status({ "x-request-id": "abc" })],
    ["a used share that is not a number", status({ ...calm, "anthropic-ratelimit-unified-5h-utilization": "plenty", "anthropic-ratelimit-unified-7d-utilization": "" })],
    ["a missing reset", status({ "anthropic-ratelimit-unified-5h-utilization": "0.4" })],
  ])("is nothing when the status carries %s", (_what, text) => {
    expect(parseUsageLimitsStatus(text)).toBeUndefined();
  });

  it("is nothing when the status is not text", () => {
    expect(parseUsageLimitsStatus(undefined)).toBeUndefined();
    expect(parseUsageLimitsStatus({ provider: "anthropic" })).toBeUndefined();
  });

  it("keeps the readable windows when another is malformed", () => {
    const reading = parseUsageLimitsStatus(status({ ...calm, "anthropic-ratelimit-unified-7d-utilization": "NaN" }));
    expect(reading?.windows.map((window) => window.id)).toEqual(["5h"]);
  });
});

describe("a reading of a ChatGPT subscription", () => {
  // Pi reaches Codex over a WebSocket, so there are no response headers: the usage comes as the
  // stream's own `codex.rate_limits` event, which the extension forwards reduced to its numbers.
  const codexStatus = (codex: unknown, over: Record<string, unknown> = {}) =>
    JSON.stringify({ schemaVersion: "0.1.0", provider: "openai-codex", readAt: 1797004600, codex, ...over });
  const weekly = { used_percent: 10, window_minutes: 10080, reset_after_seconds: 523828, reset_at: 1797528422 };

  it("is the plan's window, named by how long it runs", () => {
    expect(parseUsageLimitsStatus(codexStatus({ allowed: true, limit_reached: false, primary: weekly, secondary: null }))).toEqual({
      provider: "openai-codex",
      readAt: 1797004600,
      windows: [{ id: "7d", usedFraction: 0.1, resetsAt: 1797528422 }],
      providerFields: expect.any(Object),
    });
  });

  it("reads both windows of a plan that has a session and a week", () => {
    const session = { used_percent: 73, window_minutes: 300, reset_after_seconds: 5400 };
    const reading = parseUsageLimitsStatus(codexStatus({ allowed: true, limit_reached: false, primary: session, secondary: weekly }));
    expect(reading?.windows).toEqual([
      { id: "5h", usedFraction: 0.73, resetsAt: 1797004600 + 5400 },
      { id: "7d", usedFraction: 0.1, resetsAt: 1797528422 },
    ]);
  });

  it("keeps a window of another length under its length", () => {
    const monthly = { used_percent: 40, window_minutes: 43200, reset_at: 1799000000 };
    const reading = parseUsageLimitsStatus(codexStatus({ primary: monthly, secondary: null }));
    expect(reading?.windows).toEqual([{ id: "43200min", usedFraction: 0.4, resetsAt: 1799000000 }]);
    expect(usageLimitsView({ reading }, 1797004700)?.windows).toEqual([
      { id: "43200min", label: "30 days", usedPercent: 40, resetsAt: 1799000000, state: "normal" },
    ]);
  });

  it("reads a reached limit into the window that is full, or the fullest when none says so", () => {
    const full = { used_percent: 100, window_minutes: 300, reset_at: 1797010000 };
    const reached = parseUsageLimitsStatus(codexStatus({ allowed: false, limit_reached: true, primary: full, secondary: weekly }));
    expect(reached?.windows.map((window) => [window.id, window.status])).toEqual([["5h", "rejected"], ["7d", undefined]]);
    const unsaid = parseUsageLimitsStatus(codexStatus({ limit_reached: true, primary: { ...full, used_percent: 98 }, secondary: weekly }));
    expect(unsaid?.windows.map((window) => [window.id, window.status])).toEqual([["5h", "rejected"], ["7d", undefined]]);
  });

  it("is nothing without a window it can read", () => {
    expect(parseUsageLimitsStatus(codexStatus({ allowed: true, primary: null, secondary: null }))).toBeUndefined();
    expect(parseUsageLimitsStatus(codexStatus({ primary: { used_percent: "some", window_minutes: 300, reset_at: 1797010000 } }))).toBeUndefined();
    expect(parseUsageLimitsStatus(codexStatus({ primary: { used_percent: 10, window_minutes: 300 } }))).toBeUndefined();
    expect(parseUsageLimitsStatus(codexStatus("10%"))).toBeUndefined();
  });

  it("warns near the end of a window, since this provider says only allowed or reached", () => {
    const near = parseUsageLimitsStatus(codexStatus({ allowed: true, limit_reached: false, primary: { ...weekly, used_percent: 92 }, secondary: null }));
    expect(usageLimitsView({ reading: near }, 1797004700)?.windows).toEqual([
      { id: "7d", label: "Week", usedPercent: 92, resetsAt: 1797528422, state: "warning" },
    ]);
    const calmer = parseUsageLimitsStatus(codexStatus({ allowed: true, limit_reached: false, primary: { ...weekly, used_percent: 89 }, secondary: null }));
    expect(usageLimitsView({ reading: calmer }, 1797004700)?.windows[0].state).toBe("normal");
  });
});

describe("what the composer shows of a reading", () => {
  it("is the session and the week, as percentages, in the provider's calm", () => {
    expect(usageLimitsView(stateWith(status(calm)).anthropic, READ_AT + 60)).toEqual({
      readAt: READ_AT,
      windows: [
        { id: "5h", label: "Current Session", usedPercent: 11, resetsAt: FIVE_HOUR_RESET, state: "normal" },
        { id: "7d", label: "Week", usedPercent: 22, resetsAt: SEVEN_DAY_RESET, state: "normal" },
      ],
    });
  });

  it("warns when the provider warns, and shows the window it warns about even without a name for it", () => {
    const view = usageLimitsView(stateWith(status(warnedByAThirdWindow)).anthropic, 1796417047);
    expect(view?.windows.map((window) => [window.label, window.usedPercent, window.state])).toEqual([
      ["Current Session", 32, "normal"],
      ["Week", 50, "normal"],
      ["Other limit", 84, "warning"],
    ]);
  });

  it("leaves a calm window it has no name for out of sight", () => {
    const view = usageLimitsView(stateWith(status({ ...warnedByAThirdWindow, "anthropic-ratelimit-unified-7d_oi-status": "allowed" })).anthropic, 1796417047);
    expect(view?.windows.map((window) => window.label)).toEqual(["Current Session", "Week"]);
  });

  it("leaves the warning to the provider when the provider speaks of the window", () => {
    // Anthropic says "allowed" up to its own threshold; the app does not warn before it does.
    const view = usageLimitsView(stateWith(status({ ...calm, "anthropic-ratelimit-unified-5h-utilization": "0.95" })).anthropic, READ_AT);
    expect(view?.windows[0]).toMatchObject({ usedPercent: 95, state: "normal" });
  });

  it("says the limit is reached when the provider rejects the window or it is fully used", () => {
    const rejected = usageLimitsView(stateWith(status({ ...calm, "anthropic-ratelimit-unified-5h-status": "rejected", "anthropic-ratelimit-unified-5h-utilization": "0.99" })).anthropic, READ_AT);
    expect(rejected?.windows[0]).toMatchObject({ usedPercent: 99, state: "limit" });
    const full = usageLimitsView(stateWith(status({ ...calm, "anthropic-ratelimit-unified-7d-utilization": "1.03" })).anthropic, READ_AT);
    expect(full?.windows[1]).toMatchObject({ usedPercent: 100, state: "limit" });
  });

  it("drops a window whose reset has passed, because its number is no longer true", () => {
    const view = usageLimitsView(stateWith(status(calm)).anthropic, FIVE_HOUR_RESET);
    expect(view?.windows.map((window) => window.id)).toEqual(["7d"]);
    expect(usageLimitsView(stateWith(status(calm)).anthropic, SEVEN_DAY_RESET + 1)).toBeUndefined();
  });

  it("is nothing without a reading", () => {
    expect(usageLimitsView(undefined, READ_AT)).toBeUndefined();
    expect(usageLimitsView({ refusedAt: READ_AT }, READ_AT)).toBeUndefined();
  });
});

describe("a turn the provider refused for usage", () => {
  it.each([
    // Pi's built-in Anthropic adapter keeps only the SDK's message of a refused request.
    '429 {"type":"error","error":{"type":"rate_limit_error","message":"This request would exceed your account\'s rate limit. Please try again later."},"request_id":"req_011Example"}',
    // The app's Claude provider (`describeRateLimitFailure`).
    "Claude quota exceeded — rate limit (five_hour) — resets 6:30:00 PM: Claude Code returned an error result",
    // Pi's Codex adapter (`parseErrorResponse`).
    "You have hit your ChatGPT usage limit (plus plan). Try again in ~42 min.",
  ])("is recognised in: %s", (message) => {
    expect(isUsageLimitRefusal(message)).toBe(true);
  });

  it.each([
    "Request was aborted",
    "500 Internal server error",
    "Anthropic stream ended before message_stop",
    "The model's context window of 1429 tokens was exceeded",
    "",
  ])("is not read into: %s", (message) => {
    expect(isUsageLimitRefusal(message)).toBe(false);
  });

  it("marks the tightest window as reached when it was already near its end", () => {
    const near = stateWith(status({ ...calm, "anthropic-ratelimit-unified-5h-utilization": "0.97" }));
    const refused = recordUsageLimitRefusal(near, "anthropic", READ_AT + 30);
    expect(usageLimitsView(refused.anthropic, READ_AT + 31)?.windows.map((window) => [window.id, window.state])).toEqual([
      ["5h", "limit"],
      ["7d", "normal"],
    ]);
  });

  it("marks the window the provider had warned about", () => {
    const refused = recordUsageLimitRefusal(stateWith(status(warnedByAThirdWindow, { readAt: 1796417047 })), "anthropic", 1796417100);
    expect(usageLimitsView(refused.anthropic, 1796417101)?.windows.at(-1)).toMatchObject({ label: "Other limit", state: "limit" });
  });

  it("marks nothing when every window had room: the refusal was not about these limits", () => {
    const refused = recordUsageLimitRefusal(stateWith(status(calm)), "anthropic", READ_AT + 30);
    expect(usageLimitsView(refused.anthropic, READ_AT + 31)?.windows.every((window) => window.state === "normal")).toBe(true);
  });

  it("is forgotten when the provider answers again", () => {
    const near = status({ ...calm, "anthropic-ratelimit-unified-5h-utilization": "0.97" });
    const refused = recordUsageLimitRefusal(stateWith(near), "anthropic", READ_AT + 30);
    const answered = recordUsageLimitsReading(refused, parseUsageLimitsStatus(status(calm, { readAt: READ_AT + 90 }))!);
    expect(answered.anthropic.refusedAt).toBeUndefined();
    expect(usageLimitsView(answered.anthropic, READ_AT + 91)?.windows[0].state).toBe("normal");
  });

  it("is kept apart for each provider", () => {
    const refused = recordUsageLimitRefusal(stateWith(status(calm)), "openai-codex", READ_AT);
    expect(refused.anthropic.refusedAt).toBeUndefined();
    expect(refused["openai-codex"]).toEqual({ refusedAt: READ_AT });
  });

  it("does not let an older reading replace a newer one", () => {
    const newer = stateWith(status(calm, { readAt: READ_AT + 100 }));
    expect(recordUsageLimitsReading(newer, parseUsageLimitsStatus(status(calm))!).anthropic.reading?.readAt).toBe(READ_AT + 100);
  });
});

describe("what the app keeps of the limits between two openings", () => {
  it("is each provider's reading and refusal, read back as they were", () => {
    const near = stateWith(status({ ...calm, "anthropic-ratelimit-unified-5h-utilization": "0.97" }));
    const kept = recordUsageLimitRefusal(recordUsageLimitRefusal(near, "anthropic", READ_AT + 30), "openai-codex", READ_AT + 40);
    expect(parseStoredUsageLimits(JSON.stringify(kept))).toEqual(kept);
  });

  it("is nothing when the stored text is absent, not JSON, or not a record of providers", () => {
    for (const text of [null, undefined, "", "not json", "[]", "42", "null"]) {
      expect(parseStoredUsageLimits(text)).toEqual({});
    }
  });

  it("drops what it cannot read and keeps the rest", () => {
    const good = stateWith(status(calm)).anthropic;
    const stored = JSON.stringify({
      anthropic: good,
      "no-reading": { refusedAt: "yesterday" },
      "bad-window": { reading: { provider: "bad-window", readAt: READ_AT, windows: [{ id: "5h", usedFraction: "half", resetsAt: FIVE_HOUR_RESET }] } },
      "wrong-owner": { reading: { ...good.reading, provider: "someone-else" } },
      "odd-status": { reading: { provider: "odd-status", readAt: READ_AT, windows: [{ id: "5h", usedFraction: 0.2, resetsAt: FIVE_HOUR_RESET, status: "splendid" }] } },
    });
    expect(parseStoredUsageLimits(stored)).toEqual({
      anthropic: good,
      "odd-status": { reading: { provider: "odd-status", readAt: READ_AT, windows: [{ id: "5h", usedFraction: 0.2, resetsAt: FIVE_HOUR_RESET }] } },
    });
  });
});

describe("when a window resets, said for the person's clock", () => {
  const at = (iso: string) => Math.floor(new Date(iso).getTime() / 1000);
  const time = (iso: string) => new Intl.DateTimeFormat(undefined, { hour: "2-digit", minute: "2-digit" }).format(new Date(iso));
  const weekday = (iso: string) => new Intl.DateTimeFormat(undefined, { weekday: "short" }).format(new Date(iso));

  it("is the time alone on the same day", () => {
    expect(usageResetLabel(at("2026-12-10T23:20:00"), at("2026-12-10T21:45:00"))).toBe(time("2026-12-10T23:20:00"));
  });

  it("names the day when it is another one", () => {
    expect(usageResetLabel(at("2026-12-17T04:00:00"), at("2026-12-10T21:45:00"))).toBe(`${weekday("2026-12-17T04:00:00")} ${time("2026-12-17T04:00:00")}`);
  });
});
