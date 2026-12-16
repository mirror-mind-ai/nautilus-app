export type ConversationScrollMetrics = {
  scrollTop: number;
  clientHeight: number;
  scrollHeight: number;
};

type ConversationAutoFollowEvent =
  // `previousScrollTop` is where the view was at the scroll before this one: a scroll toward the end is
  // the app's own, or the person going down, and only one going up leaves the end.
  | { type: "scroll"; metrics: ConversationScrollMetrics; previousScrollTop?: number }
  | { type: "content_updated" }
  | { type: "explicit_bottom" }
  | { type: "journey_changed" };

const BOTTOM_TOLERANCE_PX = 48;

export function isConversationNearBottom(
  { scrollTop, clientHeight, scrollHeight }: ConversationScrollMetrics,
  tolerance = BOTTOM_TOLERANCE_PX,
): boolean {
  return scrollHeight - scrollTop - clientHeight <= tolerance;
}

// CR092: a map-like recenter affordance floating over the Conversation. Sometimes the map
// drifts away from the territory and you want it synced back; the end of the Conversation is
// the territory. Because it no longer lives among header siblings it could displace, presence
// itself is the signal — which is what the metaphor asks for, and why CR084's emphasis state
// is gone: emphasis was a substitute for a presence the header could not offer.
export type ConversationRecenterState = {
  visible: boolean;
};

export function deriveConversationRecenterState(input: {
  surfaceReady: boolean;
  messageCount: number;
  awayFromEnd: boolean;
}): ConversationRecenterState {
  return { visible: input.surfaceReady && input.messageCount > 0 && input.awayFromEnd };
}

export function nextConversationAutoFollow(
  current: boolean,
  event: ConversationAutoFollowEvent,
): boolean {
  if (event.type === "scroll") {
    if (isConversationNearBottom(event.metrics)) return true;
    const towardTheEnd = event.previousScrollTop !== undefined && event.metrics.scrollTop >= event.previousScrollTop;
    return towardTheEnd ? current : false;
  }
  if (event.type === "content_updated") {
    return current;
  }
  return true;
}

/**
 * How the view goes to the end. Arriving at a conversation it jumps there: a smooth scroll the length of a
 * long conversation is many scroll events, and the content can grow under it. A turn that streams is followed
 * at once; the end of a settled turn is shown smoothly, so the person sees the view move to it.
 */
export function conversationFollowBehavior(input: { arriving: boolean; streaming: boolean }): ScrollBehavior {
  return input.arriving || input.streaming ? "auto" : "smooth";
}
