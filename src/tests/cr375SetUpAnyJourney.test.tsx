import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { BriefingSurface as JourneyDocumentationSurface } from "./support/briefingSurface";
import { JourneyThreadState } from "../app/JourneyThreadState";
import { journeySetupOffer, levelCardVisible } from "../app/journeySetupOffer";
import { checkBriefing } from "../domain/journeyBriefingCheck";
import { journeyLevel } from "../domain/journeyLevel";
import appSource from "../app/App.tsx?raw";

// A Journey made before the app set Journeys up, or in a Mirror the app connected to: no Working Agreement.
const EXISTING = "# Livro\n**Status:** active\n\n## Description\n\nUm livro.\n\n## Current focus\n\nEscrever.";
const ground = { projectPath: "/Users/ana/Livro", preview: { path: "/Users/ana/Livro" }, description: "Um livro." };

function between(source: string, from: string, to: string): string {
  const start = source.indexOf(from);
  if (start < 0) throw new Error(`missing ${from}`);
  return source.slice(start, source.indexOf(to, start + from.length));
}

// CR375, slice 3 (CV-017.DS-006.US-1, first part): Start and set up for every Journey not started.
describe("a Journey the app did not set up", () => {
  it("is offered Start and set up like any other, and a level card once started", () => {
    const check = checkBriefing(EXISTING, "livro");
    const level = journeyLevel({ ...ground, check });
    expect(level.level).not.toBe("complete");
    expect(journeySetupOffer({ read: "ready", check, level })).toBe("offered");
    expect(levelCardVisible(check, level)).toBe(true);
  });

  it("gets the app's sections written before it starts, in the language its briefing already has", () => {
    const sections = between(appSource, "async function writeSetupSections(", "\n  }\n");
    expect(sections).toContain("const briefing = await readJourneyBriefing(journeyId);");
    expect(sections).toContain("checkBriefing(briefing.content, journeyId, keptJourneyLanguage(journeyLanguageById, journeyId)).language ?? newJourneyDefault");
    expect(sections).toContain("await writeWorkingAgreement(journeyId, language);");
    expect(sections).toContain("setJourneyBriefingReadNonce((nonce) => nonce + 1);");
    const start = between(appSource, "async function startSelectedJourney(", "function beginSyncAttempt(");
    expect(start).toContain('setJourneyStartPhase(setUp ? "writing_briefing" : "reserving_operation");');
    expect(start.indexOf("if (setUp) await writeSetupSections(ownerJourneyId);")).toBeGreaterThan(-1);
    expect(start.indexOf("if (setUp) await writeSetupSections(ownerJourneyId);")).toBeLessThan(start.indexOf("await provisionNautilusJourneyThread("));
  });

  it("says, while starting, that it is writing the Journey's briefing", () => {
    const html = renderToStaticMarkup(createElement(JourneyThreadState, { journeyName: "Livro", state: { kind: "absent" }, starting: true, startingPhase: "writing_briefing" }));
    expect(html).toContain("Writing the Journey&#x27;s briefing…");
  });
});

// CR375, slice 4 (CV-017.DS-006.US-1, second part): Set up again for a Journey in use.
describe("setting a Journey up again", () => {
  it("brings the app's sections up to date first, then places the message only into an empty composer", () => {
    const again = between(appSource, "async function setUpJourneyAgain(", "\n  }\n");
    expect(again).toContain("if (!placeOpeningOver(draftRef.current)) return;");
    expect(again.indexOf("await writeSetupSections(journeyId);")).toBeLessThan(again.indexOf("setJourneyComposerDraft(journeyId, setupMessageFor("));
    expect(again).toContain("if (selectedJourneyRef.current !== journeyId || !placeOpeningOver(draftRef.current)) return;");
    expect(again).toContain("setSetupWriteError({ journeyId, message: error instanceof Error ? error.message : String(error) });");
    // CR440: the card is gone; the empty conversation's Set up this Journey calls it.
    expect(appSource).toContain("onSetUp: () => void setUpJourneyAgain()");
  });

  it("is in the Journey's menu, with the reason it waits when the composer holds text", () => {
    const menu = between(appSource, 'aria-label="Journey conversation menu"', "Reset agent context…");
    expect(menu).toContain("Set up this Journey again…");
    expect(menu).toContain("onClick={() => { setJourneyMenuOpen(false); void setUpJourneyAgain(); }}");
    expect(menu).toContain("disabled={!draftBlank || selectedRuntimeBusy}");
    expect(menu).toContain("Empty the composer first: the message is placed there, never over your words.");
  });

  it("is in the Journey Briefing panel, which says what it does before the click", () => {
    const html = renderToStaticMarkup(createElement(JourneyDocumentationSurface, {
      journeyId: "livro",
      tree: { status: "ready", items: [] },
      briefingSelected: true,
      journeyBriefing: EXISTING,
      briefingStatus: "ready",
      setUpAgain: { onSetUpAgain: () => undefined },
      expandedPaths: new Set<string>(),
      content: { status: "empty" },
      onToggle: () => undefined,
      onSelect: () => undefined,
    } as never));
    expect(html).toContain("Set up this Journey again");
    expect(html).toContain("brought up to date with this version of Nautilus");
    const refused = renderToStaticMarkup(createElement(JourneyDocumentationSurface, {
      journeyId: "livro",
      tree: { status: "ready", items: [] },
      briefingSelected: true,
      journeyBriefing: EXISTING,
      briefingStatus: "ready",
      setUpAgain: { onSetUpAgain: () => undefined, refusal: "Start this Journey first." },
      expandedPaths: new Set<string>(),
      content: { status: "empty" },
      onToggle: () => undefined,
      onSelect: () => undefined,
    } as never));
    expect(refused).toContain("Start this Journey first.");
    expect(refused).toMatch(/<button[^>]*disabled=""[^>]*>Set up this Journey again<\/button>/);
  });

  it("says why the message was not placed when the briefing could not be written", () => {
    expect(appSource).toContain("setupWriteError?.journeyId === selectedJourney ? (");
    expect(appSource).toContain("The briefing could not be brought up to date, so the setup message was not placed:");
  });
});
