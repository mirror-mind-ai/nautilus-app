import { describe, expect, it, vi } from "vitest";
import { livePiAgentStream } from "../agent/piProcessStream";
import { createMissionExtractionPacket, type NautilusGrammarState } from "../agent/piTaskPacket";
import { defaultPiProviderConfig } from "../agent/providerConfig";
import { createDedicatedJourneyConversation } from "../domain/journeyConversation";
import { createDedicatedTurnAuthority } from "../domain/dedicatedTurnAuthority";
import { createRunAuthority } from "../domain/runAuthority";
import { enqueueMessage, queueContent } from "../domain/compactionQueue";
import { createPersistedComposerDrafts, parsePersistedComposerDrafts } from "../domain/composerDrafts";
import { readyThread } from "./fixtures/readyThread";

// CV-015.DS-007.TS-3: written before any change, green on the code as it stands. Choosing who
// answers must leave a turn where nothing is chosen exactly as it is, so what such a turn sends,
// and what a waiting message is, are pinned here first.

const currentState: NautilusGrammarState = {
  identity: {
    name: "Nautilus",
    methodVersion: "0.1.0-experimental",
    protocolVersion: "0.1.0",
    schemaVersion: "0.1.0",
    grammarStatus: "experimental",
  },
};

function journeyRunAuthority() {
  const thread = readyThread("journey-one");
  const conversation = createDedicatedJourneyConversation({ thread, initialMessages: [] });
  return createRunAuthority(
    createDedicatedTurnAuthority(thread, "run-1", "turn-1", "user-1", "assistant-1"),
    conversation.liveIdentity,
    thread.generations[0],
  );
}

describe("CV-015.DS-007.TS-3: a turn with no choice stays as it is", () => {
  it("starts a Journey's turn with the prompt, the provider and the run authority, nothing else", async () => {
    const packet = createMissionExtractionPacket({
      currentState,
      conversation: [{ id: "msg-1", role: "user", content: "Olá", createdAt: "2026-12-23T00:00:00.000Z" }],
    });
    const runAuthority = journeyRunAuthority();
    let deliver: ((event: { kind: "done"; content: string; authority: typeof runAuthority.eventAuthority }) => void) | undefined;
    const dispatcher = {
      register: vi.fn(async (_authority, handler) => {
        deliver = handler;
        return { isClosed: () => false, abortBeforeInvocation: () => undefined };
      }),
    };
    const invokeCommand = vi.fn(async () => {
      deliver?.({ kind: "done", content: "done", authority: runAuthority.eventAuthority });
    });

    for await (const _event of livePiAgentStream(packet, defaultPiProviderConfig, runAuthority, { dispatcher, invokeCommand })) {
      // drained
    }

    expect(invokeCommand).toHaveBeenCalledTimes(1);
    const [command, args] = invokeCommand.mock.calls[0] as unknown as [string, Record<string, unknown>];
    expect(command).toBe("start_pi_invocation");
    expect(Object.keys(args).sort()).toEqual(["config", "prompt", "runAuthority"]);
    expect(args.runAuthority).toBe(runAuthority);
  });

  it("names the persona the person chose, and only then (US-1)", async () => {
    const packet = createMissionExtractionPacket({
      currentState,
      conversation: [{ id: "msg-1", role: "user", content: "Olá", createdAt: "2026-12-23T00:00:00.000Z" }],
    });
    const runAuthority = journeyRunAuthority();
    let deliver: ((event: { kind: "done"; content: string; authority: typeof runAuthority.eventAuthority }) => void) | undefined;
    const dispatcher = {
      register: vi.fn(async (_authority, handler) => {
        deliver = handler;
        return { isClosed: () => false, abortBeforeInvocation: () => undefined };
      }),
    };
    const invokeCommand = vi.fn(async () => {
      deliver?.({ kind: "done", content: "done", authority: runAuthority.eventAuthority });
    });

    for await (const _event of livePiAgentStream(packet, defaultPiProviderConfig, runAuthority, { dispatcher, invokeCommand }, { namedPersona: "strategist" })) {
      // drained
    }

    const [, args] = invokeCommand.mock.calls[0] as unknown as [string, Record<string, unknown>];
    expect(Object.keys(args).sort()).toEqual(["config", "namedPersona", "prompt", "runAuthority"]);
    expect(args.namedPersona).toBe("strategist");
  });

  it("sends the messages that waited for a compaction as one turn", () => {
    // Several messages, written with no answer between them, leave as one prompt: whoever answers
    // that turn answers all of them. DS-007's plan reads this before deciding a waiting message's persona.
    let { queues } = enqueueMessage({}, "journey-one", "first thought");
    ({ queues } = enqueueMessage(queues, "journey-one", "second thought"));
    expect(queues["journey-one"]).toEqual({ items: ["first thought", "second thought"], state: "waiting" });
    expect(queueContent(queues["journey-one"])).toBe("first thought\n\nsecond thought");
  });

  it("keeps a waiting message as its text alone in the composer store", () => {
    const saved = createPersistedComposerDrafts({}, new Date("2026-12-23T00:00:00.000Z"), { "journey-one": ["first thought"] });
    expect(saved).toEqual({
      schemaVersion: "1.1.0",
      drafts: {},
      queued: { "journey-one": ["first thought"] },
      savedAt: "2026-12-23T00:00:00.000Z",
    });
    expect(parsePersistedComposerDrafts(JSON.parse(JSON.stringify(saved)))?.queued).toEqual({ "journey-one": ["first thought"] });
  });
});
