import { describe, expect, it } from "vitest";
import appSource from "../app/App.tsx?raw";
import { followConversationEnd } from "../app/conversationEndPin";

// A conversation that grows after the app scrolled to its end, by the second read of its history, a summary
// that unfolds or an answer laid out late, was left short of the end by exactly what grew (Rodrigo,
// 2026-12-04). While the view follows the end, the end is kept in view when the content changes size.
class FakeResizeObserver {
  static last: FakeResizeObserver | undefined;
  observed: unknown[] = [];
  disconnected = false;
  constructor(readonly callback: () => void) { FakeResizeObserver.last = this; }
  observe(target: unknown) { this.observed.push(target); }
  disconnect() { this.disconnected = true; }
}
class FakeMutationObserver {
  static last: FakeMutationObserver | undefined;
  disconnected = false;
  constructor(readonly callback: () => void) { FakeMutationObserver.last = this; }
  observe() {}
  disconnect() { this.disconnected = true; }
}

function stream() {
  return { scrollTop: 0, scrollHeight: 4000, clientHeight: 800, children: [{ id: "a" }, { id: "b" }] as unknown[] };
}
const observers = { ResizeObserver: FakeResizeObserver, MutationObserver: FakeMutationObserver };

describe("the end of a conversation stays in view while the view follows it", () => {
  it("watches every block of the conversation for a change of size", () => {
    const view = stream();
    followConversationEnd(view, () => true, observers);
    expect(FakeResizeObserver.last?.observed).toEqual(view.children);
  });

  it("brings the end back into view when the content grows", () => {
    const view = stream();
    followConversationEnd(view, () => true, observers);
    view.scrollTop = 3200;
    view.scrollHeight = 5500;
    FakeResizeObserver.last?.callback();
    expect(view.scrollTop).toBe(5500);
  });

  it("leaves the reader where they are when they are not following the end", () => {
    const view = stream();
    followConversationEnd(view, () => false, observers);
    view.scrollTop = 1200;
    view.scrollHeight = 5500;
    FakeResizeObserver.last?.callback();
    expect(view.scrollTop).toBe(1200);
  });

  it("watches the blocks added later too", () => {
    const view = stream();
    followConversationEnd(view, () => true, observers);
    view.children = [...view.children, { id: "c" }];
    FakeMutationObserver.last?.callback();
    expect(FakeResizeObserver.last?.observed).toContainEqual({ id: "c" });
  });

  it("stops watching when it is let go", () => {
    const view = stream();
    const stop = followConversationEnd(view, () => true, observers);
    stop();
    expect(FakeResizeObserver.last?.disconnected).toBe(true);
    expect(FakeMutationObserver.last?.disconnected).toBe(true);
  });

  it("does nothing where the system offers no observer", () => {
    const view = stream();
    expect(() => followConversationEnd(view, () => true, {})()).not.toThrow();
  });
});

describe("the conversation's following, as App wires it", () => {
  it("keeps the end in view while it follows, for the conversation's whole life", () => {
    expect(appSource).toContain("followConversationEnd(chatStreamElement, () => chatAutoFollowRef.current)");
    expect(appSource).toContain("ref={attachChatStream}");
  });

  it("tells a scroll toward the end from the person going up", () => {
    expect(appSource).toContain("previousScrollTop: chatLastScrollTopRef.current");
  });

  it("arrives at the end of a Journey's conversation at once", () => {
    expect(appSource).toContain("chatArrivingRef.current = true;");
    expect(appSource).toContain("conversationFollowBehavior({ arriving: chatArrivingRef.current, streaming: isStreaming })");
  });
});
