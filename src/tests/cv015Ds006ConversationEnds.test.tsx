import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";
import { FocusedConversationSidebar } from "../app/FocusedConversationSidebar";
import appSource from "../app/App.tsx?raw";
// @ts-expect-error Vitest runs in Node; production code has no Node dependency.
import { readFileSync } from "node:fs";
import { deriveConversationEnds } from "../app/conversationWorkIndicator";
import type { JourneyActivityConversationLine } from "../domain/journeyActivity";
import type { ConversationCatalogEntry } from "../domain/conversationSpaces";

const css: string = readFileSync(new URL("../styles/app.css", import.meta.url), "utf8");

// CV-015.DS-006: with an Activity row open, its conversations are listed in full, and the list marked only work in
// motion (CR143), so a conversation that ended with an answer waiting, a failure or an interruption left Need you
// with nothing saying why (the Navigator, 2026-12-23). The list now marks those ends, as the closed lines do.

const line = (threadId: string, status: JourneyActivityConversationLine["status"], answerSeen?: boolean): JourneyActivityConversationLine => ({
  journeyId: "persona--strategist", threadId, status, ...(answerSeen === undefined ? {} : { answerSeen }),
});

describe("which conversations ended with something for the person", () => {
  it("names an answer not opened, a failure and an interruption, by thread", () => {
    const ends = deriveConversationEnds([line("a", "finished", false), line("b", "failed"), line("c", "interrupted")]);
    expect([...ends.entries()]).toEqual([["a", "finished"], ["b", "failed"], ["c", "interrupted"]]);
  });

  it("leaves out work in motion, rest, and an answer already opened", () => {
    expect(deriveConversationEnds([line("a", "working"), line("b", "finishing"), line("c", "idle"), line("d", "finished", true)]).size).toBe(0);
  });
});

const entries: ConversationCatalogEntry[] = [
  { kind: "desktop_conversation", conversationId: "c1", threadId: "a", title: "Conversation 2", messageCount: 2, updatedAt: "2026-12-23T10:00:00Z" } as never,
  { kind: "desktop_conversation", conversationId: "c2", threadId: "b", title: "Conversation 3", messageCount: 2, updatedAt: "2026-12-23T10:00:00Z" } as never,
  { kind: "desktop_conversation", conversationId: "c3", threadId: "c", title: "Conversation 4", messageCount: 2, updatedAt: "2026-12-23T10:00:00Z" } as never,
];

function render(ended: ReadonlyMap<string, "finished" | "failed" | "interrupted">, work?: ReadonlyMap<string, "working" | "finishing">) {
  return renderToStaticMarkup(<FocusedConversationSidebar
    journeyId="persona--strategist" journeyName="Strategist" selected={undefined} entries={entries} status="ready"
    {...(work ? { work } : {})} ended={ended} hiddenConversations={{}}
    onHideConversation={vi.fn()} onRevealConversation={vi.fn()} onRevealAllConversations={vi.fn()} onHideEveryOtherConversation={vi.fn()}
    hideMirrorHistory={false} onToggleMirrorHistoryFilter={vi.fn()} onCreateConversation={vi.fn()} onSelectEntry={vi.fn()}
    onContinueMirror={vi.fn()} onOpenMirrorTerminal={vi.fn()} onRenameConversation={vi.fn()} onDeleteDesktop={vi.fn()}
  />);
}

describe("the full list marks how a conversation ended", () => {
  it("says Ready, Failed and Interrupted in words, on the entry", () => {
    const html = render(new Map([["a", "finished"], ["b", "failed"], ["c", "interrupted"]]));
    expect(html).toContain('<span class="focused-conversation-work finished" role="status">Ready</span>');
    expect(html).toContain('<span class="focused-conversation-work failed" role="status">Failed</span>');
    expect(html).toContain('<span class="focused-conversation-work interrupted" role="status">Interrupted</span>');
  });

  it("marks nothing when nothing ended, and keeps work in motion as it was", () => {
    expect(render(new Map())).not.toContain("focused-conversation-work");
    const html = render(new Map([["a", "finished"]]), new Map([["a", "working"]]));
    expect(html).toContain('focused-conversation-work working" role="status">Working');
    expect(html).not.toContain(">Ready<");
  });

  it("is styled, and the app gives the list the ends of its own subject", () => {
    expect(css).toMatch(/\.focused-conversation-work\.finished \{/);
    expect(css).toMatch(/\.focused-conversation-work\.failed \{/);
    expect(css).toMatch(/\.focused-conversation-work\.interrupted \{/);
    expect(appSource).toContain("ended={conversationEndsOf(journey)}");
  });
});
