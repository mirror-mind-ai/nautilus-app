import { renderToStaticMarkup } from "react-dom/server";
import type { ReactElement } from "react";
import { describe, expect, it, vi } from "vitest";
import { PersonaMentionText } from "../app/PersonaMentionText";
import { PersonaMentionListContext } from "../app/personaMentionContext";
import { PersonaOpenableContext, PersonaOpenerContext } from "../app/personaOpener";
import { LinkifiedText } from "../app/LinkifiedText";
import type { PersonaListEntry } from "../domain/personaList";
import appSource from "../app/App.tsx?raw";
import waitingSource from "../app/WaitingMessages.tsx?raw";
import steeringSource from "../app/SteeringMessages.tsx?raw";

// CV-015.DS-007.US-2 (the Navigator, 2026-12-24): an @ that names a persona is drawn in the transcript as a pill,
// the text as written, the persona's mark before it, and a way into its place, as its name beside an answer is.

const personas: PersonaListEntry[] = [
  { id: "coach", name: "Coach", description: null },
  { id: "software-engineer", name: "Software Engineer", description: null },
];

function inTranscript(node: ReactElement, open: ((id: string) => void) | null = vi.fn(), openable?: (id: string) => boolean) {
  return renderToStaticMarkup(
    <PersonaOpenerContext.Provider value={open}>
      <PersonaOpenableContext.Provider value={openable ?? null}>
        <PersonaMentionListContext.Provider value={personas}>{node}</PersonaMentionListContext.Provider>
      </PersonaOpenableContext.Provider>
    </PersonaOpenerContext.Provider>,
  );
}

describe("CV-015.DS-007.US-2: the @ in the transcript", () => {
  it("draws a persona's @ as a pill that opens its place, the text kept as written", () => {
    const html = inTranscript(<PersonaMentionText text="ask @Coach and @software-engineer now" />);
    expect(html.match(/class="persona-mention-pill"/g)).toHaveLength(2);
    expect(html).toContain('aria-label="Open the persona Coach"');
    expect(html).toMatch(/<button[^>]*persona-mention-pill[^>]*>.*?@Coach<\/button>/);
    expect(html).toContain("@software-engineer</button>");
    expect(html).toContain("persona-sidebar-avatar");
    expect(html.startsWith("ask ")).toBe(true);
    expect(html).toContain(" now");
  });

  it("leaves an e-mail, an unknown name and text outside the transcript as text", () => {
    const html = inTranscript(<PersonaMentionText text="write to voce@gmail.com, @someone said" />);
    expect(html).not.toContain("persona-mention-pill");
    expect(renderToStaticMarkup(<PersonaMentionText text="ask @coach" />)).toBe("ask @coach");
  });

  it("is a pill that leads nowhere for a persona the opener cannot reach", () => {
    const html = inTranscript(<PersonaMentionText text="@coach" />, vi.fn(), () => false);
    expect(html).toContain('<span class="persona-mention-pill"');
    expect(html).not.toContain("<button");
  });

  it("is drawn in an answer's and a message's text, but not inside code", () => {
    const html = inTranscript(<LinkifiedText text="see @coach about it" />);
    expect(html).toContain("persona-mention-pill");
    // Around the transcript and the waiting messages only: a release note's @ stays text.
    expect(appSource.match(/<PersonaMentionListContext\.Provider value=\{personaListReading\.personas\}>\s*<(ConversationTranscript|WaitingMessages)\b/g)).toHaveLength(2);
  });

  it("is drawn in a waiting message, whose @ names who answers, and not in a steer, whose @ is text (D6)", () => {
    expect(waitingSource).toContain("<PersonaMentionText text={item} />");
    expect(steeringSource).not.toContain("PersonaMentionText");
  });
});
