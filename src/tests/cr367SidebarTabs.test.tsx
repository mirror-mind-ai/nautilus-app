import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { JourneySearchControl } from "../app/JourneySearchControl";
import { PersonaSidebarSection } from "../app/PersonaSidebarSection";
import { SIDEBAR_VIEWS } from "../app/sidebarView";
import type { PersonaListEntry } from "../domain/personaList";
import appSource from "../app/App.tsx?raw";

const coach: PersonaListEntry = { id: "coach", name: "Coach", description: "Goals and habits" };
const writer: PersonaListEntry = { id: "writer", name: "Writer", description: "Essays" };

function personas(query = "", reading: Parameters<typeof PersonaSidebarSection>[0]["reading"] = { state: "ready", personas: [coach, writer] }) {
  return renderToStaticMarkup(
    <PersonaSidebarSection
      reading={reading}
      images={{}}
      query={query}
      onOpenPersona={() => undefined}
      onRetry={() => undefined}
      onCreatePersona={() => undefined}
      onPersonaMenu={() => undefined}
    />,
  );
}

describe("CR367: three views, Activity, Journeys and Personas", () => {
  it("names them in that order", () => {
    expect(SIDEBAR_VIEWS).toEqual(["activity", "journeys", "personas"]);
    const control = appSource.slice(appSource.indexOf('aria-label="Sidebar view"'));
    const labels = [...control.slice(0, control.indexOf("</div>")).matchAll(/journey-order-label">([A-Za-z]+)[ <{]/g)].map((match) => match[1]);
    expect(labels.map((label) => label.trim())).toEqual(["Activity", "Journeys", "Personas"]);
  });

  it("calls the tree Journeys, and keeps its menu and tools", () => {
    expect(appSource).toContain('aria-label="Show Journeys"');
    expect(appSource).not.toContain('<span className="journey-order-label">Tree</span>');
    expect(appSource).toContain('aria-label="Journey tree options"');
    expect(appSource).toContain('aria-label="Journey tree tools"');
  });

  it("opens the personas in the full sidebar, from the full sidebar or the icons", () => {
    expect(appSource).toContain('aria-label="Show personas"');
    expect(appSource).toMatch(/chooseSidebarView\("personas"\);\s+setSidebarCompact\(false\);/);
    expect(appSource).toContain('{personasShown ? (\n          <PersonaSidebarSection');
    // CV-015.DS-006.US-3: collapsed on the Personas tab, the personas' rail replaces the Journeys' tiles too.
    expect(appSource).toContain('${personasShown || personaRailShown ? "is-replaced-by-personas" : ""}');
  });
});

describe("CR367: the personas as a view of their own", () => {
  it("is always open: New persona, as New Journey's twin, and every persona; the tab names and counts it", () => {
    const html = personas();
    expect(html).not.toContain("persona-sidebar-heading");
    expect(html).toContain('class="journey-tree-create persona-sidebar-create"');
    expect(html).toContain("New persona</button>");
    // The total is every Journey the registry holds, never what the open view lists.
    expect(appSource).toContain('journey-order-label">Journeys <span className="journey-activity-count">{totalJourneyCount}');
    expect(appSource).toContain("const totalJourneyCount = useMemo(() => flattenJourneyRegistry(journeyRegistry).length")
    expect(appSource).toContain("personaListReading.personas.length}</span>");
    expect(html.match(/class="persona-sidebar-row/g)).toHaveLength(2);
    // Nothing folds it: no chevron, no heading that is a button.
    expect(html).not.toContain("▸");
    expect(html).not.toMatch(/<button[^>]*persona-sidebar-heading/);
  });

  it("has no field of its own: the sidebar's search filters it", () => {
    expect(personas()).not.toContain("Filter personas");
    const html = personas("ess");
    expect(html).toContain("Writer");
    expect(html).not.toContain(">Coach<");
    expect(personas("nobody")).toContain("No persona matches “nobody”.");
  });

  it("still says why it is empty, and lets a failed reading be tried again", () => {
    expect(personas("", { state: "loading", personas: [] })).toContain("Reading the personas from Mirror");
    expect(personas("", { state: "error", personas: [], message: "Mirror is busy." })).toContain("Try again");
  });
});

describe("CR367: one search for the sidebar", () => {
  it("is called Search and counts what the view shows", () => {
    const html = renderToStaticMarkup(
      <JourneySearchControl query="ess" resultCount={1} noun={{ one: "persona", many: "personas" }} onQueryChange={() => undefined} onClear={() => undefined} />,
    );
    expect(html).toContain('placeholder="Search"');
    expect(html).toContain("1 persona for “ess”");
    expect(html).toContain('aria-label="Clear search"');
  });

  it("filters the personas in the Personas view and the Journeys in the others", () => {
    expect(appSource).toContain("resultCount={personasShown ? filterPersonaList(personaListReading.personas, journeySearch).length : visibleSidebarJourneys.length}");
    expect(appSource).toContain("query={journeySearch}");
  });
});
