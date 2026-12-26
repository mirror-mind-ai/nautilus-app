import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";
import { PersonaMentionLine, PersonaMentionList } from "../app/PersonaMentionList";
import type { PersonaListEntry } from "../domain/personaList";
import appSource from "../app/App.tsx?raw";
import inputSource from "../app/ComposerDraftInput.tsx?raw";

// CV-015.DS-007.US-2: the list an @ opens over the composer, the keys it takes from the textarea,
// and the persona the @ names when the message is sent or waits.

const personas: PersonaListEntry[] = [
  { id: "coach", name: "Coach", description: "Practice and rhythm" },
  { id: "software-engineer", name: "Software Engineer", description: null },
];

describe("CV-015.DS-007.US-2: the list at the @", () => {
  it("offers each persona with the @ it writes, the active one marked", () => {
    const html = renderToStaticMarkup(
      <PersonaMentionList options={personas} images={{}} activeIndex={1} onActive={vi.fn()} onChoose={vi.fn()} />,
    );
    expect(html).toContain('role="listbox"');
    expect(html).toContain('aria-label="Name a persona for this message"');
    expect(html.match(/role="option"/g)).toHaveLength(2);
    expect(html).toContain("Coach");
    expect(html).toContain("@software-engineer");
    expect(html).toMatch(/class="persona-choice-option active"[^>]*aria-selected="true"|aria-selected="true"[^>]*class="persona-choice-option active"/);
  });

  it("says when no persona matches", () => {
    expect(renderToStaticMarkup(<PersonaMentionList options={[]} images={{}} activeIndex={0} onActive={vi.fn()} onChoose={vi.fn()} />))
      .toContain("No persona by that name");
  });
});

describe("CV-015.DS-007.US-2: the line that names the persona a message asks", () => {
  // The Navigator, 2026-12-23: a textarea cannot draw the token, so a line above the composer names it.
  it("names the persona with its mark, in the appendix's words", () => {
    const html = renderToStaticMarkup(<PersonaMentionLine personaId="coach" name="Coach" />);
    expect(html).toContain('role="status"');
    expect(html).toContain("Coach answers this message");
    expect(html).toContain("persona-sidebar-avatar");
  });

  // RS045 CR422: in a persona's conversation too, where the draft cannot name its own persona.
  it("is drawn while the draft names a persona, never on a steer", () => {
    expect(appSource).toContain("{draftMention && !selectedCanSteer ? (");
    expect(appSource).toContain("<PersonaMentionLine personaId={draftMention} name={personaChoiceName(draftMention)}");
  });
});

describe("CV-015.DS-007.US-2: the composer's textarea", () => {
  it("lets the list take the keys first, and reports the caret on every change and move", () => {
    expect(inputSource).toContain("if (onKeyIntercept?.(event)) return;");
    expect(inputSource).toContain("onCaret?.(event.target.value, event.target.selectionStart ?? event.target.value.length)");
    expect(inputSource).toContain("onSelect={(event) => onCaret?.(event.currentTarget.value, event.currentTarget.selectionStart ?? 0)}");
  });
});

describe("CV-015.DS-007.US-2: the app's wiring", () => {
  // RS045 CR422: a persona's conversation opens it too, without its own persona.
  it("opens the list, never on a steer", () => {
    expect(appSource).toContain("const mentionAllowed = !selectedCanSteer && selectedMentionablePersonas.length > 0;");
    expect(appSource).toContain("{mentionQuery && mentionAllowed ? (");
    expect(appSource).toContain("insertMention(textarea.value, mentionQuery, personaId)");
  });

  it("names the @ of a message sent now, and gives a waiting message its @ before the button's", () => {
    // RS045 CR422: read against the personas the conversation can call.
    expect(appSource).toContain("const mentioned = queued ? undefined : turnMention(content, selectedMentionablePersonas);");
    expect(appSource).toContain("const persona = heldPersona ? mentioned : mentioned ?? personaChoicesRef.current[key];");
  });

  it("says a steer goes to the persona already answering when one carries an @", () => {
    expect(appSource).toContain("{selectedCanSteer && draftMention ? (");
    expect(appSource).toContain("A steer goes to the persona already answering.");
  });
});
