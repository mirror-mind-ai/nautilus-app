import { useEffect, useRef, useState, type KeyboardEvent, type ReactNode } from "react";
import {
  usageLimitsDetails,
  usageResetLabel,
  type UsageLimitsByProvider,
  type UsageWindowDetail,
  type UsageWindowStatus,
} from "../domain/usageLimits";
import { formatReadingAge } from "./ModelUsageLimits";

// Everything the app has read about usage, in a small window opened from any display of the usage limits
// (Navigator, 2026-12-16): the windows of every provider read, the provider's own words for each, when it
// was read, a refusal, and the fields it sent.

type UsageLimitsDetailsPanelProps = {
  limits: UsageLimitsByProvider;
  selectedProvider: string;
  /** Test seam, Unix seconds. */
  now?: number;
};

const PROVIDER_STATUS_WORDS: Record<UsageWindowStatus, string> = { allowed: "allowed", warning: "warning", rejected: "rejected" };
const STATE_MARK = { normal: "", warning: "▲ ", limit: "■ " } as const;

/** "in 2 h 15 min", "in 6 days": how long until a window resets. */
export function formatTimeUntil(at: number, now: number): string {
  const seconds = Math.max(0, Math.floor(at - now));
  if (seconds < 60) return "in less than a minute";
  const minutes = Math.floor(seconds / 60);
  if (minutes < 60) return `in ${minutes} min`;
  const hours = Math.floor(minutes / 60);
  if (hours < 48) return minutes % 60 === 0 ? `in ${hours} h` : `in ${hours} h ${minutes % 60} min`;
  return `in ${Math.floor(hours / 24)} days`;
}

function WindowDetail({ window, now }: { window: UsageWindowDetail; now: number }) {
  const reset = usageResetLabel(window.resetsAt, now);
  return (
    <li className={`usage-details-window usage-details-${window.running ? window.state : "reset"}`}>
      <div className="usage-details-window-head">
        <span className="usage-details-window-label">{STATE_MARK[window.state]}{window.label}</span>
        <span className="usage-details-window-used">{window.usedPercent}%</span>
      </div>
      <span className="usage-details-track" aria-hidden="true"><i style={{ width: `${Math.min(100, window.usedPercent)}%` }} /></span>
      <dl className="usage-details-facts">
        <div><dt>Resets</dt><dd>{window.running ? `${reset}, ${formatTimeUntil(window.resetsAt, now)}` : `${reset}, already reset since this reading`}</dd></div>
        <div><dt>Provider status</dt><dd>{window.providerStatus ? PROVIDER_STATUS_WORDS[window.providerStatus] : "not said"}</dd></div>
        <div><dt>Window</dt><dd>{window.id}</dd></div>
      </dl>
    </li>
  );
}

export function UsageLimitsDetailsPanel({ limits, selectedProvider, now }: UsageLimitsDetailsPanelProps) {
  const clock = now ?? Date.now() / 1000;
  const providers = usageLimitsDetails(limits, selectedProvider, clock);
  return (
    <div className="usage-details-panel" role="dialog" aria-label="Usage details">
      <h3>Usage</h3>
      {providers.length === 0 ? <p className="usage-details-note">No usage has been read yet. It arrives with the next answer of a Claude or ChatGPT sign-in.</p> : null}
      {providers.map((provider) => (
        <section key={provider.provider} className="usage-details-provider" aria-label={provider.provider}>
          <header>
            <strong>{provider.provider}</strong>
            {provider.selected ? <span className="usage-details-selected">selected model</span> : null}
            {provider.readAt !== undefined ? <span className="usage-details-age">read {formatReadingAge(provider.readAt, clock)}</span> : null}
          </header>
          {provider.refusedAt !== undefined ? (
            <p className="usage-details-refusal">■ A turn was refused for usage {formatReadingAge(provider.refusedAt, clock)}.</p>
          ) : null}
          <ul>
            {provider.windows.map((window) => <WindowDetail key={window.id} window={window} now={clock} />)}
          </ul>
          {provider.providerFields.length > 0 ? (
            <details className="usage-details-fields">
              <summary>What the provider sent</summary>
              <dl>
                {provider.providerFields.map(([name, value]) => <div key={name}><dt>{name}</dt><dd>{value}</dd></div>)}
              </dl>
            </details>
          ) : null}
        </section>
      ))}
      <p className="usage-details-note">
        As the provider's last answer to this app said. Use of the same account elsewhere is counted at the next answer.
      </p>
    </div>
  );
}

type UsageLimitsTriggerProps = {
  limits: UsageLimitsByProvider;
  selectedProvider: string;
  /** Where the trigger sits: in the composer's footer, or under the composer. */
  placement: "footer" | "line";
  children: ReactNode;
};

/** Makes a display of the usage limits open the details window; Escape or a click outside closes it. */
export function UsageLimitsTrigger({ limits, selectedProvider, placement, children }: UsageLimitsTriggerProps) {
  const [open, setOpen] = useState(false);
  const wrapRef = useRef<HTMLDivElement | null>(null);
  useEffect(() => {
    if (!open) return undefined;
    const closeOnOutsidePointer = (event: MouseEvent) => {
      if (!wrapRef.current?.contains(event.target as Node)) setOpen(false);
    };
    const closeOnEscape = (event: globalThis.KeyboardEvent) => {
      if (event.key === "Escape") setOpen(false);
    };
    document.addEventListener("mousedown", closeOnOutsidePointer);
    document.addEventListener("keydown", closeOnEscape);
    return () => {
      document.removeEventListener("mousedown", closeOnOutsidePointer);
      document.removeEventListener("keydown", closeOnEscape);
    };
  }, [open]);
  const toggleOnKey = (event: KeyboardEvent<HTMLDivElement>) => {
    if (event.target !== event.currentTarget || (event.key !== "Enter" && event.key !== " ")) return;
    event.preventDefault();
    setOpen((current) => !current);
  };
  return (
    <div className={`usage-details-wrap usage-details-wrap-${placement}`} ref={wrapRef}>
      <div
        className="usage-details-trigger"
        role="button"
        tabIndex={0}
        aria-haspopup="dialog"
        aria-expanded={open}
        title="Usage details"
        onClick={() => setOpen((current) => !current)}
        onKeyDown={toggleOnKey}
      >
        {children}
      </div>
      {open ? <UsageLimitsDetailsPanel limits={limits} selectedProvider={selectedProvider} /> : null}
    </div>
  );
}
