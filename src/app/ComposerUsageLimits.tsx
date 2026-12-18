import { useEffect, useState } from "react";
import { usageLimitsView, usageResetLabel, type ProviderUsageLimits, type UsageLimitsView, type UsageWindowState, type UsageWindowView } from "../domain/usageLimits";
import { fullestUsageWindow } from "../domain/usageLimitsDisplay";
import { formatReadingAge } from "./ModelUsageLimits";

// The compact displays of the usage limits, in the composer's footer beside the model: the same reading
// as the line under the composer, in less room. Said with a sign, never by colour alone.

type CompactUsageLimitsProps = {
  limits?: ProviderUsageLimits;
  /** Test seam, Unix seconds; the component keeps its own clock otherwise. */
  now?: number;
};

const CLOCK_TICK_MS = 30_000;
const STATE_MARK: Record<UsageWindowState, string> = { normal: "", warning: "▲ ", limit: "■ " };

function useUsageView(limits: ProviderUsageLimits | undefined, now: number | undefined): { view?: UsageLimitsView; clock: number } {
  const [tick, setTick] = useState(() => Date.now() / 1000);
  const watching = limits?.reading !== undefined && now === undefined;
  useEffect(() => {
    if (!watching) return undefined;
    setTick(Date.now() / 1000);
    const handle = setInterval(() => setTick(Date.now() / 1000), CLOCK_TICK_MS);
    return () => clearInterval(handle);
  }, [watching, limits?.reading?.readAt]);
  const clock = now ?? tick;
  return { view: usageLimitsView(limits, clock), clock };
}

function windowPhrase(window: UsageWindowView, now: number): string {
  const reset = usageResetLabel(window.resetsAt, now);
  return window.state === "limit"
    ? `${window.label} limit reached, back ${reset}`
    : `${window.label} ${window.usedPercent}% used, resets ${reset}`;
}

function readingTitle(view: UsageLimitsView, now: number): string {
  const windows = view.windows.map((window) => windowPhrase(window, now)).join("\n");
  return `${windows}\nFrom the provider's last answer to this app, ${formatReadingAge(view.readAt, now)}.`;
}

/** "Current Session 66% · Week 29%", in the footer's own words. */
export function UsageLimitsInline({ limits, now }: CompactUsageLimitsProps) {
  const { view, clock } = useUsageView(limits, now);
  if (!view || view.windows.length === 0) return null;
  return (
    <span className="composer-usage-inline" title={readingTitle(view, clock)}>
      {view.windows.map((window, index) => (
        <span key={window.id} className={`composer-usage-window composer-usage-${window.state}`}>
          {index > 0 ? <span className="composer-runtime-separator" aria-hidden="true"> · </span> : null}
          {STATE_MARK[window.state]}{window.label}{" "}
          {window.state === "limit" ? `back ${usageResetLabel(window.resetsAt, clock)}` : `${window.usedPercent}%`}
        </span>
      ))}
    </span>
  );
}

const RING_RADIUS = 6;
const RING_LENGTH = 2 * Math.PI * RING_RADIUS;

/** A small ring for the fullest window; every window is in its title and accessible name. */
export function UsageLimitsRing({ limits, now }: CompactUsageLimitsProps) {
  const { view, clock } = useUsageView(limits, now);
  const fullest = view ? fullestUsageWindow(view.windows) : undefined;
  if (!view || !fullest) return null;
  const used = Math.min(100, Math.max(0, fullest.usedPercent));
  const label = `Usage limits: ${view.windows.map((window) => windowPhrase(window, clock)).join("; ")}`;
  return (
    <span className={`composer-usage-ring composer-usage-${fullest.state}`} data-state={fullest.state} role="img" aria-label={label} title={readingTitle(view, clock)}>
      <svg width="16" height="16" viewBox="0 0 16 16" aria-hidden="true">
        <circle className="composer-usage-ring-track" cx="8" cy="8" r={RING_RADIUS} />
        <circle
          className="composer-usage-ring-fill"
          cx="8"
          cy="8"
          r={RING_RADIUS}
          strokeDasharray={`${(RING_LENGTH * used) / 100} ${RING_LENGTH}`}
          transform="rotate(-90 8 8)"
        />
      </svg>
      <span aria-hidden="true">{STATE_MARK[fullest.state]}{used}%</span>
    </span>
  );
}
