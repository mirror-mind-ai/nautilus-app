// @ts-expect-error Vitest runs in Node; production code has no Node dependency.
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { journeyTreeChanged, journeyTurnsEnded, personaListChanged } from "../domain/readAgainAfterTurn";
import { defaultNewJourneyParentId } from "../app/journeySidebarPresentation";
import type { JourneyRegistry } from "../domain/journeyRegistry";

// RS034 CR404, found in the Navigator's validation on 2026-12-29: the Mirror Guide made the first Journey
// with the `mirror` command and the list did not show it, since only Reload Journey tree reads the tree
// again. The app now reads it when a turn ends (about 4 to 8 ms on copies of two homes, measured the same
// day), quietly, and changes the list only when the tree did.

const registry = (roots: JourneyRegistry["roots"], syncedAt = "2026-12-29T10:00:00.000Z"): JourneyRegistry =>
  ({ schemaVersion: "0.1.0", source: "mirror", syncedAt, roots }) as JourneyRegistry;
const journey = (id: string, children: JourneyRegistry["roots"] = []) => ({ id, name: id, children }) as JourneyRegistry["roots"][number];

describe("RS034 CR404 when a turn ends", () => {
  it("is when a Journey leaves the running ones, and only then", () => {
    expect(journeyTurnsEnded(["my-mirror"], [])).toBe(true);
    expect(journeyTurnsEnded(["a", "b"], ["b"])).toBe(true);
    expect(journeyTurnsEnded([], ["my-mirror"])).toBe(false);
    expect(journeyTurnsEnded(["a"], ["a", "b"])).toBe(false);
    expect(journeyTurnsEnded([], [])).toBe(false);
  });
});

describe("RS034 CR404 whether the tree changed", () => {
  it("is a change of the Journeys, not of the time they were read", () => {
    const before = registry([journey("my-mirror")]);
    expect(journeyTreeChanged(before, registry([journey("my-mirror")], "2026-12-29T10:05:00.000Z"))).toBe(false);
    expect(journeyTreeChanged(before, registry([journey("my-mirror"), journey("garden")]))).toBe(true);
    expect(journeyTreeChanged(before, registry([journey("my-mirror", [journey("garden")])]))).toBe(true);
  });
});

describe("RS034 CR404 whether the personas changed", () => {
  // The Navigator, 2026-12-29: people often make personas with the agent. About 3 to 5 ms on copies of two homes.
  it("is a change of what the list holds", () => {
    const coach = { id: "coach", name: "Coach" };
    expect(personaListChanged([coach], [{ id: "coach", name: "Coach" }])).toBe(false);
    expect(personaListChanged([coach], [coach, { id: "writer", name: "Writer" }])).toBe(true);
    expect(personaListChanged([coach], [{ id: "coach", name: "Couch" }])).toBe(true);
    expect(personaListChanged([coach], [])).toBe(true);
  });
});

describe("RS034 CR404 the quiet reload in App.tsx", () => {
  const app = readFileSync(new URL("../app/App.tsx", import.meta.url), "utf8");

  it("reads the tree again when a turn ends, and applies it as Reload Journey tree does", () => {
    const effect = app.slice(app.indexOf("RS034 CR404: the tree read again when a turn ends"));
    expect(effect).toContain("journeyTurnsEnded(");
    expect(effect).toContain("refreshJourneyRegistry()");
    expect(effect).toContain("journeyTreeChanged(");
    expect(effect).toContain("applyReloadedJourneyRegistry(");
  });

  it("reads the personas again too, without the tab saying it is reading", () => {
    const effect = app.slice(app.indexOf("RS034 CR404: the tree read again when a turn ends"));
    expect(effect.slice(0, effect.indexOf("}, [runningJourneys]);"))).toContain("reloadPersonaListQuietly()");
    const start = app.indexOf("async function reloadPersonaListQuietly(");
    expect(start).toBeGreaterThan(-1);
    const quiet = app.slice(start, app.indexOf("\n  }\n", start));
    expect(quiet).toContain("loadPersonaList()");
    expect(quiet).toContain("personaListChanged(");
    expect(quiet).toContain('personaListReading.state === "loading"');
    expect(quiet).not.toContain('state: "loading"');
    expect(quiet).not.toContain('state: "error"');
  });

  it("says nothing on the surface, and gives way to a reload the person asked for", () => {
    const start = app.indexOf("async function reloadJourneyTreeQuietly(");
    const quiet = app.slice(start, app.indexOf("\n  }\n", start));
    expect(quiet).toContain('journeyRegistryRefreshState === "refreshing"');
    expect(quiet).not.toContain("setJourneyRegistryRefreshMessage(");
    expect(quiet).not.toContain("setJourneyRegistryRefreshState(");
    const reload = app.slice(app.indexOf("async function reloadJourneyTree()"));
    expect(reload.slice(0, reload.indexOf("\n  }\n"))).toContain("applyReloadedJourneyRegistry(");
  });
});

describe("RS034 CR404 a new Journey made from My Mirror", () => {
  it("is not proposed as a child of My Mirror", () => {
    expect(defaultNewJourneyParentId("journeys", "my-mirror")).toBe("");
    expect(defaultNewJourneyParentId("journeys", "garden")).toBe("garden");
  });
});
