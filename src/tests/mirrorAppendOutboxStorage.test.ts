import { beforeEach, describe, expect, it, vi } from "vitest";
import {
  acknowledgeMirrorAppendItem,
  appendMirrorOutboxItem,
  deliverPiBackedMirrorOutboxItem,
} from "../app/mirrorAppendOutboxStorage";
import { createDedicatedJourneyConversation } from "../domain/journeyConversation";
import { createDedicatedTurnAuthority } from "../domain/dedicatedTurnAuthority";
import { createJourneySettlementAuthority } from "../domain/journeySettlementAuthority";
import { createRunAuthority } from "../domain/runAuthority";
import { readyThread } from "./fixtures/readyThread";

const { invoke } = vi.hoisted(() => ({ invoke: vi.fn() }));
vi.mock("@tauri-apps/api/core", () => ({ invoke }));

function authority() {
  const thread = readyThread("journey-one");
  const conversation = createDedicatedJourneyConversation({ thread, initialMessages: [] });
  const correlation = createDedicatedTurnAuthority(thread, "run-one", "turn-one", "user-one", "assistant-one");
  return createJourneySettlementAuthority(createRunAuthority(correlation, conversation.liveIdentity, thread.generations[0]));
}

describe("Mirror append storage authority", () => {
  beforeEach(() => invoke.mockReset());

  it("accepts acknowledged and already_acknowledged only with exact authority", async () => {
    const exact = authority();
    invoke.mockResolvedValueOnce({ status: "acknowledged" }).mockResolvedValueOnce({ status: "already_acknowledged" });
    await expect(acknowledgeMirrorAppendItem("turn-one", exact.mirrorConversationId, exact))
      .resolves.toEqual({ status: "acknowledged" });
    await expect(acknowledgeMirrorAppendItem("turn-one", exact.mirrorConversationId, exact))
      .resolves.toEqual({ status: "already_acknowledged" });
    expect(invoke).toHaveBeenCalledWith("acknowledge_mirror_append_item", expect.objectContaining({
      itemId: "turn-one", conversationId: exact.mirrorConversationId, runAuthority: exact.runAuthority,
    }));
  });

  it("fails closed before invoke for contradictory acknowledgement authority", async () => {
    const exact = authority();
    await expect(acknowledgeMirrorAppendItem("turn-a2", exact.mirrorConversationId, exact))
      .rejects.toThrow("mirror_append_acknowledgement_authority_mismatch");
    expect(invoke).not.toHaveBeenCalled();
  });

  it("delivers Pi-backed debt without requiring a Desktop projection authority", async () => {
    invoke.mockResolvedValue({
      schemaVersion: "1.0.0", status: "accepted", conversationId: "mirror-one",
      journeyId: "journey-one", insertedCount: 2, existingCount: 0,
      messages: [{ id: "user-one", state: "inserted" }, { id: "assistant-one", state: "inserted" }],
    });

    await expect(deliverPiBackedMirrorOutboxItem("turn-one", "journey-one"))
      .resolves.toMatchObject({ status: "accepted", journeyId: "journey-one" });
    expect(invoke).toHaveBeenCalledWith("deliver_pi_backed_mirror_outbox_item", {
      itemId: "turn-one", journeyId: "journey-one",
    });
  });

  it("delivers Pi-backed persona debt against its persona key", async () => {
    invoke.mockResolvedValue({
      schemaVersion: "1.1.0", status: "accepted", conversationId: "mirror-strategist",
      personaId: "strategist", insertedCount: 0, existingCount: 2,
      messages: [{ id: "user-one", state: "existing" }, { id: "assistant-one", state: "existing" }],
    });

    await expect(deliverPiBackedMirrorOutboxItem("turn-persona", "persona--strategist"))
      .resolves.toMatchObject({ status: "accepted", personaId: "strategist" });
    expect(invoke).toHaveBeenCalledWith("deliver_pi_backed_mirror_outbox_item", {
      itemId: "turn-persona", journeyId: "persona--strategist",
    });
  });

  it("validates inserted/existing receipts against the complete authority", async () => {
    const exact = authority();
    invoke.mockResolvedValue({
      schemaVersion: "1.0.0", status: "accepted", conversationId: exact.mirrorConversationId,
      journeyId: exact.journeyId, insertedCount: 0, existingCount: 2,
      messages: [{ id: exact.harnessUserMessageId, state: "existing" },
        { id: exact.harnessAssistantMessageId, state: "existing" }],
    });
    await expect(appendMirrorOutboxItem(exact.turnId, exact)).resolves.toMatchObject({ existingCount: 2 });
    expect(invoke).toHaveBeenCalledWith("append_mirror_outbox_item", {
      itemId: exact.turnId,
      runAuthority: exact.runAuthority,
    });
    invoke.mockResolvedValueOnce({
      schemaVersion: "1.0.0", status: "accepted", conversationId: exact.mirrorConversationId,
      journeyId: "journey-b", insertedCount: 2, existingCount: 0,
      messages: [{ id: exact.harnessUserMessageId, state: "inserted" },
        { id: exact.harnessAssistantMessageId, state: "inserted" }],
    });
    await expect(appendMirrorOutboxItem(exact.turnId, exact)).rejects.toThrow("mirror_append_invalid_receipt");
  });

  it("validates a persona receipt against the persona authority", async () => {
    const thread = readyThread("persona--strategist");
    const conversation = createDedicatedJourneyConversation({ thread, initialMessages: [] });
    const correlation = createDedicatedTurnAuthority(thread, "run-persona", "turn-persona", "user-persona", "assistant-persona");
    const exact = createJourneySettlementAuthority(createRunAuthority(correlation, conversation.liveIdentity, thread.generations[0]));
    expect(exact.journeyId).toBe("persona--strategist");
    invoke.mockResolvedValue({
      schemaVersion: "1.1.0", status: "accepted", conversationId: exact.mirrorConversationId,
      personaId: "strategist", insertedCount: 0, existingCount: 2,
      messages: [{ id: exact.harnessUserMessageId, state: "existing" },
        { id: exact.harnessAssistantMessageId, state: "existing" }],
    });
    await expect(appendMirrorOutboxItem(exact.turnId, exact)).resolves.toMatchObject({ existingCount: 2 });
  });
});
