// @ts-expect-error Vitest runs in Node; production code has no Node dependency.
import { readFileSync } from "node:fs";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";
import { PersonaRail, type PersonaListReading } from "../app/PersonaSidebarSection";
import { orderRail } from "../domain/journeyActivity";

const read = (path: string): string => readFileSync(new URL(path, import.meta.url), "utf8");
const appSource = read("../app/App.tsx");
const css = read("../styles/app.css");

// CR432: the collapsed rail is one column, personas and Journeys together, by the last turn sent. The Navigator,
// 2026-12-27: "o criterio so de execucao de turno"; creating or editing a Journey or a persona is not work, and
// the pinned Journeys stay on top, the open item only marked.

describe("CR432: the order of the collapsed rail", () => {
  const item = (key: string, over: Partial<Parameters<typeof orderRail>[0][number]> = {}) => ({ key, name: key, ...over });

  it("puts the one worked last first, whether it is a persona or a Journey", () => {
    expect(orderRail([
      item("journey-a", { lastWorkedAt: "2026-12-27T09:00:00Z" }),
      item("persona--coach", { lastWorkedAt: "2026-12-27T11:00:00Z" }),
      item("journey-b", { lastWorkedAt: "2026-12-27T10:00:00Z" }),
    ])).toEqual(["persona--coach", "journey-b", "journey-a"]);
  });

  it("keeps the pinned Journeys on top, in the person's pin order, whatever their date", () => {
    expect(orderRail([
      item("recent", { lastWorkedAt: "2026-12-27T11:00:00Z" }),
      item("pin-second", { pinIndex: 1, lastWorkedAt: "2026-12-27T12:00:00Z" }),
      item("pin-first", { pinIndex: 0 }),
    ])).toEqual(["pin-first", "pin-second", "recent"]);
  });

  it("puts what was never worked last, in the order it arrived", () => {
    expect(orderRail([
      item("never-1"),
      item("worked", { lastWorkedAt: "2026-12-20T08:00:00Z" }),
      item("never-2"),
      item("bad-date", { lastWorkedAt: "not a date" }),
    ])).toEqual(["worked", "never-1", "never-2", "bad-date"]);
  });

  it("breaks a tie of the same instant by name", () => {
    const at = "2026-12-27T09:00:00Z";
    expect(orderRail([item("b", { lastWorkedAt: at }), item("a", { lastWorkedAt: at })])).toEqual(["a", "b"]);
  });

  it("does not reorder by state: a persona that is working is not above one worked later", () => {
    // The rail's order reads the date alone; the state is told by the mark on each tile.
    const rows = [item("working", { lastWorkedAt: "2026-12-27T08:00:00Z" }), item("later", { lastWorkedAt: "2026-12-27T09:00:00Z" })];
    expect(orderRail(rows)).toEqual(["later", "working"]);
  });
});

describe("CR432: the persona tiles join the Journeys' column", () => {
  const reading: PersonaListReading = {
    state: "ready",
    personas: [{ id: "coach", name: "Coach", description: null }, { id: "writer", name: "Writer", description: null }],
  };
  const render = () => renderToStaticMarkup(
    <PersonaRail
      reading={reading}
      images={{}}
      openPersonaId="writer"
      query=""
      orderOf={(personaId) => (personaId === "coach" ? 3 : 0)}
      onOpenPersona={vi.fn()}
      onPersonaMenu={vi.fn()}
    />,
  );

  it("gives each tile its place in the one column and lets the rail's own box dissolve", () => {
    const markup = render();
    expect(markup.startsWith('<div class="persona-rail is-inline" aria-label="Personas">')).toBe(true);
    expect(markup).toMatch(/data-persona-id="coach"[^>]*style="order:3"/);
    expect(markup).toMatch(/data-persona-id="writer"[^>]*style="order:0"/);
  });

  it("marks the open one without moving it", () => {
    expect(render()).toContain('aria-current="true"');
  });

  it("is drawn inside the Journeys' list when collapsed, with the order on the Journeys' tiles too", () => {
    const listAt = appSource.indexOf('<div ref={journeyListRef} className={`journey-list ');
    const railAt = appSource.indexOf("<PersonaRail");
    expect(listAt).toBeGreaterThan(0);
    expect(railAt).toBeGreaterThan(listAt);
    expect(appSource).toContain("orderRail(");
    expect(appSource).toContain("orderOf={railOrderOf}");
    expect(appSource).toMatch(/"--journey-depth": [^}]*order: /);
  });

  it("draws no Recent divider on the rail: one list has no groups to separate", () => {
    expect(appSource).toContain("{!sidebarCompact && recentDividers[journey.id] ? (");
  });

  it("is a box that dissolves, and a tile that centres itself in the Journeys' column", () => {
    expect(css).toMatch(/\.persona-rail\.is-inline \{[^}]*display: contents;/);
    expect(css).toMatch(/\.persona-rail\.is-inline \.persona-rail-tile \{[^}]*align-self: center;/);
  });
});
