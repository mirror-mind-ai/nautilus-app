// @ts-expect-error Vitest runs in Node; production code has no Node dependency.
import { readFileSync } from "node:fs";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import appSource from "../app/App.tsx?raw";
import dialogSource from "../app/PersonaRenameDialog.tsx?raw";
import storageSource from "../app/personaStorage.ts?raw";
import { PersonaRenameFields, PersonaRenameList } from "../app/PersonaRenameDialog";
import { PersonaForm } from "../app/PersonaScreen";
import { draftFromPersona, type Persona } from "../domain/personaEditing";
import {
  PERSONA_RENAME_CHANGED,
  personaRenameDraftProblem,
  personaRenameFinishNotice,
  personaRenameRefusal,
  personaRenameRequest,
  personaRenameSummary,
  sanitizePersonaRenamePreview,
  type PersonaRenamePreview,
} from "../domain/personaRename";

// RS045 CR423: a persona's id, and its name when asked, changed in one act from its form, behind the Core's
// backup (Core CR248); Nautilus then moves what it keeps under the old id, and the desk folder when asked.

const rustSource: string = readFileSync(new URL("../../src-tauri/src/persona_rename.rs", import.meta.url), "utf8");
const mainSource: string = readFileSync(new URL("../../src-tauri/src/main.rs", import.meta.url), "utf8");
const manual: string = readFileSync(new URL("../../docs/manual/guide/personas.md", import.meta.url), "utf8");
const manualPt: string = readFileSync(new URL("../../docs/manual/pt-BR/guide/personas.md", import.meta.url), "utf8");

const coach: Persona = { id: "coach", name: "Coach", description: null, prompt: "# Coach", routingKeywords: [], updatedAt: "t" };
const preview: PersonaRenamePreview = {
  mirror: {
    persona: "coach",
    newPersona: "orientador",
    name: "Orientador",
    heirs: ["coach-jr"],
    moved: { persona: 1, persona_briefing: 1, conversations: 2, held_conversations: 2, memories: 7, runtime_sessions: 3, journey_defaults: 1, heirs: 1, sticky_default: 0 },
    journey_defaults: ["personal-growth"],
    sticky_default: false,
    digest: "d",
  },
  nautilus: { moves: { thread: 1, conversation_space: 1, turn_journal: 1, image: 1 }, conflict: null },
  busy: null,
  desk: { state: "rename", desk: "/desks/coach", to: "/desks/orientador" },
};
const names = { nameOfJourney: (id: string) => (id === "personal-growth" ? "Personal Growth" : id), nameOfPersona: (id: string) => (id === "coach-jr" ? "Coach Jr" : id) };

describe("CR423: the new id and name, before Mirror is asked", () => {
  it("asks for an id that is not the persona's own and that a conversation can be kept under", () => {
    expect(personaRenameDraftProblem("coach", { id: "orientador", name: "Coach" })).toBeUndefined();
    expect(personaRenameDraftProblem("coach", { id: "coach", name: "Coach" })).toBe("Type the persona's new id.");
    for (const id of ["Orientador", "orien tador", "orientador-", "a--b", "x".repeat(72), ""]) {
      expect(personaRenameDraftProblem("coach", { id, name: "Coach" }), id).toBe("The id takes lowercase letters, digits and single hyphens, at most 71 characters.");
    }
    expect(personaRenameDraftProblem("coach", { id: "orientador", name: " " })).toBe("A persona needs a name.");
  });

  it("sends the name only when it changed", () => {
    expect(personaRenameRequest(coach, { id: "orientador", name: "Coach" })).toEqual({ persona: "coach", newPersona: "orientador" });
    expect(personaRenameRequest(coach, { id: "orientador", name: " Orientador " })).toEqual({ persona: "coach", newPersona: "orientador", name: "Orientador" });
    expect(personaRenameRequest({ ...coach, name: null }, { id: "orientador", name: "" })).toEqual({ persona: "coach", newPersona: "orientador" });
  });
});

describe("CR423: the confirmation", () => {
  it("reads the preview the native side answers, and nothing else", () => {
    expect(sanitizePersonaRenamePreview(preview)).toEqual(preview);
    expect(sanitizePersonaRenamePreview({ ...preview, mirror: { ...preview.mirror, digest: "" } })).toBeUndefined();
    expect(sanitizePersonaRenamePreview({ ...preview, mirror: { ...preview.mirror, moved: { memories: -1 } } })).toBeUndefined();
    expect(sanitizePersonaRenamePreview({ ...preview, desk: { state: "elsewhere" } })).toBeUndefined();
    expect(sanitizePersonaRenamePreview({ ...preview, busy: 3 })).toBeUndefined();
    expect(sanitizePersonaRenamePreview(null)).toBeUndefined();
  });

  it("names what moves in Mirror, what follows it, what moves here and what stays", () => {
    const summary = personaRenameSummary(preview, names.nameOfJourney, names.nameOfPersona);
    expect(summary.mirror).toEqual([
      "Its definition and its briefing, under the id orientador, named Orientador",
      "2 conversations",
      "7 memories",
    ]);
    expect(summary.follows).toEqual([
      "Coach Jr, which inherits from it, now names orientador",
      "The default persona of Personal Growth",
    ]);
    expect(summary.here).toEqual(["Its conversations on this device, who answers them, its drafts and the model chosen for them", "Its image"]);
    expect(summary.stays).toEqual([
      "Words already written keep the old id: messages, titles and the text of memories.",
      "Its next turn receives its prompt and briefing again, under the new id.",
      "Its colour is taken from its id, so it changes with it.",
    ]);
    const bare = personaRenameSummary({ ...preview, mirror: { ...preview.mirror, name: null, heirs: [], journey_defaults: [], sticky_default: true, moved: { persona: 1 } }, nautilus: { moves: {}, conflict: null } }, names.nameOfJourney, names.nameOfPersona);
    expect(bare.mirror).toEqual(["Its definition, under the id orientador", "No conversation or memory was recorded with it."]);
    expect(bare.follows).toEqual(["Mirror's sticky default persona"]);
    expect(bare.here).toEqual([]);
  });

  it("refuses while anything is working, and an id Nautilus still keeps", () => {
    expect(personaRenameRefusal(preview)).toBeUndefined();
    expect(personaRenameRefusal({ ...preview, busy: "This persona is working." })).toBe("This persona is working.");
    expect(personaRenameRefusal({ ...preview, nautilus: { moves: {}, conflict: "Nautilus still keeps it." } })).toBe("Nautilus still keeps it.");
  });

  it("offers the desk folder's rename, checked, only when the folder is named by the id, and says what stays otherwise", () => {
    const list = (desk: PersonaRenamePreview["desk"], renameDesk = true) => renderToStaticMarkup(
      <PersonaRenameList preview={{ ...preview, desk }} renameDesk={renameDesk} onRenameDesk={() => undefined} {...names} />,
    );
    const offered = list(preview.desk);
    expect(offered).toContain("Rename the desk folder to /desks/orientador");
    expect(offered).toMatch(/type="checkbox"[^>]*checked=""/);
    expect(list(preview.desk, false)).not.toMatch(/type="checkbox"[^>]*checked=""/);
    expect(list({ state: "stays", desk: "/desks/minha-mesa" })).toContain("The desk stays at /desks/minha-mesa: its folder is not named by the id.");
    expect(list({ state: "stays", desk: "/desks/minha-mesa" })).not.toContain("checkbox");
    expect(list({ state: "blocked", desk: "/desks/coach", to: "/desks/orientador", reason: "A folder named orientador is already beside the desk, so the desk keeps its folder." }))
      .toContain("A folder named orientador is already beside the desk");
    expect(list({ state: "gone", desk: "/desks/coach" })).toContain("The desk recorded at /desks/coach is not there; it stays recorded as it is.");
    expect(list({ state: "none" })).not.toContain("desk");
    expect(list(preview.desk)).toContain("Mirror takes a backup first.");
    expect(renderToStaticMarkup(<PersonaRenameList preview={{ ...preview, busy: "This persona is working." }} renameDesk onRenameDesk={() => undefined} {...names} />))
      .toContain("This persona is working.");
  });

  it("prefills the id and the name, and a stale preview is reviewed again", () => {
    const fields = renderToStaticMarkup(<PersonaRenameFields draft={{ id: "coach", name: "Coach" }} disabled={false} onDraft={() => undefined} />);
    expect(fields).toContain('value="coach"');
    expect(fields).toContain('value="Coach"');
    expect(rustSource).toContain(`pub(crate) const PERSONA_RENAME_CHANGED: &str = "${PERSONA_RENAME_CHANGED}";`);
    expect(dialogSource).toContain("if (text === PERSONA_RENAME_CHANGED)");
  });
});

describe("CR423: the door, the act and the window after it", () => {
  it("is a Change id… button on the persona's form, apart from Save, and the id note says how the id changes", () => {
    const form = renderToStaticMarkup(
      <PersonaForm persona={coach} draft={draftFromPersona(coach)} state="idle" onDraft={() => undefined} onSave={() => undefined}
        onClose={() => undefined} onChooseImage={() => undefined} onRemoveImage={() => undefined} onChangeId={() => undefined} />,
    );
    expect(form).toContain("Change id…");
    expect(form).toContain("The id is this persona&#x27;s id in Mirror. Change id… changes it, and its conversations and memories move with it.");
    const without = renderToStaticMarkup(
      <PersonaForm persona={coach} draft={draftFromPersona(coach)} state="idle" onDraft={() => undefined} onSave={() => undefined}
        onClose={() => undefined} onChooseImage={() => undefined} onRemoveImage={() => undefined} />,
    );
    expect(without).not.toContain("Change id…");
  });

  it("calls the three native commands with the Core's field names", () => {
    expect(storageSource).toContain('invoke<unknown>("preview_persona_rename", { persona, newPersona, name })');
    expect(storageSource).toContain('invoke<unknown>("rename_persona", { persona, newPersona, name, expectedDigest, renameDesk })');
    expect(storageSource).toContain('invoke<unknown>("finish_persona_rename")');
    for (const command of ["preview_persona_rename", "rename_persona", "finish_persona_rename"]) {
      expect(mainSource).toContain(`persona_rename::${command},`);
    }
  });

  it("keeps the drafts before the act, and reads everything again after it, opening the persona under its new id", () => {
    expect(appSource).toContain("<PersonaRenameDialog");
    expect(appSource).toContain("beforeRename={() => composerDraftPersistence.flush()}");
    expect(appSource).toContain("onRenamed={reloadAfterPersonaRename}");
    expect(appSource).toMatch(/function reloadAfterPersonaRename\(\) \{\n\s+window\.location\.reload\(\);/);
    expect(appSource).toContain("setPersonaRenameTarget(openPersonaId);");
  });

  it("tries a rename Nautilus has not finished again when the app opens, reading everything again once it is done", () => {
    expect(appSource).toContain("finishPersonaRename().then(");
    expect(personaRenameFinishNotice({ pending: false })).toBeUndefined();
    expect(personaRenameFinishNotice({ pending: false, from: "coach", to: "orientador", problems: [] })).toBeUndefined();
    expect(personaRenameFinishNotice({ pending: true, from: "coach", to: "orientador", problems: ["Nautilus could not move x."] }))
      .toBe("Mirror changed coach to orientador, and Nautilus has not finished moving what it keeps: Nautilus could not move x. It tries again each time the app opens.");
    expect(personaRenameFinishNotice({ pending: false, from: "coach", to: "orientador", problems: ["A persona with the id coach exists again."] }))
      .toBe("A persona with the id coach exists again.");
  });
});

describe("CR423: the manual", () => {
  it("says how a persona's id changes, in English and in Portuguese", () => {
    expect(manual).toContain("## Can I change a persona's id?");
    expect(manual).toContain("**Change id…**");
    expect(manual).toContain("`mirror seed`");
    expect(manual).not.toContain("does not let it change, since its conversation and memories are kept under it");
    expect(manualPt).toContain("**Change id…**");
    expect(manualPt).toContain("`mirror seed`");
  });
});
