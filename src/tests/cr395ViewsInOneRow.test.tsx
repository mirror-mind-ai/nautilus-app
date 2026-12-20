import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { OperationalWorkspaceSwitcher } from "../app/OperationalWorkspaceSwitcher";
import { ALL_VIEWS, MEMORY_AND_BRIEFING_ONLY, journeyChamberWith } from "./support/chambers";
import type { AppChambers } from "../domain/appChambers";
// @ts-expect-error Vitest runs in Node; production code has no Node dependency.
import { readFileSync } from "node:fs";

const cssSource: string = readFileSync(new URL("../styles/app.css", import.meta.url), "utf8");

// CR395 (RS040), decided on the screen after two drawings that grouped the views (a caption, then a
// chamber tab with a drawer) were refused: one row, no grouping, short names, in the order of use:
// Conversation, Field, Canvas, Memory, Briefing. The persisted ids do not change.

const BOTH = ALL_VIEWS;
const draw = (chambers: AppChambers) =>
  renderToStaticMarkup(<OperationalWorkspaceSwitcher value="chat" onChange={() => undefined} chambers={chambers} />);
const labels = (html: string) => [...html.matchAll(/<\/span><span>([^<]+)<\/span><\/button>/g)].map((match) => match[1]);

describe("CR395 the Journey's views in one row", () => {
  it("draws one row of five tabs with short names, in the order Conversation, Field, Canvas, Memory, Briefing", () => {
    const html = draw(BOTH);
    expect(labels(html)).toEqual(["Conversation", "Field", "Canvas", "Memory", "Briefing"]);
    expect(html.match(/role="tab"/g)).toHaveLength(5);
  });

  it("groups nothing: no caption, no chamber tab, no drawer", () => {
    const html = draw(BOTH);
    for (const gone of ["Maps", "operational-workspace-maps", "operational-workspace-caption", "operational-workspace-chamber", "operational-workspace-views", "aria-expanded"]) expect(html).not.toContain(gone);
    for (const gone of [".operational-workspace-maps", ".operational-workspace-caption", ".operational-chamber-tab", ".operational-workspace-views"]) expect(cssSource).not.toContain(gone);
  });

  it("keeps every id and panel under the new order and names", () => {
    const html = draw(BOTH);
    for (const old of ["Agentic Field", "Agent Canvas", "Journey Memory", "Journey Briefing"]) expect(html).not.toContain(old);
    for (const id of ["chat", "artifacts", "canvas", "memory", "briefing"]) expect(html).toContain(`aria-controls="operational-${id}-panel"`);
  });

  it("keeps the order when the extensions are off", () => {
    expect(labels(draw(MEMORY_AND_BRIEFING_ONLY))).toEqual(["Conversation", "Memory", "Briefing"]);
  });
});
