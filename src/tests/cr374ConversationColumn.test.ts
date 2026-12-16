// @ts-expect-error Vitest runs in Node; production code has no Node dependency.
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";

const appCss: string = readFileSync(new URL("../styles/app.css", import.meta.url), "utf8");
const presentationCss: string = readFileSync(new URL("../styles/presentation.css", import.meta.url), "utf8");

function rule(css: string, selector: string): string {
  const escaped = selector.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  return css.match(new RegExp(`(?:^|\\n)${escaped}\\s*\\{([\\s\\S]*?)\\}`, "m"))?.[1] ?? "";
}

const COLUMN = "max-width: min(var(--conversation-column), 100%)";

// CR374: the classic layout bounded each message at 900 px against the left edge and let the
// composer span the whole width; the compact one centred 860 px. Both now read in one centred
// column of one measure, and the composer sits in it.
describe("the conversation's reading column", () => {
  it("is one measure, declared on the shell: once, and once more for each other width (slice 3)", () => {
    expect(rule(appCss, ".app-shell")).toMatch(/--conversation-column: \d+px;/);
    expect(appCss.match(/--conversation-column:/g)).toHaveLength(3);
    expect(presentationCss).not.toContain("--conversation-column:");
  });

  it("centres every conversation row in that column, in both layouts", () => {
    const row = rule(appCss, ".chat-stream > .conversation-row");
    expect(row).toContain("align-self: center");
    expect(row).toContain(COLUMN);
    expect(row).toContain("width: 100%");
  });

  it("lets the row bound the message, instead of each message carrying its own 900 px", () => {
    expect(rule(appCss, ".message")).toContain("max-width: 100%");
    expect(appCss).not.toContain("min(900px, 100%)");
  });

  it("puts the composer's contents in the same column, centred", () => {
    // Above a notice's own `margin` shorthand (`.voice-notice`, `.prompt-cache-notice`), which
    // would reset the centring if the rule were no more specific than a single class.
    const composer = rule(appCss, ".app-shell .composer > *");
    expect(composer).toContain("margin-inline: auto");
    expect(composer).toContain(COLUMN);
  });

  it("leaves the compact layout no width of its own for the rows and the composer", () => {
    expect(presentationCss).not.toContain('.app-shell[data-application-layout="compact"] .chat-stream > .conversation-row {');
    expect(presentationCss).not.toContain('.app-shell[data-application-layout="compact"] .composer > * {');
    expect(presentationCss).not.toContain("max-width: 860px");
  });
});
