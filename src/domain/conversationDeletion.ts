// CR363: deleting a conversation through the Core's own call (Core CR234). The Core copies the whole
// database before each deletion and never removes the copy; one conversation of the app spans one
// Core conversation per generation, so a deletion can leave more than one copy.

import type { ConversationSpaceSelection } from "./conversationSpaces";

export type ConversationDeletionBackup = { path: string; sha256: string; sizeBytes: number };

export type ConversationDeletionReceipt = {
  conversationId: string;
  journeyId: string;
  /** One per generation the Core deleted, in generation order. */
  backups: ConversationDeletionBackup[];
  /** Generations the Core no longer had, so it made no copy for them. */
  alreadyGone: number;
};

export function conversationDeletionPrompt(title: string): string {
  return `Delete “${title}” permanently? Its messages leave Mirror, and its history, drafts and chapters leave Nautilus. `
    + "Memories already learned from it stay. Nautilus cannot undo this. "
    + "Before deleting, Mirror saves a copy of your whole home database in backups/, and keeps it until you remove it.";
}

export function conversationDeletionNotice(receipt: ConversationDeletionReceipt): string {
  const paths = receipt.backups.map((backup) => backup.path);
  if (paths.length === 0) return "Conversation deleted. Mirror no longer had it, so no copy was needed.";
  if (paths.length === 1) return `Conversation deleted. Mirror kept a copy of your home before deleting it: ${paths[0]}`;
  return `Conversation deleted. Mirror kept ${paths.length} copies of your home before deleting it:\n${paths.join("\n")}`;
}

/** Only the conversation on screen sends the view to its Journey's root conversation. */
export function deletionMovesTheView(selection: ConversationSpaceSelection, journeyId: string, conversationId: string): boolean {
  return selection.kind === "desktop_conversation" && selection.journeyId === journeyId && selection.conversationId === conversationId;
}

export function parseConversationDeletionReceipt(
  payload: unknown,
  expected: { journeyId: string; conversationId: string },
): ConversationDeletionReceipt | undefined {
  if (typeof payload !== "object" || payload === null) return undefined;
  const value = payload as Record<string, unknown>;
  if (value.conversationId !== expected.conversationId || value.journeyId !== expected.journeyId) return undefined;
  if (!Array.isArray(value.backups) || !Number.isSafeInteger(value.alreadyGone) || (value.alreadyGone as number) < 0) return undefined;
  const backups: ConversationDeletionBackup[] = [];
  for (const item of value.backups) {
    if (typeof item !== "object" || item === null) return undefined;
    const { path, sha256, sizeBytes } = item as Record<string, unknown>;
    if (typeof path !== "string" || !path || typeof sha256 !== "string" || !Number.isSafeInteger(sizeBytes)) return undefined;
    backups.push({ path, sha256, sizeBytes: sizeBytes as number });
  }
  return { conversationId: expected.conversationId, journeyId: expected.journeyId, backups, alreadyGone: value.alreadyGone as number };
}
