import { z } from "zod";
import type { ConversationSubject } from "./conversation";
import type { DoorRequest } from "./subjectList";

// CV-021.DS-006: the phone follows a subject's turns. The Door sends them as server-sent events,
// read here with fetch because EventSource cannot send the token. A phone that drops connects again
// with the last event id it had, and the Door sends only what came after it, or a snapshot of the
// turn when it cannot.

/** The Door says it is alive every 15 seconds; three silent heartbeats are a dropped connection. */
export const SILENCE_LIMIT_MS = 45_000;
/** How long the phone waits before connecting again, longer each time the computer does not answer. */
export const RECONNECT_DELAYS_MS = [1_000, 2_000, 5_000, 10_000];

type Subject = Pick<ConversationSubject, "kind" | "id">;

export type ServerSentEvent = { id: string | null; event: string; data: string };

const runSchema = z.object({ runId: z.string() });
const deltaSchema = z.object({ runId: z.string(), part: z.number().int().nonnegative(), text: z.string() });
const snapshotSchema = z.union([
  z.object({ state: z.literal("idle") }),
  z.object({
    state: z.enum(["running", "settled", "failed", "cancelled"]),
    runId: z.string(),
    part: z.number().int().nonnegative(),
    text: z.string(),
  }),
]);

export type FollowEvent =
  | { type: "turn_started"; runId: string }
  | { type: "text_delta"; runId: string; part: number; text: string }
  | { type: "turn_settled"; runId: string }
  | { type: "turn_failed"; runId: string }
  | { type: "turn_cancelled"; runId: string }
  | ({ type: "turn_snapshot" } & z.infer<typeof snapshotSchema>);

/** The answer being written: the text of the agent's current message. It exists only while the turn runs. */
export type LiveTurn = { runId: string; part: number; text: string };

export function eventsPath(subject: Subject): string {
  return `/pocket/api/v1/subjects/${subject.kind}/${encodeURIComponent(subject.id)}/events`;
}

/** Reads the stream as it arrives; a line cut between two chunks waits for the rest. */
export function createEventParser(): { push: (chunk: string) => ServerSentEvent[] } {
  let buffer = "";
  let id: string | null = null;
  let event = "";
  let data: string[] = [];
  return {
    push(chunk) {
      buffer += chunk;
      const events: ServerSentEvent[] = [];
      for (;;) {
        const end = /\r\n|\r|\n/.exec(buffer);
        // A CR at the very end may be the first half of a CRLF.
        if (!end || (end[0] === "\r" && end.index === buffer.length - 1)) break;
        const line = buffer.slice(0, end.index);
        buffer = buffer.slice(end.index + end[0].length);
        if (line === "") {
          if (data.length > 0) events.push({ id, event: event || "message", data: data.join("\n") });
          event = "";
          data = [];
          continue;
        }
        if (line.startsWith(":")) continue;
        const colon = line.indexOf(":");
        const field = colon < 0 ? line : line.slice(0, colon);
        const value = colon < 0 ? "" : line.slice(colon + 1).replace(/^ /, "");
        if (field === "data") data.push(value);
        else if (field === "event") event = value;
        else if (field === "id" && !value.includes("\0")) id = value;
      }
      return events;
    },
  };
}

function parsed<T>(schema: z.ZodType<T>, data: string): T | null {
  try {
    const result = schema.safeParse(JSON.parse(data));
    return result.success ? result.data : null;
  } catch {
    return null;
  }
}

export function readFollowEvent(event: ServerSentEvent): FollowEvent | null {
  switch (event.event) {
    case "turn_started":
    case "turn_settled":
    case "turn_failed":
    case "turn_cancelled": {
      const run = parsed(runSchema, event.data);
      return run ? { type: event.event, runId: run.runId } : null;
    }
    case "text_delta": {
      const delta = parsed(deltaSchema, event.data);
      return delta ? { type: "text_delta", ...delta } : null;
    }
    case "turn_snapshot": {
      const snapshot = parsed(snapshotSchema, event.data);
      return snapshot ? { type: "turn_snapshot", ...snapshot } : null;
    }
    default:
      return null;
  }
}

export function liveTurnAfter(live: LiveTurn | null, event: FollowEvent): LiveTurn | null {
  switch (event.type) {
    case "turn_started":
      return { runId: event.runId, part: 0, text: "" };
    case "text_delta":
      // Another agent message replaces the last one's text, as the Conversation keeps only the final answer.
      return live && live.runId === event.runId && live.part === event.part
        ? { ...live, text: live.text + event.text }
        : { runId: event.runId, part: event.part, text: event.text };
    case "turn_snapshot":
      return event.state === "running" ? { runId: event.runId, part: event.part, text: event.text } : null;
    default:
      return null;
  }
}

/** The turn ended, or may have ended while the phone was away: the Conversation holds its answer now. */
export function endsTurn(event: FollowEvent): boolean {
  switch (event.type) {
    case "turn_settled":
    case "turn_failed":
    case "turn_cancelled":
      return true;
    case "turn_snapshot":
      return event.state !== "idle" && event.state !== "running";
    default:
      return false;
  }
}

export type Follower = {
  stop: () => void;
  /** Connects again at once, from the last event: for a phone brought back to the page. */
  reconnect: () => void;
};

type Timer = ReturnType<typeof setTimeout>;

export function followSubject(
  token: string,
  subject: Subject,
  handlers: { onEvent: (event: FollowEvent) => void; onUnpaired: () => void },
  options: { request?: DoorRequest } = {},
): Follower {
  const request = options.request ?? fetch;
  let lastEventId: string | null = null;
  let current: AbortController | null = null;
  let stopped = false;
  let attempts = 0;
  let retryTimer: Timer | undefined;
  let silenceTimer: Timer | undefined;

  const clearTimers = () => {
    clearTimeout(retryTimer);
    clearTimeout(silenceTimer);
  };
  // Any byte, a sign of life included, shows the connection is alive.
  const heard = (mine: AbortController) => {
    clearTimeout(silenceTimer);
    silenceTimer = setTimeout(() => mine === current && connect(), SILENCE_LIMIT_MS);
  };
  const retry = (mine: AbortController) => {
    if (stopped || mine !== current) return;
    clearTimers();
    const delay = RECONNECT_DELAYS_MS[Math.min(attempts, RECONNECT_DELAYS_MS.length - 1)];
    attempts += 1;
    retryTimer = setTimeout(connect, delay);
  };
  const end = () => {
    stopped = true;
    clearTimers();
    current?.abort();
    current = null;
  };

  async function connect() {
    if (stopped) return;
    clearTimers();
    current?.abort();
    const mine = new AbortController();
    current = mine;
    heard(mine);
    const headers: Record<string, string> = { Authorization: `Bearer ${token}`, Accept: "text/event-stream" };
    if (lastEventId) headers["Last-Event-ID"] = lastEventId;
    let response: Response;
    try {
      response = await request(eventsPath(subject), { headers, signal: mine.signal, cache: "no-store" });
    } catch {
      retry(mine);
      return;
    }
    if (mine !== current) return;
    if (response.status === 401) {
      end();
      handlers.onUnpaired();
      return;
    }
    // A subject the Mirror no longer has: there is nothing to follow.
    if (response.status === 404) {
      end();
      return;
    }
    if (!response.ok || !response.body) {
      retry(mine);
      return;
    }
    attempts = 0;
    const reader = response.body.getReader();
    const decoder = new TextDecoder();
    const parser = createEventParser();
    try {
      for (;;) {
        const { done, value } = await reader.read();
        if (done || mine !== current) break;
        heard(mine);
        for (const received of parser.push(decoder.decode(value, { stream: true }))) {
          if (received.id) lastEventId = received.id;
          const event = readFollowEvent(received);
          if (event) handlers.onEvent(event);
        }
      }
    } catch {
      // Dropped, or aborted to connect again: either way the next connection resumes.
    }
    retry(mine);
  }

  void connect();
  return {
    stop: end,
    reconnect: () => {
      if (stopped) return;
      attempts = 0;
      void connect();
    },
  };
}
