import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import appSource from "../app/App.tsx?raw";
import switcherSource from "../app/OperationalWorkspaceSwitcher.tsx?raw";
import { OperationalWorkspaceSwitcher } from "../app/OperationalWorkspaceSwitcher";
import { normalizeJourneySurfaceSelection } from "../app/journeySurfaceAvailability";
import type { AppChambers } from "../domain/appChambers";
import { ALL_VIEWS, MEMORY_AND_BRIEFING_ONLY, journeyChamberWith } from "./support/chambers";

/**
 * CV-012.DS-001 (Navigator, 2026-11-04) made the Field and the Canvas switches of their own in
 * Settings › Extensions. CR393 (RS040) replaced those switches with the Journey Chamber, one switch
 * for the whole chamber over a switch per view kept underneath; Settings › Chambers is tested in
 * cr393Chambers. What CV-012.DS-001 settled about the tabs still holds, now read through the views'
 * own switches.
 */
describe("CV-012.DS-001 the tabs beside Conversation, through the Journey Chamber's views", () => {
  const render = (chambers: AppChambers) => renderToStaticMarkup(
    <OperationalWorkspaceSwitcher value="chat" onChange={() => undefined} chambers={chambers} />,
  );

  // CR395: in the row they carry the short names, Field and Canvas.
  it("are named Field and Canvas in the row, and shown only while their views are on", () => {
    const both = render(ALL_VIEWS);
    expect(both).toContain("<span>Field</span>");
    expect(both).toContain("<span>Canvas</span>");
    expect(both).not.toContain("Context Map");
    expect(both).not.toContain("Agent’s Canvas");

    const field = render(journeyChamberWith({ canvas: false }));
    expect(field).toContain("<span>Field</span>");
    expect(field).not.toContain("<span>Canvas</span>");
  });

  // The rule that one tab draws nothing stays in the switcher.
  it("leave Conversation, the Briefing and the Memory when the Field and the Canvas are off", () => {
    const html = render(MEMORY_AND_BRIEFING_ONLY);
    expect(html.match(/role="tab"/g)).toHaveLength(3);
    expect(html).not.toContain("<span>Field</span>");
    expect(html).not.toContain("<span>Canvas</span>");
    expect(switcherSource).toContain("if (shown.length <= 1) return null;");
  });

  it("send a remembered selection of a view not shown back to Conversation", () => {
    expect(normalizeJourneySurfaceSelection("operational", "canvas", MEMORY_AND_BRIEFING_ONLY).operationalSurface).toBe("chat");
    expect(normalizeJourneySurfaceSelection("operational", "artifacts", journeyChamberWith({ canvas: false })).operationalSurface).toBe("artifacts");
    expect(normalizeJourneySurfaceSelection("operational", "canvas", journeyChamberWith({ canvas: false })).operationalSurface).toBe("chat");
  });

  it("are wired to the person's chambers, and the Canvas is read only while it is shown", () => {
    expect(appSource).toContain("normalizeJourneySurfaceSelection(selectedAltitude, selectedOperationalSurface, chambers)");
    expect(appSource).toMatch(/<OperationalWorkspaceSwitcher[\s\S]{0,600}chambers=\{chambers\}/);
    // CV-015.DS-004: a persona's place draws its own view in the Canvas's position, so the flag is a Journey's.
    expect(appSource).toMatch(/const canvasSurfaceSelected = !selectedPersonaId && presentedAltitude === "operational"\s*&& presentedOperationalSurface === "canvas";/);
  });
});
