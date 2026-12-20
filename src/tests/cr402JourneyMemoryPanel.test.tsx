import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";
import { JourneyMemoryPanel } from "../app/JourneyMemoryPanel";
import type { JourneyMemory } from "../domain/journeyMemory";
import appSource from "../app/App.tsx?raw";
// @ts-expect-error Vitest runs in Node; production code has no Node dependency.
import { readFileSync } from "node:fs";

const cssSource: string = readFileSync(new URL("../styles/app.css", import.meta.url), "utf8");

// CR402 (RS040): an overview of what the Mirror keeps before any list of it.

const memory = (id: string, createdAt: string, memoryType = "decision", patch: Partial<JourneyMemory> = {}): JourneyMemory => ({
  id, memoryType, layer: "ego", title: `Title ${id}`, content: `Content ${id}`, persona: null, conversationId: null, createdAt, readinessState: null, ...patch,
});

const many = [
  ...Array.from({ length: 11 }, (_, index) => memory(`d${index}`, `2026-12-${String(18 - index).padStart(2, "0")}T10:00:00Z`)),
  memory("l1", "2026-11-20T10:00:00Z", "learning"),
  memory("c1", "2026-09-12T10:00:00Z", "commitment"),
];

function render(overrides: Partial<Parameters<typeof JourneyMemoryPanel>[0]> = {}): string {
  return renderToStaticMarkup(
    <JourneyMemoryPanel
      journeyName="Nautilus"
      status="ready"
      memories={many}
      conversationTargetOf={() => undefined}
      onOpenConversation={vi.fn()}
      onReload={vi.fn()}
      locale="en-US"
      {...overrides}
    />,
  );
}

describe("CR402 the summary band", () => {
  it("says how much is kept and since when, then draws one proportional segment per kind that is also its filter", () => {
    const html = render();
    expect(html).toContain("13 kept · since Sep 12, 2026");
    const bar = html.slice(html.indexOf('class="journey-memory-bar"'), html.indexOf("</div>", html.indexOf('class="journey-memory-bar"')));
    expect(bar.match(/<button/g)).toHaveLength(3);
    expect(bar).toContain("Commitments");
    expect(bar).toMatch(/Decisions[\s\S]*11/);
    expect(bar).toContain('style="flex-grow:11"');
    expect(bar).toContain('aria-pressed="false"');
  });

  it("draws the rhythm by week when there is more than one week to show, and not otherwise", () => {
    expect(render()).toContain('aria-label="Memories by week"');
    expect(render({ memories: [memory("a", "2026-12-18T10:00:00Z"), memory("b", "2026-12-17T10:00:00Z")] })).not.toContain("Memories by week");
  });
});

describe("CR402 the board", () => {
  it("lists titles only, one column per kind, and says how many more a long column has", () => {
    const html = render();
    expect(html.match(/class="journey-memory-column/g)).toHaveLength(3);
    expect(html).toContain("Title d0");
    expect(html).not.toContain("Content d0");
    expect(html).not.toContain("Title d8");
    expect(html).toMatch(/\+3 more/);
  });

  it("opens a kind in full, by month, with a way back to all of them", () => {
    const html = render({ initial: { focusKind: "decision" } });
    expect(html).toContain("Title d10");
    expect(html).toContain("December 2026");
    expect(html).not.toContain("Title l1");
    expect(html).toMatch(/Back to all kinds/);
    expect(html).toMatch(/class="journey-memory-segment[^"]*"[^>]*aria-pressed="true"/);
  });
});

describe("CR402 the detail beside", () => {
  it("shows nothing beside the board until a title is chosen", () => {
    expect(render()).not.toContain("journey-memory-detail");
  });

  it("shows the whole text with the date, the persona and the way to the conversation", () => {
    const long = memory("w", "2026-12-18T10:00:00Z", "decision", { persona: "coach", content: "A long sentence. ".repeat(40), conversationId: "mirror-1" });
    const html = render({
      memories: [long],
      initial: { selectedId: "w" },
      conversationTargetOf: () => ({ kind: "mirror_history", conversationId: "mirror-1" }),
    });
    expect(html).toContain('class="journey-memory-detail"');
    expect(html).toContain("A long sentence. ".repeat(40).trim());
    expect(html).toContain("Dec 18, 2026");
    expect(html).toContain("coach");
    expect(html).toContain("Open the conversation");
    expect(html).toContain("Close the detail");
    expect(html).toMatch(/class="journey-memory-title[^"]*"[^>]*aria-pressed="true"/);
  });
});

describe("CR402 new since the last visit", () => {
  it("counts what came after, marks those titles, and offers to show only them", () => {
    const html = render({ previousVisitAt: "2026-12-15T00:00:00Z" });
    expect(html).toContain("4 new since your last visit");
    expect(html.match(/journey-memory-title is-new/g)).toHaveLength(4);
    expect(html).toContain("Only the new");
    const only = render({ previousVisitAt: "2026-12-15T00:00:00Z", initial: { onlyNew: true } });
    expect(only).toContain("Title d0");
    expect(only).not.toContain("Title l1");
  });

  it("says and marks nothing on a first visit, or when nothing came after", () => {
    expect(render()).not.toContain("new since your last visit");
    expect(render({ previousVisitAt: "2027-01-01T00:00:00Z" })).not.toContain("new since your last visit");
  });
});

describe("CR402 the states that stay", () => {
  it("still says what it does while it reads, what failed and that nothing is kept", () => {
    expect(render({ status: "loading", memories: [] })).toContain("Reading what Mirror kept…");
    expect(render({ status: "failed", memories: [], error: "The host is not running." })).toMatch(/The host is not running\.[\s\S]*Try again/);
    expect(render({ memories: [] })).toContain("Mirror has kept nothing from this Journey yet.");
  });
});

describe("CR402 how it is drawn and wired", () => {
  it("draws the board in columns that fold to one kind at a time in the compact layout", () => {
    expect(cssSource).toMatch(/\.journey-memory-board \{[^}]*display: grid;/);
    expect(cssSource).toMatch(/data-application-layout="compact"\] \.journey-memory-board/);
  });

  it("remembers the visit when the view is shown, and gives the panel the visit before it", () => {
    expect(appSource).toContain("previousVisitAt={memoryVisitBaseline");
    expect(appSource).toContain("memoryVisitedAt: new Date().toISOString()");
  });
});
