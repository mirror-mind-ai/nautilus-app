import { describe, expect, it } from "vitest";
import { journeyLevel, setUpByTheApp } from "../domain/journeyLevel";
import { checkBriefing } from "../domain/journeyBriefingCheck";
import { fixedBriefingSections } from "../domain/journeyWorkingAgreement";

// CV-017.DS-004.TS-2: how far a Journey is from ready, and whether the app set it up. Read from what the
// app already reads: the registry's folder, the folder preview, the description and the briefing check.

const FIXED = fixedBriefingSections("caderno");
const BRIEFING = (extra = "") => `# Caderno\n**Status:** active\n**Stage:** Starting\n\n## Description\n\nLeituras.\n\n${FIXED}\n\n${extra}## Current focus\n\nClarify the next concrete movement.`;
const WRITTEN = "## Agentic Field\n\nWhere to look.\n\n## Trails\n\nWhat to follow.\n\n";
const ground = { projectPath: "/Users/ana/Mirror Journeys/caderno", preview: { path: "/Users/ana/Mirror Journeys/caderno" }, description: "Leituras." };

describe("CV-017.DS-004.TS-2 the Journey's level", () => {
  it("is not ready to talk without a registered folder, and names the piece", () => {
    const level = journeyLevel({ ...ground, projectPath: undefined, check: checkBriefing(BRIEFING(), "caderno") });
    expect(level.level).toBe("not_ready");
    expect(level.hasFolder).toBe(false);
    expect(level.hasDescription).toBe(true);
  });

  it("is not ready to talk when the folder has a note, or the description is empty", () => {
    const check = checkBriefing(BRIEFING(), "caderno");
    expect(journeyLevel({ ...ground, preview: { path: "/x", note: "This Journey's folder /a does not exist, so ..." }, check }).level).toBe("not_ready");
    const empty = journeyLevel({ ...ground, description: "  ", check });
    expect(empty.level).toBe("not_ready");
    expect(empty.hasDescription).toBe(false);
  });

  it("is ready to talk with a usable folder and a description, naming the sections not written yet", () => {
    const level = journeyLevel({ ...ground, check: checkBriefing(BRIEFING(), "caderno") });
    expect(level.level).toBe("ready_to_talk");
    expect(level.notWritten).toEqual(["Agentic Field", "Trails"]);
    expect(level.appSectionsAsWritten).toBe(true);
  });

  it("is ready to talk, never complete, before the briefing has been read", () => {
    expect(journeyLevel({ ...ground, check: undefined }).level).toBe("ready_to_talk");
  });

  it("is complete with the six sections and the app's two as written, whatever the size", () => {
    const long = `${WRITTEN}${"Linha longa. ".repeat(1200)}\n\n`;
    const check = checkBriefing(BRIEFING(long), "caderno");
    expect(check.long).toBe(true);
    expect(journeyLevel({ ...ground, check }).level).toBe("complete");
  });

  it("is not complete when an app section was changed, even with all six sections", () => {
    const changed = BRIEFING(WRITTEN).replace("Ask before deleting or moving anything.", "Do as you like.");
    const level = journeyLevel({ ...ground, check: checkBriefing(changed, "caderno") });
    expect(level.level).toBe("ready_to_talk");
    expect(level.appSectionsAsWritten).toBe(false);
  });

  it("says a Journey was set up by the app when its briefing carries the Working Agreement, changed or not", () => {
    expect(setUpByTheApp(checkBriefing(BRIEFING(), "caderno"))).toBe(true);
    expect(setUpByTheApp(checkBriefing(BRIEFING().replace("Ask before deleting or moving anything.", "Do as you like."), "caderno"))).toBe(true);
    expect(setUpByTheApp(checkBriefing("# Livro\n**Status:** active\n\n## Description\n\nUm livro.\n\n## Current focus\n\nEscrever.", "livro"))).toBe(false);
    expect(setUpByTheApp(undefined)).toBe(false);
  });
});
