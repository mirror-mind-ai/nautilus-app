// @ts-expect-error Vitest runs in Node; production code has no Node dependency.
import { readFileSync } from "node:fs";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { JourneyThreadState } from "../app/JourneyThreadState";
import { journeySetupOffer } from "../app/journeySetupOffer";
import appSource from "../app/App.tsx?raw";

const appCss: string = readFileSync(new URL("../styles/app.css", import.meta.url), "utf8");

const noop = () => undefined;

// CR375, slice 1: opening a Journey said only "Checking Journey conversation…", still, for as long as a
// long conversation took to read; and a new Journey offered Start this Journey alone while the app was
// still writing its agreement. Both are now one surface that moves and says the step it is at.
describe("opening a Journey", () => {
  it("shows the Journey's name, the step it is at and a moving bar while the conversation is read", () => {
    const html = renderToStaticMarkup(createElement(JourneyThreadState, { journeyName: "Atelier", state: { kind: "loading" } }));
    expect(html).toContain("Opening Atelier");
    expect(html).toContain("Reading the conversation…");
    expect(html).toContain('aria-busy="true"');
    expect(html).toContain('class="journey-thread-progress"');
    expect(html).not.toContain("Start this Journey");
  });

  it("says when it is reading the agent's history, the long part of a long Journey", () => {
    const html = renderToStaticMarkup(createElement(JourneyThreadState, { journeyName: "Atelier", state: { kind: "loading" }, openingStep: "history" }));
    expect(html).toContain("Reading the conversation&#x27;s history…");
  });

  it("holds the choices behind the same surface while the briefing is read", () => {
    const html = renderToStaticMarkup(createElement(JourneyThreadState, {
      journeyName: "Atelier",
      state: { kind: "absent" },
      onStart: noop,
      setup: { offer: "waiting", onStartAndSetUp: noop, onStartWithout: noop },
    }));
    expect(html).toContain("Reading the Journey&#x27;s briefing…");
    expect(html).toContain('class="journey-thread-progress"');
    expect(html).not.toContain("<button");
  });

  it("says the app is setting up a Journey it has just created, and offers nothing yet", () => {
    const html = renderToStaticMarkup(createElement(JourneyThreadState, {
      journeyName: "Atelier",
      state: { kind: "absent" },
      onStart: noop,
      setup: { offer: "waiting", settingUp: true, onStartAndSetUp: noop, onStartWithout: noop },
    }));
    expect(html).toContain("Setting up the Journey…");
    expect(html).not.toContain("<button");
  });
});

describe("a Journey the app is still setting up", () => {
  it("waits, whatever its briefing says, until the app has written its agreement", () => {
    expect(journeySetupOffer({ read: "ready", settingUp: true })).toBe("waiting");
    expect(journeySetupOffer({ read: "failed", settingUp: true })).toBe("waiting");
    expect(journeySetupOffer({ read: "loading", settingUp: false })).toBe("waiting");
  });

  it("is marked from before the Core registers it until its creation settles, failed or not", () => {
    const create = appSource.slice(appSource.indexOf("async function submitJourneyAdministration"), appSource.indexOf('} else if (journeyAdminDialog.mode === "edit")'));
    expect(create).toContain("setJourneysBeingSetUp((current) => new Set(current).add(intent.slug));");
    expect(create.indexOf("setJourneysBeingSetUp((current) => new Set(current).add(intent.slug));")).toBeLessThan(create.indexOf("await createJourneyWithGround("));
    expect(create).toContain("} finally {");
    expect(create).toContain("setJourneysBeingSetUp((current) => withoutJourney(current, intent.slug));");
    expect(appSource).toContain("settingUp: journeysBeingSetUp.has(selectedJourney)");
  });

  it("follows the conversation's reading through its steps", () => {
    expect(appSource).toContain('setJourneyOpeningStep("conversation");');
    expect(appSource).toContain('setJourneyOpeningStep("history");');
    expect(appSource).toContain("openingStep={journeyOpeningStep}");
  });
});

describe("the opening's motion", () => {
  it("is held back a moment, so a quick opening does not flicker, and dropped when motion is reduced", () => {
    const opening = appCss.slice(appCss.indexOf(".journey-opening {"));
    expect(opening).toMatch(/animation: journey-opening-arrives [^;]+ both;/);
    expect(appCss).toMatch(/@media \(prefers-reduced-motion: reduce\) \{\s*\.journey-opening,\s*\.journey-opening \.journey-thread-progress span \{\s*animation: none;/);
  });
});
