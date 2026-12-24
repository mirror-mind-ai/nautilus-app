import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { ActiveJourneyHeading } from "../app/ActiveJourneyHeading";
import appSource from "../app/App.tsx?raw";

// CV-015.DS-006: the Navigator saw "Active journey" over a persona's name (2026-12-23) and chose "Active Persona".
const status = <i data-status="idle" />;

describe("the header of a persona's place names a persona, not a Journey", () => {
  it("reads Active Persona over the name when no conversation is open", () => {
    const html = renderToStaticMarkup(<ActiveJourneyHeading journeyName="Strategist" place="persona" status={status} />);
    expect(html).toContain('<p class="eyebrow">Active Persona</p>');
    expect(html).not.toContain("Active journey");
    expect(html).toMatch(/<h1[^>]*>Strategist<\/h1>/);
  });

  it("keeps Active journey for a Journey, with or without saying so", () => {
    expect(renderToStaticMarkup(<ActiveJourneyHeading journeyName="Nautilus App" status={status} />)).toContain('<p class="eyebrow">Active journey</p>');
    expect(renderToStaticMarkup(<ActiveJourneyHeading journeyName="Nautilus App" place="journey" status={status} />)).toContain('<p class="eyebrow">Active journey</p>');
  });

  it("is told by the app which place it draws", () => {
    expect(appSource).toContain('place={selectedPersonaId ? "persona" : "journey"}');
  });
});
