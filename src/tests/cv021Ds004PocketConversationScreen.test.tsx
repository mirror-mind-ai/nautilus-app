import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { ConversationScreen, type ConversationState } from "../pocket/ConversationScreen";
import { SubjectListScreen } from "../pocket/SubjectListScreen";
import {
  StaleCursorError,
  attachmentLine,
  conversationPath,
  entryText,
  keepPlace,
  loadConversationPage,
  withEarlierPage,
  type ConversationEntry,
  type ConversationPage,
} from "../pocket/conversation";
import { DOOR_UNREACHABLE, UnpairedError } from "../pocket/subjectList";
import { emptyComposer } from "../pocket/sending";

// CV-021.DS-004: the phone reads a subject's Conversation from its end, a page at a time, and shows
// the requests and each turn's final answer, cleaned as the window cleans them.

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

const page: ConversationPage = {
  entries: [
    { id: "u1", role: "user", text: "What is open?", createdAt: "2026-12-31T10:00:00Z" },
    { id: "a1", role: "assistant", text: "Two Change Requests.", createdAt: "2026-12-31T10:00:05Z", persona: "writer" },
  ],
  before: "u1",
  running: false,
};

describe("CV-021.DS-004: reading a page of a Conversation", () => {
  it("asks the Door for a subject's Conversation by kind and id, from the end or before a cursor", () => {
    expect(conversationPath(journey)).toBe("/pocket/api/v1/subjects/journey/my-mirror/conversation");
    expect(conversationPath(persona, "u1~unfinished")).toBe(
      "/pocket/api/v1/subjects/persona/strategist/conversation?before=u1~unfinished",
    );
  });

  it("sends the token and accepts the Door's page", async () => {
    const { calls, request } = door(200, page);
    await expect(loadConversationPage("tok", journey, null, request)).resolves.toEqual(page);
    expect(calls[0].path).toBe(conversationPath(journey));
    expect(new Headers(calls[0].init?.headers).get("Authorization")).toBe("Bearer tok");
  });

  it("goes back to pairing on 401, reloads from the end on a stale cursor, and says any other refusal", async () => {
    await expect(loadConversationPage("tok", journey, null, door(401, { error: "unauthenticated", message: "x" }).request))
      .rejects.toBeInstanceOf(UnpairedError);
    await expect(loadConversationPage("tok", journey, "u1", door(409, { error: "cursor_stale", message: "changed" }).request))
      .rejects.toBeInstanceOf(StaleCursorError);
    await expect(loadConversationPage("tok", journey, null, door(409, { error: "other_build", message: "Another build." }).request))
      .rejects.toThrow("Another build.");
    await expect(loadConversationPage("tok", journey, null, door(502, undefined).request)).rejects.toThrow(DOOR_UNREACHABLE);
    const offline = async () => { throw new TypeError("Failed to fetch"); };
    await expect(loadConversationPage("tok", journey, null, offline)).rejects.toThrow(DOOR_UNREACHABLE);
    await expect(loadConversationPage("tok", journey, null, door(200, { entries: "no" }).request)).rejects.toThrow();
  });

  it("puts an earlier page above the entries already shown, keeping their cursor", () => {
    const later: ConversationPage = { entries: [{ id: "u2", role: "user", text: "And?", createdAt: "t" }], before: "u2", running: true };
    const merged = withEarlierPage(later, page);
    expect(merged.entries.map((entry) => entry.id)).toEqual(["u1", "a1", "u2"]);
    expect(merged.before).toBe("u1");
    expect(merged.running).toBe(true);
  });

  it("keeps the reader's place when an earlier page grows the screen above it", () => {
    expect(keepPlace({ height: 1000, top: 40 }, 1600)).toBe(640);
  });

  it("cleans an answer as the window does, and keeps a request as typed", () => {
    expect(entryText({ id: "a", role: "assistant", text: "⏳ Working\nDone.", createdAt: "t" })).toBe("Done.");
    expect(entryText({ id: "u", role: "user", text: "  spaced  ", createdAt: "t" })).toBe("  spaced  ");
    expect(attachmentLine(1)).toBe("1 file attached");
    expect(attachmentLine(3)).toBe("3 files attached");
  });
});

function screen(state: ConversationState, subject: typeof journey | typeof persona = journey) {
  return renderToStaticMarkup(
    <ConversationScreen
      subject={subject}
      state={state}
      personaName={(id) => (id === "writer" ? "Writer" : id)}
      onBack={() => {}}
      onLoadEarlier={() => {}}
      onRetry={() => {}}
      composer={emptyComposer}
      onType={() => {}}
      onSend={() => {}}
    />,
  );
}

const ready = (entries: ConversationEntry[], extra: Partial<ConversationPage> = {}): ConversationState => ({
  phase: "ready",
  page: { entries, before: null, running: false, ...extra },
  loadingEarlier: false,
});

describe("CV-021.DS-004: the Conversation screen", () => {
  it("names the subject, offers the way back, and shows the requests and answers in order", () => {
    const html = screen({ phase: "ready", page, loadingEarlier: false });
    expect(html).toContain("Meu Mirror");
    expect(html).toContain(">Back<");
    expect(html.indexOf("What is open?")).toBeLessThan(html.indexOf("Two Change Requests."));
    expect(html).toContain("pocket-entry-user");
    expect(html).toContain("pocket-entry-assistant");
  });

  it("signs an answer discreetly with the persona's name", () => {
    expect(screen({ phase: "ready", page, loadingEarlier: false })).toContain("◇ Writer");
  });

  it("offers earlier messages only while there are some, and says when they load", () => {
    expect(screen({ phase: "ready", page, loadingEarlier: false })).toContain("Load earlier messages");
    expect(screen({ phase: "ready", page, loadingEarlier: true })).toContain("Loading…");
    expect(screen(ready(page.entries))).not.toContain("Load earlier messages");
  });

  it("shows a short line for attachments, a closed chapter and a turn that did not finish", () => {
    const html = screen(ready([
      { id: "u1", role: "user", text: "", createdAt: "t", attachments: 2, chapter: true },
      { id: "u1~unfinished", role: "assistant", text: "", createdAt: "t", unfinished: true },
    ]));
    expect(html).toContain("2 files attached");
    expect(html).toContain("A chapter closed here");
    expect(html).toContain("This turn did not finish.");
    expect(html.indexOf("A chapter closed here")).toBeLessThan(html.indexOf("2 files attached"));
  });

  it("says when a turn runs on the computer and when there is nothing yet", () => {
    expect(screen(ready(page.entries, { running: true }))).toContain("A turn is running on the computer.");
    expect(screen(ready([]))).toContain("No messages yet.");
  });

  it("says it is loading, and says why the Conversation did not come", () => {
    expect(screen({ phase: "loading" })).toContain("Loading…");
    const failed = screen({ phase: "failed", message: "Another build." });
    expect(failed).toContain("Another build.");
    expect(failed).toContain("Try again");
  });
});

describe("CV-021.DS-004: a subject opens from the list", () => {
  it("makes each subject a button", () => {
    const list = { journeys: [{ id: "my-mirror", name: "Meu Mirror", running: false }], personas: [{ id: "strategist", name: "Strategist", running: true }] };
    // CV-021.DS-008: Journeys and personas sit in their own sections now.
    for (const section of ["journeys", "personas"] as const) {
      const html = renderToStaticMarkup(<SubjectListScreen state={{ phase: "ready", list }} section={section} onOpen={() => {}} />);
      expect(html.match(/<button type="button" class="pocket-subject-open"/g)).toHaveLength(1);
    }
  });
});
