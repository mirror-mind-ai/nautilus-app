// The one place that moves the conversation to its end (CR376). The turn, the arrival at a Journey and the
// person's request to go back to the latest turn all go through it, and so does whatever changes size while
// the view follows the end: the second read of the history, a summary that unfolds, an answer laid out late
// (Rodrigo, 2026-12-04), the composer growing under the conversation.
//
// It never moves the view from inside an observer. A ResizeObserver runs in the middle of the browser's
// rendering step, after layout; a scroll position written there left WKWebView drawing tiles for a place
// the view no longer was, so the conversation went blank until the person scrolled. Observers only ask; the
// write happens once, on the next frame, before that frame is laid out.

/** The part of the conversation's scroller this needs. */
export type ConversationScroller = {
  scrollTop: number;
  readonly scrollHeight: number;
  readonly clientHeight: number;
  readonly children: ArrayLike<unknown>;
  scrollTo(options: { top: number; behavior: ScrollBehavior }): void;
};

type ScrollerMetrics = { scrollTop: number; scrollHeight: number; clientHeight: number };

export type ConversationScrollTraceEntry =
  | { kind: "write"; source: "follow" | "reveal"; before: ScrollerMetrics; scrollTop: number; following: boolean }
  | { kind: "scroll"; metrics: ScrollerMetrics; own: boolean; followingBefore: boolean; followingAfter: boolean };

type ConversationEndFollowerOptions = {
  ResizeObserver?: new (callback: () => void) => { observe(target: never): void; disconnect(): void };
  MutationObserver?: new (callback: () => void) => { observe(target: never, options: MutationObserverInit): void; disconnect(): void };
  requestFrame?: (callback: () => void) => number;
  cancelFrame?: (id: number) => void;
  setTimer?: (callback: () => void, ms: number) => number;
  clearTimer?: (id: number) => void;
  trace?: (entry: ConversationScrollTraceEntry) => void;
};

export type ConversationEndFollower = {
  /** Brings the end into view on the next frame, if the view follows it then. Many asks in a frame are one write. */
  follow(): void;
  /** The person asked for the end: the way is shown smoothly, and the instant writes wait until it arrives. */
  reveal(): void;
  /** Whether a scroll event at this position is the app's own, so it is not read as the person leaving the end. */
  isOwnScroll(scrollTop: number): boolean;
  stop(): void;
};

// A smooth scroll that has not arrived by then was interrupted; the instant writes take over.
const REVEAL_DEADLINE_MS = 1500;

export const CONVERSATION_SCROLL_TRACE_KEY = "mirror-desktop:conversation-scroll-trace";

/** The dev app's trace of the conversation's scroll, on only when its storage asks for it. */
export function conversationScrollTracer(
  storage: Pick<Storage, "getItem"> | undefined,
): ((entry: ConversationScrollTraceEntry) => void) | undefined {
  try {
    if (storage?.getItem(CONVERSATION_SCROLL_TRACE_KEY) !== "1") return undefined;
  } catch {
    return undefined;
  }
  return (entry) => console.debug("[conversation-scroll]", entry);
}

export function createConversationEndFollower(
  scroller: ConversationScroller,
  isFollowing: () => boolean,
  options: ConversationEndFollowerOptions = globalThis as ConversationEndFollowerOptions,
): ConversationEndFollower {
  const {
    ResizeObserver: Resize,
    MutationObserver: Mutation,
    requestFrame = (callback) => requestAnimationFrame(callback),
    cancelFrame = (id) => cancelAnimationFrame(id),
    setTimer = (callback, ms) => window.setTimeout(callback, ms),
    clearTimer = (id) => window.clearTimeout(id),
    trace,
  } = options;

  let frame: number | undefined;
  let written: number | undefined;
  let reveal: { lastTop: number; deadline: number } | undefined;

  const metrics = (): ScrollerMetrics => ({
    scrollTop: scroller.scrollTop,
    scrollHeight: scroller.scrollHeight,
    clientHeight: scroller.clientHeight,
  });
  const endTop = () => Math.max(0, scroller.scrollHeight - scroller.clientHeight);

  const endReveal = () => {
    if (!reveal) return;
    clearTimer(reveal.deadline);
    reveal = undefined;
  };

  const write = () => {
    frame = undefined;
    const following = isFollowing();
    if (!following || reveal) return;
    const before = metrics();
    scroller.scrollTop = endTop();
    written = scroller.scrollTop;
    trace?.({ kind: "write", source: "follow", before, scrollTop: written, following });
  };

  const follow = () => {
    if (frame === undefined) frame = requestFrame(write);
  };

  const watched = new Set<unknown>();
  const resize = Resize ? new Resize(follow) : undefined;
  const watchBlocks = () => {
    if (!resize) return;
    for (const block of Array.from(scroller.children)) {
      if (watched.has(block)) continue;
      watched.add(block);
      resize.observe(block as never);
    }
  };
  // The scroller itself too: when the composer grows, the conversation gets shorter and its end slides under it.
  resize?.observe(scroller as never);
  watchBlocks();
  const mutation = resize && Mutation ? new Mutation(watchBlocks) : undefined;
  mutation?.observe(scroller as never, { childList: true });

  return {
    follow,
    reveal() {
      endReveal();
      const before = metrics();
      const top = endTop();
      reveal = { lastTop: before.scrollTop, deadline: setTimer(() => { reveal = undefined; follow(); }, REVEAL_DEADLINE_MS) };
      scroller.scrollTo({ top, behavior: "smooth" });
      trace?.({ kind: "write", source: "reveal", before, scrollTop: top, following: isFollowing() });
    },
    isOwnScroll(scrollTop) {
      if (reveal) {
        if (scrollTop < reveal.lastTop) {
          // The person went up on the way: the view is theirs.
          endReveal();
          return false;
        }
        reveal.lastTop = scrollTop;
        if (scrollTop >= endTop() - 1) {
          endReveal();
          follow();
        }
        return true;
      }
      if (written === undefined || Math.abs(scrollTop - written) > 1) return false;
      written = undefined;
      return true;
    },
    stop() {
      if (frame !== undefined) cancelFrame(frame);
      frame = undefined;
      endReveal();
      resize?.disconnect();
      mutation?.disconnect();
    },
  };
}
