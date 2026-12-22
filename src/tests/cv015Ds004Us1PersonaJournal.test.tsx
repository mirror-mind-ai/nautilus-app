import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import appSource from "../app/App.tsx?raw";
import { PersonaJournalView, type PersonaJournalReading } from "../app/PersonaJournalView";
import { PersonaMemoryView } from "../app/PersonaMemoryView";

// CV-015.DS-004.US-1: the persona's Journal, drawn from its desk's journal.md as written, in the words the
// plan's appendix holds.

const now = new Date(2026, 11, 22, 15, 0);

function draw(reading: PersonaJournalReading): string {
  return renderToStaticMarkup(
    <PersonaJournalView
      personaName="Strategist"
      reading={reading}
      now={now}
      onReload={() => undefined}
      onSetUp={() => undefined}
    />,
  );
}

describe("the Journal view", () => {
  it("draws the journal as written, with its title, its line, its actions and when it changed", () => {
    const markup = draw({
      status: "read",
      journal: { state: "ready", desk: "/d/strategist", text: "# Diário\n\n- 2026-12-22: A mesa foi montada.\n", modifiedAt: new Date(2026, 11, 22, 13, 20).getTime() },
    });
    expect(markup).toContain('role="tabpanel"');
    expect(markup).toContain("<h2>Journal</h2>");
    expect(markup).toContain("Strategist&#x27;s own record of where it has been with you, kept at its desk.");
    // Revised (D4): Reload is the ↻ the Briefing and Memory use, and the header's link opens the desk.
    expect(markup).toContain('aria-label="Reload the journal"');
    expect(markup).toContain('title="Reload the journal"');
    expect(markup).toContain('<span aria-hidden="true">↻</span>');
    expect(markup).not.toContain(">Reload<");
    expect(markup).not.toContain("Open desk folder");
    expect(markup).toContain("Diário");
    expect(markup).toContain("2026-12-22: A mesa foi montada.");
    expect(markup).toContain("journal.md · changed today at 13:20");
  });

  it("says there is no desk yet and leads to the setup", () => {
    const markup = draw({ status: "read", journal: { state: "none" } });
    expect(markup).toContain("Strategist has no desk yet");
    expect(markup).toContain("Its journal is kept at its desk, and begins on the day the desk is set up.");
    expect(markup).toContain(">Start and set up<");
    expect(markup).not.toContain("Open desk folder");
  });

  it("says a gone desk with the path it had", () => {
    const markup = draw({ status: "read", journal: { state: "gone", desk: "/d/strategist" } });
    expect(markup).toContain("Strategist&#x27;s desk is gone");
    expect(markup).toContain("It was at /d/strategist. Set the desk up again to keep a journal.");
    expect(markup).toContain(">Set up desk again<");
  });

  it("says a desk with no journal yet, and how one is written", () => {
    const markup = draw({ status: "read", journal: { state: "missing", desk: "/d/strategist" } });
    expect(markup).toContain("Strategist&#x27;s desk has no journal.md yet.");
    expect(markup).toContain("It is written at the end of a turn when something worth telling happened.");
    expect(markup).toContain('aria-label="Reload the journal"');
  });

  it("says why a journal could not be read, and offers to try again", () => {
    expect(draw({ status: "read", journal: { state: "unreadable", desk: "/d/strategist", reason: "it is too large to show" } }))
      .toContain("Nautilus could not read Strategist&#x27;s journal: it is too large to show.");
    const failed = draw({ status: "failed", message: "Mirror is not running." });
    expect(failed).toContain("Nautilus could not read Strategist&#x27;s journal: Mirror is not running.");
    expect(failed).toContain(">Try again<");
  });
});

describe("the Journal in the place", () => {
  const start = appSource.indexOf("CV-015.DS-004.US-1: the persona's journal");
  const effect = appSource.slice(start, appSource.indexOf("}, [selectedPersonaId, personaSurface, selectedRuntimeBusy, personaJournalNonce]);", start));

  it("is read when the view opens, again when a turn of the persona ends, and on Reload", () => {
    expect(effect.length).toBeGreaterThan(100);
    expect(effect).toContain('personaSurface !== "canvas"');
    expect(effect).toContain("selectedRuntimeBusy");
    expect(effect).toContain("readPersonaJournal(personaId)");
    expect(appSource).toContain("onReload={() => setPersonaJournalNonce((nonce) => nonce + 1)}");
  });

  it("hides the conversation and its composer while another view is shown", () => {
    expect(appSource).toContain('const operationalChatSelected = presentedAltitude === "operational" && presentedOperationalSurface === "chat";');
  });
});

// D10, as the Navigator corrected it: the Memory position stands ready, saying it is coming soon.
describe("a persona's Memory", () => {
  it("says it is coming soon, with the appendix's words", () => {
    const markup = renderToStaticMarkup(<PersonaMemoryView personaName="Strategist" />);
    expect(markup).toContain('role="tabpanel"');
    expect(markup).toContain('id="operational-memory-panel"');
    expect(markup).toContain("<h2>Coming soon</h2>");
    expect(markup).toContain("What Mirror learns with Strategist, in any Journey, will be here.");
  });

  it("is drawn in the persona's Memory position, and the Journey's memory is never read for it", () => {
    expect(appSource).toContain('{selectedPersonaId && personaSurface === "memory" ? <PersonaMemoryView personaName={selectedJourneyItem.name} /> : null}');
    expect(appSource).toMatch(/const memorySurfaceSelected = !selectedPersonaId && /);
  });
});

describe("the Journal fills its tab", () => {
  it("has no width cap on its column, as the Briefing's has none", () => {
    // @ts-expect-error Vitest runs in Node; production code has no Node dependency.
    const css = (require("node:fs").readFileSync(new URL("../styles/app.css", import.meta.url), "utf8")) as string;
    const rule = css.slice(css.indexOf(".persona-view-column {"), css.indexOf("}", css.indexOf(".persona-view-column {")));
    expect(rule).not.toContain("max-width");
    expect(rule).not.toContain("margin: 0 auto");
  });
});
