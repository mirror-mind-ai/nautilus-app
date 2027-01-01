import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { ConversationScreen, type ConversationState } from "../pocket/ConversationScreen";
import { loadConversationPage, withEarlierPage, type ConversationEntry, type ConversationPage } from "../pocket/conversation";
import type { LiveTurn } from "../pocket/following";
import { emptyComposer, type Composer } from "../pocket/sending";
import {
  STOPPED_LINE,
  TURN_ENDED_LINE,
  stopOffer,
  stopPath,
  stopTurn,
  stoppedAfter,
  withoutUnfinishedEnd,
  type StoppedTurn,
} from "../pocket/stopping";
import { DOOR_UNREACHABLE, UnpairedError } from "../pocket/subjectList";
import mainSource from "../pocket/main.tsx?raw";

// CV-021.DS-007: a phone allowed to write stops the subject's running turn. Stop takes the place of
// Send while a turn runs; the text already shown stays, marked as stopped, with a line about what the
// agent may have left half done.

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
const RUN = "agent-run-2027-01-01T12:43:51.270Z";

describe("CV-021.DS-007: asking the Door to stop a turn", () => {
  it("posts to the subject's turn with the token and says the stop was asked", async () => {
    expect(stopPath(journey, RUN)).toBe(`/pocket/api/v1/subjects/journey/my-mirror/turns/${encodeURIComponent(RUN)}/cancel`);
    const { calls, request } = door(202, { runId: RUN, state: "cancelling" });
    await expect(stopTurn("tok", journey, RUN, request)).resolves.toBe("stopping");
    expect(calls[0].path).toBe(stopPath(journey, RUN));
    expect(calls[0].init?.method).toBe("POST");
    expect(new Headers(calls[0].init?.headers).get("Authorization")).toBe("Bearer tok");
  });

  it("takes a turn that already ended as an answer, not an error", async () => {
    await expect(stopTurn("tok", journey, RUN, door(409, { error: "turn_ended", message: "The turn had already ended." }).request))
      .resolves.toBe("ended");
    expect(TURN_ENDED_LINE).toBe("The turn had already ended.");
  });

  it("says the Door's refusal, goes back to pairing on 401, and says when the computer did not answer", async () => {
    await expect(stopTurn("tok", journey, RUN, door(403, { error: "read_only", message: "This device can only read." }).request))
      .rejects.toThrow("This device can only read.");
    await expect(stopTurn("tok", journey, RUN, door(409, { error: "busy", message: "Something else." }).request))
      .rejects.toThrow("Something else.");
    await expect(stopTurn("tok", journey, RUN, door(401, { error: "unauthenticated", message: "x" }).request))
      .rejects.toBeInstanceOf(UnpairedError);
    await expect(stopTurn("tok", journey, RUN, async () => { throw new TypeError("offline"); })).rejects.toThrow(DOOR_UNREACHABLE);
  });
});

describe("CV-021.DS-007: who is offered Stop", () => {
  it("offers the running turn to a device allowed to write, and nothing otherwise", () => {
    expect(stopOffer(RUN, "write")).toBe(RUN);
    expect(stopOffer(RUN, "read")).toBeNull();
    expect(stopOffer(RUN, undefined)).toBeNull();
    expect(stopOffer(null, "write")).toBeNull();
  });

  it("reads the device's permission with the Conversation and keeps it when an earlier page arrives", async () => {
    const page = { entries: [], before: "u1", running: true, permission: "write" };
    await expect(loadConversationPage("tok", journey, null, door(200, page).request)).resolves.toMatchObject({ permission: "write" });
    const shown: ConversationPage = { entries: [], before: "u1", running: true, permission: "write" };
    const earlier: ConversationPage = { entries: [], before: null, running: false, permission: "read" };
    expect(withEarlierPage(shown, earlier).permission).toBe("write");
  });
});

describe("CV-021.DS-007: the stopped turn", () => {
  const live: LiveTurn = { runId: RUN, part: 1, text: "Halfway through the" };

  it("keeps the text shown when the turn is cancelled", () => {
    expect(stoppedAfter(null, live, { type: "turn_cancelled", runId: RUN })).toEqual({ runId: RUN, text: "Halfway through the" });
    expect(stoppedAfter(null, null, { type: "turn_cancelled", runId: RUN })).toEqual({ runId: RUN, text: "" });
    expect(stoppedAfter(null, { ...live, runId: "other" }, { type: "turn_cancelled", runId: RUN })).toEqual({ runId: RUN, text: "" });
  });

  it("takes the text from a snapshot when the phone was away as the turn was cancelled", () => {
    expect(stoppedAfter(null, null, { type: "turn_snapshot", state: "cancelled", runId: RUN, part: 2, text: "Partly" }))
      .toEqual({ runId: RUN, text: "Partly" });
  });

  it("forgets it when another turn starts, and keeps it through anything else", () => {
    const stopped: StoppedTurn = { runId: RUN, text: "Halfway" };
    expect(stoppedAfter(stopped, null, { type: "turn_started", runId: "next" })).toBeNull();
    expect(stoppedAfter(stopped, null, { type: "turn_snapshot", state: "running", runId: "next", part: 0, text: "" })).toBeNull();
    expect(stoppedAfter(stopped, null, { type: "turn_snapshot", state: "idle" })).toBe(stopped);
    expect(stoppedAfter(stopped, null, { type: "turn_settled", runId: RUN })).toBe(stopped);
  });

  it("stands in for the Conversation's own mark of an unfinished last turn, and only that", () => {
    const asked: ConversationEntry = { id: "u1", role: "user", text: "Do it.", createdAt: "t1" };
    const unfinished: ConversationEntry = { id: "u1~unfinished", role: "assistant", text: "", createdAt: "t2", unfinished: true };
    const answer: ConversationEntry = { id: "a1", role: "assistant", text: "Done.", createdAt: "t2" };
    const stopped: StoppedTurn = { runId: RUN, text: "Halfway" };
    expect(withoutUnfinishedEnd([asked, unfinished], stopped)).toEqual([asked]);
    expect(withoutUnfinishedEnd([asked, unfinished], null)).toEqual([asked, unfinished]);
    expect(withoutUnfinishedEnd([asked, answer], stopped)).toEqual([asked, answer]);
    expect(withoutUnfinishedEnd([], stopped)).toEqual([]);
  });
});

describe("CV-021.DS-007: Stop on the screen", () => {
  const ready: ConversationState = {
    phase: "ready",
    page: {
      entries: [
        { id: "u1", role: "user", text: "Escreva dez parágrafos", createdAt: "t1" },
        { id: "u1~unfinished", role: "assistant", text: "", createdAt: "t2", unfinished: true },
      ],
      before: null,
      running: false,
      permission: "write",
    },
    loadingEarlier: false,
  };
  const render = (props: {
    stoppable?: string | null;
    stopAsked?: boolean;
    stopNote?: string | null;
    stopped?: StoppedTurn | null;
    live?: LiveTurn | null;
    composer?: Composer;
  }) => renderToStaticMarkup(
    <ConversationScreen
      subject={journey}
      state={ready}
      personaName={(id) => id}
      onBack={() => {}}
      onLoadEarlier={() => {}}
      onRetry={() => {}}
      composer={props.composer ?? emptyComposer}
      onType={() => {}}
      onSend={() => {}}
      live={props.live ?? null}
      stoppable={props.stoppable ?? null}
      stopAsked={props.stopAsked ?? false}
      stopNote={props.stopNote ?? null}
      stopped={props.stopped ?? null}
      onStop={() => {}}
    />,
  );

  it("puts Stop in place of Send while a turn it may stop runs", () => {
    const html = render({ stoppable: RUN, live: { runId: RUN, part: 0, text: "" } });
    expect(html).toContain("pocket-stop");
    expect(html).toMatch(/>Stop</);
    expect(html).not.toContain("pocket-send\"");
    const none = render({});
    expect(none).not.toContain("pocket-stop");
    expect(none).toMatch(/>Send</);
  });

  it("says the stop is on its way and is not pressed twice", () => {
    const html = render({ stoppable: RUN, stopAsked: true });
    expect(html).toMatch(/<button[^>]*class="pocket-stop"[^>]*disabled=""[^>]*>Stopping…</);
  });

  it("shows the text that was written, marked as stopped, in place of the unfinished mark", () => {
    const html = render({ stopped: { runId: RUN, text: "Halfway through the" } });
    expect(html).toContain("pocket-entry-stopped");
    expect(html).toContain("Halfway through the");
    expect(html).toContain(STOPPED_LINE);
    expect(STOPPED_LINE).toBe("The agent was stopped. Check what it was changing on the computer.");
    expect(html).not.toContain("This turn did not finish.");
    expect(render({})).toContain("This turn did not finish.");
  });

  it("shows the stopped text once, not also as the live answer", () => {
    const html = render({ stopped: { runId: RUN, text: "Halfway" }, live: { runId: RUN, part: 1, text: "Halfway" } });
    expect(html).not.toContain("pocket-entry-live");
    expect(html.match(/Halfway/g)).toHaveLength(1);
  });

  it("says a turn that had already ended, quietly", () => {
    const html = render({ stopNote: TURN_ENDED_LINE });
    expect(html).toContain("pocket-stop-note");
    expect(html).toContain(TURN_ENDED_LINE);
    expect(html).not.toContain("role=\"alert\"");
  });
});

describe("CV-021.DS-007: the wiring", () => {
  it("stops through the Door, offers Stop by the device's permission, and keeps the stopped turn from the stream", () => {
    expect(mainSource).toContain("stopTurn(token, subject, ");
    expect(mainSource).toContain("stopOffer(running, state.phase === \"ready\" ? state.page.permission : undefined)");
    expect(mainSource).toContain("stoppedAfter(current, before, event)");
  });
});
