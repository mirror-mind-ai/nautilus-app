import { describe, expect, it } from "vitest";
import appSource from "../app/App.tsx?raw";

// CV-021.DS-005: the window runs a message of the phone as a turn of the subject the message names,
// through the same `startPacket` as a send in the window, without changing what the window shows.
// The turn's subject is read in one place; everything after reads the turn's own.

function bodyOf(signature: string): string {
  const start = appSource.indexOf(signature);
  expect(start).toBeGreaterThan(-1);
  const end = appSource.indexOf("\n  }\n", start);
  return appSource.slice(start, end);
}

const startPacket = bodyOf("async function startPacket(");
const count = (text: string, pattern: RegExp) => (text.match(pattern) ?? []).length;

describe("CV-021.DS-005: startPacket takes the turn's subject from the phone's message", () => {
  it("accepts a turn of the phone", () => {
    expect(startPacket).toContain("turnIntent?: TurnIntent, pocket?: PocketTurn): Promise<boolean> {");
  });

  it("reads the selected subject once, as the turn's subject when no message of the phone is given", () => {
    expect(startPacket).toContain("const turnJourney = pocket?.subjectKey ?? selectedJourney;");
    expect(count(startPacket, /\bselectedJourney\b(?!Ref)/g)).toBe(1);
    expect(startPacket).toContain("const turnThreadState: JourneyThreadDisplayState = pocket");
    expect(count(startPacket, /\bjourneyThreadState\b/g)).toBe(1);
    expect(startPacket).toContain("const turnConversationEntry = pocket ? undefined : selectedConversationEntry;");
    expect(count(startPacket, /\bselectedConversationEntry\b/g)).toBe(1);
    expect(count(startPacket, /loadedHistoryScopeRef\.current/g)).toBe(1);
    expect(count(startPacket, /\bpendingFileAttachments\b/g)).toBe(1);
  });

  it("runs on the conversation's own model, and names no persona, for a message of the phone", () => {
    expect(startPacket).toContain("resolveAgentProfile(agentSettings, journeyWorkspace(pocket.subjectKey, pocket.thread.threadId))");
    expect(startPacket).toContain("const turnPersona = pocket ? {} : turnNamedPersona({");
    expect(startPacket).toContain("...(pocket ? { pocketMessageId: pocket.messageId } : {}),");
    expect(startPacket).toContain("livePiAgentStream(packet, turnProviderConfig, runAuthority, undefined, turnChoice)");
  });

  it("refuses the phone's message, with the reason, where a send of the window would be stopped or returned", () => {
    const stop = startPacket.slice(startPacket.indexOf("const stopBeforeAdmission = "));
    expect(stop.slice(0, 400)).toContain("if (pocket) {");
    expect(stop.slice(0, 400)).toContain("void refuseQuietly(pocket.messageId, message);");
    const returned = startPacket.slice(startPacket.indexOf("const returnUnsentContent = "));
    expect(returned.slice(0, 300)).toContain("if (pocket) void refuseQuietly(pocket.messageId, `Not sent: ${reason}`);");
    expect(startPacket).toContain("if (mode === \"live\" && pocket && turnProviderErrors.length > 0) {");
  });

  it("leaves the window's composer, its files and its notices as they are", () => {
    expect(startPacket).toContain("const fileAttachments = pocket ? [] : pendingFileAttachments;");
    expect(startPacket).toContain("const composerBlocked = !pocket && (Boolean(fileAttachmentError) || fileAttachmentBusy);");
    expect(startPacket).toContain("if (mode === \"live\" && !queued && !pocket) setSidebarView(\"activity\");");
    expect(startPacket).toContain("} else if (!queued && !pocket && selectedJourneyRef.current === ownerJourneyId) {");
    expect(startPacket).toMatch(/if \(!pocket\) \{\n\s+setPendingFileAttachments\(\[\]\);/);
    expect(startPacket).not.toMatch(/if \(selectedJourneyRef\.current === ownerJourneyId\) \{\n\s+setPendingFileAttachments\(fileAttachments\);/);
    expect(count(startPacket, /if \(!queued && !pocket\) setUnsentDraftNotices/g)).toBe(3);
  });

  it("says that a reservation was made, so the end of a turn can look for the phone's next message", () => {
    const generate = bodyOf("async function generatePacket(");
    expect(generate).toContain("reserved = await startPacket(mode, queued, leaveGate, turnIntent, pocket);");
    expect(generate).toContain("if (reserved) void drainPocketMessagesRef.current();");
    expect(startPacket).not.toMatch(/^\s+return;$/m);
  });
});

describe("CV-021.DS-005: the window looks for the phone's messages", () => {
  const drain = bodyOf("async function drainPocketMessages(");

  it("runs the next one, one at a time, and refuses one whose subject cannot take a turn", () => {
    expect(drain).toContain("nextPocketMessage(await loadPendingPocketMessages(), {");
    expect(drain).toContain("pocketInFlightRef.current.add(next.messageId);");
    expect(drain).toContain("await refuseQuietly(next.messageId, turn.refuse);");
    expect(drain).toContain("await generatePacket(\"live\", undefined, undefined, turn);");
    expect(drain).toContain("pocketInFlightRef.current.delete(next.messageId);");
  });

  it("looks when it hears a message arrive, when it is seen again and when it becomes ready", () => {
    expect(appSource).toContain("drainPocketMessagesRef.current = drainPocketMessages;");
    expect(appSource).toContain("listenForPocketMessages(() => void drainPocketMessagesRef.current())");
    expect(appSource).toContain("if (document.visibilityState === \"visible\") void drainPocketMessagesRef.current();");
    expect(appSource).toMatch(/if \(pocketDrainReady\) void drainPocketMessagesRef\.current\(\);\n\s+\}, \[pocketDrainReady\]\);/);
  });

  it("loads the subject's own conversation by the functions the window opens it with", () => {
    const load = bodyOf("async function loadPocketTurn(");
    expect(load).toContain("pocketSubjectReading(classifyNautilusJourneyThread(await loadNautilusJourneyThread(message.subjectKey), message.subjectKey))");
    expect(load).toContain("restoreDedicatedJourneyConversation(reading.thread, await loadDedicatedJourneyConversation(");
    expect(load).toContain("otherBuildRefusal(error)");
  });
});
