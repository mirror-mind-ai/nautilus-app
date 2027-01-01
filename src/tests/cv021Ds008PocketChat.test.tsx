import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { ConversationScreen, type ChatLooks, type ConversationState } from "../pocket/ConversationScreen";
import type { ConversationEntry } from "../pocket/conversation";
import { answerOwner, bubbleTime, dayLabel, withDays } from "../pocket/chat";
import { emptyComposer } from "../pocket/sending";
import mainSource from "../pocket/main.tsx?raw";

// CV-021.DS-008, slice 3: a Conversation shown as a chat. The person's messages on the right with
// their photo, the agent's on the left with the picture of the persona that answered, a time on each
// and a date between days.

const at = (year: number, month: number, day: number, hour = 12, minute = 0) => new Date(year, month - 1, day, hour, minute).toISOString();
const NOW = new Date(2027, 0, 1, 18, 30);

const journey = { kind: "journey" as const, id: "my-mirror", name: "Meu Mirror" };
const persona = { kind: "persona" as const, id: "doctor", name: "Doctor" };

const entries: ConversationEntry[] = [
  { id: "u0", role: "user", text: "Old question", createdAt: at(2026, 12, 9, 16, 4) },
  { id: "u1", role: "user", text: "What is open?", createdAt: at(2027, 1, 1, 12, 40) },
  { id: "a1", role: "assistant", text: "Two Change Requests.", createdAt: at(2027, 1, 1, 12, 43), persona: "writer" },
  { id: "u2", role: "user", text: "And the Journey?", createdAt: at(2027, 1, 1, 12, 50) },
  { id: "a2", role: "assistant", text: "It is quiet.", createdAt: at(2027, 1, 1, 12, 51) },
];

describe("CV-021.DS-008: time and days in the chat", () => {
  it("puts the time on each message, on the phone's clock", () => {
    expect(bubbleTime(at(2027, 1, 1, 9, 5))).toBe("09:05");
    expect(bubbleTime("t")).toBe("");
  });

  it("names each day as a messenger does", () => {
    expect(dayLabel(at(2027, 1, 1, 0, 5), NOW)).toBe("Today");
    expect(dayLabel(at(2026, 12, 31), NOW)).toBe("Yesterday");
    expect(dayLabel(at(2026, 12, 9), NOW)).toBe("December 9");
    expect(dayLabel(at(2025, 12, 9), NOW)).toBe("December 9, 2025");
  });

  it("puts a day before the first message of each day, and none for a message with no readable date", () => {
    const items = withDays([...entries.slice(0, 2), { id: "x", role: "user", text: "?", createdAt: "t" }, ...entries.slice(2, 3)], NOW);
    expect(items.map((item) => (item.kind === "day" ? item.label : item.entry.id))).toEqual(["December 9", "u0", "Today", "u1", "x", "a1"]);
  });

  it("gives an answer the picture of the persona that signed it, or else the subject's own", () => {
    const name = (id: string) => (id === "writer" ? "Writer" : id);
    expect(answerOwner(entries[2], journey, name)).toEqual({ kind: "persona", id: "writer", name: "Writer" });
    expect(answerOwner(entries[4], journey, name, "compass")).toEqual({ kind: "journey", id: "my-mirror", name: "Meu Mirror", icon: "compass" });
    expect(answerOwner(entries[4], persona, name)).toEqual({ kind: "persona", id: "doctor", name: "Doctor" });
  });
});

describe("CV-021.DS-008: the chat screen", () => {
  const ready = (list: ConversationEntry[], running = false): ConversationState => ({
    phase: "ready",
    page: { entries: list, before: null, running },
    loadingEarlier: false,
  });
  const looks: ChatLooks = {
    now: NOW,
    me: "blob:me",
    subjectPicture: "blob:journey",
    personaPicture: (id) => (id === "writer" ? "blob:writer" : undefined),
  };
  const render = (state: ConversationState, props: { subject?: typeof journey | typeof persona; looks?: ChatLooks } = {}) =>
    renderToStaticMarkup(
      <ConversationScreen
        subject={props.subject ?? journey}
        state={state}
        personaName={(id) => (id === "writer" ? "Writer" : id)}
        onBack={() => {}}
        onLoadEarlier={() => {}}
        onRetry={() => {}}
        composer={emptyComposer}
        onType={() => {}}
        onSend={() => {}}
        looks={props.looks ?? looks}
      />,
    );
  const bubbleOf = (html: string, text: string) => {
    const start = html.lastIndexOf("<li", html.indexOf(text));
    return html.slice(start, html.indexOf("</li>", start));
  };

  it("heads the chat with the subject's picture and name, and says working… while a turn runs", () => {
    const header = (html: string) => html.slice(html.indexOf("<header"), html.indexOf("</header>"));
    expect(header(render(ready(entries)))).toContain('src="blob:journey"');
    expect(header(render(ready(entries)))).toContain(">Meu Mirror<");
    expect(header(render(ready(entries)))).toContain(">Journey<");
    expect(header(render(ready(entries), { subject: persona }))).toContain(">Persona<");
    expect(header(render(ready(entries, true)))).toContain(">working…<");
  });

  it("shows the person's messages with their photo and the agent's with the picture of who answered", () => {
    const html = render(ready(entries));
    expect(bubbleOf(html, "What is open?")).toContain("pocket-entry-user");
    expect(bubbleOf(html, "What is open?")).toContain('src="blob:me"');
    expect(bubbleOf(html, "Two Change Requests.")).toContain('src="blob:writer"');
    expect(bubbleOf(html, "Two Change Requests.")).toContain("◇ Writer");
    expect(bubbleOf(html, "It is quiet.")).toContain('src="blob:journey"');
    expect(bubbleOf(render(ready(entries), { looks: { now: NOW } }), "What is open?")).toMatch(/pocket-avatar[^>]*>Y</);
  });

  it("puts the time in each bubble and a day between days", () => {
    const html = render(ready(entries));
    expect(bubbleOf(html, "Two Change Requests.")).toMatch(/class="pocket-bubble-time"[^>]*>12:43</);
    expect(html).toMatch(/class="pocket-pill pocket-day"[^>]*>December 9</);
    expect(html.indexOf(">December 9<")).toBeLessThan(html.indexOf("Old question"));
    expect(html.indexOf("Old question")).toBeLessThan(html.indexOf(">Today<"));
    expect(html.indexOf(">Today<")).toBeLessThan(html.indexOf("What is open?"));
  });

  it("makes the lines that are not messages small pills", () => {
    const html = render(ready([
      { id: "u1", role: "user", text: "Go", createdAt: at(2027, 1, 1), chapter: true },
      { id: "u1~unfinished", role: "assistant", text: "", createdAt: at(2027, 1, 1), unfinished: true },
    ]));
    expect(html).toMatch(/class="pocket-pill pocket-chapter"[^>]*>A chapter closed here</);
    expect(html).toMatch(/class="pocket-pill pocket-unfinished"[^>]*>This turn did not finish.</);
  });

  it("gives the answer being written and a stopped answer the agent's picture", () => {
    const live = renderToStaticMarkup(
      <ConversationScreen
        subject={journey}
        state={ready(entries.slice(0, 2), true)}
        personaName={(id) => id}
        onBack={() => {}}
        onLoadEarlier={() => {}}
        onRetry={() => {}}
        composer={emptyComposer}
        onType={() => {}}
        onSend={() => {}}
        looks={looks}
        live={{ runId: "r", part: 1, text: "Halfway" }}
        stopped={{ runId: "s", text: "Cut short" }}
      />,
    );
    expect(bubbleOf(live, "Halfway")).toContain('src="blob:journey"');
    expect(bubbleOf(live, "Cut short")).toContain('src="blob:journey"');
  });
});

describe("CV-021.DS-008: the chat's wiring", () => {
  it("gives the chat the pictures of the list it was opened from", () => {
    expect(mainSource).toContain("subjectPicture: picture({ kind: subject.kind, id: subject.id }),");
    expect(mainSource).toContain("me: picture({ kind: \"me\" }),");
    expect(mainSource).toContain("personaPicture: (id) => picture({ kind: \"persona\", id }),");
  });
});
