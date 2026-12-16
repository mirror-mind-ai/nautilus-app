import { describe, expect, it } from "vitest";
import { mapPiProcessEventToStreamEvents } from "../agent/piProcessStream";
import { usageLimitsStatus } from "../../mirror-host/usage-limits.mjs";

// How a provider's usage limits reach the surface during a turn. The app's Pi extension sets a status
// (`extension_ui_request`, method `setStatus`) under its own key; the turn's stream reads that key and
// no other. When the provider refuses for usage, Pi 1.4.0 retries the request and says so with
// `auto_retry_start`, which carries the refusal's text long before the turn fails.

const headers = {
  "anthropic-ratelimit-unified-5h-utilization": "0.73",
  "anthropic-ratelimit-unified-5h-reset": "1796955600",
  "anthropic-ratelimit-unified-5h-status": "allowed",
  "anthropic-ratelimit-unified-7d-utilization": "0.18",
  "anthropic-ratelimit-unified-7d-reset": "1797490800",
  "anthropic-ratelimit-unified-7d-status": "allowed",
};

function stdout(...events) {
  return { kind: "stdout", content: `${events.map((event) => JSON.stringify(event)).join("\n")}\n` };
}

function setStatus(statusKey, statusText) {
  return { type: "extension_ui_request", id: "status-1", method: "setStatus", statusKey, statusText };
}

describe("the usage limits in a turn's stream", () => {
  it("are read from the status the app's extension sets", () => {
    const text = usageLimitsStatus(headers, "anthropic", 1796949900);
    expect(mapPiProcessEventToStreamEvents(stdout(setStatus("nautilus-usage-limits", text)))).toEqual([
      {
        type: "usage_limits",
        reading: {
          provider: "anthropic",
          readAt: 1796949900,
          windows: [
            { id: "5h", usedFraction: 0.73, resetsAt: 1796955600, status: "allowed" },
            { id: "7d", usedFraction: 0.18, resetsAt: 1797490800, status: "allowed" },
          ],
          providerFields: expect.any(Object),
        },
      },
    ]);
  });

  it("are not read from another extension's status, nor from a status the app cannot read", () => {
    const text = usageLimitsStatus(headers, "anthropic", 1796949900);
    expect(mapPiProcessEventToStreamEvents(stdout(
      setStatus("pi-usage", text),
      setStatus("nautilus-usage-limits", "5h 73%"),
      setStatus("nautilus-usage-limits", undefined),
      { type: "extension_ui_request", id: "n-1", method: "notify", message: text, notifyType: "info" },
    ))).toEqual([]);
  });

  it("leave Pi's MCP notice as it was", () => {
    const events = mapPiProcessEventToStreamEvents(stdout(
      { type: "extension_ui_request", id: "n-2", method: "notify", message: "MCP servers need attention:\n  quits: failed", notifyType: "warning" },
    ));
    expect(events.map((event) => event.type)).toEqual(["operation_update"]);
  });
});

describe("a request the provider refused for usage, while Pi retries it", () => {
  it("is said at the first refusal", () => {
    expect(mapPiProcessEventToStreamEvents(stdout({
      type: "auto_retry_start",
      attempt: 1,
      maxAttempts: 6,
      delayMs: 2000,
      errorMessage: '429 {"type":"error","error":{"type":"rate_limit_error","message":"This request would exceed your account\'s rate limit. Please try again later."}}',
    }))).toEqual([{ type: "usage_limit_refusal" }]);
  });

  it("is not read into a retry for another reason", () => {
    expect(mapPiProcessEventToStreamEvents(stdout(
      { type: "auto_retry_start", attempt: 1, maxAttempts: 6, delayMs: 2000, errorMessage: "overloaded_error: Overloaded" },
      { type: "auto_retry_start", attempt: 2, maxAttempts: 6, delayMs: 4000 },
      { type: "auto_retry_end", success: true, attempt: 2 },
    ))).toEqual([]);
  });
});
