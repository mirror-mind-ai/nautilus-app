// @ts-expect-error Vitest runs in Node; production code has no Node dependency.
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import appSource from "../app/App.tsx?raw";
import { journeyEmptyState } from "../domain/journeyEmptyState";

const cssSource: string = readFileSync(new URL("../styles/app.css", import.meta.url), "utf8");

function between(source: string, start: string, end: string): string {
  const from = source.indexOf(start);
  if (from < 0) throw new Error(`missing ${start}`);
  const to = source.indexOf(end, from);
  if (to < 0) throw new Error(`missing ${end}`);
  return source.slice(from, to);
}

describe("CR220: Settings beside the version", () => {
  // CR440: Settings left the sidebar for good (the Navigator, 2026-12-29) and sits with the header's controls.
  it("opens Settings from the header, with the other controls, and no longer from the brand block", () => {
    const brand = between(appSource, '<div className="brand-block">', "<JourneySearchControl");
    expect(brand).not.toContain('aria-label="Open settings"');
    const header = between(appSource, '<div className="chat-header-actions">', '<div className="journey-altitude-row">');
    expect(header).toContain('aria-label="Open settings"');
    expect(header).toContain("onClick={() => setSettingsOpen(true)}");
  });

  it("has no footer", () => {
    expect(appSource).not.toContain('className="sidebar-footer"');
    expect(appSource).not.toContain('className="sidebar-action-button"');
    expect(cssSource).not.toMatch(/(^|\n)\.sidebar-footer \{/);
  });
});

describe("CR220: New Journey in the Tree tools", () => {
  it("is the first Tree tool, with the footer's default parent and its refusal", () => {
    const tools = between(appSource, 'aria-label="Journey tree tools"', 'aria-label="Show the Journeys as"');
    expect(tools).toContain('aria-label="Create new Journey"');
    expect(tools).toContain("openCreateJourney(defaultNewJourneyParentId(sidebarView, selectedJourney))");
    expect(tools).toContain('disabled={!treeOperation("create").allowed}');
    expect(tools).toContain("New Journey");
  });

  // CR368 moved Collapse all and Expand all to the tab's menu (cr368JourneysListOrTree.test.tsx).
  it("keeps each tool's words on one line", () => {
    expect(cssSource).toMatch(/\.journey-tree-tools button \{[^}]*white-space: nowrap/);
  });
});

describe("CR220: an empty tree offers creation", () => {
  it("offers to create a Journey when there is none, and says what a search or the tree left out", () => {
    expect(journeyEmptyState({ hasJourneys: false, search: "" })).toEqual({
      title: "No Journeys yet",
      hint: "Create a Journey to begin.",
      offersCreation: true,
    });
    expect(journeyEmptyState({ hasJourneys: true, search: " atlas " })).toEqual({
      title: "No Journeys found for “atlas”",
      hint: "Try another search.",
      offersCreation: false,
    });
    // Journeys exist, and the tree leaves every one out as inactive.
    expect(journeyEmptyState({ hasJourneys: true, search: "" })).toEqual({
      title: "No active Journeys",
      hint: "Show the inactive ones from the tree tools.",
      offersCreation: false,
    });
  });

  it("asks the registry whether any Journey exists", () => {
    const empty = between(appSource, '<div className="journey-empty-state">', "</div>");
    expect(empty).toContain("journeyEmptyState({ hasJourneys: journeyRegistry.roots.length > 0, search: journeySearch })");
    expect(empty).toContain("offersCreation ?");
    expect(appSource).not.toContain("Reload the Journey tree after adding a Journey in Mirror.");
  });
});
