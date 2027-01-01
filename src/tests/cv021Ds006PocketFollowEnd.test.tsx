import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import screenSource from "../pocket/ConversationScreen.tsx?raw";
import { ConversationScreen, NewTextBelow, type ConversationState } from "../pocket/ConversationScreen";
import { atEnd, placeAfter, type PageChange } from "../pocket/conversation";
import { emptyComposer } from "../pocket/sending";

// CV-021.DS-006: the answer grows below the reader. The screen follows it while the reader is at the
// end, and after a send; a reader who scrolled up keeps their place and is told that there is new text
// below, which one tap goes to (the Navigator, 2027-01-01; the rule of CR372 for the phone).

const line = 22;

describe("CV-021.DS-006: being at the end of the Conversation", () => {
  it("counts a reader within one line of the end as at the end", () => {
    expect(atEnd({ top: 400, height: 1000, viewport: 600 }, line)).toBe(true);
    expect(atEnd({ top: 378, height: 1000, viewport: 600 }, line)).toBe(true);
    expect(atEnd({ top: 377, height: 1000, viewport: 600 }, line)).toBe(false);
  });

  it("counts a page shorter than the screen as at the end", () => {
    expect(atEnd({ top: 0, height: 500, viewport: 600 }, line)).toBe(true);
  });
});

describe("CV-021.DS-006: where the screen goes when it changes", () => {
  const still: PageChange = { opened: false, earlierAbove: false, sent: false, grewBelow: false, atEnd: true };

  it("opens at the end", () => {
    expect(placeAfter({ ...still, opened: true, atEnd: false })).toEqual({ move: "end", newBelow: false });
  });

  it("keeps the reader's place when an earlier page arrives above, even as the page grows", () => {
    expect(placeAfter({ ...still, earlierAbove: true, grewBelow: true, atEnd: false })).toEqual({ move: "keep", newBelow: false });
  });

  it("follows the answer as it grows while the reader is at the end", () => {
    expect(placeAfter({ ...still, grewBelow: true })).toEqual({ move: "end", newBelow: false });
  });

  it("leaves a reader who scrolled up where they are, and says there is new text below", () => {
    expect(placeAfter({ ...still, grewBelow: true, atEnd: false })).toEqual({ move: "stay", newBelow: true });
  });

  it("goes to the end after a send, wherever the reader was", () => {
    expect(placeAfter({ ...still, sent: true, grewBelow: true, atEnd: false })).toEqual({ move: "end", newBelow: false });
    expect(placeAfter({ ...still, sent: true, atEnd: false })).toEqual({ move: "end", newBelow: false });
  });

  it("does nothing when nothing grew", () => {
    expect(placeAfter(still)).toEqual({ move: "stay", newBelow: false });
    expect(placeAfter({ ...still, atEnd: false })).toEqual({ move: "stay", newBelow: false });
  });
});

describe("CV-021.DS-006: the notice of new text below", () => {
  it("is a button that says there is new text below", () => {
    const html = renderToStaticMarkup(<NewTextBelow onShow={() => {}} />);
    expect(html).toContain('type="button"');
    expect(html).toContain("pocket-new-below");
    expect(html).toContain("New text below");
  });

  it("shows while there is new text below, above the message field, and goes to the end when tapped", () => {
    expect(screenSource).toContain("{newBelow ? <NewTextBelow onShow={toEnd} /> : null}");
    expect(screenSource.indexOf("<NewTextBelow onShow={toEnd} />")).toBeLessThan(screenSource.indexOf('aria-label="Message"'));
  });

  it("is not shown when the screen is first drawn, even while an answer is written", () => {
    const state: ConversationState = {
      phase: "ready",
      page: { entries: [{ id: "u1", role: "user", text: "Escreva sobre o mar.", createdAt: "2027-01-01T10:00:00Z" }], before: null, running: true },
      loadingEarlier: false,
    };
    const html = renderToStaticMarkup(
      <ConversationScreen subject={{ kind: "journey", id: "my-mirror", name: "Meu Mirror" }} state={state} personaName={(id) => id}
        onBack={() => {}} onLoadEarlier={() => {}} onRetry={() => {}} composer={emptyComposer} onType={() => {}} onSend={() => {}}
        live={{ runId: "r1", part: 1, text: "O mar" }} />,
    );
    expect(html).toContain("O mar");
    expect(html).not.toContain("pocket-new-below");
  });

  it("measures one line from the page and follows a send by its message's id", () => {
    expect(screenSource).toContain("usePlaceInPage(state, sentId)");
    expect(screenSource).toContain("getComputedStyle(");
    expect(screenSource).toContain('addEventListener("scroll"');
  });
});
