import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { OperationalWorkspaceSwitcher } from "../app/OperationalWorkspaceSwitcher";
import { JourneyBriefingPanel } from "../app/JourneyBriefingPanel";
import { JourneyDocumentationSurface } from "../app/JourneyDocumentationBrowser";
import { normalizeJourneySurfaceSelection } from "../app/journeySurfaceAvailability";
import { DEFAULT_APP_EXTENSIONS } from "../domain/appExtensions";
import { currentFieldPlace, startFieldHistory } from "../domain/fieldHistory";
import { parseJourneyViewMemory, recallJourneyView, surfaceToPresentForJourney } from "../domain/journeyViewMemory";
import appSource from "../app/App.tsx?raw";
// @ts-expect-error Vitest runs in Node; production code has no Node dependency.
import { readFileSync } from "node:fs";

const cssSource: string = readFileSync(new URL("../styles/app.css", import.meta.url), "utf8");

// CR401 (RS040): the Briefing leaves the Agentic Field and becomes the first view of the Maps. It is
// Mirror's data (the identity layer the agent reads every turn); the Field is the working folder.

const switcher = (extensions: { agentField: boolean; agentCanvas: boolean }) =>
  renderToStaticMarkup(<OperationalWorkspaceSwitcher value="chat" onChange={() => undefined} extensions={extensions} />);

const briefing = "# Nautilus\n\n**Status:** active\n\n## Description\n\nThe app.\n";

describe("CR401 the Briefing view", () => {
  it("is the first Map, after the Conversation, with its own panel and icon", () => {
    const html = switcher({ agentField: true, agentCanvas: true });
    expect(html.match(/role="tab"/g)).toHaveLength(5);
    expect(html).toMatch(/Conversation[\s\S]*Journey Briefing[\s\S]*Agentic Field[\s\S]*Agent Canvas[\s\S]*Journey Memory/);
    expect(html).toContain('aria-controls="operational-briefing-panel"');
    expect(html).toContain('data-icon="briefing"');
  });

  it("is shown with every extension off, so the Field's switch no longer hides it", () => {
    const html = switcher({ agentField: false, agentCanvas: false });
    expect(html).toContain("Journey Briefing");
    expect(html).not.toContain("Agentic Field");
    expect(normalizeJourneySurfaceSelection("operational", "briefing", DEFAULT_APP_EXTENSIONS).operationalSurface).toBe("briefing");
  });

  it("is remembered per Journey like the other tabs", () => {
    const memory = parseJourneyViewMemory({ "a-journey": { operationalSurface: "briefing" } });
    expect(surfaceToPresentForJourney(memory!, "a-journey").operationalSurface).toBe("briefing");
  });

  it("reads a remembered Field place on the briefing as the folder's root", () => {
    const memory = parseJourneyViewMemory({ "a-journey": { field: { expandedPaths: [], place: { kind: "briefing" }, previewExpanded: false } } });
    expect(recallJourneyView(memory!, "a-journey")?.field?.place).toEqual({ kind: "node", relativePath: "" });
  });

  it("starts the Field's history on the folder's root, not on the briefing", () => {
    expect(currentFieldPlace(startFieldHistory())).toEqual({ kind: "node", relativePath: "" });
  });

  it("draws the briefing as a document with the check and the setup again action, and says what it is waiting on", () => {
    const html = renderToStaticMarkup(
      <JourneyBriefingPanel journeyId="a-journey" briefing={briefing} status="ready" onReload={() => undefined} setUpAgain={{ onSetUpAgain: () => undefined }} />,
    );
    expect(html).toContain('aria-label="Journey Briefing"');
    expect(html).toContain("Set up this Journey again");
    expect(html).toContain("The app.");
    expect(html).toContain('aria-label="Reload the briefing"');
    expect(renderToStaticMarkup(<JourneyBriefingPanel journeyId="a-journey" status="loading" onReload={() => undefined} />)).toContain("Reading the briefing from Mirror…");
    expect(renderToStaticMarkup(<JourneyBriefingPanel journeyId="a-journey" status="failed" error="no answer" onReload={() => undefined} />)).toContain("no answer");
  });

  it("leaves the Field with no briefing button and no briefing path", () => {
    const html = renderToStaticMarkup(
      <JourneyDocumentationSurface
        journeyId="a-journey"
        tree={{ status: "ready", rootLabel: "a-journey", items: [] }}
        expandedPaths={new Set()}
        content={{ status: "idle" }}
        onToggle={() => undefined}
        onSelect={() => undefined}
      />,
    );
    expect(html).not.toContain("agentic-field-briefing-button");
    expect(html).not.toContain("kept by Mirror for this Journey");
  });

  it("wires the view in the app: a panel of its own, and the briefing read whenever it or the Field is shown", () => {
    expect(appSource).toContain('id="operational-briefing-panel"');
    expect(appSource).toMatch(/briefingSurfaceSelected/);
    expect(appSource).toMatch(/!artifactsSurfaceSelected && !briefingSurfaceSelected/);
    expect(appSource).not.toContain("journeyBriefing={journeyBriefingRead");
  });

  // The Navigator saw it differ from the Memory and the Canvas: a centred column and a title the tab
  // already says. A view of the Maps is drawn the same way: the same inset, left-aligned, no card.
  it("is drawn as the Memory and the Canvas are: their inset, no centred column, no title of its own, no card", () => {
    const html = renderToStaticMarkup(<JourneyBriefingPanel journeyId="a-journey" briefing={briefing} status="ready" onReload={() => undefined} setUpAgain={{ onSetUpAgain: () => undefined }} />);
    expect(html).not.toContain("<h2 class=\"journey-documentation-briefing-title\"");
    expect(html).toContain('class="journey-briefing-header"');
    expect(cssSource).toMatch(/\.journey-briefing-surface \{[^}]*padding: 1\.25rem 1\.5rem 2rem;/);
    expect(cssSource).toMatch(/\.journey-briefing-surface \{[^}]*overflow-y: auto;/);
    expect(cssSource).not.toMatch(/\.journey-briefing-view \{[^}]*(margin: 0 auto|max-width)/);
    expect(cssSource).not.toMatch(/\.journey-briefing-setup-again \{[^}]*(border|padding)/);
  });
});
