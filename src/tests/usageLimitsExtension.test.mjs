import { describe, expect, it } from "vitest";
import nautilusUsageLimits, { SCHEMA_VERSION, STATUS_KEY, codexLimitsStatus, codexUsage, usageHeaders, usageLimitsStatus } from "../../mirror-host/usage-limits.mjs";
import { USAGE_LIMITS_SCHEMA_VERSION, USAGE_LIMITS_STATUS_KEY, parseUsageLimitsStatus } from "../domain/usageLimits";

// The Pi extension that hands the app the usage limits a provider's answer carries. Read on Pi 1.4.0:
// `after_provider_response` gives `{ status, headers }` and the handler's context names the session's
// model; in RPC mode `ctx.ui.setStatus(key, text)` leaves Pi as an `extension_ui_request`.

const answered = {
  "Anthropic-RateLimit-Unified-5h-Utilization": "0.11",
  "anthropic-ratelimit-unified-5h-reset": "1797003600",
  "anthropic-ratelimit-unified-5h-status": "allowed",
  "anthropic-ratelimit-unified-status": "allowed",
  "anthropic-organization-id": "org-not-to-be-forwarded",
  "request-id": "req_123",
  "set-cookie": "session=secret",
  "content-type": "text/event-stream",
};

/** A Pi stand-in that records the handlers an extension registers. */
function fakePi() {
  const handlers = {};
  return { on: (name, handler) => { (handlers[name] ??= []).push(handler); }, handlers };
}

function context(provider = "anthropic") {
  const statuses = [];
  return { model: { provider }, ui: { setStatus: (key, text) => statuses.push([key, text]) }, statuses };
}

function respond(event, ctx) {
  const pi = fakePi();
  nautilusUsageLimits(pi);
  expect(Object.keys(pi.handlers).sort()).toEqual(["after_provider_response", "provider_stream_event"]);
  return pi.handlers.after_provider_response[0](event, ctx);
}

function stream(event, ctx) {
  const pi = fakePi();
  nautilusUsageLimits(pi);
  return pi.handlers.provider_stream_event[0](event, ctx);
}

// Recorded in the app on 2026-12-11 (Pi 1.4.0, WebSocket transport): the first event of a Codex answer.
const codexEvent = {
  type: "codex.rate_limits",
  plan_type: "prolite",
  rate_limits: { allowed: true, limit_reached: false, primary: { used_percent: 10, window_minutes: 10080, reset_after_seconds: 523828, reset_at: 1797528422 }, secondary: null },
  code_review_rate_limits: null,
  additional_rate_limits: null,
  credits: { has_credits: false, unlimited: false, balance: "0" },
  promo: null,
};

describe("the usage headers of a provider's answer", () => {
  it("are the only ones kept, under lower-case names", () => {
    expect(usageHeaders(answered)).toEqual({
      "anthropic-ratelimit-unified-5h-utilization": "0.11",
      "anthropic-ratelimit-unified-5h-reset": "1797003600",
      "anthropic-ratelimit-unified-5h-status": "allowed",
      "anthropic-ratelimit-unified-status": "allowed",
    });
  });

  it("are none when the answer has none, or is not an answer", () => {
    expect(usageHeaders({ "content-type": "application/json" })).toEqual({});
    expect(usageHeaders(undefined)).toEqual({});
    expect(usageHeaders("anthropic-ratelimit-unified-status: allowed")).toEqual({});
  });

  it("leave out a value no provider would send about usage", () => {
    expect(usageHeaders({ "anthropic-ratelimit-unified-status": "x".repeat(500) })).toEqual({});
  });
});

describe("the status the extension sets", () => {
  it("carries the provider, the time and the usage headers, in the shape the app reads", () => {
    const text = usageLimitsStatus(answered, "anthropic", 1796986508.7);
    expect(JSON.parse(text)).toEqual({
      schemaVersion: "0.1.0",
      provider: "anthropic",
      readAt: 1796986508,
      headers: usageHeaders(answered),
    });
    expect(parseUsageLimitsStatus(text)).toEqual({
      provider: "anthropic",
      readAt: 1796986508,
      windows: [{ id: "5h", usedFraction: 0.11, resetsAt: 1797003600, status: "allowed" }],
      providerFields: expect.any(Object),
    });
  });

  it("uses the key and schema the app listens for", () => {
    expect(STATUS_KEY).toBe(USAGE_LIMITS_STATUS_KEY);
    expect(SCHEMA_VERSION).toBe(USAGE_LIMITS_SCHEMA_VERSION);
  });

  it("is not set for an answer without usage headers or without a known provider", () => {
    expect(usageLimitsStatus({ "content-type": "text/event-stream" }, "openai-codex", 1)).toBeNull();
    expect(usageLimitsStatus(answered, undefined, 1)).toBeNull();
    expect(usageLimitsStatus(answered, "", 1)).toBeNull();
  });
});

describe("the usage a Codex answer carries in its stream", () => {
  it("is reduced to the limits' own numbers: no plan, no credits", () => {
    expect(codexUsage(codexEvent)).toEqual({
      allowed: true,
      limit_reached: false,
      primary: { used_percent: 10, window_minutes: 10080, reset_after_seconds: 523828, reset_at: 1797528422 },
      secondary: null,
    });
  });

  it("is none for another event, or for limits without a window", () => {
    expect(codexUsage({ type: "response.output_text.delta", delta: "OK" })).toBeNull();
    expect(codexUsage({ type: "codex.rate_limits", rate_limits: { allowed: true, primary: null, secondary: null } })).toBeNull();
    expect(codexUsage({ type: "codex.rate_limits" })).toBeNull();
    expect(codexUsage(undefined)).toBeNull();
  });

  it("drops what is not a number in a window", () => {
    const odd = { type: "codex.rate_limits", rate_limits: { primary: { used_percent: 10, window_minutes: 300, reset_at: "soon", note: "x".repeat(900) }, secondary: null } };
    expect(codexUsage(odd)).toEqual({ primary: { used_percent: 10, window_minutes: 300 }, secondary: null });
  });

  it("becomes a status the app reads", () => {
    const text = codexLimitsStatus(codexEvent, "openai-codex", 1797004600.4);
    expect(JSON.parse(text)).toEqual({ schemaVersion: "0.1.0", provider: "openai-codex", readAt: 1797004600, codex: codexUsage(codexEvent) });
    expect(text).not.toContain("prolite");
    expect(parseUsageLimitsStatus(text)).toEqual({ provider: "openai-codex", readAt: 1797004600, windows: [{ id: "7d", usedFraction: 0.1, resetsAt: 1797528422 }], providerFields: expect.any(Object) });
    expect(codexLimitsStatus(codexEvent, "", 1)).toBeNull();
  });

  it("is set once per answer, for the provider of the event, and other events say nothing", () => {
    const ctx = context("anthropic");
    stream({ type: "provider_stream_event", provider: "openai-codex", api: "openai-codex-responses", model: "gpt-6-astra", data: codexEvent }, ctx);
    stream({ type: "provider_stream_event", provider: "openai-codex", api: "openai-codex-responses", model: "gpt-6-astra", data: { type: "response.output_text.delta", delta: "OK" } }, ctx);
    stream({ type: "provider_stream_event", provider: "anthropic", api: "anthropic-messages", model: "claude", data: { type: "message_start" } }, ctx);
    expect(ctx.statuses).toHaveLength(1);
    expect(JSON.parse(ctx.statuses[0][1]).provider).toBe("openai-codex");
  });

  it("never disturbs the turn", () => {
    const throwing = { ui: { setStatus: () => { throw new Error("closed"); } } };
    expect(() => stream({ provider: "openai-codex", data: codexEvent }, throwing)).not.toThrow();
    expect(() => stream(undefined, context())).not.toThrow();
    expect(() => stream({ provider: "openai-codex", data: codexEvent }, undefined)).not.toThrow();
  });
});

describe("a provider response during a turn", () => {
  it("sets the status once, for the provider Pi was answering for", () => {
    const ctx = context("claude-bridge");
    respond({ status: 200, headers: answered }, ctx);
    expect(ctx.statuses).toHaveLength(1);
    expect(ctx.statuses[0][0]).toBe("nautilus-usage-limits");
    expect(JSON.parse(ctx.statuses[0][1]).provider).toBe("claude-bridge");
    expect(ctx.statuses[0][1]).not.toContain("secret");
    expect(ctx.statuses[0][1]).not.toContain("org-not-to-be-forwarded");
  });

  it("says nothing when the answer carries no usage", () => {
    const ctx = context("openai-codex");
    respond({ status: 200, headers: { "content-type": "text/event-stream" } }, ctx);
    expect(ctx.statuses).toEqual([]);
  });

  it("never disturbs the turn: a surface that throws, a missing model, a missing event", () => {
    const throwing = { model: { provider: "anthropic" }, ui: { setStatus: () => { throw new Error("closed"); } } };
    expect(() => respond({ status: 200, headers: answered }, throwing)).not.toThrow();
    expect(() => respond({ status: 200, headers: answered }, { ui: { setStatus: () => { throw new Error("unexpected"); } } })).not.toThrow();
    expect(() => respond(undefined, context())).not.toThrow();
    expect(() => respond({ status: 200, headers: answered }, undefined)).not.toThrow();
  });
});
