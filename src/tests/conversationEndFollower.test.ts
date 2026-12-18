import { describe, expect, it } from "vitest";
import appSource from "../app/App.tsx?raw";
import {
  CONVERSATION_SCROLL_TRACE_KEY,
  conversationScrollTracer,
  createConversationEndFollower,
  type ConversationScrollTraceEntry,
} from "../app/conversationEndFollower";

// CR376: since alpha.42, on macOS, the conversation was left undrawn while a turn ran or finished, and a
// turn just sent stayed under the composer. The end pin wrote the scroll position inside a ResizeObserver
// callback, in the middle of the browser's rendering step, beside a smooth scroll on settlement. One
// writer now moves the view to the end: observers only ask, and the write happens on the next frame.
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

// A scroller that clamps its position as a browser does.
function stream() {
  let top = 0;
  const view = {
    scrollHeight: 4000,
    clientHeight: 800,
    children: [{ id: "a" }, { id: "b" }] as unknown[],
    smoothTargets: [] as number[],
    get scrollTop() { return top; },
    set scrollTop(value: number) { top = Math.max(0, Math.min(value, view.scrollHeight - view.clientHeight)); },
    scrollTo(options: { top: number; behavior: ScrollBehavior }) {
      if (options.behavior === "smooth") view.smoothTargets.push(options.top);
      else view.scrollTop = options.top;
    },
  };
  return view;
}

function environment() {
  const frames = new Map<number, () => void>();
  const timers = new Map<number, () => void>();
  let next = 1;
  const trace: ConversationScrollTraceEntry[] = [];
  return {
    trace,
    pendingFrames: () => frames.size,
    runFrames() {
      const due = [...frames.values()];
      frames.clear();
      due.forEach((callback) => callback());
    },
    runTimers() {
      const due = [...timers.values()];
      timers.clear();
      due.forEach((callback) => callback());
    },
    options: {
      ResizeObserver: FakeResizeObserver,
      MutationObserver: FakeMutationObserver,
      requestFrame: (callback: () => void) => { const id = next++; frames.set(id, callback); return id; },
      cancelFrame: (id: number) => { frames.delete(id); },
      setTimer: (callback: () => void) => { const id = next++; timers.set(id, callback); return id; },
      clearTimer: (id: number) => { timers.delete(id); },
      trace: (entry: ConversationScrollTraceEntry) => { trace.push(entry); },
    },
  };
}

describe("the end of a conversation is written once, on the next frame", () => {
  it("never moves the view from inside an observer", () => {
    const view = stream();
    const env = environment();
    createConversationEndFollower(view, () => true, env.options);
    view.scrollHeight = 5500;
    FakeResizeObserver.last?.callback();
    expect(view.scrollTop).toBe(0);
    env.runFrames();
    expect(view.scrollTop).toBe(4700);
  });

  it("writes once for every block that changed in the same frame", () => {
    const view = stream();
    const env = environment();
    createConversationEndFollower(view, () => true, env.options);
    FakeResizeObserver.last?.callback();
    FakeResizeObserver.last?.callback();
    FakeResizeObserver.last?.callback();
    expect(env.pendingFrames()).toBe(1);
    env.runFrames();
    expect(env.trace.filter((entry) => entry.kind === "write")).toHaveLength(1);
  });

  it("moves the view to the end when asked by the turn, at once", () => {
    const view = stream();
    const env = environment();
    const follower = createConversationEndFollower(view, () => true, env.options);
    follower.follow();
    env.runFrames();
    expect(view.scrollTop).toBe(3200);
    expect(view.smoothTargets).toEqual([]);
  });

  it("leaves the reader where they are when they are not following the end", () => {
    const view = stream();
    const env = environment();
    let following = true;
    const follower = createConversationEndFollower(view, () => following, env.options);
    view.scrollTop = 1200;
    follower.follow();
    following = false;
    env.runFrames();
    expect(view.scrollTop).toBe(1200);
  });

  it("watches the scroller itself, so a composer that grows keeps the end in view", () => {
    const view = stream();
    createConversationEndFollower(view, () => true, environment().options);
    expect(FakeResizeObserver.last?.observed).toEqual([view, ...view.children]);
  });

  it("watches the blocks added later too", () => {
    const view = stream();
    createConversationEndFollower(view, () => true, environment().options);
    view.children = [...view.children, { id: "c" }];
    FakeMutationObserver.last?.callback();
    expect(FakeResizeObserver.last?.observed).toContainEqual({ id: "c" });
  });

  it("stops watching, and forgets a pending write, when it is let go", () => {
    const view = stream();
    const env = environment();
    const follower = createConversationEndFollower(view, () => true, env.options);
    follower.follow();
    follower.stop();
    expect(env.pendingFrames()).toBe(0);
    expect(FakeResizeObserver.last?.disconnected).toBe(true);
    expect(FakeMutationObserver.last?.disconnected).toBe(true);
  });

  it("does nothing where the system offers no observer", () => {
    const view = stream();
    expect(() => createConversationEndFollower(view, () => true, {}).stop()).not.toThrow();
  });
});

describe("the app's own scroll is told from the person's", () => {
  it("recognises the scroll its write caused, once", () => {
    const view = stream();
    const env = environment();
    const follower = createConversationEndFollower(view, () => true, env.options);
    follower.follow();
    env.runFrames();
    expect(follower.isOwnScroll(view.scrollTop)).toBe(true);
    expect(follower.isOwnScroll(view.scrollTop)).toBe(false);
  });

  it("does not take a scroll elsewhere for its own", () => {
    const view = stream();
    const env = environment();
    const follower = createConversationEndFollower(view, () => true, env.options);
    follower.follow();
    env.runFrames();
    expect(follower.isOwnScroll(view.scrollTop - 200)).toBe(false);
  });
});

describe("the person asking for the end", () => {
  it("is shown the way smoothly, and the instant writes wait until it arrives", () => {
    const view = stream();
    const env = environment();
    const follower = createConversationEndFollower(view, () => true, env.options);
    view.scrollTop = 1000;
    follower.reveal();
    expect(view.smoothTargets).toEqual([3200]);
    follower.follow();
    env.runFrames();
    expect(view.scrollTop).toBe(1000);
    view.scrollTop = 3200;
    expect(follower.isOwnScroll(3200)).toBe(true);
    follower.follow();
    env.runFrames();
    expect(env.trace.filter((entry) => entry.kind === "write" && entry.source === "follow")).toHaveLength(1);
  });

  it("gives the view back to the person who goes up on the way", () => {
    const view = stream();
    const env = environment();
    const follower = createConversationEndFollower(view, () => true, env.options);
    view.scrollTop = 1000;
    follower.reveal();
    expect(follower.isOwnScroll(1400)).toBe(true);
    expect(follower.isOwnScroll(900)).toBe(false);
    follower.follow();
    env.runFrames();
    expect(view.scrollTop).toBe(3200);
  });

  it("lets the writes go again if the smooth scroll never arrives", () => {
    const view = stream();
    const env = environment();
    const follower = createConversationEndFollower(view, () => true, env.options);
    view.scrollTop = 1000;
    follower.reveal();
    env.runTimers();
    follower.follow();
    env.runFrames();
    expect(view.scrollTop).toBe(3200);
  });
});

describe("the trace of the conversation's scroll", () => {
  it("is off unless the dev app's storage asks for it", () => {
    const storage = (value: string | null) => ({ getItem: (key: string) => (key === CONVERSATION_SCROLL_TRACE_KEY ? value : null) });
    expect(conversationScrollTracer(storage(null))).toBeUndefined();
    expect(conversationScrollTracer(storage("1"))).toBeTypeOf("function");
  });

  it("records who wrote, where, and whether the view followed", () => {
    const view = stream();
    const env = environment();
    const follower = createConversationEndFollower(view, () => true, env.options);
    follower.follow();
    env.runFrames();
    expect(env.trace).toContainEqual({
      kind: "write",
      source: "follow",
      before: { scrollTop: 0, scrollHeight: 4000, clientHeight: 800 },
      scrollTop: 3200,
      following: true,
    });
  });
});

describe("the conversation's following, as App wires it", () => {
  it("goes through the one writer for the turn, the arrival and the person's request", () => {
    expect(appSource).toContain("createConversationEndFollower(chatStreamElement, () => chatAutoFollowRef.current");
    expect(appSource).toContain("chatEndFollowerRef.current?.follow()");
    expect(appSource).toContain("chatEndFollowerRef.current?.reveal()");
    expect(appSource).not.toContain("scrollIntoView({ block: \"end\"");
  });

  it("does not read the app's own scroll as the person leaving the end", () => {
    expect(appSource).toContain("const ownScroll = chatEndFollowerRef.current?.isOwnScroll(container.scrollTop);");
    expect(appSource).toContain("previousScrollTop: chatLastScrollTopRef.current, ownScroll }");
  });

  it("tells a scroll toward the end from the person going up", () => {
    expect(appSource).toContain("previousScrollTop: chatLastScrollTopRef.current");
  });
});
