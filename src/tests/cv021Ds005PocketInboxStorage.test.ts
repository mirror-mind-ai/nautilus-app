import { beforeEach, describe, expect, it, vi } from "vitest";

const invoke = vi.fn();
const listen = vi.fn();
vi.mock("@tauri-apps/api/core", () => ({ invoke }));
vi.mock("@tauri-apps/api/event", () => ({ listen }));

// CV-021.DS-005: the window's side of the computer's record of the phone's messages.

describe("CV-021.DS-005: the window reads and refuses the phone's messages", () => {
  beforeEach(() => {
    invoke.mockReset();
    listen.mockReset();
  });

  it("reads the messages waiting for it", async () => {
    const { loadPendingPocketMessages } = await import("../app/pocketInboxStorage");
    const waiting = [{ messageId: "pm-0123456789abcdef01234567", subjectKey: "my-mirror", text: "Hello", receivedAt: 10 }];
    invoke.mockResolvedValueOnce(waiting);
    await expect(loadPendingPocketMessages()).resolves.toEqual(waiting);
    expect(invoke).toHaveBeenCalledWith("pocket_pending_messages");
  });

  it("reads nothing it cannot trust as a message", async () => {
    const { loadPendingPocketMessages } = await import("../app/pocketInboxStorage");
    invoke.mockResolvedValueOnce([{ messageId: "pm-x", subjectKey: "my-mirror" }]);
    await expect(loadPendingPocketMessages()).rejects.toThrow();
  });

  it("refuses a message with the reason the phone will show", async () => {
    const { refusePocketMessage } = await import("../app/pocketInboxStorage");
    invoke.mockResolvedValueOnce(true);
    await expect(refusePocketMessage("pm-0123456789abcdef01234567", "The model is not available.")).resolves.toBe(true);
    expect(invoke).toHaveBeenCalledWith("pocket_refuse_message", { messageId: "pm-0123456789abcdef01234567", reason: "The model is not available." });
  });

  it("hears that a message arrived", async () => {
    const { listenForPocketMessages, POCKET_MESSAGE_EVENT } = await import("../app/pocketInboxStorage");
    const stop = vi.fn();
    listen.mockResolvedValueOnce(stop);
    const arrived = vi.fn();
    await expect(listenForPocketMessages(arrived)).resolves.toBe(stop);
    expect(listen.mock.calls[0][0]).toBe(POCKET_MESSAGE_EVENT);
    expect(POCKET_MESSAGE_EVENT).toBe("nautilus-pocket-message");
    listen.mock.calls[0][1]({ payload: null });
    expect(arrived).toHaveBeenCalledTimes(1);
  });
});
