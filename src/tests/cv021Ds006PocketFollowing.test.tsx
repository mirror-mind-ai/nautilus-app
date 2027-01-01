import { renderToStaticMarkup } from "react-dom/server";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { ConversationScreen, type ConversationState } from "../pocket/ConversationScreen";
import {
  RECONNECT_DELAYS_MS,
  SILENCE_LIMIT_MS,
  createEventParser,
  endsTurn,
  eventsPath,
  followSubject,
  liveTurnAfter,
  readFollowEvent,
  type FollowEvent,
  type LiveTurn,
} from "../pocket/following";
import { emptyComposer } from "../pocket/sending";

// CV-021.DS-006: the phone follows a subject's turns as server-sent events, read with fetch because
// EventSource cannot send the token, and resumes from its last event without repeating text.

const journey = { kind: "journey" as const, id: "my-mirror", name: "Meu Mirror" };

describe("CV-021.DS-006: reading server-sent events", () => {
  it("reads id, event and data, skips comments, and joins data lines", () => {
    const parser = createEventParser();
    expect(parser.push(": alive\n\nid: 7-1\nevent: turn_started\ndata: {\"runId\":\"r1\"}\n\n")).toEqual([
      { id: "7-1", event: "turn_started", data: "{\"runId\":\"r1\"}" },
    ]);
    expect(parser.push("id: 7-2\nevent: note\ndata: one\ndata:two\n\n")).toEqual([{ id: "7-2", event: "note", data: "one\ntwo" }]);
  });

  it("keeps a line cut between chunks, including a CRLF cut in the middle", () => {
    const parser = createEventParser();
    expect(parser.push("id: 7-3\r\nevent: text_de")).toEqual([]);
    expect(parser.push("lta\r\ndata: {\"runId\":\"r1\",\"part\":1,\"text\":\"o\"}\r")).toEqual([]);
    expect(parser.push("\n\r\n")).toEqual([{ id: "7-3", event: "text_delta", data: "{\"runId\":\"r1\",\"part\":1,\"text\":\"o\"}" }]);
    // A CR that ends a chunk is not yet a line end, or the LF after it would be read as a blank line.
    expect(parser.push("data: a\r")).toEqual([]);
    expect(parser.push("\ndata: b\r\n\r\n")).toEqual([{ id: "7-3", event: "message", data: "a\nb" }]);
  });

  it("knows the Door's events and ignores anything else", () => {
    expect(readFollowEvent({ id: "7-1", event: "text_delta", data: "{\"runId\":\"r1\",\"part\":2,\"text\":\"olá\"}" }))
      .toEqual({ type: "text_delta", runId: "r1", part: 2, text: "olá" });
    expect(readFollowEvent({ id: "7-0", event: "turn_snapshot", data: "{\"state\":\"idle\"}" })).toEqual({ type: "turn_snapshot", state: "idle" });
    expect(readFollowEvent({ id: "7-1", event: "turn_settled", data: "{\"runId\":\"r1\"}" })).toEqual({ type: "turn_settled", runId: "r1" });
    expect(readFollowEvent({ id: "7-1", event: "something_new", data: "{}" })).toBeNull();
    expect(readFollowEvent({ id: "7-1", event: "text_delta", data: "not json" })).toBeNull();
    expect(readFollowEvent({ id: "7-1", event: "text_delta", data: "{\"runId\":\"r1\"}" })).toBeNull();
  });
});

describe("CV-021.DS-006: the live text of a turn", () => {
  const apply = (events: FollowEvent[]) => events.reduce<LiveTurn | null>(liveTurnAfter, null);

  it("grows within a part, starts over at a new part, and is gone when the turn ends", () => {
    const started: FollowEvent = { type: "turn_started", runId: "r1" };
    const delta = (part: number, text: string): FollowEvent => ({ type: "text_delta", runId: "r1", part, text });
    expect(apply([started])).toEqual({ runId: "r1", part: 0, text: "" });
    expect(apply([started, delta(1, "Vou "), delta(1, "ler.")])).toEqual({ runId: "r1", part: 1, text: "Vou ler." });
    expect(apply([started, delta(1, "Vou ler."), delta(2, "Pron"), delta(2, "to.")])).toEqual({ runId: "r1", part: 2, text: "Pronto." });
    for (const type of ["turn_settled", "turn_failed", "turn_cancelled"] as const) {
      expect(apply([started, delta(1, "x"), { type, runId: "r1" }])).toBeNull();
    }
  });

  it("takes a running snapshot as it is, and no snapshot of an ended turn", () => {
    expect(apply([{ type: "turn_snapshot", state: "running", runId: "r2", part: 3, text: "metade" }, { type: "text_delta", runId: "r2", part: 3, text: " e fim" }]))
      .toEqual({ runId: "r2", part: 3, text: "metade e fim" });
    expect(apply([{ type: "turn_started", runId: "r1" }, { type: "turn_snapshot", state: "idle" }])).toBeNull();
    expect(apply([{ type: "turn_started", runId: "r1" }, { type: "turn_snapshot", state: "settled", runId: "r1", part: 1, text: "fim" }])).toBeNull();
  });

  it("says which events call for reading the Conversation again", () => {
    expect(endsTurn({ type: "turn_settled", runId: "r1" })).toBe(true);
    expect(endsTurn({ type: "turn_failed", runId: "r1" })).toBe(true);
    expect(endsTurn({ type: "turn_cancelled", runId: "r1" })).toBe(true);
    expect(endsTurn({ type: "turn_snapshot", state: "settled", runId: "r1", part: 1, text: "fim" })).toBe(true);
    expect(endsTurn({ type: "turn_snapshot", state: "idle" })).toBe(false);
    expect(endsTurn({ type: "turn_started", runId: "r1" })).toBe(false);
    expect(endsTurn({ type: "text_delta", runId: "r1", part: 1, text: "x" })).toBe(false);
  });
});

type Connection = { init?: RequestInit; send: (text: string) => void; end: () => void };

/** A Door whose streams the test writes to, one connection at a time. */
function streamingDoor(statuses: number[] = []) {
  const connections: Connection[] = [];
  const request = vi.fn(async (_path: string, init?: RequestInit) => {
    const status = statuses.shift() ?? 200;
    if (status !== 200) return new Response(JSON.stringify({ error: "x", message: "x" }), { status });
    let controller!: ReadableStreamDefaultController<Uint8Array>;
    const body = new ReadableStream<Uint8Array>({ start: (c) => { controller = c; } });
    init?.signal?.addEventListener("abort", () => {
      try { controller.error(new DOMException("aborted", "AbortError")); } catch { /* already closed */ }
    });
    connections.push({
      init,
      send: (text) => controller.enqueue(new TextEncoder().encode(text)),
      end: () => controller.close(),
    });
    return new Response(body, { status: 200, headers: { "content-type": "text/event-stream" } });
  });
  return { connections, request };
}

const header = (connection: Connection, name: string) => new Headers(connection.init?.headers).get(name);
const settle = async () => {
  for (let index = 0; index < 10; index += 1) await Promise.resolve();
};

describe("CV-021.DS-006: following a subject from the phone", () => {
  beforeEach(() => vi.useFakeTimers());
  afterEach(() => vi.useRealTimers());

  it("asks for the subject's events with the token and hands each event over in order", async () => {
    expect(eventsPath(journey)).toBe("/pocket/api/v1/subjects/journey/my-mirror/events");
    const door = streamingDoor();
    const events: FollowEvent[] = [];
    const follower = followSubject("tok", journey, { onEvent: (event) => events.push(event), onUnpaired: () => {} }, { request: door.request });
    await settle();
    expect(door.request.mock.calls[0][0]).toBe(eventsPath(journey));
    expect(header(door.connections[0], "Authorization")).toBe("Bearer tok");
    expect(header(door.connections[0], "Accept")).toBe("text/event-stream");
    expect(header(door.connections[0], "Last-Event-ID")).toBeNull();
    door.connections[0].send("id: 7-0\nevent: turn_snapshot\ndata: {\"state\":\"idle\"}\n\n: alive\n\nid: 7-1\nevent: turn_started\ndata: {\"runId\":\"r1\"}\n\n");
    await settle();
    expect(events).toEqual([{ type: "turn_snapshot", state: "idle" }, { type: "turn_started", runId: "r1" }]);
    follower.stop();
  });

  it("connects again after a drop, a second later, from the last event it had", async () => {
    const door = streamingDoor();
    const events: FollowEvent[] = [];
    const follower = followSubject("tok", journey, { onEvent: (event) => events.push(event), onUnpaired: () => {} }, { request: door.request });
    await settle();
    door.connections[0].send("id: 7-1\nevent: turn_started\ndata: {\"runId\":\"r1\"}\n\n");
    door.connections[0].end();
    await settle();
    expect(door.connections).toHaveLength(1);
    await vi.advanceTimersByTimeAsync(RECONNECT_DELAYS_MS[0]);
    expect(door.connections).toHaveLength(2);
    expect(header(door.connections[1], "Last-Event-ID")).toBe("7-1");
    follower.stop();
  });

  it("backs off while the computer does not answer, and starts over once it does", async () => {
    const door = streamingDoor([502, 503, 502]);
    const follower = followSubject("tok", journey, { onEvent: () => {}, onUnpaired: () => {} }, { request: door.request });
    await settle();
    expect(door.request).toHaveBeenCalledTimes(1);
    await vi.advanceTimersByTimeAsync(RECONNECT_DELAYS_MS[0]);
    expect(door.request).toHaveBeenCalledTimes(2);
    await vi.advanceTimersByTimeAsync(RECONNECT_DELAYS_MS[1] - 1);
    expect(door.request).toHaveBeenCalledTimes(2);
    await vi.advanceTimersByTimeAsync(1);
    expect(door.request).toHaveBeenCalledTimes(3);
    await vi.advanceTimersByTimeAsync(RECONNECT_DELAYS_MS[2]);
    expect(door.connections).toHaveLength(1);
    door.connections[0].end();
    await settle();
    await vi.advanceTimersByTimeAsync(RECONNECT_DELAYS_MS[0]);
    expect(door.connections).toHaveLength(2);
    follower.stop();
  });

  it("treats a silence longer than the limit as a drop and connects again at once", async () => {
    const door = streamingDoor();
    const follower = followSubject("tok", journey, { onEvent: () => {}, onUnpaired: () => {} }, { request: door.request });
    await settle();
    door.connections[0].send("id: 7-4\nevent: turn_started\ndata: {\"runId\":\"r1\"}\n\n");
    await settle();
    await vi.advanceTimersByTimeAsync(SILENCE_LIMIT_MS - 1);
    expect(door.connections).toHaveLength(1);
    await vi.advanceTimersByTimeAsync(1);
    expect(door.connections).toHaveLength(2);
    expect(header(door.connections[1], "Last-Event-ID")).toBe("7-4");
    follower.stop();
  });

  it("a sign of life keeps the stream, and the phone seen again connects at once", async () => {
    const door = streamingDoor();
    const follower = followSubject("tok", journey, { onEvent: () => {}, onUnpaired: () => {} }, { request: door.request });
    await settle();
    await vi.advanceTimersByTimeAsync(SILENCE_LIMIT_MS - 1000);
    door.connections[0].send(": alive\n\n");
    await settle();
    await vi.advanceTimersByTimeAsync(2000);
    expect(door.connections).toHaveLength(1);
    follower.reconnect();
    await settle();
    expect(door.connections).toHaveLength(2);
    follower.stop();
  });

  it("goes back to pairing on 401, stops on an unknown subject, and stops when asked", async () => {
    const unpaired = vi.fn();
    const refused = streamingDoor([401]);
    followSubject("tok", journey, { onEvent: () => {}, onUnpaired: unpaired }, { request: refused.request });
    await settle();
    expect(unpaired).toHaveBeenCalledTimes(1);
    await vi.advanceTimersByTimeAsync(60_000);
    expect(refused.request).toHaveBeenCalledTimes(1);

    const unknown = streamingDoor([404]);
    followSubject("tok", journey, { onEvent: () => {}, onUnpaired: () => {} }, { request: unknown.request });
    await vi.advanceTimersByTimeAsync(60_000);
    expect(unknown.request).toHaveBeenCalledTimes(1);

    const door = streamingDoor();
    const follower = followSubject("tok", journey, { onEvent: () => {}, onUnpaired: () => {} }, { request: door.request });
    await settle();
    follower.stop();
    await vi.advanceTimersByTimeAsync(120_000);
    expect(door.request).toHaveBeenCalledTimes(1);
  });
});

describe("CV-021.DS-006: the live text on the screen", () => {
  const ready: ConversationState = {
    phase: "ready",
    page: { entries: [{ id: "u1", role: "user", text: "Responda só: olá", createdAt: "t" }], before: null, running: true },
    loadingEarlier: false,
  };
  const render = (live: LiveTurn | null) => renderToStaticMarkup(
    <ConversationScreen
      subject={journey}
      state={ready}
      personaName={(id) => id}
      onBack={() => {}}
      onLoadEarlier={() => {}}
      onRetry={() => {}}
      composer={emptyComposer}
      onType={() => {}}
      onSend={() => {}}
      live={live}
    />,
  );

  it("shows the answer as it is written, below the request, while the turn runs", () => {
    const html = render({ runId: "r1", part: 1, text: "olá do celular" });
    expect(html).toContain("pocket-entry-live");
    expect(html.indexOf("Responda só: olá")).toBeLessThan(html.indexOf("olá do celular"));
    expect(html).toContain("A turn is running on the computer.");
  });

  it("says a turn runs when the stream says so, even if the page was read before it started", () => {
    const idle: ConversationState = { ...ready, page: { ...ready.page, running: false } };
    const html = (live: LiveTurn | null) => renderToStaticMarkup(
      <ConversationScreen subject={journey} state={idle} personaName={(id) => id} onBack={() => {}} onLoadEarlier={() => {}}
        onRetry={() => {}} composer={emptyComposer} onType={() => {}} onSend={() => {}} live={live} />,
    );
    expect(html({ runId: "r1", part: 0, text: "" })).toContain("A turn is running on the computer.");
    expect(html(null)).not.toContain("A turn is running on the computer.");
  });

  it("shows no answer before the agent writes one", () => {
    expect(render({ runId: "r1", part: 0, text: "" })).not.toContain("pocket-entry-live");
    expect(render(null)).not.toContain("pocket-entry-live");
  });
});
