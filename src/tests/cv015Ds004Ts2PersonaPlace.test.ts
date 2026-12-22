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
} from "../domain/personaPlace";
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
