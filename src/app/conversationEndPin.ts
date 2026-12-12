// While the view follows the end of a conversation, the end stays in view when the content changes size.
// The follow effect in App scrolls when React gives it new messages; a conversation also grows without
// that: the second read of its history, a summary that unfolds, an answer laid out late. Each of those left
// the view short of the end by what grew (Rodrigo, 2026-12-04). Whatever changes a block's size is seen here.

/** The part of the conversation's scroller this needs. */
export type ConversationScroller = {
  scrollTop: number;
  readonly scrollHeight: number;
  readonly children: ArrayLike<unknown>;
};

type ObserverConstructors = {
  ResizeObserver?: new (callback: () => void) => { observe(target: never): void; disconnect(): void };
  MutationObserver?: new (callback: () => void) => { observe(target: never, options: MutationObserverInit): void; disconnect(): void };
};

/**
 * Watches every block of the conversation, the ones added later included, and puts the end back in view
 * when one changes size while `isFollowing()` says the view follows the end. Returns what lets it go.
 */
export function followConversationEnd(
  scroller: ConversationScroller,
  isFollowing: () => boolean,
  observers: ObserverConstructors = globalThis as ObserverConstructors,
): () => void {
  const { ResizeObserver: Resize, MutationObserver: Mutation } = observers;
  if (!Resize) return () => {};
  const watched = new Set<unknown>();
  const resize = new Resize(() => {
    if (isFollowing()) scroller.scrollTop = scroller.scrollHeight;
  });
  const watchBlocks = () => {
    for (const block of Array.from(scroller.children)) {
      if (watched.has(block)) continue;
      watched.add(block);
      resize.observe(block as never);
    }
  };
  watchBlocks();
  const mutation = Mutation ? new Mutation(watchBlocks) : undefined;
  mutation?.observe(scroller as never, { childList: true });
  return () => {
    resize.disconnect();
    mutation?.disconnect();
  };
}
