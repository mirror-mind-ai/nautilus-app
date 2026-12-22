import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";
import { JourneyMemoryPanel } from "../app/JourneyMemoryPanel";
import type { JourneyMemory } from "../domain/journeyMemory";
import appSource from "../app/App.tsx?raw";
import hostSource from "../../mirror-host/host.mjs?raw";
import mainSource from "../../src-tauri/src/main.rs?raw";

// What Mirror kept from the Journey, read on request, leading to the conversation each memory came
// from. It began as "View Journey Memory…" in the ⋯ menu beside the avatar (CR190 era) and is now the
// Memory view (CR394); the menu item is gone (CR393).

const memory = (id: string, patch: Partial<JourneyMemory> = {}): JourneyMemory => ({
  id, memoryType: "decision", layer: "ego", title: `Title ${id}`, content: `Content ${id}`, persona: null, conversationId: null,
  createdAt: "2026-11-20T10:00:00Z", readinessState: null, ...patch,
});

function render(overrides: Partial<Parameters<typeof JourneyMemoryPanel>[0]> = {}): string {
  return renderToStaticMarkup(
    <JourneyMemoryPanel
      journeyName="Nautilus"
      status="ready"
      memories={[]}
      conversationTargetOf={() => undefined}
      onOpenConversation={vi.fn()}
      onReload={vi.fn()}
      locale="en-US"
      {...overrides}
    />,
  );
}

describe("the Journey memory panel, drawn", () => {
  it("names the Journey, counts what was kept, and puts it by kind, one column each, in the order a person acts on them", () => {
    const html = render({ memories: [memory("c-1", { memoryType: "commitment", persona: "coach" }), memory("d-1"), memory("p-1", { memoryType: "pattern" })] });
    expect(html).toContain('aria-label="Memory of Nautilus"');
    expect(html).toContain('aria-label="1 commitment · 1 decision · 1 other"');
    expect(html).toMatch(/Commitments[\s\S]*Title c-1[\s\S]*Decisions[\s\S]*Title d-1[\s\S]*Other memories[\s\S]*Title p-1/);
    // The date, the persona and the kind of an unusual one are in the detail of a chosen memory (CR402).
    expect(html).not.toContain("coach");
    const chosen = render({ memories: [memory("c-1", { memoryType: "commitment", persona: "coach" }), memory("p-1", { memoryType: "pattern" })], initial: { selectedId: "p-1" } });
    expect(chosen).toContain("Nov 20, 2026");
    expect(chosen).toContain('<p class="journey-memory-detail-kind">pattern</p>');
    expect(render({ memories: [memory("c-1", { memoryType: "commitment", persona: "coach" })], initial: { selectedId: "c-1" } })).toContain('<span class="journey-memory-tag">coach</span>');
    expect(render()).toContain("These are the memories Mirror hands to the agent");
  });

  it("offers the conversation only when the app knows where it is, in the detail of the memory", () => {
    const known = memory("l-1", { conversationId: "mirror-1" });
    const target = (item: JourneyMemory) => (item.conversationId ? { kind: "mirror_history" as const, conversationId: item.conversationId } : undefined);
    expect(render({ memories: [known], conversationTargetOf: target, initial: { selectedId: "l-1" } }).match(/Open the conversation/g)).toHaveLength(1);
    expect(render({ memories: [memory("s-1")], conversationTargetOf: target, initial: { selectedId: "s-1" } })).not.toContain("Open the conversation");
    expect(render({ memories: [known], conversationTargetOf: target })).not.toContain("Open the conversation");
  });

  it("says what it is doing while it reads, what went wrong, and when there is nothing yet", () => {
    expect(render({ status: "loading" })).toContain("Reading what Mirror kept…");
    expect(render({ status: "failed", error: "The host is not running." })).toMatch(/Could not be read[\s\S]*The host is not running\.[\s\S]*Try again/);
    expect(render({ status: "ready" })).toContain("Mirror has kept nothing from this Journey yet.");
    expect(render({ status: "ready", memories: [memory("a")], truncated: true })).toContain("The newest are shown; the counts above include the rest.");
  });
});

describe("how the app is wired to it", () => {
  // CR394 kept a ⋯ menu shortcut to the Journey Memory view; CR393 removed it for good (Navigator,
  // 2026-12-20). The tab is the one way in, so Chapters is followed directly by the separator.
  it("no longer offers View Journey Memory… in the ⋯ menu", () => {
    const menu = appSource.slice(appSource.indexOf("CR190: Chapters moved here"), appSource.indexOf("Reset agent context…"));
    expect(menu).not.toContain("View Journey Memory…");
    expect(menu).toMatch(/Chapters…[\s\S]*<div className="journey-menu-separator" role="separator" \/>/);
  });

  it("reads only while the view is shown, draws the panel in its own view, and leads to the conversation of origin", () => {
    expect(appSource).toContain("if (!runtimeBindingReady || !selectedJourney || !registryLoaded || !memorySurfaceSelected) return;");
    expect(appSource).toContain("void readJourneyMemories(journeyId)");
    expect(appSource).toMatch(/\{memorySurfaceSelected \? \(\s*<section id="operational-memory-panel"[\s\S]{0,200}<JourneyMemoryPanel/);
    expect(appSource).toContain("conversationTargetOf={(memory) => memoryConversationTarget(");
    expect(appSource).toContain('journeyThreadState.kind === "ready" ? journeyThreadState.thread.generations.map((generation) => generation.mirrorConversationId) : [],');
    const route = appSource.slice(appSource.indexOf("function openJourneyMemoryConversation"), appSource.indexOf("function focusComposer"));
    expect(route).toContain('{ type: "select_desktop", journeyId: selectedJourney, conversationId: target.conversationId }');
    expect(route).toContain('{ type: "select_mirror", journeyId: selectedJourney, conversationId: target.conversationId }');
    expect(route).toContain('{ type: "select_root", journeyId: selectedJourney }');
  });

  it("reads through the host, read-only, from the home's own table; the native command checks the Journey id first", () => {
    expect(hostSource).toContain("listJourneyMemories: (d, p) => listJourneyMemories(p.dbPath, p.request),");
    const read = hostSource.slice(hostSource.indexOf("export function listJourneyMemories"), hostSource.indexOf("const REFUSALS = ["));
    expect(read).toContain('new DatabaseSync(dbPath, { readOnly: true })');
    expect(read).toContain("FROM memories WHERE journey = ? ORDER BY created_at DESC LIMIT ?");
    expect(read).not.toMatch(/INSERT|UPDATE|DELETE/);
    expect(mainSource).toContain("journey_memory::list_journey_memories,");
  });
});

// CV-015.DS-003.US-2: a memory born at a persona's desk shows the persona by its name, and opens its place.
describe("a memory from a persona's desk", () => {
  const born = memory("p-9", { persona: "strategist", conversationId: "c-now" });

  it("reads the persona by the name the Mirror knows it by, and by its id when it does not", () => {
    const named = render({ memories: [born], initial: { selectedId: "p-9" }, personaLabelOf: (id) => (id === "strategist" ? "Strategist" : id) });
    expect(named).toContain('<span class="journey-memory-tag">Strategist</span>');
    expect(render({ memories: [born], initial: { selectedId: "p-9" } })).toContain('<span class="journey-memory-tag">strategist</span>');
  });

  it("offers the way back when the memory leads to the persona's place", () => {
    const html = render({ memories: [born], initial: { selectedId: "p-9" }, conversationTargetOf: () => ({ kind: "persona_conversation", personaId: "strategist" }) });
    expect(html).toContain("Open the conversation");
  });
});
