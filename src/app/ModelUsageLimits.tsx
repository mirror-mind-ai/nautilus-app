import { useEffect, useState } from "react";
import { usageLimitsView, usageResetLabel, type ProviderUsageLimits, type UsageWindowState, type UsageWindowView } from "../domain/usageLimits";

type ModelUsageLimitsProps = {
  /** What the app has read of the selected model's provider; absent when it has read nothing. */
  limits?: ProviderUsageLimits;
  /** Settings > Advanced, "Line, only near a limit": nothing while every window is calm. */
  onlyNearLimit?: boolean;
  /** Test seam, Unix seconds; the component keeps its own clock otherwise. */
  now?: number;
};

const CLOCK_TICK_MS = 30_000;
/** Past this, the reading's age is said on the line itself, not only in its title. */
const FRESH_FOR_SECONDS = 600;

/** Said with the colour, never by the colour alone. */
const STATE_MARK: Record<UsageWindowState, string> = { normal: "", warning: "▲", limit: "■" };
const STATE_WORDS: Record<UsageWindowState, string> = { normal: "", warning: ", the provider warns it is near its limit", limit: ", limit reached" };

export function formatReadingAge(readAt: number, now: number): string {
  const seconds = Math.max(0, Math.floor(now - readAt));
  if (seconds < 60) return "just now";
  if (seconds < 3_600) return `${Math.floor(seconds / 60)} min ago`;
  return `${Math.floor(seconds / 3_600)} h ago`;
}

function UsageWindowMeter({ window, now }: { window: UsageWindowView; now: number }) {
  const reset = usageResetLabel(window.resetsAt, now);
  const resetText = window.state === "limit" ? `back ${reset}` : `resets ${reset}`;
  return (
    <span
      className={`usage-window usage-window-${window.state}`}
      role="listitem"
      aria-label={`${window.label}: ${window.usedPercent}% used${STATE_WORDS[window.state]}, ${resetText}`}
    >
      <span className="usage-window-label" aria-hidden="true">
        {STATE_MARK[window.state] ? `${STATE_MARK[window.state]} ` : ""}{window.label}
      </span>
      <span className="usage-window-track" aria-hidden="true"><i style={{ width: `${window.usedPercent}%` }} /></span>
      <span className="usage-window-used" aria-hidden="true">{window.usedPercent}%</span>
      <span className="usage-window-reset" aria-hidden="true">{resetText}</span>
    </span>
  );
}

/**
 * Under the composer: how much of each usage window of the selected model's account is used, and
 * when it resets, as the provider's last answer to this app said. Nothing shows for a model whose
 * provider reports no such limits, nor once every window read has reset.
 *
 * The reading is as old as that last answer: use of the same account elsewhere is not counted until
 * the next one, which the title says together with the reading's age.
 */
export function ModelUsageLimits({ limits, onlyNearLimit = false, now }: ModelUsageLimitsProps) {
  const [tick, setTick] = useState(() => Date.now() / 1000);
  const watching = limits?.reading !== undefined && now === undefined;
  useEffect(() => {
    if (!watching) return undefined;
    setTick(Date.now() / 1000);
    const handle = setInterval(() => setTick(Date.now() / 1000), CLOCK_TICK_MS);
    return () => clearInterval(handle);
  }, [watching, limits?.reading?.readAt]);

  const clock = now ?? tick;
  const view = usageLimitsView(limits, clock);
  if (!view) return null;
  if (onlyNearLimit && view.windows.every((window) => window.state === "normal")) return null;
  return (
    <div
      className="model-usage-limits"
      role="list"
      aria-label="Usage limits of the selected model's account"
      title={`From the provider's last answer to this app, ${formatReadingAge(view.readAt, clock)}. Use of the same account elsewhere is counted at the next answer.`}
    >
      {view.windows.map((window) => <UsageWindowMeter key={window.id} window={window} now={clock} />)}
      {clock - view.readAt >= FRESH_FOR_SECONDS ? <span className="usage-reading-age">read {formatReadingAge(view.readAt, clock)}</span> : null}
    </div>
  );
}
