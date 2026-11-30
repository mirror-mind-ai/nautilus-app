import { journeyWorkspace, sameJourneyWorkspace, type JourneyWorkspace } from "./journeyWorkspaceKey";

/**
 * CR308: the manual compactions in flight, one per conversation.
 *
 * A compaction rewrites one conversation's Pi session and nothing a sibling writes, so it occupies
 * that conversation: its siblings send and compact meanwhile, and so does every other Journey. What
 * is about the whole Journey, its status and deleting one of its conversations, asks the Journey.
 */
export type ConversationCompactions = readonly JourneyWorkspace[];

export function startConversationCompaction(
  current: ConversationCompactions,
  workspace: JourneyWorkspace,
): ConversationCompactions {
  return conversationIsCompacting(current, workspace) ? current : [...current, workspace];
}

export function finishConversationCompaction(
  current: ConversationCompactions,
  workspace: JourneyWorkspace,
): ConversationCompactions {
  return conversationIsCompacting(current, workspace)
    ? current.filter((entry) => !sameJourneyWorkspace(entry, workspace))
    : current;
}

/** A conversation whose thread is not known yet is never the one compacting. */
export function conversationIsCompacting(current: ConversationCompactions, workspace: JourneyWorkspace): boolean {
  return workspace.threadId !== null && current.some((entry) => sameJourneyWorkspace(entry, workspace));
}

export function journeyIsCompacting(current: ConversationCompactions, journeyId: string): boolean {
  return current.some((entry) => entry.journeyId === journeyId);
}

export function compactingJourneyIds(current: ConversationCompactions): string[] {
  return [...new Set(current.map((entry) => entry.journeyId))];
}

/**
 * CR311: the conversation the screen asks about when it asks about a compaction is the one that is
 * loaded, which is the one `compact_pi_session` claims by its thread. It is not the conversation the
 * catalog names: the catalog is read only when a Journey's conversations are expanded, so for the
 * Journey's own conversation it knows no thread until then, and a compaction started in that time
 * was claimed and run under a conversation the screen did not look at: no notice, no composer hold.
 */
export function loadedConversationWorkspace(
  journeyId: string,
  loadedThread: { threadId: string; journeyId?: string } | undefined,
): JourneyWorkspace {
  const belongsHere = loadedThread !== undefined && (loadedThread.journeyId === undefined || loadedThread.journeyId === journeyId);
  return journeyWorkspace(journeyId, belongsHere ? loadedThread.threadId : null);
}

