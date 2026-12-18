/**
 * The usage limits of the account behind the selected model.
 *
 * A subscription's provider tells every answer how much of each of the account's windows is used and
 * when it resets: Claude in response headers (`anthropic-ratelimit-unified-*`, with its own status
 * for each window), ChatGPT in the first event of the answer's stream (`codex.rate_limits`). The
 * app's Pi extension (`mirror-host/usage-limits.mjs`) forwards that, and only that, on Pi's status
 * channel; this module turns it into what the composer shows.
 *
 * Three rules keep the surface honest:
 * - the provider's own status decides calm, warning and reached. Only where a provider says nothing
 *   of a window's state does the app warn by itself, near the window's end;
 * - a number is shown only until its window resets, because after that it is no longer true;
 * - anything unreadable is no reading at all, never a guessed number.
 *
 * A reading is as fresh as the last answer this app received. Use of the same account elsewhere moves
 * the provider's numbers without the app seeing it until the next answer.
 */

export const USAGE_LIMITS_STATUS_KEY = "nautilus-usage-limits";
export const USAGE_LIMITS_SCHEMA_VERSION = "0.1.0";

const HEADER_PREFIX = "anthropic-ratelimit-unified-";
/** The provider's name for a window, as its "representative claim", to the abbreviation its headers use. */
const CLAIM_WINDOW: Readonly<Record<string, string>> = {
  five_hour: "5h",
  seven_day: "7d",
  seven_day_overage_included: "7d_oi",
};
const WINDOW_LABEL: Readonly<Record<string, string>> = { "5h": "Current Session", "7d": "Week" };
/** Codex names a window by its length in minutes; these two are the ones Claude's headers abbreviate. */
const WINDOW_OF_MINUTES: Readonly<Record<number, string>> = { 300: "5h", 10080: "7d" };
/** A window the app has no name for is said as this, and only while the provider flags it. */
const UNNAMED_WINDOW_LABEL = "Other limit";
/**
 * A window this full is near its end. A refusal without headers is read as this window's only past
 * it, and a window whose provider says nothing of its state (Codex says only allowed or reached)
 * warns past it. Anthropic's own warning for the session window starts at the same share.
 */
const NEAR_ITS_END = 0.9;

export type UsageWindowStatus = "allowed" | "warning" | "rejected";

export interface UsageWindow {
  /** The abbreviation the provider's headers use: `5h`, `7d`, or one the app has no name for. */
  id: string;
  /** 0.42 is 42% used. The provider may report slightly more than 1. */
  usedFraction: number;
  /** Unix seconds. */
  resetsAt: number;
  /** What the provider said of this window; absent when it said nothing. */
  status?: UsageWindowStatus;
}

export interface UsageLimitsReading {
  /** Pi's id of the provider whose answer carried the reading. */
  provider: string;
  /** Unix seconds. */
  readAt: number;
  windows: UsageWindow[];
  /**
   * Every field the provider sent with the usage, as text: Claude's usage headers without their prefix,
   * Codex's event flattened (`primary.used_percent`). Shown in the details window; absent in a reading
   * stored before it was kept.
   */
  providerFields?: Record<string, string>;
}

export interface ProviderUsageLimits {
  reading?: UsageLimitsReading;
  /** Unix seconds of a turn the provider refused for usage after the reading. */
  refusedAt?: number;
}

export type UsageLimitsByProvider = Readonly<Record<string, ProviderUsageLimits>>;

export type UsageWindowState = "normal" | "warning" | "limit";

export interface UsageWindowView {
  id: string;
  label: string;
  usedPercent: number;
  resetsAt: number;
  state: UsageWindowState;
}

export interface UsageLimitsView {
  readAt: number;
  windows: UsageWindowView[];
}

function finiteNumber(value: unknown): number | undefined {
  if (typeof value === "number") return Number.isFinite(value) ? value : undefined;
  if (typeof value !== "string" || value.trim() === "") return undefined;
  const parsed = Number(value);
  return Number.isFinite(parsed) ? parsed : undefined;
}

/** Unix seconds, whether the provider wrote seconds or milliseconds. */
function resetSeconds(value: unknown): number | undefined {
  const parsed = finiteNumber(value);
  if (parsed === undefined || parsed <= 0) return undefined;
  return Math.floor(parsed > 1e12 ? parsed / 1000 : parsed);
}

function windowStatus(value: unknown): UsageWindowStatus | undefined {
  if (value === "allowed") return "allowed";
  if (value === "allowed_warning") return "warning";
  if (value === "rejected") return "rejected";
  return undefined;
}

function windowOrder(id: string): number {
  const known = ["5h", "7d"].indexOf(id);
  return known === -1 ? 2 : known;
}

function windowsFrom(headers: Record<string, unknown>): UsageWindow[] {
  const header = (name: string) => headers[`${HEADER_PREFIX}${name}`];
  const overall = windowStatus(header("status"));
  const claimed = typeof header("representative-claim") === "string"
    ? CLAIM_WINDOW[header("representative-claim") as string] ?? (header("representative-claim") as string)
    : undefined;

  const windows: UsageWindow[] = [];
  for (const name of Object.keys(headers)) {
    if (!name.startsWith(HEADER_PREFIX) || !name.endsWith("-utilization")) continue;
    const id = name.slice(HEADER_PREFIX.length, -"-utilization".length);
    const usedFraction = finiteNumber(headers[name]);
    const resetsAt = resetSeconds(header(`${id}-reset`));
    if (id === "" || usedFraction === undefined || usedFraction < 0 || resetsAt === undefined) continue;
    const status = windowStatus(header(`${id}-status`)) ?? (id === claimed ? overall : undefined);
    windows.push({ id, usedFraction, resetsAt, ...(status ? { status } : {}) });
  }

  // A rejection may name its window and reset without that window's used share.
  if (overall === "rejected" && claimed && !windows.some((window) => window.id === claimed)) {
    const resetsAt = resetSeconds(header("reset"));
    if (resetsAt !== undefined) windows.push({ id: claimed, usedFraction: 1, resetsAt, status: "rejected" });
  }

  return windows.sort((a, b) => windowOrder(a.id) - windowOrder(b.id) || a.id.localeCompare(b.id));
}

/** "30 days", "12 h", "45 min": a window the provider names only by its length. */
function lengthLabel(id: string): string | undefined {
  const minutes = /^(\d+)min$/.exec(id)?.[1];
  if (minutes === undefined) return undefined;
  const length = Number(minutes);
  if (length % 1440 === 0) return `${length / 1440} ${length === 1440 ? "day" : "days"}`;
  if (length % 60 === 0) return `${length / 60} h`;
  return `${length} min`;
}

function windowLabel(id: string): string | undefined {
  return WINDOW_LABEL[id] ?? lengthLabel(id);
}

function codexWindow(value: unknown, readAt: number): UsageWindow | undefined {
  if (typeof value !== "object" || value === null) return undefined;
  const { used_percent: used, window_minutes: minutes, reset_at: resetAt, reset_after_seconds: resetAfter } = value as Record<string, unknown>;
  if (typeof used !== "number" || !Number.isFinite(used) || used < 0) return undefined;
  if (typeof minutes !== "number" || !Number.isFinite(minutes) || minutes <= 0) return undefined;
  const resetsAt = resetSeconds(resetAt) ?? (typeof resetAfter === "number" && Number.isFinite(resetAfter) && resetAfter > 0 ? Math.floor(readAt + resetAfter) : undefined);
  if (resetsAt === undefined) return undefined;
  return { id: WINDOW_OF_MINUTES[minutes] ?? `${Math.round(minutes)}min`, usedFraction: used / 100, resetsAt };
}

/**
 * Codex says each window's used share and reset, and of the account only whether a limit is reached.
 * A reached limit is read into the full window, or into the fullest when none is full.
 */
function windowsFromCodex(codex: Record<string, unknown>, readAt: number): UsageWindow[] {
  const windows = [codexWindow(codex.primary, readAt), codexWindow(codex.secondary, readAt)].filter((window): window is UsageWindow => window !== undefined);
  if ((codex.limit_reached === true || codex.allowed === false) && windows.length > 0) {
    const full = windows.filter((window) => window.usedFraction >= 1);
    const reached = full.length > 0 ? full : [windows.reduce((most, window) => (window.usedFraction > most.usedFraction ? window : most))];
    for (const window of reached) window.status = "rejected";
  }
  return windows.sort((a, b) => windowOrder(a.id) - windowOrder(b.id) || a.id.localeCompare(b.id));
}

/** More fields than this, or longer values, are not what a provider sends about usage. */
const MAX_PROVIDER_FIELDS = 64;
const MAX_FIELD_LENGTH = 128;

function scalarText(value: unknown): string | undefined {
  if (typeof value === "string") return value.length <= MAX_FIELD_LENGTH ? value : undefined;
  if (typeof value === "number") return Number.isFinite(value) ? String(value) : undefined;
  if (typeof value === "boolean") return String(value);
  return undefined;
}

function boundedFields(entries: Array<[string, unknown]>): Record<string, string> | undefined {
  const fields: Record<string, string> = {};
  for (const [name, value] of entries) {
    const text = scalarText(value);
    if (name === "" || name.length > MAX_FIELD_LENGTH || text === undefined) continue;
    fields[name] = text;
    if (Object.keys(fields).length >= MAX_PROVIDER_FIELDS) break;
  }
  return Object.keys(fields).length === 0 ? undefined : fields;
}

function claudeFields(headers: Record<string, unknown>): Record<string, string> | undefined {
  return boundedFields(Object.entries(headers)
    .filter(([name]) => name.startsWith(HEADER_PREFIX))
    .map(([name, value]): [string, unknown] => [name.slice(HEADER_PREFIX.length), value]));
}

function codexFields(codex: Record<string, unknown>): Record<string, string> | undefined {
  const entries: Array<[string, unknown]> = [];
  for (const [name, value] of Object.entries(codex)) {
    if (typeof value === "object" && value !== null) {
      for (const [inner, innerValue] of Object.entries(value as Record<string, unknown>)) entries.push([`${name}.${inner}`, innerValue]);
    } else {
      entries.push([name, value]);
    }
  }
  return boundedFields(entries);
}

/** The reading a status text of the app's extension carries; undefined for anything else. */
export function parseUsageLimitsStatus(statusText: unknown): UsageLimitsReading | undefined {
  if (typeof statusText !== "string") return undefined;
  let value: unknown;
  try {
    value = JSON.parse(statusText);
  } catch {
    return undefined;
  }
  if (typeof value !== "object" || value === null) return undefined;
  const { schemaVersion, provider, readAt, headers, codex } = value as Record<string, unknown>;
  if (schemaVersion !== USAGE_LIMITS_SCHEMA_VERSION) return undefined;
  if (typeof provider !== "string" || provider === "") return undefined;
  if (typeof readAt !== "number" || !Number.isFinite(readAt) || readAt <= 0) return undefined;
  const isRecord = (candidate: unknown): candidate is Record<string, unknown> => typeof candidate === "object" && candidate !== null;
  if (!isRecord(headers) && !isRecord(codex)) return undefined;
  const windows = isRecord(headers) ? windowsFrom(headers) : windowsFromCodex(codex as Record<string, unknown>, readAt);
  if (windows.length === 0) return undefined;
  const providerFields = isRecord(headers) ? claudeFields(headers) : codexFields(codex as Record<string, unknown>);
  return { provider, readAt: Math.floor(readAt), windows, ...(providerFields ? { providerFields } : {}) };
}

/**
 * Whether a failed turn's text is a provider refusing for usage. Pi's adapters keep only this text of
 * a refused request (the response's headers are dropped), so the wording is all there is to read:
 * the Anthropic SDK's `429 … rate_limit_error`, the app's Claude provider's "quota exceeded — rate
 * limit", Pi's "You have hit your ChatGPT usage limit".
 */
export function isUsageLimitRefusal(message: string): boolean {
  // No lookbehind: the WebKit of macOS 12 does not parse one.
  return /(?:^|[^a-z0-9])429(?:$|[^a-z0-9])|rate[ _-]?limit|usage[ _-]?limit|quota exceeded/i.test(message);
}

function storedWindow(value: unknown): UsageWindow | undefined {
  if (typeof value !== "object" || value === null) return undefined;
  const { id, usedFraction, resetsAt, status } = value as Record<string, unknown>;
  if (typeof id !== "string" || id === "") return undefined;
  if (typeof usedFraction !== "number" || !Number.isFinite(usedFraction) || usedFraction < 0) return undefined;
  if (typeof resetsAt !== "number" || !Number.isFinite(resetsAt) || resetsAt <= 0) return undefined;
  const known = status === "allowed" || status === "warning" || status === "rejected" ? status : undefined;
  return { id, usedFraction, resetsAt, ...(known ? { status: known } : {}) };
}

function storedReading(value: unknown, provider: string): UsageLimitsReading | undefined {
  if (typeof value !== "object" || value === null) return undefined;
  const reading = value as Record<string, unknown>;
  if (reading.provider !== provider) return undefined;
  if (typeof reading.readAt !== "number" || !Number.isFinite(reading.readAt) || reading.readAt <= 0) return undefined;
  if (!Array.isArray(reading.windows) || reading.windows.length === 0) return undefined;
  const windows = reading.windows.map(storedWindow);
  if (windows.some((window) => window === undefined)) return undefined;
  const providerFields = typeof reading.providerFields === "object" && reading.providerFields !== null
    ? boundedFields(Object.entries(reading.providerFields as Record<string, unknown>))
    : undefined;
  return { provider, readAt: reading.readAt, windows: windows as UsageWindow[], ...(providerFields ? { providerFields } : {}) };
}

/**
 * What the app kept of the limits when it was last open. The account's windows outlive the app's
 * process, so the last reading is still what the provider said, shown with its age, until its
 * windows reset. Anything the app cannot read back is dropped rather than repaired.
 */
export function parseStoredUsageLimits(text: string | null | undefined): UsageLimitsByProvider {
  if (typeof text !== "string" || text === "") return {};
  let value: unknown;
  try {
    value = JSON.parse(text);
  } catch {
    return {};
  }
  if (typeof value !== "object" || value === null || Array.isArray(value)) return {};
  const kept: Record<string, ProviderUsageLimits> = {};
  for (const [provider, stored] of Object.entries(value as Record<string, unknown>)) {
    if (typeof stored !== "object" || stored === null) continue;
    const { reading: storedRead, refusedAt } = stored as Record<string, unknown>;
    const reading = storedRead === undefined ? undefined : storedReading(storedRead, provider);
    const refused = typeof refusedAt === "number" && Number.isFinite(refusedAt) && refusedAt > 0 ? refusedAt : undefined;
    if (storedRead !== undefined && !reading) continue;
    if (!reading && refused === undefined) continue;
    kept[provider] = { ...(reading ? { reading } : {}), ...(refused !== undefined ? { refusedAt: refused } : {}) };
  }
  return kept;
}

/** The newest reading of its provider; a reading also ends a refusal, because the provider answered. */
export function recordUsageLimitsReading(state: UsageLimitsByProvider, reading: UsageLimitsReading): UsageLimitsByProvider {
  const current = state[reading.provider];
  if (current?.reading && current.reading.readAt > reading.readAt) return state;
  const refusedAt = current?.refusedAt !== undefined && current.refusedAt > reading.readAt ? current.refusedAt : undefined;
  return { ...state, [reading.provider]: { reading, ...(refusedAt !== undefined ? { refusedAt } : {}) } };
}

export function recordUsageLimitRefusal(state: UsageLimitsByProvider, provider: string, at: number): UsageLimitsByProvider {
  return { ...state, [provider]: { ...state[provider], refusedAt: Math.floor(at) } };
}

/**
 * The window a refusal without headers is read into: the fullest one still running, and only when it
 * was near its end or the provider had already warned about it. Otherwise the refusal was about
 * something these limits do not show, and the turn's own failure line says what the provider said.
 */
function refusedWindowId(limits: ProviderUsageLimits, running: UsageWindow[]): string | undefined {
  if (limits.refusedAt === undefined || !limits.reading || limits.refusedAt < limits.reading.readAt) return undefined;
  const fullest = running.reduce<UsageWindow | undefined>((most, window) => (!most || window.usedFraction > most.usedFraction ? window : most), undefined);
  if (!fullest) return undefined;
  return fullest.usedFraction >= NEAR_ITS_END || fullest.status === "warning" ? fullest.id : undefined;
}

/** What the composer shows at `now` (Unix seconds); undefined when there is nothing true to show. */
export function usageLimitsView(limits: ProviderUsageLimits | undefined, now: number): UsageLimitsView | undefined {
  const reading = limits?.reading;
  if (!limits || !reading) return undefined;
  const running = reading.windows.filter((window) => window.resetsAt > now);
  const refused = refusedWindowId(limits, running);
  const windows = running
    .map((window): UsageWindowView => {
      const reached = window.status === "rejected" || window.usedFraction >= 1 || window.id === refused;
      const warned = window.status === "warning" || (window.status === undefined && window.usedFraction >= NEAR_ITS_END);
      return {
        id: window.id,
        label: windowLabel(window.id) ?? UNNAMED_WINDOW_LABEL,
        usedPercent: Math.round(Math.min(1, window.usedFraction) * 100),
        resetsAt: window.resetsAt,
        state: reached ? "limit" : warned ? "warning" : "normal",
      };
    })
    .filter((window) => windowLabel(window.id) !== undefined || window.state !== "normal");
  return windows.length === 0 ? undefined : { readAt: reading.readAt, windows };
}

export interface UsageWindowDetail {
  id: string;
  label: string;
  /** Not capped: the provider may report slightly more than 100%. */
  usedPercent: number;
  resetsAt: number;
  /** What the provider said of this window, word for word in the app's terms; absent when it said nothing. */
  providerStatus?: UsageWindowStatus;
  /** The state the composer shows; a window that has reset is `normal`. */
  state: UsageWindowState;
  /** False once the window has reset since the reading. */
  running: boolean;
}

export interface ProviderUsageDetails {
  provider: string;
  /** The provider of the selected model. */
  selected: boolean;
  readAt?: number;
  refusedAt?: number;
  windows: UsageWindowDetail[];
  providerFields: Array<[string, string]>;
}

/**
 * Everything the app has read about usage, for the details window: every provider, the selected model's
 * first, each window as read (one already reset, or one the composer does not name, included).
 */
export function usageLimitsDetails(state: UsageLimitsByProvider, selectedProvider: string, now: number): ProviderUsageDetails[] {
  const providers = Object.keys(state).sort((a, b) => Number(b === selectedProvider) - Number(a === selectedProvider) || a.localeCompare(b));
  return providers.map((provider) => {
    const limits = state[provider];
    const shown = new Map((usageLimitsView(limits, now)?.windows ?? []).map((window) => [window.id, window.state]));
    const windows = (limits.reading?.windows ?? []).map((window): UsageWindowDetail => ({
      id: window.id,
      label: windowLabel(window.id) ?? UNNAMED_WINDOW_LABEL,
      usedPercent: Math.round(window.usedFraction * 100),
      resetsAt: window.resetsAt,
      ...(window.status ? { providerStatus: window.status } : {}),
      state: shown.get(window.id) ?? "normal",
      running: window.resetsAt > now,
    }));
    return {
      provider,
      selected: provider === selectedProvider,
      ...(limits.reading ? { readAt: limits.reading.readAt } : {}),
      ...(limits.refusedAt !== undefined ? { refusedAt: limits.refusedAt } : {}),
      windows,
      providerFields: Object.entries(limits.reading?.providerFields ?? {}),
    };
  });
}

/** "23:20" on the same day, "Thu 04:00" on another, in the person's own clock and language. */
export function usageResetLabel(resetsAt: number, now: number, locale?: string): string {
  const reset = new Date(resetsAt * 1000);
  const time = new Intl.DateTimeFormat(locale, { hour: "2-digit", minute: "2-digit" }).format(reset);
  if (reset.toDateString() === new Date(now * 1000).toDateString()) return time;
  return `${new Intl.DateTimeFormat(locale, { weekday: "short" }).format(reset)} ${time}`;
}
