// @ts-expect-error Vitest runs in Node; production code has no Node dependency.
import { readFileSync } from "node:fs";
import { beforeEach, describe, expect, it, vi } from "vitest";

const { invoke } = vi.hoisted(() => ({ invoke: vi.fn() }));
vi.mock("@tauri-apps/api/core", () => ({ invoke }));

import { deleteDesktopConversation } from "../app/conversationSpaceStorage";
import {
  conversationDeletionNotice, conversationDeletionPrompt, deletionMovesTheView,
} from "../domain/conversationDeletion";
import appSource from "../app/App.tsx?raw";

const appCss = readFileSync(new URL("../styles/app.css", import.meta.url), "utf8");

// CR363: the app deletes a conversation through the Core's own call (Core CR234). The dialog says
// what is permanent and where the Core's copy goes; the notice afterwards names the copy; and only
// the conversation on screen moves the view.

const backup = (n: number) => ({ path: `/Users/ana/Mirror Homes/ana/backups/pre-conversation-deletion-${n}.db`, sha256: "ab", sizeBytes: 10 });

describe("CR363: deleting a conversation", () => {
  beforeEach(() => invoke.mockReset());

  it("asks with the agreed text", () => {
    expect(conversationDeletionPrompt("Plano da semana")).toBe(
      "Delete “Plano da semana” permanently? Its messages leave Mirror, and its history, drafts and chapters leave Nautilus. "
      + "Memories already learned from it stay. Nautilus cannot undo this. "
      + "Before deleting, Mirror saves a copy of your whole home database in backups/, and keeps it until you remove it.",
    );
  });

  it("names the copy the Core kept, one line per copy", () => {
    expect(conversationDeletionNotice({ conversationId: "c", journeyId: "j", backups: [backup(1)], alreadyGone: 0 }))
      .toBe(`Conversation deleted. Mirror kept a copy of your home before deleting it: ${backup(1).path}`);
    expect(conversationDeletionNotice({ conversationId: "c", journeyId: "j", backups: [backup(1), backup(2)], alreadyGone: 0 }))
      .toBe(`Conversation deleted. Mirror kept 2 copies of your home before deleting it:\n${backup(1).path}\n${backup(2).path}`);
    expect(conversationDeletionNotice({ conversationId: "c", journeyId: "j", backups: [], alreadyGone: 1 }))
      .toBe("Conversation deleted. Mirror no longer had it, so no copy was needed.");
  });

  it("moves the view only when the conversation on screen is the one deleted", () => {
    const open = { kind: "desktop_conversation", journeyId: "j", conversationId: "c" } as const;
    expect(deletionMovesTheView(open, "j", "c")).toBe(true);
    expect(deletionMovesTheView(open, "j", "other")).toBe(false);
    expect(deletionMovesTheView(open, "k", "c")).toBe(false);
    expect(deletionMovesTheView({ kind: "journey_workspace", journeyId: "j" }, "j", "c")).toBe(false);
  });

  it("answers with the receipt of the conversation it was asked to delete", async () => {
    const receipt = { conversationId: "conversation-1234567890", journeyId: "mirror-desktop", backups: [backup(1)], alreadyGone: 0 };
    invoke.mockResolvedValue(receipt);
    const input = { journeyId: "mirror-desktop", conversationId: "conversation-1234567890" };
    await expect(deleteDesktopConversation(input)).resolves.toEqual(receipt);
    expect(invoke).toHaveBeenCalledWith("delete_desktop_conversation", input);
    invoke.mockResolvedValue({ ...receipt, conversationId: "another-conversation" });
    await expect(deleteDesktopConversation(input)).rejects.toThrow();
    invoke.mockResolvedValue({ ...receipt, backups: [{ path: "" }] });
    await expect(deleteDesktopConversation(input)).rejects.toThrow();
  });

  it("is wired into the dialog and its confirmation", () => {
    expect(appSource).toContain("conversationDeletionPrompt(conversationDeleteTarget.entry.title)");
    expect(appSource).not.toContain("generated Mirror Core records will be removed");
    const start = appSource.indexOf("async function confirmDesktopConversationDeletion");
    const body = appSource.slice(start, appSource.indexOf("\n  }\n", start));
    expect(body).toContain("const receipt = await deleteDesktopConversation(");
    expect(body).toContain("conversationDeletionNotice(receipt)");
    expect(body).toContain("deletionMovesTheView(conversationSelectionRef.current, journeyId, entry.conversationId)");
  });

  it("lets a notice with several copies keep one path per line, and a long path wrap", () => {
    const rule = appCss.match(/\.focused-conversation-status \{[^}]*\}/)?.[0] ?? "";
    expect(rule).toContain("white-space: pre-line");
    expect(rule).toContain("overflow-wrap: anywhere");
  });
});
