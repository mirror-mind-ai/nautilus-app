import { describe, expect, it, vi } from "vitest";
import { livePiAgentStream, type TurnStartChoice } from "../agent/piProcessStream";
import { createMissionExtractionPacket, type NautilusGrammarState } from "../agent/piTaskPacket";
import { defaultPiProviderConfig } from "../agent/providerConfig";
import { createDedicatedJourneyConversation } from "../domain/journeyConversation";
import { createDedicatedTurnAuthority } from "../domain/dedicatedTurnAuthority";
import { createRunAuthority } from "../domain/runAuthority";
import { readyThread } from "./fixtures/readyThread";

// CV-021.DS-005: a turn that runs a message of the phone names it when it starts, so the native
// admission takes the message exactly once; a turn sent in the window sends what it always sent.

const currentState: NautilusGrammarState = {
  identity: {
    name: "Nautilus",
    methodVersion: "0.1.0-experimental",
    protocolVersion: "0.1.0",
    schemaVersion: "0.1.0",
    grammarStatus: "experimental",
  },
};

async function startArguments(choice?: TurnStartChoice): Promise<Record<string, unknown>> {
  const thread = readyThread("my-mirror");
  const conversation = createDedicatedJourneyConversation({ thread, initialMessages: [] });
  const runAuthority = createRunAuthority(
    createDedicatedTurnAuthority(thread, "run-1", "turn-1", "user-1", "assistant-1"),
    conversation.liveIdentity,
    thread.generations[0],
  );
  const packet = createMissionExtractionPacket({
    currentState,
    conversation: [{ id: "msg-1", role: "user", content: "Olá", createdAt: "2026-12-31T00:00:00.000Z" }],
  });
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
  for await (const _event of livePiAgentStream(packet, defaultPiProviderConfig, runAuthority, { dispatcher, invokeCommand }, choice)) {
    // drained
  }
  const [command, args] = invokeCommand.mock.calls[0] as unknown as [string, Record<string, unknown>];
  expect(command).toBe("start_pi_invocation");
  return args;
}

describe("CV-021.DS-005: the message of the phone a turn runs", () => {
  it("is named when the turn starts", async () => {
    const args = await startArguments({ pocketMessageId: "pm-0123456789abcdef01234567" });
    expect(args.pocketMessageId).toBe("pm-0123456789abcdef01234567");
    expect(Object.keys(args).sort()).toEqual(["config", "pocketMessageId", "prompt", "runAuthority"]);
  });

  it("is absent from a turn sent in the window, with or without a persona", async () => {
    expect(Object.keys(await startArguments()).sort()).toEqual(["config", "prompt", "runAuthority"]);
    expect(Object.keys(await startArguments({ namedPersona: "strategist" })).sort()).toEqual(["config", "namedPersona", "prompt", "runAuthority"]);
  });
});
