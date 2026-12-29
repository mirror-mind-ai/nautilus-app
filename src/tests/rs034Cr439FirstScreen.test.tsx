// @ts-expect-error Vitest runs in Node; production code has no Node dependency.
import { readFileSync } from "node:fs";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { JourneyThreadState } from "../app/JourneyThreadState";
import { firstMirrorScreen } from "../domain/firstMirrorScreen";
import { howDoIStartSkipLabel, howDoIStartSkipLine } from "../domain/myMirrorStart";
import { journeyLanguageByCode, type JourneyLanguage } from "../domain/journeyLanguages";
import appSource from "../app/App.tsx?raw";

const appCss: string = readFileSync(new URL("../styles/app.css", import.meta.url), "utf8");

// CR439 (absorbed into CR440, finding 10): a new Mirror's first screen shows only its start. The sidebar is
// hidden while My Mirror is the Mirror's only Journey and its conversation has not started, a state deduced
// from what the app reads, never stored; Skip starts the conversation without a message; Settings stays
// reachable, and with it the switch between Mirrors; once the conversation starts, the sidebar comes in softly.

const PT = journeyLanguageByCode("pt-BR") as JourneyLanguage;
const EN = journeyLanguageByCode("en") as JourneyLanguage;
const myMirror = { id: "my-mirror" };
const first = { roots: [myMirror], selectedJourney: "my-mirror", persona: false, thread: "absent", starting: false } as const;

describe("the first state, deduced", () => {
  it("holds while My Mirror is the only Journey and its conversation is not started", () => {
    expect(firstMirrorScreen(first)).toBe(true);
  });

  it("ends when the conversation starts, is starting, or is being read", () => {
    expect(firstMirrorScreen({ ...first, thread: "ready" })).toBe(false);
    expect(firstMirrorScreen({ ...first, starting: true })).toBe(false);
    expect(firstMirrorScreen({ ...first, thread: "loading" })).toBe(false);
  });

  it("never holds for a Mirror with another Journey, a child under My Mirror, or none of it", () => {
    expect(firstMirrorScreen({ ...first, roots: [myMirror, { id: "book" }] })).toBe(false);
    expect(firstMirrorScreen({ ...first, roots: [{ ...myMirror, children: [{ id: "notes" }] }] })).toBe(false);
    expect(firstMirrorScreen({ ...first, roots: [{ id: "book" }], selectedJourney: "book" })).toBe(false);
    expect(firstMirrorScreen({ ...first, roots: [] })).toBe(false);
    expect(firstMirrorScreen({ ...first, persona: true })).toBe(false);
  });
});

describe("Skip", () => {
  it("is named in the Journey's language, with a line that says where it leads", () => {
    expect(howDoIStartSkipLabel(EN)).toBe("Skip");
    expect(howDoIStartSkipLabel(PT)).toBe("Pular");
    expect(howDoIStartSkipLine(EN)).toBe("Skip opens the app at once, without the Guide's introduction; the Guide stays at hand with @mirror-guide.");
    expect(howDoIStartSkipLine(PT)).toBe("Pular abre o app na hora, sem a apresentação do Guia; o Guia continua à mão com @mirror-guide.");
  });

  const screen = (extra: object = {}) => renderToStaticMarkup(
    <JourneyThreadState
      journeyName="My Mirror"
      state={{ kind: "absent" } as never}
      firstStart={{ title: "Ready to start?", label: "Start now", onPress: () => undefined, skip: { label: "Skip", line: "Skip opens the app at once.", onPress: () => undefined }, onOpenSettings: () => undefined, ...extra }}
    />,
  );

  it("stands beside the start button as a link a keyboard reaches, with its line under them", () => {
    const html = screen();
    expect(html).toMatch(/>Start now<\/button><button type="button" class="journey-first-skip">Skip<\/button>/);
    expect(html).toContain('<p class="journey-first-skip-line">Skip opens the app at once.</p>');
  });

  it("keeps a way out to Settings, where Mirrors are switched", () => {
    expect(screen()).toMatch(/<button type="button" class="journey-first-settings"[^>]*>Settings<\/button>/);
  });

  it("waits with the start button while starting is not available", () => {
    const html = screen({ onPress: undefined, skip: { label: "Skip", line: "x" } });
    expect(html).toMatch(/<button type="button" class="journey-first-skip" disabled="">Skip<\/button>/);
  });
});

describe("in App.tsx", () => {
  it("deduces the state from the Journeys and the conversation, and stores nothing", () => {
    expect(appSource).toMatch(/const firstMirrorScreenShown = firstMirrorScreen\(\{\s*roots: journeyRegistry\.roots,\s*selectedJourney,\s*persona: Boolean\(selectedPersonaId\),\s*thread: journeyThreadState\.kind,\s*starting: startingJourneyId === selectedJourney,\s*\}\);/);
    expect(appSource).not.toMatch(/firstMirrorScreen[^\n]*(localStorage|save_journey_preferences)/);
  });

  it("hides the sidebar and gives the conversation the whole window while the state holds", () => {
    expect(appSource).toContain('<aside className={`journey-sidebar ${sidebarEntering ? "is-entering" : ""}`} aria-label="Journeys" hidden={firstMirrorScreenShown}>');
    expect(appSource).toContain("gridTemplateColumns: firstMirrorScreenShown ? \"minmax(560px, 1fr)\" :");
    expect(appCss).toMatch(/\.journey-sidebar\[hidden\] \{\s*display: none;/);
  });

  it("lets the sidebar come in softly when the conversation starts", () => {
    expect(appCss).toMatch(/\.journey-sidebar\.is-entering \{\s*animation: journey-sidebar-enter/);
    expect(appCss).toMatch(/@media \(prefers-reduced-motion: reduce\) \{\s*\.journey-sidebar\.is-entering \{ animation: none; \}/);
  });

  it("starts My Mirror on Skip with the Guide chosen and no message", () => {
    const skip = appSource.slice(appSource.indexOf("async function skipMyMirrorStart()"), appSource.indexOf("async function skipMyMirrorStart()") + 500);
    expect(skip).toContain("updatePersonaChoices(withMirrorGuide(personaChoicesRef.current, conversationDraftKey(journeyId)));");
    expect(skip).toContain("await startSelectedJourney();");
    expect(appSource).toMatch(/skip: \{\s*label: howDoIStartSkipLabel\(/);
    expect(appSource).toContain("onPress: journeyStart.canStart ? () => void skipMyMirrorStart() : undefined");
    expect(appSource).toContain("onOpenSettings: firstMirrorScreenShown ? () => setSettingsOpen(true) : undefined");
  });
});
