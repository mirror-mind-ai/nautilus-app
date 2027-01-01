import { invoke } from "@tauri-apps/api/core";
import { listen } from "@tauri-apps/api/event";
import { z } from "zod";
import type { PendingPocketMessage } from "../domain/pocketTurns";

/** CV-021.DS-005: the word the Door sends when a message of the phone arrives (`pocket_inbox.rs`). */
export const POCKET_MESSAGE_EVENT = "nautilus-pocket-message";

const pendingMessages = z.array(z.object({
  messageId: z.string().min(1),
  subjectKey: z.string().min(1),
  text: z.string(),
  receivedAt: z.number(),
}).strict());

export async function loadPendingPocketMessages(): Promise<PendingPocketMessage[]> {
  return pendingMessages.parse(await invoke("pocket_pending_messages"));
}

/** `false` when the message no longer waits: it was taken or refused meanwhile. */
export async function refusePocketMessage(messageId: string, reason: string): Promise<boolean> {
  return (await invoke("pocket_refuse_message", { messageId, reason })) === true;
}

export async function listenForPocketMessages(onArrived: () => void): Promise<() => void> {
  return await listen(POCKET_MESSAGE_EVENT, () => onArrived());
}
