import { describe, expect, it } from "vitest";
import {
  dropQueuePersona,
  enqueueMessage,
  holdQueue,
  markQueueSending,
  queuedPersonasForStorage,
  queuesRestoredAfterRestart,
  QUEUE_RESTORED_REASON,
} from "../domain/compactionQueue";
import { createPersistedComposerDrafts, parsePersistedComposerDrafts } from "../domain/composerDrafts";

// CV-015.DS-007.US-1, D5 as the Navigator revised it: the messages waiting for a compaction leave
// as one turn, so the queue keeps one persona, the one of the last message sent with one.

describe("CV-015.DS-007.US-1: the persona of the messages that wait", () => {
  it("is the persona of the last message sent with one", () => {
    let { queues } = enqueueMessage({}, "mirror-desktop", "first", "strategist");
    expect(queues["mirror-desktop"]).toEqual({ items: ["first"], state: "waiting", persona: "strategist" });
    // A message sent with Mirror choosing does not clear it.
    ({ queues } = enqueueMessage(queues, "mirror-desktop", "second"));
    expect(queues["mirror-desktop"].persona).toBe("strategist");
    ({ queues } = enqueueMessage(queues, "mirror-desktop", "third", "coach"));
    expect(queues["mirror-desktop"]).toEqual({ items: ["first", "second", "third"], state: "waiting", persona: "coach" });
  });

  it("goes with the queue as it is sent or held, and can be dropped alone", () => {
    const { queues } = enqueueMessage({}, "mirror-desktop", "first", "strategist");
    expect(markQueueSending(queues, "mirror-desktop")["mirror-desktop"]).toEqual({ items: ["first"], state: "sending", persona: "strategist" });
    const held = holdQueue(queues, "mirror-desktop", "Not sent.");
    expect(held["mirror-desktop"]).toEqual({ items: ["first"], state: "held", heldReason: "Not sent.", persona: "strategist" });
    expect(dropQueuePersona(held, "mirror-desktop")["mirror-desktop"]).toEqual({ items: ["first"], state: "held", heldReason: "Not sent." });
  });

  it("is kept beside the queue across a restart, and a store without one keeps today's shape", () => {
    let { queues } = enqueueMessage({}, "mirror-desktop", "first", "strategist");
    ({ queues } = enqueueMessage(queues, "nautilus-site", "other"));
    expect(queuedPersonasForStorage(queues)).toEqual({ "mirror-desktop": "strategist" });

    const now = new Date("2026-12-23T00:00:00.000Z");
    const saved = createPersistedComposerDrafts({}, now, { "mirror-desktop": ["first"], "nautilus-site": ["other"] }, { "mirror-desktop": "strategist" });
    expect(saved.schemaVersion).toBe("1.2.0");
    const read = parsePersistedComposerDrafts(JSON.parse(JSON.stringify(saved)));
    expect(read?.queuedPersonas).toEqual({ "mirror-desktop": "strategist" });
    expect(queuesRestoredAfterRestart(read!.queued, read!.queuedPersonas)["mirror-desktop"])
      .toEqual({ items: ["first"], state: "held", heldReason: QUEUE_RESTORED_REASON, persona: "strategist" });

    expect(createPersistedComposerDrafts({}, now, { "mirror-desktop": ["first"] }, {}).schemaVersion).toBe("1.1.0");
    expect(parsePersistedComposerDrafts(JSON.parse(JSON.stringify(createPersistedComposerDrafts({}, now, { "mirror-desktop": ["first"] }))))?.queuedPersonas).toEqual({});
  });

  it("refuses a persona that belongs to no waiting queue or is not a persona's id", () => {
    const base = { schemaVersion: "1.2.0", drafts: {}, queued: { "mirror-desktop": ["first"] }, savedAt: "2026-12-23T00:00:00.000Z" };
    expect(parsePersistedComposerDrafts({ ...base, queuedPersonas: { "mirror-desktop": "strategist" } })).toBeDefined();
    expect(parsePersistedComposerDrafts(base)).toBeUndefined();
    expect(parsePersistedComposerDrafts({ ...base, queuedPersonas: {} })).toBeUndefined();
    expect(parsePersistedComposerDrafts({ ...base, queuedPersonas: { other: "strategist" } })).toBeUndefined();
    expect(parsePersistedComposerDrafts({ ...base, queuedPersonas: { "mirror-desktop": "Strategist" } })).toBeUndefined();
  });
});
