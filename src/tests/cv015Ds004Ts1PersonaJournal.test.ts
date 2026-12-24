import { describe, expect, it } from "vitest";
import { journalChangedLabel, parsePersonaJournal } from "../domain/personaJournal";

// CV-015.DS-004.TS-1: the native answer for a persona's journal, read for the shape the Journal view depends on.

describe("the journal's answer", () => {
  it("reads each state the native side gives", () => {
    expect(parsePersonaJournal({ state: "none" })).toEqual({ state: "none" });
    expect(parsePersonaJournal({ state: "gone", desk: "/d/s" })).toEqual({ state: "gone", desk: "/d/s" });
    expect(parsePersonaJournal({ state: "missing", desk: "/d/s" })).toEqual({ state: "missing", desk: "/d/s" });
    expect(parsePersonaJournal({ state: "unreadable", desk: "/d/s", reason: "Symbolic-link documents are not available for preview." }))
      .toEqual({ state: "unreadable", desk: "/d/s", reason: "Symbolic-link documents are not available for preview." });
  });

  it("reads a journal as its text and when it changed", () => {
    const document = { status: "ready", relativePath: "journal.md", previewKind: "markdown", content: "# Journal\n", modifiedAt: 1797962019841 };
    expect(parsePersonaJournal({ state: "read", desk: "/d/s", document }))
      .toEqual({ state: "ready", desk: "/d/s", text: "# Journal\n", modifiedAt: 1797962019841 });
  });

  it("says why a journal it cannot show is not shown", () => {
    const document = { status: "unavailable", relativePath: "journal.md", previewKind: "unavailable", reason: "oversized" };
    expect(parsePersonaJournal({ state: "read", desk: "/d/s", document })).toEqual({ state: "unreadable", desk: "/d/s", reason: "it is too large to show" });
    expect(parsePersonaJournal({ state: "read", desk: "/d/s", document: { ...document, reason: "invalid_utf8" } }))
      .toEqual({ state: "unreadable", desk: "/d/s", reason: "it is not text" });
  });

  it("refuses what is not one of them", () => {
    for (const value of [null, "x", {}, { state: "ready" }, { state: "gone" }, { state: "read", desk: "/d/s", document: { status: "ready", previewKind: "image", content: "data:" } }]) {
      expect(parsePersonaJournal(value)).toBeUndefined();
    }
  });
});

describe("when the journal changed", () => {
  const now = new Date(2026, 11, 22, 15, 0);
  it("says today, yesterday, or the day, with the time", () => {
    expect(journalChangedLabel(new Date(2026, 11, 22, 13, 20).getTime(), now)).toBe("today at 13:20");
    expect(journalChangedLabel(new Date(2026, 11, 21, 9, 5).getTime(), now)).toBe("yesterday at 09:05");
    expect(journalChangedLabel(new Date(2026, 10, 3, 18, 0).getTime(), now)).toBe("on 2026-11-03 at 18:00");
  });
});
