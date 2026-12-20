import { describe, expect, it } from "vitest";
import appSource from "../app/App.tsx?raw";
import { nextConversationAutoFollow } from "../app/conversationAutoFollow";
import {
  conversationArrivalKey,
  shouldPreserveReadyJourneyConversation,
} from "../app/journeyNavigationCoordinator";

// CR403: another conversation of the same Journey is an arrival, as another Journey is. The view was
// kept as it was, so the conversation left was replaced by the empty surface with no sign of loading,
// and the one opened inherited the following of the one left: a person who had read above the end
// found the next conversation at its start, or at the height where they had left the other.

const ready = {
  selectedJourneyId: "content",
  currentConversationJourneyId: "content",
  threadReady: true,
  desktopConversationIds: ["thread-videos", "thread-launch"],
};

describe("CR403: a conversation of the same Journey is not kept on screen for another", () => {
  it("keeps the conversation on screen while its own authority is read again", () => {
    expect(shouldPreserveReadyJourneyConversation({
      ...ready, selectedThreadId: "thread-videos", currentConversationId: "thread-videos",
    })).toBe(true);
    expect(shouldPreserveReadyJourneyConversation({
      ...ready, selectedThreadId: "thread-root", currentConversationId: "thread-root",
    })).toBe(true);
  });

  it("opens another Desktop Conversation of the same Journey as an arrival", () => {
    expect(shouldPreserveReadyJourneyConversation({
      ...ready, selectedThreadId: "thread-launch", currentConversationId: "thread-videos",
    })).toBe(false);
  });

  it("opens the Journey's own conversation, left for one of its Desktop Conversations, as an arrival", () => {
    expect(shouldPreserveReadyJourneyConversation({
      ...ready, selectedThreadId: "thread-root", currentConversationId: "thread-videos",
    })).toBe(false);
    expect(shouldPreserveReadyJourneyConversation({
      ...ready, selectedThreadId: "thread-videos", currentConversationId: "thread-root",
    })).toBe(false);
  });

  it("tells the Journey's own conversation by the catalog while its root thread is not known yet", () => {
    expect(shouldPreserveReadyJourneyConversation({
      ...ready, selectedThreadId: undefined, currentConversationId: "thread-videos",
    })).toBe(false);
    expect(shouldPreserveReadyJourneyConversation({
      ...ready, selectedThreadId: undefined, currentConversationId: "thread-root",
    })).toBe(true);
  });

  it("still never keeps another Journey's conversation, nor one that is not ready", () => {
    expect(shouldPreserveReadyJourneyConversation({
      ...ready, currentConversationJourneyId: "other", selectedThreadId: "thread-videos", currentConversationId: "thread-videos",
    })).toBe(false);
    expect(shouldPreserveReadyJourneyConversation({
      ...ready, threadReady: false, selectedThreadId: "thread-videos", currentConversationId: "thread-videos",
    })).toBe(false);
  });
});

describe("CR403: arriving at a conversation follows its end", () => {
  it("names each conversation of a Journey as a place of its own", () => {
    const own = conversationArrivalKey({ kind: "journey_workspace", journeyId: "content" });
    const videos = conversationArrivalKey({ kind: "desktop_conversation", journeyId: "content", conversationId: "videos" });
    const launch = conversationArrivalKey({ kind: "desktop_conversation", journeyId: "content", conversationId: "launch" });
    const history = conversationArrivalKey({ kind: "mirror_history", journeyId: "content", conversationId: "videos" });
    const elsewhere = conversationArrivalKey({ kind: "journey_workspace", journeyId: "other" });
    expect(new Set([own, videos, launch, history, elsewhere]).size).toBe(5);
    expect(conversationArrivalKey({ kind: "desktop_conversation", journeyId: "content", conversationId: "videos" })).toBe(videos);
  });

  it("follows the end on arrival, whatever the conversation left was doing", () => {
    expect(nextConversationAutoFollow(false, { type: "conversation_arrived" })).toBe(true);
    expect(nextConversationAutoFollow(true, { type: "conversation_arrived" })).toBe(true);
  });

  it("arrives on every change of conversation, not only on a change of Journey", () => {
    expect(appSource).toContain("const conversationArrival = conversationArrivalKey(selectedConversationSpace);");
    expect(appSource).toMatch(/\{ type: "conversation_arrived" \},?\s*\);\s*\}, \[conversationArrival\]\);/);
    expect(appSource).not.toContain('"journey_changed"');
  });

  it("asks the preserve rule about the selected conversation, not only the Journey", () => {
    expect(appSource).toMatch(/shouldPreserveReadyJourneyConversation\(\{[^}]*selectedThreadId,[^}]*currentConversationId: conversation\.id,/s);
  });
});
