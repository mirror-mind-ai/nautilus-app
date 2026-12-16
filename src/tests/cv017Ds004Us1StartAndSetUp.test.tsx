// @ts-expect-error Vitest runs in Node; production code has no Node dependency.
import { readFileSync } from "node:fs";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";
import { JourneyThreadState } from "../app/JourneyThreadState";
import { journeySetupOffer, placeOpeningOver } from "../app/journeySetupOffer";
import { checkBriefing } from "../domain/journeyBriefingCheck";
import { journeyLevel } from "../domain/journeyLevel";
import { fixedBriefingSections } from "../domain/journeyWorkingAgreement";

// CV-017.DS-004.US-1: which not-started Journeys are offered Start and set up, and what the surface says.

const APP = `# Caderno\n**Status:** active\n\n## Description\n\nLeituras.\n\n${fixedBriefingSections("caderno")}\n\n## Current focus\n\nClarify.`;
const OLD = "# Livro\n**Status:** active\n\n## Description\n\nUm livro.\n\n## Current focus\n\nEscrever.";
const COMPLETE = APP.replace("## Current focus", "## Agentic Field\n\nA.\n\n## Trails\n\nB.\n\n## Current focus");
const ground = { projectPath: "/Users/ana/Mirror Journeys/caderno", preview: { path: "/Users/ana/Mirror Journeys/caderno" }, description: "Leituras." };
const levelOf = (content: string, slug: string) => journeyLevel({ ...ground, check: checkBriefing(content, slug) });

describe("CV-017.DS-004.US-1 who is offered Start and set up", () => {
  it("offers it to a Journey the app set up that is not complete", () => {
    const check = checkBriefing(APP, "caderno");
    expect(journeySetupOffer({ read: "ready", check, level: levelOf(APP, "caderno") })).toBe("offered");
  });

  // CR375 (CV-017.DS-006.US-1): it used to keep today's single action; the app now writes its sections into
  // such a Journey before the setup message, which maps the Journey's own files.
  it("offers it to a Journey the app did not set up, too", () => {
    const check = checkBriefing(OLD, "livro");
    expect(journeySetupOffer({ read: "ready", check, level: levelOf(OLD, "livro") })).toBe("offered");
  });

  it("leaves a complete Journey with today's single action", () => {
    const check = checkBriefing(COMPLETE, "caderno");
    expect(levelOf(COMPLETE, "caderno").level).toBe("complete");
    expect(journeySetupOffer({ read: "ready", check, level: levelOf(COMPLETE, "caderno") })).toBe("plain");
  });

  it("waits while the briefing is read, and falls back to today's action when the read fails", () => {
    expect(journeySetupOffer({ read: "loading" })).toBe("waiting");
    expect(journeySetupOffer({ read: "failed" })).toBe("plain");
  });

  it("never places the message over text the person already has in the composer", () => {
    expect(placeOpeningOver("")).toBe(true);
    expect(placeOpeningOver("  \n ")).toBe(true);
    expect(placeOpeningOver("Uma ideia minha.")).toBe(false);
  });
});

describe("CV-017.DS-004.US-1 the not-started surface", () => {
  const folder = "~/Mirror Journeys/personal-growth/caderno";
  const setup = (offer: "waiting" | "offered") => ({ offer, folder, onStartAndSetUp: vi.fn(), onStartWithout: vi.fn() });
  const render = (props: Record<string, unknown>) => renderToStaticMarkup(createElement(JourneyThreadState, {
    journeyName: "Caderno",
    state: { kind: "absent" },
    ...props,
  } as never));

  it("says before the click what will happen, names the folder, and offers the two actions in order", () => {
    const html = render({ onStart: () => undefined, setup: setup("offered") });
    expect(html).toContain("We recommend setting up a Journey before you use it. Your AI agent will help: it will read what you wrote about this Journey and write down what it learns, so it can work well here from the first message.");
    expect(html).toContain("Start and set up opens the conversation with a message in the composer, written for you to read, change and send.");
    expect(html).toContain(`Once you send it, the agent will create and edit files in this Journey&#x27;s folder: ${folder}.`);
    expect(html.indexOf("Start and set up</button>")).toBeGreaterThan(-1);
    expect(html.indexOf("Start and set up</button>")).toBeLessThan(html.indexOf("Start without setting up</button>"));
    expect(html).not.toContain("Start this Journey</button>");
  });

  it("leaves today's surface untouched when no setup is offered", () => {
    const html = render({ onStart: () => undefined });
    expect(html).toContain("Start this Journey</button>");
    expect(html).not.toContain("Start and set up");
    expect(html).not.toContain("Start without setting up");
  });

  it("waits, with its reason, while the briefing is read", () => {
    const html = render({ onStart: () => undefined, setup: setup("waiting") });
    expect(html).toContain("Reading the Journey&#x27;s briefing…");
    expect(html).not.toContain("</button>");
  });

  it("keeps the two actions, disabled with the reason, when starting is not available", () => {
    const html = render({ setup: setup("offered"), startUnavailableReason: "Connect and validate a Mirror installation." });
    expect(html).toContain("Start and set up</button>");
    expect(html).toContain("disabled");
    expect(html).toContain("Connect and validate a Mirror installation.");
  });

  it("retries with the same two actions after a failed start", () => {
    const html = render({ onStart: () => undefined, setup: setup("offered"), error: "native_pair_failed" });
    expect(html).toContain("Start did not complete: native_pair_failed");
    expect(html).toContain("Start and set up</button>");
  });
});

describe("CV-017.DS-004.US-1 the start in App.tsx", () => {
  const source = readFileSync(new URL("../app/App.tsx", import.meta.url), "utf8") as string;
  const body = source.slice(source.indexOf("async function startSelectedJourney("), source.indexOf("function beginSyncAttempt("));

  it("takes a setup branch that places the message once the conversation is ready, and nothing otherwise", () => {
    expect(body).toContain("startSelectedJourney(setUp");
    expect(body).toContain("setupMessageFor(");
    expect(body).toContain("placeOpeningOver(draftRef.current)");
    expect(body.indexOf("setJourneyThreadState(classified)")).toBeLessThan(body.indexOf("setupMessageFor("));
    expect(source).toContain("return openingMessage({");
    expect(body).toContain("if (setUp && placeOpeningOver(");
  });

  it("reads the briefing again once the app has written its sections, because the new Journey is selected before they are", () => {
    // Found by the Navigator in the dev app: the Journey is selected as soon as the Core registers it, and the
    // briefing's sections are written after the starting files, so the first read saw none and kept it.
    const create = source.slice(source.indexOf("writeAgreement: async"), source.indexOf("keepLanguage:"));
    expect(create).toContain("await writeWorkingAgreement(slug, language)");
    expect(create).toContain("setJourneyBriefingReadNonce(");
    expect(source).toMatch(/levelBriefingWanted, conversation\.id, journeyBriefingReadNonce\]/);
  });

  it("starts without setting up as it always started", () => {
    expect(source).toContain("onStart={journeyThreadState.kind === \"absent\" && journeyStart.canStart ? () => void startSelectedJourney() : undefined}");
    expect(source).toContain("onStartWithout");
  });
});

describe("CV-017.DS-004.US-1 the styles", () => {
  const css = readFileSync(new URL("../styles/app.css", import.meta.url), "utf8") as string;

  it("lays the two actions side by side without a feature the macOS 12 floor lacks", () => {
    const rule = css.slice(css.indexOf(".journey-thread-actions {"), css.indexOf("}", css.indexOf(".journey-thread-actions {")));
    expect(rule).toContain("display: flex");
    expect(rule).toContain("gap: 0.75rem");
    expect(css).toContain(".journey-thread-setup-notice {");
  });
});
