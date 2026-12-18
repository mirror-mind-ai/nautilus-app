// @ts-expect-error Vitest runs in Node; production code has no Node dependency.
import { readFileSync } from "node:fs";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { ModelUsageLimits, formatReadingAge } from "../app/ModelUsageLimits";
import { ProviderFailureLine } from "../app/ProviderFailureLine";
import { recordUsageLimitRefusal, usageResetLabel, type ProviderUsageLimits, type UsageWindow } from "../domain/usageLimits";
import appSource from "../app/App.tsx?raw";

const appStyles: string = readFileSync(new URL("../styles/app.css", import.meta.url), "utf8");

// The line under the composer that shows the usage limits of the selected model's account.

const NOW = Math.floor(new Date("2026-12-10T21:45:00").getTime() / 1000);
const TONIGHT = Math.floor(new Date("2026-12-10T23:20:00").getTime() / 1000);
const NEXT_WEEK = Math.floor(new Date("2026-12-17T04:00:00").getTime() / 1000);

function limitsWith(session: Partial<UsageWindow> = {}, week: Partial<UsageWindow> = {}, readAt = NOW - 180): ProviderUsageLimits {
  return {
    reading: {
      provider: "anthropic",
      readAt,
      windows: [
        { id: "5h", usedFraction: 0.73, resetsAt: TONIGHT, status: "allowed", ...session },
        { id: "7d", usedFraction: 0.18, resetsAt: NEXT_WEEK, status: "allowed", ...week },
      ],
    },
  };
}

function render(limits: ProviderUsageLimits | undefined, now = NOW) {
  return renderToStaticMarkup(<ModelUsageLimits limits={limits} now={now} />);
}

function text(markup: string) {
  return markup.replace(/<[^>]+>/g, " ").replace(/&#x27;/g, "'").replace(/&quot;/g, '"').replace(/\s+/g, " ").trim();
}

describe("the usage limits under the composer", () => {
  it("show each window's used share and when it resets", () => {
    const markup = render(limitsWith());
    expect(text(markup)).toBe(`Current Session 73% resets ${usageResetLabel(TONIGHT, NOW)} Week 18% resets ${usageResetLabel(NEXT_WEEK, NOW)}`);
    expect(markup).toContain('style="width:73%"');
    expect(markup).toContain('style="width:18%"');
    expect(markup.match(/usage-window-normal/g)).toHaveLength(2);
  });

  it("say whose limits they are and how old the reading is", () => {
    const markup = render(limitsWith());
    expect(markup).toContain(`aria-label="Usage limits of the selected model&#x27;s account"`);
    expect(markup).toContain("From the provider&#x27;s last answer to this app, 3 min ago.");
    expect(markup).toContain(`aria-label="Current Session: 73% used, resets ${usageResetLabel(TONIGHT, NOW)}"`);
  });

  it("mark a window the provider warns about with a sign and words, not colour alone", () => {
    const markup = render(limitsWith({}, { usedFraction: 0.84, status: "warning" }));
    expect(markup).toContain('class="usage-window usage-window-warning"');
    expect(text(markup)).toContain("▲ Week 84% resets");
    expect(markup).toContain("Week: 84% used, the provider warns it is near its limit, resets");
  });

  it("say when the model answers again once a limit is reached", () => {
    const markup = render(limitsWith({ usedFraction: 1, status: "rejected" }));
    expect(markup).toContain('class="usage-window usage-window-limit"');
    expect(text(markup)).toContain(`■ Current Session 100% back ${usageResetLabel(TONIGHT, NOW)}`);
    expect(markup).toContain(`Current Session: 100% used, limit reached, back ${usageResetLabel(TONIGHT, NOW)}`);
  });

  it("turn to the limit when a turn was refused with the session nearly used", () => {
    const refused = recordUsageLimitRefusal({ anthropic: limitsWith({ usedFraction: 0.97 }) }, "anthropic", NOW - 10).anthropic;
    expect(text(render(refused))).toContain("■ Current Session 97% back");
  });

  it("say the reading's age on the line once it is no longer fresh", () => {
    expect(text(render(limitsWith({}, {}, NOW - 9 * 60)))).not.toContain("read ");
    const old = render(limitsWith({}, {}, NOW - 75 * 60));
    expect(text(old)).toMatch(/Week 18% resets .* read 1 h ago$/);
    expect(old).toContain('class="usage-reading-age"');
  });

  it("show nothing without a reading, and nothing once every window has reset", () => {
    expect(render(undefined)).toBe("");
    expect(render({})).toBe("");
    expect(render(limitsWith(), NEXT_WEEK + 1)).toBe("");
    expect(text(render(limitsWith(), TONIGHT + 1))).toMatch(/^Week 18%/);
  });
});

describe("the failure line of a turn the provider refused for usage", () => {
  // Recorded on 2026-12-11, when the session window of a Claude subscription ended during a turn.
  const refusal = '429 {"type":"error","error":{"type":"rate_limit_error","message":"This request would exceed your account\'s rate limit. Please try again later."},"request_id":"req_011Example"}';
  const reached = { id: "5h", label: "Current Session", usedPercent: 99, resetsAt: TONIGHT, state: "limit" as const };

  it("says which limit is reached and when it resets, and keeps the provider's words in the title", () => {
    const markup = renderToStaticMarkup(<ProviderFailureLine failure={refusal} reachedUsageLimit={reached} now={NOW} />);
    expect(text(markup)).toBe(`This account's usage limit (Current Session) is reached, so this turn could not run. It resets ${usageResetLabel(TONIGHT, NOW)}; until then another model can continue.`);
    expect(markup).toContain("The provider reported: 429 {");
  });

  it("repeats the provider's words when the app has read no reached limit", () => {
    expect(text(renderToStaticMarkup(<ProviderFailureLine failure={refusal} now={NOW} />))).toBe(`The provider reported: ${refusal}`);
  });

  it("does not speak of usage for another failure, even with a reached limit", () => {
    const markup = renderToStaticMarkup(<ProviderFailureLine failure="Anthropic stream ended before message_stop" reachedUsageLimit={reached} now={NOW} />);
    expect(text(markup)).toBe("The provider reported: Anthropic stream ended before message_stop");
  });

  it("is given the reached window of the selected model's provider", () => {
    expect(appSource).toContain('usageLimitsView(usageLimits[selectedModelProvider], Date.now() / 1000)?.windows.find((window) => window.state === "limit")');
    expect(appSource.match(/reachedUsageLimit=\{reachedUsageLimit\}/g)).toHaveLength(2);
  });
});

describe("the age of a reading", () => {
  it.each([
    [0, "just now"],
    [59, "just now"],
    [60, "1 min ago"],
    [3_599, "59 min ago"],
    [3_600, "1 h ago"],
    [10_000, "2 h ago"],
    [-30, "just now"],
  ])("%i s is said as %s", (seconds, said) => {
    expect(formatReadingAge(NOW - seconds, NOW)).toBe(said);
  });
});

describe("where the surface holds the limits", () => {
  it("keeps one reading per provider for the whole app, and shows the selected model's", () => {
    expect(appSource).toContain("const [usageLimits, setUsageLimits] = useState<UsageLimitsByProvider>(loadUsageLimits);");
    expect(appSource).toContain("saveUsageLimits(usageLimits);");
    expect(appSource).toContain("<ModelUsageLimits limits={usageLimits[selectedModelProvider]} onlyNearLimit={usageLimitsDisplay === \"line-near-limit\"} />");
  });

  it("records a reading and a refusal from the turn's stream", () => {
    expect(appSource).toContain('if (event.type === "usage_limits") {');
    expect(appSource).toContain("recordUsageLimitsReading(current, event.reading)");
    expect(appSource).toContain('event.type === "usage_limit_refusal" || (event.type === "error" && isUsageLimitRefusal(event.message))');
    expect(appSource).toContain("recordUsageLimitRefusal(current, turnModelProvider, Date.now() / 1000)");
  });

  it("styles the three states in the dark and the light families", () => {
    for (const selector of [".model-usage-limits {", ".usage-window-warning {", ".usage-window-limit {", ".usage-window-track i {"]) {
      expect(appStyles).toContain(selector);
    }
    expect(appStyles).toMatch(/\[data-application-theme="parchment"\]\s*\) :where\(\.usage-window\)/);
  });
});
