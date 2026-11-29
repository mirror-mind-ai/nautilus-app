import { sameJourneyWorkspace, type JourneyWorkspace } from "./journeyWorkspaceKey";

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
