import { describe, expect, it } from "vitest";
// @ts-expect-error Vitest runs in Node; production code has no Node dependency.
import { readFileSync } from "node:fs";
import {
  deskSectionOf,
  EMPTY_PERSONA_PLACE_DRAFTS,
  EMPTY_PERSONA_VIEW_MEMORY,
  isStalePersonaRefusal,
  PERSONA_STALE_MESSAGE,
  PERSONA_PLACE_VIEWS,
  personaPlaceViewLabel,
  personaViewToPresent,
  promptChanges,
  rememberPersonaView,
  settingsChanges,
  settingsDraftOf,
  unsavedViews,
  withPromptDraft,
  withSettingsDraft,
  withoutDraft,
  EMPTY_PERSONA_PLACE_MEMORY,
  PERSONA_SURFACES,
  personaFieldOf,
  personaSurfaceLabel,
  personaSurfacesShown,
  personaSurfaceToPresent,
  rememberPersonaField,
  rememberPersonaSurface,
} from "../domain/personaPlace";
import { DEFAULT_APP_CHAMBERS, withChamberOn } from "../domain/appChambers";
import type { Persona } from "../domain/personaEditing";

// CV-015.DS-004.TS-2: the persona's place, decided in one pure module: its four views, what Journal and
// Settings say of the desk, the view remembered for the session, and the drafts kept across a switch.

const strategist: Persona = {
  id: "strategist",
  name: "Strategist",
  description: "Weighs the fronts.",
  prompt: "You are the Strategist.",
  routingKeywords: ["strategy", "runway"],
  updatedAt: "2026-12-22T10:00:00Z",
};

describe("the four views", () => {
  it("are Conversation, Journal, Prompt and Settings, in that order", () => {
    expect(PERSONA_PLACE_VIEWS.map(personaPlaceViewLabel)).toEqual(["Conversation", "Journal", "Prompt", "Settings"]);
  });

  it("open on Conversation the first time a persona is shown", () => {
    expect(personaViewToPresent(EMPTY_PERSONA_VIEW_MEMORY, "strategist")).toBe("conversation");
  });

  it("give back the view a persona was left on, and only for that persona", () => {
    const memory = rememberPersonaView(EMPTY_PERSONA_VIEW_MEMORY, "strategist", "journal");
    expect(personaViewToPresent(memory, "strategist")).toBe("journal");
    expect(personaViewToPresent(memory, "coach")).toBe("conversation");
  });

  it("cost nothing when the same view is remembered again", () => {
    const memory = rememberPersonaView(EMPTY_PERSONA_VIEW_MEMORY, "strategist", "prompt");
    expect(rememberPersonaView(memory, "strategist", "prompt")).toBe(memory);
  });
});

describe("what Settings says of the desk", () => {
  it("follows the desk's reading", () => {
    expect(deskSectionOf(undefined)).toEqual({ kind: "loading" });
    expect(deskSectionOf({ status: "loading" })).toEqual({ kind: "loading" });
    expect(deskSectionOf({ status: "failed", reason: "no host" })).toEqual({ kind: "failed", reason: "no host" });
    expect(deskSectionOf({ status: "read", state: { state: "none" } })).toEqual({ kind: "none" });
    expect(deskSectionOf({ status: "read", state: { state: "ready", desk: "/d/strategist" } })).toEqual({ kind: "ready", folder: "/d/strategist" });
    expect(deskSectionOf({ status: "read", state: { state: "gone", desk: "/d/strategist" } })).toEqual({ kind: "gone", desk: "/d/strategist" });
  });
});

describe("the drafts of Prompt and Settings", () => {
  it("keep a changed prompt and mark Prompt unsaved, apart from Settings", () => {
    const drafts = withPromptDraft(EMPTY_PERSONA_PLACE_DRAFTS, strategist, "You are the Strategist, briefly.");
    expect(drafts.strategist?.prompt).toBe("You are the Strategist, briefly.");
    expect(unsavedViews(drafts, "strategist")).toEqual({ prompt: true, settings: false });
    expect(unsavedViews(drafts, "coach")).toEqual({ prompt: false, settings: false });
  });

  it("drop a prompt typed back to what is saved", () => {
    const changed = withPromptDraft(EMPTY_PERSONA_PLACE_DRAFTS, strategist, "x");
    const back = withPromptDraft(changed, strategist, strategist.prompt);
    expect(unsavedViews(back, "strategist")).toEqual({ prompt: false, settings: false });
    expect(back.strategist).toBeUndefined();
  });

  it("keep Settings' fields together, and drop them when they match the persona again", () => {
    const settings = { ...settingsDraftOf(strategist), description: "Weighs the fronts and the runway." };
    const drafts = withSettingsDraft(EMPTY_PERSONA_PLACE_DRAFTS, strategist, settings);
    expect(unsavedViews(drafts, "strategist")).toEqual({ prompt: false, settings: true });
    expect(withSettingsDraft(drafts, strategist, settingsDraftOf(strategist)).strategist).toBeUndefined();
  });

  it("survive a switch: one view's draft is kept when the other is dropped", () => {
    const both = withSettingsDraft(withPromptDraft(EMPTY_PERSONA_PLACE_DRAFTS, strategist, "p"), strategist, { ...settingsDraftOf(strategist), name: "Estrategista" });
    const promptSaved = withoutDraft(both, "strategist", "prompt");
    expect(unsavedViews(promptSaved, "strategist")).toEqual({ prompt: false, settings: true });
    expect(withoutDraft(promptSaved, "strategist", "settings").strategist).toBeUndefined();
  });

  it("send only what each view holds", () => {
    expect(promptChanges(strategist, "New prompt.")).toEqual({ prompt: "New prompt." });
    expect(settingsChanges(strategist, { ...settingsDraftOf(strategist), description: "New." })).toEqual({ description: "New." });
    expect(settingsChanges(strategist, { name: "Estrategista", description: "", routingKeywords: "strategy\nfocus" }))
      .toEqual({ name: "Estrategista", description: null, routingKeywords: ["strategy", "focus"] });
  });

  it("know the Core's refusal of a stale reading, which keeps the draft", () => {
    expect(isStalePersonaRefusal("This persona changed in Mirror after it was opened. Reopen it and try again.")).toBe(true);
    expect(isStalePersonaRefusal("Mirror is not running.")).toBe(false);
  });

  it("holds the refusal's words identical to the native side's", () => {
    const admin = readFileSync(new URL("../../src-tauri/src/persona_admin.rs", import.meta.url), "utf8");
    expect(admin).toContain(`pub(crate) const PERSONA_STALE_MESSAGE: &str = "${PERSONA_STALE_MESSAGE}";`);
  });
});

// The revision (approved 2026-12-22): the place draws the Field Chamber's positions, named for a Role.
describe("the place draws the chamber's views", () => {
  const on = withChamberOn(DEFAULT_APP_CHAMBERS, "journey", true);

  it("shows Conversation alone while the Field Chamber is off", () => {
    expect(personaSurfacesShown(DEFAULT_APP_CHAMBERS)).toEqual(["chat"]);
  });

  it("shows Conversation, Desk, Journal, Memory and Briefing, in the Journey's order, with it on, and never Ariad", () => {
    expect(personaSurfacesShown(on)).toEqual(["chat", "artifacts", "canvas", "memory", "briefing"]);
    expect(personaSurfacesShown(on).map(personaSurfaceLabel)).toEqual(["Conversation", "Desk", "Journal", "Memory", "Briefing"]);
    expect(PERSONA_SURFACES).not.toContain("ariad");
  });

  it("follows each view's own switch under the chamber, as a Journey's does", () => {
    const withoutCanvas = { journey: { ...on.journey, views: { ...on.journey.views, canvas: false } } };
    expect(personaSurfacesShown(withoutCanvas)).toEqual(["chat", "artifacts", "memory", "briefing"]);
  });
});

describe("the view and the Desk's tree, remembered for the session", () => {
  const on = withChamberOn(DEFAULT_APP_CHAMBERS, "journey", true);
  const tree = { expandedPaths: ["work"], place: { kind: "node" as const, relativePath: "work/plano.md" }, previewExpanded: false };

  it("open on Conversation the first time, and give back the view a persona was left on, for that persona only", () => {
    expect(personaSurfaceToPresent(EMPTY_PERSONA_PLACE_MEMORY, "strategist", on)).toBe("chat");
    const memory = rememberPersonaSurface(EMPTY_PERSONA_PLACE_MEMORY, "strategist", "canvas");
    expect(personaSurfaceToPresent(memory, "strategist", on)).toBe("canvas");
    expect(personaSurfaceToPresent(memory, "coach", on)).toBe("chat");
  });

  it("give back Conversation while the remembered view is not shown, and the view again when it is", () => {
    const memory = rememberPersonaSurface(EMPTY_PERSONA_PLACE_MEMORY, "strategist", "canvas");
    expect(personaSurfaceToPresent(memory, "strategist", DEFAULT_APP_CHAMBERS)).toBe("chat");
    expect(personaSurfaceToPresent(memory, "strategist", on)).toBe("canvas");
  });

  it("keep the Desk's tree beside the view, each without costing the other", () => {
    const viewed = rememberPersonaSurface(EMPTY_PERSONA_PLACE_MEMORY, "strategist", "artifacts");
    const both = rememberPersonaField(viewed, "strategist", tree);
    expect(personaFieldOf(both, "strategist")).toEqual(tree);
    expect(personaSurfaceToPresent(both, "strategist", on)).toBe("artifacts");
    expect(personaFieldOf(both, "coach")).toBeUndefined();
    expect(rememberPersonaSurface(both, "strategist", "artifacts")).toBe(both);
  });
});
