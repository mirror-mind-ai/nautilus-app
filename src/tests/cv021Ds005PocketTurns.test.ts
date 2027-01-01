import { describe, expect, it } from "vitest";
import {
  nextPocketMessage,
  pocketSubjectReading,
  POCKET_SUBJECT_NOT_STARTED,
  POCKET_SUBJECT_UNREADABLE,
  type PendingPocketMessage,
} from "../domain/pocketTurns";
import { readyThread } from "./fixtures/readyThread";

// CV-021.DS-005: which message of the phone the window runs now, and whether the subject it names
// can take a turn. A message the window cannot run yet waits; one it can never run is refused with
// the reason the phone will show.

const message = (messageId: string, subjectKey: string, receivedAt: number): PendingPocketMessage => ({
  messageId,
  subjectKey,
  text: `text of ${messageId}`,
  receivedAt,
});

const idle = { ready: true, reserving: false, busySubjects: new Set<string>(), inFlight: new Set<string>() };

describe("CV-021.DS-005: the next message of the phone", () => {
  it("is the oldest one waiting", () => {
    const pending = [message("pm-b", "work", 20), message("pm-a", "my-mirror", 10)];
    expect(nextPocketMessage(pending, idle)?.messageId).toBe("pm-a");
  });

  it("is none while the window is not ready or another turn is being admitted", () => {
    const pending = [message("pm-a", "my-mirror", 10)];
    expect(nextPocketMessage(pending, { ...idle, ready: false })).toBeUndefined();
    expect(nextPocketMessage(pending, { ...idle, reserving: true })).toBeUndefined();
  });

  it("skips a subject with a turn running or finishing, and a message already on its way", () => {
    const pending = [message("pm-a", "my-mirror", 10), message("pm-b", "work", 20), message("pm-c", "site", 30)];
    expect(nextPocketMessage(pending, { ...idle, busySubjects: new Set(["my-mirror"]), inFlight: new Set(["pm-b"]) })?.messageId).toBe("pm-c");
    expect(nextPocketMessage(pending, { ...idle, busySubjects: new Set(["my-mirror", "site"]), inFlight: new Set(["pm-b"]) })).toBeUndefined();
  });

  it("orders messages that arrived at the same instant by their id, so every reading agrees", () => {
    const pending = [message("pm-z", "work", 10), message("pm-y", "site", 10)];
    expect(nextPocketMessage(pending, idle)?.messageId).toBe("pm-y");
  });
});

describe("CV-021.DS-005: whether the subject can take a turn", () => {
  it("is ready with the thread and its active generation", () => {
    const thread = readyThread("my-mirror");
    const reading = pocketSubjectReading({ kind: "ready", thread, activeGeneration: thread.generations[0] });
    expect(reading).toEqual({ kind: "ready", thread, activeGeneration: thread.generations[0] });
  });

  it("refuses a subject whose conversation was never started on the computer", () => {
    expect(pocketSubjectReading({ kind: "absent" })).toEqual({ kind: "refuse", reason: POCKET_SUBJECT_NOT_STARTED });
  });

  it("refuses a subject whose conversation the computer cannot read", () => {
    expect(pocketSubjectReading({ kind: "inconsistent", reasonCodes: ["invalid_record"] })).toEqual({ kind: "refuse", reason: POCKET_SUBJECT_UNREADABLE });
  });

  it("says the reasons in words the phone can show", () => {
    expect(POCKET_SUBJECT_NOT_STARTED).toMatch(/not been started on the computer/);
    expect(POCKET_SUBJECT_UNREADABLE).toMatch(/cannot read this conversation/);
  });
});
