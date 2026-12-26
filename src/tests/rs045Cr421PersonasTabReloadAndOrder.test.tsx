import { renderToStaticMarkup } from "react-dom/server";
// @ts-expect-error Vitest runs in Node; production code has no Node dependency.
import { readFileSync } from "node:fs";
import { afterEach, describe, expect, it, vi } from "vitest";
import { PersonaSidebarSection, type PersonaListReading } from "../app/PersonaSidebarSection";
import { loadJourneyListSort, loadPersonaListSort, savePersonaListSort } from "../app/sidebarPresentationStorage";
import { orderPersonaList, type PersonaListEntry } from "../domain/personaList";
import appSource from "../app/App.tsx?raw";

// CR421: the Personas tab showed the personas by name only and gave no way to read the list again; the Journeys
// tab does both. The tab's button now opens a menu with Reload personas, and the tab orders its list by Recent or
// A–Z (D2: A–Z first). Recent reads a persona's own last work, kept under its subject key since CV-015.DS-006 (D6),
// never the Journeys' eight recents (D1).

const personas: PersonaListEntry[] = [
  { id: "coach", name: "Coach", description: null },
  { id: "estrategista", name: "Estrategista", description: null },
  { id: "tesoureira", name: "Tesoureira", description: null },
  { id: "analista-sql", name: "Analista SQL", description: null },
];

describe("CR421: the order of the Personas tab", () => {
  it("A–Z is the order a person reads, as the tab had it", () => {
    expect(orderPersonaList(personas, "name", {}).map((persona) => persona.id)).toEqual(["analista-sql", "coach", "estrategista", "tesoureira"]);
  });

  it("Recent puts the persona worked with last first, and the never worked after, by name", () => {
    const lastWorked = {
      "persona--tesoureira": "2026-12-20T10:00:00.000Z",
      "persona--estrategista": "2026-12-26T09:00:00.000Z",
      "vida-criativa": "2026-12-27T09:00:00.000Z",
    };
    expect(orderPersonaList(personas, "recent", lastWorked).map((persona) => persona.id)).toEqual(["estrategista", "tesoureira", "analista-sql", "coach"]);
  });

  it("is A–Z until another order is chosen, and kept apart from the Journeys tab's order", () => {
    const stored = new Map<string, string>();
    vi.stubGlobal("window", { localStorage: { getItem: (key: string) => stored.get(key) ?? null, setItem: (key: string, value: string) => stored.set(key, value) } });
    expect(loadPersonaListSort("user")).toBe("name");
    savePersonaListSort("user", "recent");
    expect(loadPersonaListSort("user")).toBe("recent");
    expect(loadJourneyListSort("user")).toBe("recent");
    savePersonaListSort("user", "name");
    expect(loadJourneyListSort("user")).toBe("recent");
    expect(loadPersonaListSort("other")).toBe("name");
  });
});

describe("CR421: the tab's two ordering buttons", () => {
  const reading: PersonaListReading = { state: "ready", personas };
  const render = (sort?: "recent" | "name") => renderToStaticMarkup(
    <PersonaSidebarSection
      reading={reading}
      images={{}}
      query=""
      onOpenPersona={vi.fn()}
      onRetry={vi.fn()}
      onCreatePersona={vi.fn()}
      onPersonaMenu={vi.fn()}
      {...(sort ? { sort, onChooseSort: vi.fn() } : {})}
    />,
  );

  it("draws Recent and A–Z as the Journeys tab does, the chosen one pressed", () => {
    const markup = render("name");
    expect(markup).toContain('class="journey-tool-switch" role="group" aria-label="Order the list by"');
    expect(markup).toContain('aria-pressed="false" aria-label="Recent" title="Recent"');
    expect(markup).toContain('aria-pressed="true" aria-label="A–Z" title="A–Z"');
  });

  it("draws the rows in the order it is given, so the search keeps the chosen order", () => {
    const markup = render("recent");
    expect(markup.indexOf("Coach")).toBeLessThan(markup.indexOf("Estrategista"));
    expect(markup.indexOf("Tesoureira")).toBeLessThan(markup.indexOf("Analista SQL"));
  });

  it("draws no buttons when it is not given an order", () => {
    expect(render()).not.toContain('aria-label="Order the list by"');
  });
});

describe("CR421: Reload personas from the tab's menu", () => {
  const tab = appSource.slice(appSource.indexOf('aria-label="Show personas"') - 1400, appSource.indexOf('aria-label="Show personas"') + 200);

  it("opens a menu from the Personas tab's context gesture and the keyboard's menu key", () => {
    expect(tab).toContain("onContextMenu={(event) => openPersonaTabMenu(event.currentTarget, event)}");
    expect(tab).toContain('event.key === "ContextMenu" || (event.shiftKey && event.key === "F10")');
    expect(tab).toContain("aria-expanded={personaTabMenuOpen}");
  });

  it("offers Reload personas, which reads the list again and says so while it reads", () => {
    const menu = appSource.slice(appSource.indexOf('aria-label="Personas options"'), appSource.indexOf('aria-label="Personas options"') + 900);
    expect(menu).toContain("reloadPersonaList()");
    expect(menu).toContain('"Reloading…" : "Reload personas"');
    expect(appSource).toMatch(/function reloadPersonaList\(\) \{[\s\S]{0,400}readPersonaList\(\)/);
  });

  it("closes on Escape and on a click outside, as the Journeys tab's menu does", () => {
    const effect = appSource.slice(appSource.indexOf("if (!personaTabMenuOpen) return;"), appSource.indexOf("if (!personaTabMenuOpen) return;") + 1200);
    expect(effect).toContain('event.key === "Escape"');
    expect(effect).toContain('document.addEventListener("mousedown"');
  });

  it("gives the tab the chosen order, and leaves the collapsed rail in Activity's order (DS-006.US-3)", () => {
    const section = appSource.slice(appSource.indexOf("<PersonaSidebarSection"), appSource.indexOf("<PersonaSidebarSection") + 1800);
    expect(section).toContain("reading={orderedPersonaListReading}");
    expect(section).toContain("sort={personaListSort}");
    expect(section).toContain("onChooseSort={choosePersonaListSort}");
    expect(appSource).toContain("orderPersonaList(personaListReading.personas, personaListSort, lastWorkedAtByJourneyId)");
    expect(appSource).toContain("railKeys.flatMap((key) => personaListReading.personas.filter(");
  });

  it("gives the @ list the tab's order, as the manual says it is", () => {
    const choice = appSource.slice(appSource.indexOf("<PersonaChoiceButton"), appSource.indexOf("<PersonaChoiceButton") + 600);
    expect(choice).toContain("personas={orderedPersonaListReading.personas}");
  });
});

describe("CR421: the context gesture does not mark the tab's name", () => {
  it("makes the sidebar's tab buttons unselectable text, as the rows and the Field's tree are", () => {
    const css = readFileSync(new URL("../styles/app.css", import.meta.url), "utf8");
    // The rule at the start of a line: `.sidebar-compact .journey-order-control > button {` holds the same words.
    const start = css.indexOf("\n.journey-order-control > button {");
    const block = css.slice(start, css.indexOf("}", start));
    expect(block).toContain("-webkit-user-select: none");
    expect(block).toContain("user-select: none");
  });
});

afterEach(() => vi.unstubAllGlobals());
