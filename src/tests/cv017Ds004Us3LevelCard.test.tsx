// @ts-expect-error Vitest runs in Node; production code has no Node dependency.
import { readFileSync } from "node:fs";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";
import { levelCardVisible } from "../app/journeySetupOffer";
import { checkBriefing } from "../domain/journeyBriefingCheck";
import { journeyLevel, levelLine } from "../domain/journeyLevel";
import { fixedBriefingSections } from "../domain/journeyWorkingAgreement";

// CV-017.DS-004.US-3: the compact card in the empty conversation, and the one line in the briefing panel.

const APP = `# Caderno\n**Status:** active\n\n## Description\n\nLeituras.\n\n${fixedBriefingSections("caderno")}\n\n## Current focus\n\nClarify.`;
const COMPLETE = APP.replace("## Current focus", "## Agentic Field\n\nA.\n\n## Trails\n\nB.\n\n## Current focus");
const OLD = "# Livro\n**Status:** active\n\n## Description\n\nUm livro.\n\n## Current focus\n\nEscrever.";
const ground = { projectPath: "/Users/ana/Mirror Journeys/caderno", preview: { path: "/Users/ana/Mirror Journeys/caderno" }, description: "Leituras." };
const levelOf = (content: string, slug: string, over: object = {}) => journeyLevel({ ...ground, ...over, check: checkBriefing(content, slug) });
const folder = "~/Mirror Journeys/caderno";

// CR440 (finding 5): the card itself is gone; an empty conversation of a Journey it would have shown for asks one
// question and offers Set up this Journey instead (rs034Cr440FirstScreens). When it shows and what its action
// does stay as they were.

describe("CV-017.DS-004.US-3 when the card shows", () => {
  // CR375 (CV-017.DS-006.US-1): a Journey the app did not set up is shown the card too; its action writes
  // the app's sections before the message.
  it("shows for a Journey whose briefing was read and is not complete, whoever set it up, and for no other", () => {
    expect(levelCardVisible(checkBriefing(APP, "caderno"), levelOf(APP, "caderno"))).toBe(true);
    expect(levelCardVisible(checkBriefing(COMPLETE, "caderno"), levelOf(COMPLETE, "caderno"))).toBe(false);
    expect(levelCardVisible(checkBriefing(OLD, "livro"), levelOf(OLD, "livro"))).toBe(true);
    expect(levelCardVisible(undefined, journeyLevel({ ...ground }))).toBe(false);
  });
});

describe("CV-017.DS-004.US-3 the panel's line", () => {
  it("says the level in one line", () => {
    expect(levelLine(levelOf(COMPLETE, "caderno"))).toBe("Level: complete.");
    expect(levelLine(levelOf(APP, "caderno"))).toBe("Level: ready to talk.");
    expect(levelLine(levelOf(APP, "caderno", { description: "" }))).toBe("Level: not ready to talk yet.");
  });
});

describe("CV-017.DS-004.US-3 the placement in App.tsx and the panel", () => {
  const app = readFileSync(new URL("../app/App.tsx", import.meta.url), "utf8") as string;
  const panel = readFileSync(new URL("../app/JourneyBriefingPanel.tsx", import.meta.url), "utf8") as string;

  it("offers the setup in an empty conversation of the Journey's own or a new one, not otherwise", () => {
    const at = app.indexOf("const journeySetupInvitation =");
    expect(app.slice(at, at + 400)).toContain("levelCardVisible(levelCheck, selectedLevel)");
    for (const surface of ["<JourneyArrivalSurface", "<EmptyDesktopConversation"]) {
      const start = app.indexOf(surface);
      const guard = app.slice(app.lastIndexOf("{messages.length === 0", start), start);
      expect(guard).toContain('journeyThreadState.kind === "ready"');
      expect(app.slice(start, app.indexOf("/>", start))).toContain("setUp={journeySetupInvitation}");
    }
  });

  // CR375: the card's action is Set up again, which brings the app's sections up to date first.
  it("fills the composer with the same message through the same function as Start and set up", () => {
    expect(app).toContain("onSetUp: () => void setUpJourneyAgain()");
    expect(app).toContain("async function setUpJourneyAgain()");
    const body = app.slice(app.indexOf("async function setUpJourneyAgain()"), app.indexOf("async function setUpJourneyAgain()") + 1000);
    expect(body).toContain("setupMessageFor(");
    expect(body).toContain("placeOpeningOver(draftRef.current)");
  });

  it("puts the level line in the Journey Briefing panel", () => {
    // CR401: the panel is the briefing's own view; it takes the line as `levelLine`.
    expect(panel).toContain("levelLine");
    expect(app).toContain("levelLine={panelLevelLine}");
  });
});
