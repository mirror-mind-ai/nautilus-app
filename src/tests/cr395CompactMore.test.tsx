import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { OperationalWorkspaceSwitcher, splitOperationalRow } from "../app/OperationalWorkspaceSwitcher";
import switcherSource from "../app/OperationalWorkspaceSwitcher.tsx?raw";
import appSource from "../app/App.tsx?raw";
import { ALL_VIEWS, MEMORY_AND_BRIEFING_ONLY, journeyChamberWith } from "./support/chambers";
import type { AppChambers } from "../domain/appChambers";
// @ts-expect-error Vitest runs in Node; production code has no Node dependency.
import { readFileSync } from "node:fs";

const cssSource: string = readFileSync(new URL("../styles/app.css", import.meta.url), "utf8");

// CR395 (RS040): in the compact layout five tabs left no room for the Journey's name. The row keeps
// the first three tabs available and the rest go behind More, a menu named in words because the
// header already carries the conversation's ⋯ menu. While a view behind More is open, More takes
// its name, since the views carry no title of their own.

type Value = "chat" | "briefing" | "artifacts" | "canvas" | "memory";
const BOTH = ALL_VIEWS;
const draw = (value: Value, compact: boolean, chambers = BOTH) =>
  renderToStaticMarkup(<OperationalWorkspaceSwitcher value={value} onChange={() => undefined} chambers={chambers} compact={compact} />);
const ids = (surfaces: readonly { id: string }[]) => surfaces.map(({ id }) => id);

describe("CR395 the compact row and its More menu", () => {
  it("keeps the first three tabs available in the row and puts the rest behind More", () => {
    const all = splitOperationalRow(BOTH, true);
    expect(ids(all.row)).toEqual(["chat", "artifacts", "canvas"]);
    expect(ids(all.more)).toEqual(["memory", "briefing"]);
    const fieldOnly = splitOperationalRow(journeyChamberWith({ canvas: false }), true);
    expect(ids(fieldOnly.row)).toEqual(["chat", "artifacts", "memory"]);
    expect(ids(fieldOnly.more)).toEqual(["briefing"]);
    const none = splitOperationalRow(MEMORY_AND_BRIEFING_ONLY, true);
    expect(ids(none.row)).toEqual(["chat", "memory", "briefing"]);
    expect(none.more).toHaveLength(0);
  });

  it("leaves the wide layout with every tab in the row and no More", () => {
    expect(splitOperationalRow(BOTH, false).more).toHaveLength(0);
    const html = draw("chat", false);
    expect(html.match(/role="tab"/g)).toHaveLength(5);
    expect(html).not.toContain("operational-workspace-more");
  });

  it("draws More, closed, after the three tabs in the compact layout", () => {
    const html = draw("chat", true);
    expect(html.match(/role="tab"/g)).toHaveLength(3);
    expect(html).toMatch(/Conversation[\s\S]*Field[\s\S]*Canvas[\s\S]*<span>More<\/span>/);
    expect(html).toContain('aria-haspopup="menu"');
    expect(html).toContain('aria-expanded="false"');
    expect(html).not.toContain('role="menu"');
    expect(html).not.toContain("<span>⋯</span>");
  });

  it("takes the name of the open view behind it and is marked as the current tab", () => {
    const html = draw("memory", true);
    expect(html).toContain("operational-workspace-option operational-workspace-more selected");
    expect(html).toContain("<span>Memory</span>");
    expect(html).not.toContain("<span>More</span>");
    expect(html.match(/aria-selected="true"/g) ?? []).toHaveLength(0);
  });

  it("is not drawn when nothing is left behind it, and is disabled with the tabs during work", () => {
    expect(draw("chat", true, MEMORY_AND_BRIEFING_ONLY)).not.toContain("operational-workspace-more");
    const busy = renderToStaticMarkup(<OperationalWorkspaceSwitcher value="chat" onChange={() => undefined} chambers={BOTH} compact disabled />);
    expect(busy.match(/disabled=""/g)).toHaveLength(4);
  });

  it("opens a menu of its views that closes on a choice, on Escape and on a click outside, and walks with the arrows", () => {
    expect(switcherSource).toContain('role="menuitemradio"');
    expect(switcherSource).toContain('event.key === "Escape"');
    expect(switcherSource).toContain('event.key === "ArrowDown"');
    expect(switcherSource).toContain('document.addEventListener("mousedown"');
    expect(switcherSource).toMatch(/onChange\(surface\.id\);\s*setMoreOpen\(false\);/);
  });

  it("is fed the layout by the app and draws its menu like the app's other menus, under the button", () => {
    expect(appSource).toMatch(/<OperationalWorkspaceSwitcher[\s\S]{0,300}compact=\{applicationLayout === "compact"\}/);
    expect(switcherSource).toContain('className="journey-menu operational-more-menu"');
    expect(cssSource).toMatch(/\.operational-more-menu \{[^}]*left: 0;[^}]*right: auto;/);
    expect(cssSource).toMatch(/\.operational-more-wrap \{[^}]*position: relative;/);
  });
});
