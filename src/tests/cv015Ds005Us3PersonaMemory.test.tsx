import { describe, expect, it } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import { PersonaMemoryView } from "../app/PersonaMemoryView";
import { personaMemoryTarget, sanitizePersonaMemoryRead, type PersonaMemory } from "../domain/journeyMemory";

// @ts-expect-error Vitest runs in Node; production code has no Node dependency.
const read = (path: string) => require("node:fs").readFileSync(new URL(path, import.meta.url), "utf8") as string;
const appSource = read("../app/App.tsx");
const storageSource = read("../app/journeyMemoryStorage.ts");

const memory = (id: string, over: Partial<PersonaMemory> = {}): PersonaMemory => ({
  id, memoryType: "decision", layer: "ego", title: `Title ${id}`, content: `Content ${id}`, persona: "strategist",
  journeyId: "maestro", conversationId: `mirror-${id}`, createdAt: "2026-12-20T10:00:00Z", readinessState: "observed", ...over,
});

const own = { personaId: "strategist", rootMirrorConversationIds: ["mirror-root"], conversations: [{ conversationId: "desktop-conversation-strategist-2", mirrorConversationIds: ["mirror-second"] }] };

describe("CV-015.DS-005.US-3: what Mirror learned with a persona", () => {
  it("keeps the persona's own memories with their Journey, and leaves another id out", () => {
    const parsed = sanitizePersonaMemoryRead("strategist", {
      personaId: "strategist",
      truncated: true,
      memories: [memory("1"), memory("2", { journeyId: null }), memory("3", { persona: "engineer" }), { id: "4" }],
    });
    expect(parsed?.memories.map((item) => [item.id, item.journeyId])).toEqual([["1", "maestro"], ["2", null]]);
    expect(parsed?.truncated).toBe(true);
    expect(sanitizePersonaMemoryRead("strategist", { personaId: "coach", memories: [] })).toBeUndefined();
  });

  it("leads a memory to the persona's own conversation, else to the Journey's conversation it came from", () => {
    expect(personaMemoryTarget(memory("a", { conversationId: "mirror-root" }), own)).toEqual({ kind: "persona_conversation", personaId: "strategist" });
    expect(personaMemoryTarget(memory("b", { conversationId: "mirror-second" }), own))
      .toEqual({ kind: "persona_conversation", personaId: "strategist", conversationId: "desktop-conversation-strategist-2" });
    expect(personaMemoryTarget(memory("c"), own)).toEqual({ kind: "journey_conversation", journeyId: "maestro", mirrorConversationId: "mirror-c" });
    expect(personaMemoryTarget(memory("d", { journeyId: null }), own)).toBeUndefined();
    expect(personaMemoryTarget(memory("e", { conversationId: null }), own)).toBeUndefined();
  });

  it("draws the persona's memories as a Journey's are, each with its Journey and those from its desk marked", () => {
    const markup = renderToStaticMarkup(
      <PersonaMemoryView
        personaName="Strategist"
        status="ready"
        memories={[memory("a", { conversationId: "mirror-root", journeyId: null }), memory("c")]}
        truncated={false}
        own={own}
        journeyNameOf={(id) => (id === "maestro" ? "Maestro" : id)}
        onOpenConversation={() => undefined}
        onReload={() => undefined}
        initial={{ selectedId: "a" }}
      />,
    );
    expect(markup).toContain('id="operational-memory-panel"');
    expect(markup).toContain('role="tabpanel"');
    expect(markup).toContain("What Mirror learned with Strategist, in any Journey.");
    expect(markup).toContain('aria-label="Reload the memory"');
    expect(markup).toContain("No Journey");
    expect(markup).toContain("At the desk");
    expect(markup).toContain("Open the conversation");
    expect(markup).not.toContain("Coming soon");
    const other = renderToStaticMarkup(
      <PersonaMemoryView personaName="Strategist" status="ready" memories={[memory("c")]} truncated={false} own={own}
        journeyNameOf={(id) => (id === "maestro" ? "Maestro" : id)} onOpenConversation={() => undefined} onReload={() => undefined} initial={{ selectedId: "c" }} />,
    );
    expect(other).toContain(">Maestro<");
    expect(other).not.toContain("At the desk</span>");
  });

  it("says when nothing has been learned yet, in the Journey's words for how Mirror learns", () => {
    const markup = renderToStaticMarkup(
      <PersonaMemoryView personaName="Writer" status="ready" memories={[]} truncated={false} own={{ personaId: "writer", rootMirrorConversationIds: [], conversations: [] }}
        journeyNameOf={(id) => id} onOpenConversation={() => undefined} onReload={() => undefined} />,
    );
    expect(markup).toContain("Nothing learned with Writer yet. Mirror learns from conversations after they rest.");
    expect(markup).not.toContain("Mirror has kept nothing from this Journey yet");
  });

  it("reads through its own command, never the Journey's, and only in the persona's Memory", () => {
    expect(storageSource).toContain('invoke<unknown>("list_persona_memories", { personaId })');
    expect(appSource).toContain('if (!runtimeBindingReady || !selectedPersonaId || personaSurface !== "memory") return;');
    expect(appSource).toContain("readPersonaMemories(personaId)");
    expect(appSource).toMatch(/const memorySurfaceSelected = !selectedPersonaId && /);
  });
});
