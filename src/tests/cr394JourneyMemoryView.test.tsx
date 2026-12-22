import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { OperationalWorkspaceSwitcher } from "../app/OperationalWorkspaceSwitcher";
import { JourneyMemoryPanel } from "../app/JourneyMemoryPanel";
import { normalizeJourneySurfaceSelection } from "../app/journeySurfaceAvailability";
import { ALL_VIEWS, MEMORY_AND_BRIEFING_ONLY, journeyChamberWith } from "./support/chambers";
import type { AppChambers } from "../domain/appChambers";
import { parseJourneyViewMemory, surfaceToPresentForJourney } from "../domain/journeyViewMemory";
import appSource from "../app/App.tsx?raw";
// @ts-expect-error Vitest runs in Node; production code has no Node dependency.
import { readFileSync } from "node:fs";

const cssSource: string = readFileSync(new URL("../styles/app.css", import.meta.url), "utf8");

// CR394 (RS040): the Journey's memory leaves the ⋯ menu, where it toggled a panel over the
// Conversation, and becomes a view beside the Field and the Canvas, the last of the Maps.

const switcher = (chambers: AppChambers, value: "chat" | "memory" = "chat") =>
  renderToStaticMarkup(<OperationalWorkspaceSwitcher value={value} onChange={() => undefined} chambers={chambers} />);

describe("CR394 the Journey Memory view", () => {
  it("is a tab after the Field and the Canvas, with its own panel and icon", () => {
    const html = switcher(ALL_VIEWS);
    expect(html.match(/role="tab"/g)).toHaveLength(5);
    expect(html).toMatch(/Conversation[\s\S]*Field[\s\S]*Canvas[\s\S]*Memory/);
    expect(html).toContain('aria-controls="operational-memory-panel"');
    expect(html).toContain('data-icon="memory"');
  });

  it("is shown without any extension turned on, so the tabs are drawn for everyone", () => {
    const html = switcher(MEMORY_AND_BRIEFING_ONLY);
    expect(html.match(/role="tab"/g)).toHaveLength(3);
    expect(html).toContain("<span>Memory</span>");
    expect(normalizeJourneySurfaceSelection("operational", "memory", MEMORY_AND_BRIEFING_ONLY).operationalSurface).toBe("memory");
  });

  it("is remembered per Journey like the other tabs", () => {
    const memory = parseJourneyViewMemory({ "a-journey": { operationalSurface: "memory" } });
    expect(memory).toBeDefined();
    expect(surfaceToPresentForJourney(memory!, "a-journey").operationalSurface).toBe("memory");
  });

  // Drawn as a surface like the Canvas, not as the card that used to float over the Conversation.
  const view = (overrides: Partial<Parameters<typeof JourneyMemoryPanel>[0]> = {}) => renderToStaticMarkup(
    <JourneyMemoryPanel
      journeyName="A Journey"
      status="ready"
      memories={[]}
      conversationTargetOf={() => undefined}
      onOpenConversation={() => undefined}
      onReload={() => undefined}
      {...overrides}
    />,
  );
  const kept = { id: "m-1", memoryType: "decision", layer: "ego", title: "A title", content: "A content", persona: null, conversationId: null, createdAt: "2026-11-20T10:00:00Z", readinessState: null };

  it("has no close button and no title of its own, since the tab already says where the person is", () => {
    const html = view();
    expect(html).not.toContain("Close Journey memory");
    expect(html).not.toContain("<strong>Journey memory</strong>");
    expect(html).not.toContain("journey-memory-panel");
  });

  it("opens like the Canvas: the counts in a quiet line and a reload that is always there", () => {
    const html = view({ memories: [kept], locale: "en-US" });
    expect(html).toMatch(/<header class="journey-memory-header"><p class="journey-memory-subject">1 kept · since Nov 20, 2026<\/p><button[^>]*class="journey-memory-reload"[^>]*aria-label="Reload the memory"/);
    expect(view({ status: "loading" })).toMatch(/class="journey-memory-reload"[^>]*disabled=""/);
  });

  it("says where the memories come from only when there are none yet, not in a footer", () => {
    expect(view({ memories: [kept] })).not.toContain("These are the memories Mirror hands to the agent");
    expect(view({ memories: [kept] })).not.toContain("journey-memory-foot");
    expect(view()).toMatch(/Mirror has kept nothing from this Journey yet\.[\s\S]*These are the memories Mirror hands to the agent/);
  });
});

describe("CR394 the view's drawing", () => {
  it("drops the card: the view scrolls as one surface with the Canvas's inset, and memories are titles", () => {
    expect(cssSource).not.toMatch(/\.journey-memory-panel\s*\{/);
    expect(cssSource).toMatch(/\.journey-memory-view \{[^}]*overflow-y: auto;[^}]*padding: 1\.25rem 1\.5rem 2rem;/);
    // CR402: the memories are titles on a board, not boxes; the only card-like surface left is none.
    expect(cssSource).not.toMatch(/\.journey-memory-item\s*\{/);
    expect(cssSource).not.toMatch(/\.journey-memory-column\s*\{[^}]*border-radius/);
  });

  it("shares the Canvas's reload control", () => {
    expect(cssSource).toMatch(/\.journey-canvas-reload,\s*\.journey-memory-reload \{/);
  });
});

describe("CR394 how the app is wired to the view", () => {
  it("reads the memory only while the view is shown, and no longer keeps a panel flag", () => {
    expect(appSource).not.toContain("journeyMemoryOpen");
    // CV-015.DS-004: a persona's Memory is its own view, so the Journey's read never runs under a persona's key.
    expect(appSource).toMatch(/const memorySurfaceSelected = !selectedPersonaId && presentedAltitude === "operational"\s*&& presentedOperationalSurface === "memory";/);
    expect(appSource).toContain("if (!runtimeBindingReady || !selectedJourney || !registryLoaded || !memorySurfaceSelected) return;");
  });

  it("draws the panel in its own tab panel, outside the conversation column", () => {
    const stream = appSource.slice(appSource.indexOf('className="chat-stream"'), appSource.indexOf("<ConversationDetailHeader"));
    expect(stream).not.toContain("<JourneyMemoryPanel");
    expect(appSource).toMatch(/id="operational-memory-panel"[\s\S]{0,200}role="tabpanel"[\s\S]{0,400}<JourneyMemoryPanel/);
  });

  // CR393 removed the ⋯ menu's shortcut to the view (Navigator, 2026-12-20): the tab is the one way in.
  it("is reached by its tab, not by a ⋯ menu shortcut", () => {
    const menu = appSource.slice(appSource.indexOf("CR190: Chapters moved here"), appSource.indexOf("Reset agent context…"));
    expect(menu).not.toContain("View Journey Memory");
  });

  it("leads from a memory to its conversation by leaving the view for the Conversation", () => {
    const route = appSource.slice(appSource.indexOf("function openJourneyMemoryConversation"), appSource.indexOf("function focusComposer"));
    expect(route).toContain("showConversation();");
    expect(route).not.toContain("setJourneyMemoryOpen");
  });
});
