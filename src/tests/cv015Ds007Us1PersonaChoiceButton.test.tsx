import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";
import { PersonaChoiceButton, PersonaChoiceList } from "../app/PersonaChoiceButton";
import { personaChoiceOptions } from "../domain/personaChoice";
import type { PersonaListEntry } from "../domain/personaList";
import buttonSource from "../app/PersonaChoiceButton.tsx?raw";

// CV-015.DS-007.US-1 (D1, D2): the button under the composer that says who answers, and the list
// it opens: Mirror chooses, Keep the last turn's persona, then the personas in the Personas tab's order.

const personas: PersonaListEntry[] = [
  { id: "ai-engineer", name: "AI Engineer", description: "Models and agents\nand the rest" },
  { id: "coach", name: "Coach", description: null },
  { id: "strategist", name: "Strategist", description: "Fronts and priorities" },
];
const known: Record<string, string> = { strategist: "Strategist", "ai-engineer": "AI Engineer", coach: "Coach" };
const nameOf = (id: string) => known[id] ?? id;

describe("CV-015.DS-007.US-1: the list of who may answer", () => {
  it("offers Mirror, the last turn's persona to keep, then every persona in the tab's order", () => {
    expect(personaChoiceOptions(personas, { lastTurn: "ai-engineer" }, "")).toEqual([
      { kind: "mirror" },
      { kind: "keep", personaId: "ai-engineer" },
      { kind: "persona", personaId: "ai-engineer" },
      { kind: "persona", personaId: "coach" },
      { kind: "persona", personaId: "strategist" },
    ]);
  });

  it("offers no keep when the last turn's persona is the one chosen, or is not a persona", () => {
    expect(personaChoiceOptions(personas, { chosen: "ai-engineer", lastTurn: "ai-engineer" }, "").map((option) => option.kind))
      .toEqual(["mirror", "persona", "persona", "persona"]);
    expect(personaChoiceOptions(personas, { lastTurn: "treasurer" }, "").map((option) => option.kind))
      .toEqual(["mirror", "persona", "persona", "persona"]);
  });

  it("narrows the personas by a search, keeping Mirror at the top", () => {
    expect(personaChoiceOptions(personas, { lastTurn: "ai-engineer" }, "stra")).toEqual([
      { kind: "mirror" },
      { kind: "persona", personaId: "strategist" },
    ]);
  });

  it("draws the list with its search, the entry in use checked, and each persona's first line", () => {
    const options = personaChoiceOptions(personas, { lastTurn: "ai-engineer" }, "");
    const html = renderToStaticMarkup(
      <PersonaChoiceList options={options} personas={personas} images={{}} chosen={undefined} activeIndex={0} query="" nameOf={nameOf} onQuery={vi.fn()} onActive={vi.fn()} onChoose={vi.fn()} onKey={vi.fn()} />,
    );
    expect(html).toContain('placeholder="Search personas"');
    expect(html).toContain('role="listbox"');
    expect(html.match(/role="option"/g)).toHaveLength(5);
    expect(html).toContain("Mirror chooses");
    expect(html).toContain("Keep AI Engineer");
    expect(html).toContain("Models and agents");
    expect(html).not.toContain("and the rest");
    expect(html).toMatch(/role="option"[^>]*aria-selected="true"[^>]*>.*?Mirror chooses/);
  });
});

describe("CV-015.DS-007.US-1: the button under the composer", () => {
  it("is the muted @ when Mirror chooses (the Navigator, 2026-12-24, in place of the ◇), and says the last turn's persona in its title", () => {
    const html = renderToStaticMarkup(
      <PersonaChoiceButton personas={personas} images={{}} lastTurn="ai-engineer" nameOf={nameOf} onChoose={vi.fn()} />,
    );
    expect(html).toContain('aria-label="Who answers: Mirror chooses"');
    expect(html).toContain('title="Who answers: Mirror chooses\nLast turn: AI Engineer"');
    expect(html).toContain('aria-haspopup="listbox"');
    expect(html).toMatch(/persona-choice-button"[^>]*>@<\/button>/);
    expect(html).not.toContain("◇");
    expect(html).not.toContain("Let Mirror choose");
  });

  it("becomes a chip with the persona's name and a × when one is chosen", () => {
    const html = renderToStaticMarkup(
      <PersonaChoiceButton personas={personas} images={{}} chosen="strategist" lastTurn="ai-engineer" nameOf={nameOf} onChoose={vi.fn()} />,
    );
    expect(html).toContain("persona-choice-chip");
    expect(html).toContain('title="Strategist answers in this conversation"');
    expect(html).toContain(">Strategist<");
    expect(html).toContain('aria-label="Let Mirror choose"');
  });

  it("says why it went back to Mirror when its persona is gone", () => {
    const html = renderToStaticMarkup(
      <PersonaChoiceButton personas={personas} images={{}} gone="writer" nameOf={(id) => (id === "writer" ? "Writer" : nameOf(id))} onChoose={vi.fn()} />,
    );
    expect(html).toContain('title="Writer is no longer a persona."');
  });

  it("is moved with the keys and closes outside, returning focus to the button", () => {
    expect(buttonSource).toContain('event.key === "ArrowDown"');
    expect(buttonSource).toContain('event.key === "ArrowUp"');
    expect(buttonSource).toContain('event.key === "Enter"');
    expect(buttonSource).toContain('event.key === "Escape"');
    expect(buttonSource).toContain('document.addEventListener("mousedown", closeOnOutsidePointer)');
    expect(buttonSource).toContain("buttonRef.current?.focus()");
  });
});
