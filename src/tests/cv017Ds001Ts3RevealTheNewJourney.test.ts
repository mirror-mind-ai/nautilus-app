import { describe, expect, it } from "vitest";
import { journeyAncestorIds, withoutAncestorsOf, type JourneyRegistry } from "../domain/journeyRegistry";
import appSource from "../app/App.tsx?raw";

// CV-017.DS-001.TS-3, found in the Navigator's validation of 2026-11-30: a Journey that was just created
// is selected and shown in the tree, with the branches above it opened. Before, the focus stayed on the
// Journey that was open, and a new Journey under a closed branch was out of sight.

const node = (id: string, children: JourneyRegistry["roots"] = []): JourneyRegistry["roots"][number] =>
  ({ id, name: id, children } as unknown as JourneyRegistry["roots"][number]);
const registry = {
  roots: [
    node("work", [node("house", [node("garden"), node("kitchen")]), node("office")]),
    node("play", [node("games")]),
  ],
} as unknown as JourneyRegistry;

describe("where a new Journey sits in the tree", () => {
  it("names the branches above a Journey, outermost first, and none for a root", () => {
    expect(journeyAncestorIds(registry, "garden")).toEqual(["work", "house"]);
    expect(journeyAncestorIds(registry, "office")).toEqual(["work"]);
    expect(journeyAncestorIds(registry, "work")).toEqual([]);
    expect(journeyAncestorIds(registry, "missing")).toEqual([]);
  });

  it("opens only the branches above it, and leaves every other closed branch closed", () => {
    const collapsed = new Set(["work", "house", "play"]);
    const opened = withoutAncestorsOf(collapsed, registry, "garden");
    expect([...opened].sort()).toEqual(["play"]);
    expect([...collapsed].sort()).toEqual(["house", "play", "work"]);
  });

  it("returns the same branches when nothing above it was closed", () => {
    expect([...withoutAncestorsOf(new Set(["play"]), registry, "garden")]).toEqual(["play"]);
  });
});

describe("where the create path reveals the new Journey", () => {
  const create = appSource.slice(appSource.indexOf("async function submitJourneyAdministration"), appSource.indexOf('} else if (journeyAdminDialog.mode === "edit")'));

  it("asks for the reveal only when the Core registered the Journey", () => {
    expect(create).toContain("setRevealJourneyId(");
    expect(create).toMatch(/const accepted = await executeJourneyMutation\("create_journey", payload, true, onRefused\);\s+if \(accepted\) setRevealJourneyId\(/);
  });

  it("waits for the registry to hold the Journey, then selects it, opens its branches and scrolls to it", () => {
    const effect = appSource.slice(appSource.indexOf("// CV-017.DS-001.TS-3: reveal"), appSource.indexOf("// CV-017.DS-001.TS-3: reveal") + 1600);
    expect(effect).toContain("findJourneyById(journeyRegistry, revealJourneyId)");
    expect(effect).toContain("withoutAncestorsOf(");
    expect(effect).toContain("selectJourney(revealJourneyId)");
    expect(effect).toContain("data-journey-id");
    expect(effect).toContain("scrollIntoView(");
    expect(effect).toContain("setRevealJourneyId(null)");
  });
});
