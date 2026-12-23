// @ts-expect-error Vitest runs in Node; production code has no Node dependency.
import { readFileSync } from "node:fs";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";
import { PersonaRail, type PersonaListReading } from "../app/PersonaSidebarSection";
import appSource from "../app/App.tsx?raw";
import { personasOnRail, type JourneyActivityInput } from "../domain/journeyActivity";

const css: string = readFileSync(new URL("../styles/app.css", import.meta.url), "utf8");

// CV-015.DS-006.US-3: collapsing the sidebar on the Personas tab showed the Journeys' tiles, because the persona
// list was drawn only with the sidebar open. The Navigator found it on 2026-12-23 ("quando eu recolho a sidebar,
// os icones das personas nao aparecem"). On the Personas tab the rail now shows the personas (D7).

const reading: PersonaListReading = {
  state: "ready",
  personas: [
    { id: "coach", name: "Coach", description: null },
    { id: "strategist", name: "Strategist", description: "Positioning" },
    { id: "writer", name: null, description: null },
  ],
};
const render = (query = "") => renderToStaticMarkup(
  <PersonaRail
    reading={reading}
    images={{ coach: "data:image/png;base64,AA" }}
    openPersonaId="strategist"
    query={query}
    stateOf={(personaId) => (personaId === "strategist" ? { status: "working" } : personaId === "coach" ? { status: "finished" } : undefined)}
    onOpenPersona={vi.fn()}
    onPersonaMenu={vi.fn()}
  />,
);

describe("US-3: the collapsed sidebar shows the personas that are alive", () => {
  it("draws one tile per persona, in the Personas tab's order, each with its mark and its state", () => {
    const markup = render();
    expect(markup.startsWith('<div class="persona-rail" aria-label="Personas">')).toBe(true);
    expect([...markup.matchAll(/data-persona-id="([^"]+)"/g)].map((match) => match[1])).toEqual(["coach", "strategist", "writer"]);
    expect(markup).toContain('<button class="persona-rail-tile" type="button" data-persona-id="coach" aria-haspopup="menu" aria-label="Coach, Ready" title="Coach, Ready"><span class="persona-sidebar-avatar has-image"');
    expect(markup).toContain('<button class="persona-rail-tile is-open" type="button" data-persona-id="strategist" aria-haspopup="menu" aria-current="true" aria-label="Strategist, Working" title="Strategist, Working">');
    expect(markup).toContain('aria-label="writer" title="writer"');
    expect(markup).toContain('class="journey-agent-status working placement-sidebar"');
    expect(markup).toContain('class="journey-agent-status finished placement-sidebar"');
  });

  it("follows the sidebar's search, as the Journeys' rail does", () => {
    expect([...render("strat").matchAll(/data-persona-id="([^"]+)"/g)].map((match) => match[1])).toEqual(["strategist"]);
  });

  it("is a rail of tiles: a transparent button the light themes leave unfilled", () => {
    expect(css).toMatch(/\.persona-rail-tile \{[^}]*position: relative;/);
    expect(css).toMatch(/:where\(button:not\([^)]*\.persona-rail-tile[^)]*\)\)/);
  });

  it("is one rail on every tab: the Journeys as before, with the personas that are alive beside them", () => {
    // The Navigator, 2026-12-23: "uma coluna so, em qualquer aba". The rail no longer depends on the tab.
    expect(appSource).toContain("const personaRailShown = sidebarCompact;");
    expect(appSource).toContain('${personasShown ? "is-replaced-by-personas" : ""}');
    expect(appSource).not.toContain("personasShown || personaRailShown");
    const rail = appSource.slice(appSource.indexOf("<PersonaRail"), appSource.indexOf("<PersonaRail") + 700);
    expect(rail).toContain("reading={personaRailReading}");
    expect(rail).toContain("onOpenPersona={selectPersonaConversation}");
    expect(rail).toContain("stateOf={personaStateOf}");
    expect(rail).toContain("onPersonaMenu={openPersonaRowMenu}");
    // The Journeys' tiles are still drawn when collapsed, on every tab.
    expect(appSource).toContain('const activityShown = sidebarView === "activity" && !sidebarCompact;');
  });
});

describe("US-3: which personas are on the rail", () => {
  const row = (name: string, over: Partial<JourneyActivityInput> = {}): JourneyActivityInput => ({
    id: `persona--${name}`, name, status: "idle", waitingCount: 0, pinned: false, persona: true, ...over,
  });
  const now = Date.parse("2026-12-23T18:00:00Z");

  it("holds the personas at work, waiting, ended or worked today, by the groups of Activity", () => {
    const keys = personasOnRail([
      row("rest"),
      row("today", { lastWorkedAt: "2026-12-23T10:00:00Z" }),
      row("ready", { status: "finished", answerSeen: false }),
      row("working", { status: "working", startedAt: "2026-12-23T17:00:00Z" }),
      row("old", { lastWorkedAt: "2026-12-20T10:00:00Z" }),
    ], undefined, now);
    expect(keys).toEqual(["persona--ready", "persona--working", "persona--today"]);
  });

  it("keeps the open persona, even at rest, and leaves the rest of the personas out", () => {
    expect(personasOnRail([row("rest"), row("other")], "persona--rest", now)).toEqual(["persona--rest"]);
    expect(personasOnRail([row("rest")], "mirror-desktop", now)).toEqual([]);
  });
});
