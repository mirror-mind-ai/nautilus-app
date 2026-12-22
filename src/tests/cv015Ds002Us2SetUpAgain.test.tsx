// @ts-expect-error Vitest runs in Node; production code has no Node dependency.
import { readFileSync } from "node:fs";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { PersonaDeletionList } from "../app/PersonaDeletionDialog";
import { PersonaContextMenu } from "../app/PersonaContextMenu";
import { ENGLISH, journeyLanguageByCode } from "../domain/journeyLanguages";
import { personaDeletionSummary, type PersonaDeletionPreview } from "../domain/personaLifecycle";
import { bringDeskUpToDate, type PersonaBriefing } from "../domain/personaDeskAgreement";
import { DESK_AGAIN_COMPOSER_NOTE, deskAgainWriteFailure, deskStaysLine } from "../domain/personaDeskSetup";

/** CV-015.DS-002.US-2: set the desk up again, and keep it when the persona goes; the words are the plan's appendix. */
describe("the row's context menu", () => {
  it("offers Set up desk again beside Delete", () => {
    const html = renderToStaticMarkup(<PersonaContextMenu personaId="coach" label="Coach" x={10} y={20} returnFocusTo={null} onOpen={() => {}} onEdit={() => {}} onSetUpDeskAgain={() => {}} onDelete={() => {}} onDismiss={() => {}} />);
    expect(html).toMatch(/role="menuitem"[^>]*>Set up desk again<\/button>/);
    expect(html.indexOf("Set up desk again")).toBeLessThan(html.indexOf("Delete persona…"));
    expect(html).toMatch(/danger-menu-item[^>]*>Delete persona…/);
  });

  it("floats where the gesture was, like the Journey's menu, and does not sit in the list's flow", () => {
    const html = renderToStaticMarkup(<PersonaContextMenu personaId="coach" label="Coach" x={120} y={340} returnFocusTo={null} onOpen={() => {}} onEdit={() => {}} onSetUpDeskAgain={() => {}} onDelete={() => {}} onDismiss={() => {}} />);
    expect(html).toContain("journey-item-context-menu");
    expect(html).toContain("left:120px");
    expect(html).toContain("top:340px");
    expect(html).toContain('aria-label="Coach options"');
  });
});

const preview = (over: Partial<PersonaDeletionPreview["deleted"]> & { persona_briefings?: number } = {}): PersonaDeletionPreview => ({
  persona: "coach", heirs: [],
  kept: { conversations: 0, memories: 0, runtime_sessions: 0 },
  deleted: { descriptors: 0, identity_integrations: 0, extension_bindings: 0, ...over },
  cleared: { journey_defaults: [], sticky_default: false },
  digest: "d", image: false,
});

describe("the deletion's lines", () => {
  it("says the briefing goes, when Mirror holds one", () => {
    expect(personaDeletionSummary(preview({ persona_briefings: 1 }), (id) => id).goes).toContain("Its briefing");
    expect(personaDeletionSummary(preview(), (id) => id).goes).not.toContain("Its briefing");
  });

  it("says its desk stays on disk, in the appendix's words", () => {
    expect(deskStaysLine("/Users/ana/Mirror Personas/coach")).toBe("Its desk at /Users/ana/Mirror Personas/coach stays on disk.");
    const withDesk = renderToStaticMarkup(<PersonaDeletionList preview={preview()} desk="/Users/ana/Mirror Personas/coach" nameOfJourney={(id) => id} nameOfPersona={(id) => id} />);
    expect(withDesk).toContain("Its desk at /Users/ana/Mirror Personas/coach stays on disk.");
    const without = renderToStaticMarkup(<PersonaDeletionList preview={preview()} nameOfJourney={(id) => id} nameOfPersona={(id) => id} />);
    expect(without).not.toContain("stays on disk");
  });
});

describe("setting the desk up again", () => {
  const facts = { id: "coach", name: "Coach" };
  function io(content: string, updatedAt: string | null) {
    const state = { content, updatedAt, writes: [] as { content: string; expected: string | null }[] };
    return {
      state,
      io: {
        read: async (): Promise<PersonaBriefing> => ({ persona: "coach", content: state.content, updatedAt: state.updatedAt }),
        write: async (_persona: string, text: string, expected: string | null) => {
          state.writes.push({ content: text, expected });
          state.content = text;
          state.updatedAt = `t${state.writes.length}`;
        },
      },
    };
  }

  it("writes the sections in the language the briefing names, and keeps every other line", async () => {
    const first = io("## Description\n\nOurs.", null);
    const done = await bringDeskUpToDate(first.io, facts, ENGLISH);
    expect(done).toMatchObject({ result: "written", language: ENGLISH });
    expect(first.state.content).toContain("## Description\n\nOurs.");
    const portuguese = io("", null);
    await bringDeskUpToDate(portuguese.io, facts, journeyLanguageByCode("pt-BR")!);
    const again = await bringDeskUpToDate(portuguese.io, facts, ENGLISH);
    expect(again).toMatchObject({ result: "unchanged", language: journeyLanguageByCode("pt-BR") });
    expect(portuguese.state.writes).toHaveLength(1);
  });

  it("is the probe of idempotence: a desk already as it should be is not written again", async () => {
    const held = io("", null);
    await bringDeskUpToDate(held.io, facts, ENGLISH);
    await bringDeskUpToDate(held.io, facts, ENGLISH);
    await bringDeskUpToDate(held.io, facts, ENGLISH);
    expect(held.state.writes).toHaveLength(1);
  });

  it("uses the language the person's last choice left when the briefing names none", async () => {
    const held = io("## Description\n\nOurs.", "t0");
    expect((await bringDeskUpToDate(held.io, facts, journeyLanguageByCode("es")!)).language.code).toBe("es");
  });

  it("says why it placed nothing, in its words", () => {
    expect(DESK_AGAIN_COMPOSER_NOTE).toBe("Empty the composer first: the message is placed there, never over your words.");
    expect(deskAgainWriteFailure("The briefing changed.")).toBe("The briefing could not be brought up to date, so the setup message was not placed: The briefing changed.");
  });
});

describe("the row does not mark its name when the context gesture falls on it", () => {
  it("is not selectable text, as a Journey's row is not", () => {
    const css: string = readFileSync(new URL("../styles/app.css", import.meta.url), "utf8");
    const block = css.slice(css.indexOf(".persona-sidebar-row {"), css.indexOf("}", css.indexOf(".persona-sidebar-row {")));
    expect(block).toContain("-webkit-user-select: none");
    expect(block).toContain("user-select: none");
  });
});
