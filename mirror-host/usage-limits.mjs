// The usage limits of the account behind the turn's model, handed to the app.
//
// A subscription's provider tells every answer how much of the account's usage windows is used and
// when they reset. This extension forwards that, and only that, to the app, which reads it
// (`src/domain/usageLimits.ts`) and shows it under the composer. An extension's `setStatus` reaches
// an RPC client as an `extension_ui_request`; that is the way out of Pi.
//
// - Claude: response headers (`anthropic-ratelimit-unified-*`: each window's used share, its reset
//   time, the provider's own status), seen in `after_provider_response`. The app's Claude provider
//   rebuilds the same headers from Claude Code's events, so both ways to Claude are read alike.
// - ChatGPT (Codex): Pi reaches it over a WebSocket, which has no response headers. The usage is the
//   first event of the answer's own stream (`codex.rate_limits`), seen in `provider_stream_event`.
//
// It makes no request of its own, costs no tokens, and never reads, stores or forwards a credential,
// another header, or anything else of the stream. A provider that says nothing of usage (an API key,
// GitHub Copilot) leaves nothing to forward.
//
// Pi's built-in Anthropic adapter shows extensions only the responses it accepted: a refused request
// (429) never reaches `after_provider_response` (measured on Pi 1.4.0), and the app reads the refusal
// from the retry Pi announces and from the turn's failure instead.

export const STATUS_KEY = "nautilus-usage-limits";
export const SCHEMA_VERSION = "0.1.0";

const PREFIX = "anthropic-ratelimit-unified-";
/** More or longer than this is not what a provider sends about usage. */
const MAX_HEADERS = 64;
const MAX_VALUE_LENGTH = 128;

/** Only the usage headers, with lower-case names. Nothing else of the response is kept. */
export function usageHeaders(headers) {
  const kept = {};
  if (typeof headers !== "object" || headers === null) return kept;
  for (const [name, value] of Object.entries(headers)) {
    const lower = String(name).toLowerCase();
    if (!lower.startsWith(PREFIX)) continue;
    const text = String(value);
    if (text.length > MAX_VALUE_LENGTH) continue;
    kept[lower] = text;
    if (Object.keys(kept).length >= MAX_HEADERS) break;
  }
  return kept;
}

/** The status text for one provider response; null when it carries no usage or no provider is known. */
export function usageLimitsStatus(headers, provider, now) {
  if (typeof provider !== "string" || provider === "") return null;
  const kept = usageHeaders(headers);
  if (Object.keys(kept).length === 0) return null;
  return JSON.stringify({ schemaVersion: SCHEMA_VERSION, provider, readAt: Math.floor(now), headers: kept });
}

const CODEX_USAGE_EVENT = "codex.rate_limits";
const CODEX_WINDOW_NUMBERS = ["used_percent", "window_minutes", "reset_after_seconds", "reset_at"];

function codexWindow(window) {
  if (typeof window !== "object" || window === null) return null;
  const kept = {};
  for (const name of CODEX_WINDOW_NUMBERS) {
    if (typeof window[name] === "number" && Number.isFinite(window[name])) kept[name] = window[name];
  }
  return Object.keys(kept).length === 0 ? null : kept;
}

/** The limits of a `codex.rate_limits` event reduced to their numbers; null for any other event. */
export function codexUsage(data) {
  if (data?.type !== CODEX_USAGE_EVENT) return null;
  const limits = data.rate_limits;
  if (typeof limits !== "object" || limits === null) return null;
  const primary = codexWindow(limits.primary);
  const secondary = codexWindow(limits.secondary);
  if (!primary && !secondary) return null;
  return {
    ...(typeof limits.allowed === "boolean" ? { allowed: limits.allowed } : {}),
    ...(typeof limits.limit_reached === "boolean" ? { limit_reached: limits.limit_reached } : {}),
    primary,
    secondary,
  };
}

/** The status text for one Codex usage event; null for another event or without a known provider. */
export function codexLimitsStatus(data, provider, now) {
  if (typeof provider !== "string" || provider === "") return null;
  const codex = codexUsage(data);
  if (!codex) return null;
  return JSON.stringify({ schemaVersion: SCHEMA_VERSION, provider, readAt: Math.floor(now), codex });
}

export default function nautilusUsageLimits(pi) {
  // Every event of every answer passes here, so anything that is not the usage event leaves at once.
  pi.on("provider_stream_event", (event, ctx) => {
    if (event?.data?.type !== CODEX_USAGE_EVENT) return;
    try {
      const status = codexLimitsStatus(event.data, event.provider ?? ctx?.model?.provider, Date.now() / 1000);
      if (status) ctx.ui.setStatus(STATUS_KEY, status);
    } catch {
      // As below: a reading is never worth a turn.
    }
  });

  pi.on("after_provider_response", (event, ctx) => {
    try {
      const status = usageLimitsStatus(event?.headers, ctx?.model?.provider, Date.now() / 1000);
      if (status) ctx.ui.setStatus(STATUS_KEY, status);
    } catch {
      // A reading is never worth a turn: without it the composer shows no usage, as before.
    }
  });
}
