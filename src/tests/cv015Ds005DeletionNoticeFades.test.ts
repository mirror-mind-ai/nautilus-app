import { describe, expect, it } from "vitest";
import appSource from "../app/App.tsx?raw";

describe("CV-015.DS-005: the notice of a deletion does not stay on the window", () => {
  it("clears itself after a while, only if it is still the one showing", () => {
    const start = appSource.indexOf("setConversationActionMessage(conversationDeletionNotice(receipt));");
    expect(start).toBeGreaterThanOrEqual(0);
    const after = appSource.slice(start, start + 500);
    expect(after).toContain("DELETION_NOTICE_MS");
    expect(after).toMatch(/current === notice \? undefined : current/);
  });
});
