import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { ConversationScreen, type ConversationState } from "../pocket/ConversationScreen";
import {
  MESSAGE_TEXT_MAX_CHARS,
  composerAfterAnswer,
  composerAfterFailure,
  composerSending,
  composerTyped,
  emptyComposer,
  messagePath,
  messagesPath,
  newClientMessageId,
  readMessageStatus,
  sendMessage,
  sentStateLine,
  type Composer,
  type MessageStatus,
} from "../pocket/sending";
import { DOOR_UNREACHABLE, UnpairedError } from "../pocket/subjectList";

// CV-021.DS-005: the phone sends a message to a subject and follows it until the turn settles,
// keeping the text whenever the computer did not take it.

type Call = { path: string; init?: RequestInit };

function door(status: number, body: unknown) {
  const calls: Call[] = [];
  const request = async (path: string, init?: RequestInit) => {
    calls.push({ path, init });
    return new Response(body === undefined ? "" : JSON.stringify(body), { status, headers: { "content-type": "application/json" } });
  };
  return { calls, request };
}

const journey = { kind: "journey" as const, id: "my-mirror", name: "Meu Mirror" };
const persona = { kind: "persona" as const, id: "strategist", name: "Strategist" };
const sent: MessageStatus = { messageId: "pm-0123456789abcdef01234567", state: "sent" };

describe("CV-021.DS-005: sending a message to the Door", () => {
  it("posts to the subject's messages with the token, the client's id and the text", async () => {
    expect(messagesPath(journey)).toBe("/pocket/api/v1/subjects/journey/my-mirror/messages");
    expect(messagePath(persona, sent.messageId)).toBe(`/pocket/api/v1/subjects/persona/strategist/messages/${sent.messageId}`);
    const { calls, request } = door(202, sent);
    await expect(sendMessage("tok", journey, "client-0001", "Hello", request)).resolves.toEqual(sent);
    expect(calls[0].path).toBe(messagesPath(journey));
    expect(calls[0].init?.method).toBe("POST");
    expect(new Headers(calls[0].init?.headers).get("Authorization")).toBe("Bearer tok");
    expect(new Headers(calls[0].init?.headers).get("Content-Type")).toBe("application/json");
    expect(JSON.parse(String(calls[0].init?.body))).toEqual({ clientMessageId: "client-0001", text: "Hello" });
  });

  it("says the Door's refusal, goes back to pairing on 401, and says when the computer did not answer", async () => {
    await expect(sendMessage("tok", journey, "client-0001", "Hello", door(409, { error: "busy", message: "A turn is running." }).request))
      .rejects.toThrow("A turn is running.");
    await expect(sendMessage("tok", journey, "client-0001", "Hello", door(403, { error: "read_only", message: "This device can only read." }).request))
      .rejects.toThrow("This device can only read.");
    await expect(sendMessage("tok", journey, "client-0001", "Hello", door(401, { error: "unauthenticated", message: "x" }).request))
      .rejects.toBeInstanceOf(UnpairedError);
    await expect(sendMessage("tok", journey, "client-0001", "Hello", async () => { throw new TypeError("offline"); }))
      .rejects.toThrow(DOOR_UNREACHABLE);
    await expect(sendMessage("tok", journey, "client-0001", "Hello", door(502, undefined).request)).rejects.toThrow(DOOR_UNREACHABLE);
  });

  it("reads what became of a message it sent", async () => {
    const running: MessageStatus = { messageId: sent.messageId, state: "running", runId: "run-1" };
    const { calls, request } = door(200, running);
    await expect(readMessageStatus("tok", journey, sent.messageId, request)).resolves.toEqual(running);
    expect(calls[0].path).toBe(messagePath(journey, sent.messageId));
    await expect(readMessageStatus("tok", journey, sent.messageId, door(200, { messageId: "x", state: "lost" }).request)).rejects.toThrow();
  });

  it("makes ids the Door accepts, a new one each time", () => {
    const first = newClientMessageId();
    expect(first).toMatch(/^[A-Za-z0-9_-]{8,64}$/);
    expect(newClientMessageId()).not.toBe(first);
  });

  it("has the composer's ceiling", () => {
    expect(MESSAGE_TEXT_MAX_CHARS).toBe(51_200);
  });
});

describe("CV-021.DS-005: the composer", () => {
  const typed = composerTyped(emptyComposer, "Hello");

  it("keeps one id for a text until the computer has answered it, so a retry is the same message", () => {
    const sending = composerSending(typed, "client-0001");
    expect(sending).toMatchObject({ phase: "sending", clientMessageId: "client-0001", text: "Hello" });
    const unanswered = composerAfterFailure(sending, DOOR_UNREACHABLE);
    expect(unanswered).toMatchObject({ phase: "idle", text: "Hello", clientMessageId: "client-0001", error: DOOR_UNREACHABLE });
    expect(composerSending(unanswered, "client-0002").clientMessageId).toBe("client-0001");
  });

  it("makes a changed text a new message", () => {
    const unanswered = composerAfterFailure(composerSending(typed, "client-0001"), "busy");
    const changed = composerTyped(unanswered, "Hello again");
    expect(changed).toMatchObject({ text: "Hello again", clientMessageId: null, error: null });
    expect(composerTyped(unanswered, "Hello")).toBe(unanswered);
  });

  it("follows a message the computer kept, and keeps its text while it waits", () => {
    const following = composerAfterAnswer(composerSending(typed, "client-0001"), sent);
    expect(following).toMatchObject({ phase: "following", text: "Hello", status: sent });
    const waiting = composerAfterAnswer(following, { ...sent, state: "waiting" });
    expect(waiting).toMatchObject({ phase: "following", text: "Hello" });
  });

  it("empties once the turn settled, and gives the text back with the reason when it was refused", () => {
    const following = composerAfterAnswer(composerSending(typed, "client-0001"), sent);
    expect(composerAfterAnswer(following, { ...sent, state: "settled", runId: "run-1" })).toEqual(emptyComposer);
    const refused = composerAfterAnswer(following, { ...sent, state: "refused", reason: "The model is not available." });
    expect(refused).toMatchObject({ phase: "idle", text: "Hello", clientMessageId: null, error: "The model is not available." });
  });

  it("says each state in words, and nothing once settled", () => {
    expect(sentStateLine("sent")).toBe("Sent. The computer has it.");
    expect(sentStateLine("waiting")).toBe("Waiting for the computer's window.");
    expect(sentStateLine("running")).toBe("A turn is running on the computer.");
    expect(sentStateLine("settled")).toBe("");
  });
});

describe("CV-021.DS-005: the composer on the screen", () => {
  const ready: ConversationState = {
    phase: "ready",
    page: { entries: [{ id: "u1", role: "user", text: "Earlier", createdAt: "2026-12-31T10:00:00Z" }], before: null, running: false },
    loadingEarlier: false,
  };
  const render = (composer: Composer, state: ConversationState = ready) => renderToStaticMarkup(
    <ConversationScreen
      subject={journey}
      state={state}
      personaName={(id) => id}
      onBack={() => undefined}
      onLoadEarlier={() => undefined}
      onRetry={() => undefined}
      composer={composer}
      onType={() => undefined}
      onSend={() => undefined}
    />,
  );

  it("offers a message field and Send, disabled while the field is empty", () => {
    const html = render(emptyComposer);
    expect(html).toContain('aria-label="Message"');
    expect(html).toContain(`maxLength="${MESSAGE_TEXT_MAX_CHARS}"`);
    expect(html).toMatch(/<button type="button" class="pocket-send" disabled="">Send<\/button>/);
    expect(render(composerTyped(emptyComposer, "Hello"))).toMatch(/<button type="button" class="pocket-send">Send<\/button>/);
  });

  it("shows the message sent below the Conversation with its state while the computer has not started it", () => {
    const following = composerAfterAnswer(composerSending(composerTyped(emptyComposer, "Hello"), "client-0001"), sent);
    const html = render(following);
    // CV-021.DS-008: the bubble sits beside the person's photo.
    expect(html).toMatch(/<li class="pocket-entry pocket-entry-user pocket-entry-pending">(?:(?!<\/li>).)*<p class="pocket-entry-text">Hello<\/p><p class="pocket-entry-note">Sent. The computer has it.<\/p>/);
    expect(html).toMatch(/<button type="button" class="pocket-send" disabled="">Sending…<\/button>/);
    const waiting = render(composerAfterAnswer(following, { ...sent, state: "waiting" }));
    expect(waiting).toContain("Waiting for the computer&#x27;s window.");
  });

  it("shows no pending message once the turn runs, since the Conversation read again holds it", () => {
    const running = composerAfterAnswer(composerAfterAnswer(composerSending(composerTyped(emptyComposer, "Hello"), "client-0001"), sent), { ...sent, state: "running", runId: "run-1" });
    const html = render(running, { ...ready, page: { ...ready.page, running: true } });
    expect(html).not.toContain("pocket-entry-pending");
    expect(html).toContain("A turn is running on the computer.");
  });

  it("says why a message was not taken and keeps its text in the field", () => {
    const refused = composerAfterFailure(composerSending(composerTyped(emptyComposer, "Hello"), "client-0001"), "A turn is running.");
    const html = render(refused);
    expect(html).toContain('<p class="pocket-send-error" role="alert">A turn is running.</p>');
    expect(html).toContain(">Hello</textarea>");
  });

  it("has no composer before the Conversation is read", () => {
    expect(render(emptyComposer, { phase: "loading" })).not.toContain('aria-label="Message"');
  });
});
