import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";
// @ts-expect-error Vitest runs in Node; production code has no Node dependency.
import { readFileSync } from "node:fs";
import { JourneyActivityList } from "../app/JourneyActivityList";
import { JourneyAgentStatusIndicator } from "../app/JourneyAgentStatusIndicator";
import type { JourneyActivityInput } from "../domain/journeyActivity";
import appSource from "../app/App.tsx?raw";

const css: string = readFileSync(new URL("../styles/presentation.css", import.meta.url), "utf8");
const owner = { journeyId: "a", threadId: "thread-child", generation: 1, mirrorConversationId: "mirror-conv-1" };
const row = (patch: Partial<JourneyActivityInput> = {}): JourneyActivityInput => ({ id: "a", name: "a", status: "idle", waitingCount: 0, pinned: false, ...patch });

function render(journey: JourneyActivityInput): string {
  return renderToStaticMarkup(
    <JourneyActivityList
      journeys={[journey]} selectedJourneyId="" relativeTimeNow={Date.parse("2026-12-06T12:00:00Z")}
      renderVisual={() => null} accentOf={() => "teal"}
      renderStatus={(item) => <JourneyAgentStatusIndicator journeyName={item.name} status={item.status} placement="sidebar" locus={item.inside ? "inside" : undefined} quietEnd={item.inside !== undefined} />}
      renderConversationStatus={() => null}
      onSelect={vi.fn()} onSelectConversation={vi.fn()} onOpenMenu={vi.fn()} onOpenConversationMenu={vi.fn()} expandedConversationJourneyIds={new Set<string>()} onToggleConversations={vi.fn()} renderConversations={() => null} emptyTitle="" emptyHint=""
    />,
  );
}
const conversation = (status: "working" | "finished" | "failed" | "interrupted" | "idle", extra = {}) => ({ journeyId: "a", threadId: "thread-child", title: "Release notes", status, ...extra });

describe("CR341: the motion goes where the work is", () => {
  it("draws the bar on the conversation's line, not on the Journey's row, when the work is in a conversation", () => {
    const html = render(row({ status: "working", inside: { ...owner, title: "Release notes" }, conversations: [conversation("working", { doing: "bash npm test" })] }));
    expect(html).not.toContain('class="journey-activity-progress"');
    expect(html).toContain("journey-activity-conversation-progress");
  });

  it("keeps the bar on the Journey's own row when the work is its own, and draws none on a conversation line that is not working", () => {
    const own = render(row({ status: "working", doing: "bash npm test", conversations: [conversation("idle")] }));
    expect(own).toContain('class="journey-activity-progress"');
    expect(own).not.toContain("journey-activity-conversation-progress");
  });

  it("gives a second conversation working beside the Journey's own work a bar of its own", () => {
    const html = render(row({ status: "working", doing: "bash npm test", conversations: [conversation("working")] }));
    expect(html).toContain('class="journey-activity-progress"');
    expect(html).toContain("journey-activity-conversation-progress");
  });

  it("quiets the Journey's working glyph while the conversation carries the motion, and keeps the bars' reduced-motion rule", () => {
    expect(css).toMatch(/\.journey-activity-row\.has-conversation-state \.journey-agent-status\.working::after,[\s\S]*?\{[^}]*animation: none/);
    expect(css).toMatch(/\.journey-activity-row\.has-conversation-state \.journey-agent-status\.working \.journey-agent-status-dot \{[^}]*animation: none/);
    expect(css).toMatch(/\.journey-activity-conversation-progress \{[^}]*animation: journey-activity-slide/);
    const reduced = css.slice(css.indexOf("@media (prefers-reduced-motion: reduce) {\n  .journey-activity-progress"));
    expect(reduced).toContain(".journey-activity-conversation-progress");
  });
});

describe("CR341: the end of a turn is on the conversation's line, not on the Journey's row", () => {
  const glyph = (status: "finished" | "failed" | "interrupted", quietEnd: boolean, locus?: "inside") =>
    renderToStaticMarkup(<JourneyAgentStatusIndicator journeyName="a" status={status} placement="sidebar" locus={locus} quietEnd={quietEnd} />);

  it("draws no end glyph on a row whose turn ended inside a conversation, and still says it in words", () => {
    for (const status of ["finished", "failed", "interrupted"] as const) {
      const html = glyph(status, true, "inside");
      expect(html).not.toContain("journey-agent-status-disc");
      expect(html).not.toContain("journey-agent-status-check");
      expect(html).not.toContain("journey-agent-status-cross");
      expect(html).not.toContain("journey-agent-status-bar");
      expect(html).toContain("journey-agent-status-ring");
    }
    expect(glyph("finished", true, "inside")).toContain('aria-label="a agent finished in a conversation"');
  });

  it("keeps the end glyph for a turn that is the Journey's own, and wherever the indicator is not asked to be quiet", () => {
    expect(glyph("finished", false)).toContain("journey-agent-status-check");
    expect(glyph("failed", false)).toContain("journey-agent-status-cross");
    expect(glyph("finished", false, "inside")).toContain("journey-agent-status-check");
  });

  it("asks the indicator to be quiet only in the Activity row, for a state that is inside a conversation", () => {
    expect(appSource).toContain("quietEnd={journey.inside !== undefined}");
    expect(appSource.match(/quietEnd=/g)).toHaveLength(1);
  });
});
