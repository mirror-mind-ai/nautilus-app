// @ts-expect-error Vitest runs in Node; production code has no Node dependency.
import { readFileSync } from "node:fs";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";
import { JourneyLevelCard } from "../app/JourneyLevelCard";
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

describe("CV-017.DS-004.US-3 the card", () => {
  const render = (level: ReturnType<typeof levelOf>, extra: Record<string, unknown> = {}) => renderToStaticMarkup(
    createElement(JourneyLevelCard, { level, folder, onWriteSetupMessage: vi.fn(), ...extra } as never),
  );

  it("says the Journey is ready to talk and what is not written yet", () => {
    const html = render(levelOf(APP, "caderno"));
    expect(html).toContain("Ready to talk");
    expect(html).toContain("Folder: ~/Mirror Journeys/caderno. Your files live here, and the agent works here.");
    expect(html).toContain("Description: written. The agent starts from it.");
    expect(html).toContain("Agentic Field, not written yet: the map of the folder, so the agent knows where your files are and where to put new ones.");
    expect(html).toContain("Trails, not written yet: where findings, decisions and documents are kept, so the work is not done twice.");
    expect(html).toContain("Complete when the briefing has all its sections, and the app&#x27;s own two as it wrote them.");
    expect(html).toContain("Also possible, never required: an image for the Journey, and a canvas, a page the agent draws to show where the work stands.");
    expect(html).toContain("Write the setup message");
  });

  it("says what is missing when the Journey is not ready to talk", () => {
    const html = render(levelOf(APP, "caderno", { projectPath: undefined, description: "" }), { folder: "~/Mirror Journeys/caderno" });
    expect(html).toContain("Not ready to talk yet");
    expect(html).toContain("No folder of its own yet: the agent works in ~/Mirror Journeys/caderno.");
    expect(html).toContain("No description yet. Without it the agent has little to start from.");
  });

  it("says when an app section is not the app's text", () => {
    const changed = APP.replace("Ask before deleting or moving anything.", "Do as you like.");
    expect(render(levelOf(changed, "caderno"))).toContain("The Language or Working Agreement section is not the app&#x27;s text.");
  });

  it("holds back the action while the composer holds text, so nothing the person wrote is replaced", () => {
    const html = render(levelOf(APP, "caderno"), { composerHasText: true });
    expect(html).toMatch(/<button[^>]*disabled[^>]*>Write the setup message/);
    expect(render(levelOf(APP, "caderno"))).not.toMatch(/<button[^>]*disabled/);
  });

  it("carries no emoji or glyph, whose rendering on WebKit 15 and WebView2 is not measured", () => {
    const html = render(levelOf(APP, "caderno")).replace(/<[^>]+>/g, "");
    expect(html).toMatch(/^[\x20-\x7E\u00A0-\u00FF\u2019\u2018\u201C\u201D\n]*$/);
  });
});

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

  it("shows the card in an empty conversation of the Journey's own or a new one, not otherwise", () => {
    expect(app).toContain("<JourneyLevelCard");
    const at = app.indexOf("<JourneyLevelCard");
    const guard = app.slice(app.lastIndexOf("{messages.length === 0", at), at);
    expect(guard).toContain('journeyThreadState.kind === "ready"');
    expect(guard).toContain("levelCardVisible(levelCheck, selectedLevel)");
  });

  // CR375: the card's action is Set up again, which brings the app's sections up to date first.
  it("fills the composer with the same message through the same function as Start and set up", () => {
    expect(app).toContain("onWriteSetupMessage={() => void setUpJourneyAgain()}");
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
