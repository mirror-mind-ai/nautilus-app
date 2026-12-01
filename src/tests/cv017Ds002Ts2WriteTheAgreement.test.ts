import { describe, expect, it } from "vitest";
import { createJourneyWithGround, groundRequestFor, type CreateWithGroundDeps, type SettledGround } from "../domain/journeyGround";
import { fixedBriefingSections, withFixedSections, writeFixedSectionsWith } from "../domain/journeyWorkingAgreement";
import type { JourneyBriefing } from "../domain/journeyBriefing";
import appSource from "../app/App.tsx?raw";
import storageSource from "../app/journeyBriefingStorage.ts?raw";
import tauriSource from "../../src-tauri/src/main.rs?raw";

// CV-017.DS-002.TS-2: once a Journey is created and its folder settled, the app writes its two sections
// into the new Journey's briefing, through the native command that runs the embedded Core's `mirror
// identity set`. The write is composed from a fresh read and sent with that read's `updatedAt`, so a
// briefing that changed meanwhile is refused rather than overwritten. A failure leaves the Journey created
// and says that the working agreement was not written, and why.

const CORE_NEW = "# The Garden\n**Status:** active\n**Stage:** Starting\n\n## Description\n\nVegetables.\n\n## Current focus\n\nClarify the next concrete movement.";
const FOLDER = "/home/me/Work/house/garden";
const form = { slug: "garden", name: "The Garden", description: "Vegetables.", parentId: "house" as string | null, projectPath: "" };

describe("writing the app's sections into a briefing", () => {
  it("composes from a fresh read and writes with that read's updatedAt", async () => {
    const writes: Array<{ journeyId: string; content: string; expectedUpdatedAt: string }> = [];
    const outcome = await writeFixedSectionsWith({
      read: async (journeyId): Promise<JourneyBriefing> => ({ id: journeyId, name: "The Garden", content: CORE_NEW, updatedAt: "t1" }),
      write: async (journeyId, content, expectedUpdatedAt) => { writes.push({ journeyId, content, expectedUpdatedAt }); },
    }, "garden");
    expect(outcome).toBe("written");
    expect(writes).toEqual([{ journeyId: "garden", content: withFixedSections(CORE_NEW, "garden"), expectedUpdatedAt: "t1" }]);
    expect(writes[0].content).toContain(fixedBriefingSections("garden"));
  });

  it("sends nothing when the briefing already carries them as they are", async () => {
    let written = false;
    const outcome = await writeFixedSectionsWith({
      read: async (journeyId) => ({ id: journeyId, name: "G", content: withFixedSections(CORE_NEW, "garden"), updatedAt: "t1" }),
      write: async () => { written = true; },
    }, "garden");
    expect(outcome).toBe("unchanged");
    expect(written).toBe(false);
  });

  it("goes through the native command that checks the read and the write", () => {
    expect(storageSource).toContain('invoke<unknown>("write_journey_briefing", { journeyId, content, expectedUpdatedAt })');
    expect(storageSource).toContain("writeFixedSectionsWith({ read: readJourneyBriefing, write: writeJourneyBriefing }, journeyId, language)");
    expect(tauriSource).toContain("journey_briefing::write_journey_briefing,");
  });
});

type Options = { accept?: boolean; registeredAfterwards?: boolean; settleFails?: boolean; agreementFails?: string };

function harness(options: Options = {}) {
  const calls: string[] = [];
  const state = { failed: [] as string[], notes: [] as string[], reports: [] as string[], progress: [] as string[] };
  const settled: SettledGround = { folder: FOLDER, foldersCreated: [], created: [], leftAlone: [], kept: [] };
  const deps: CreateWithGroundDeps = {
    prepare: async () => { calls.push("prepare"); return { folder: FOLDER, foldersCreated: [FOLDER] }; },
    register: async () => { calls.push("register"); return options.accept !== false; },
    isRegistered: async () => { calls.push("isRegistered"); return options.registeredAfterwards ?? false; },
    settle: async (input) => {
      calls.push(`settle:${input.outcome}`);
      if (options.settleFails) throw new Error("disk full");
      return settled;
    },
    writeAgreement: async (slug) => {
      calls.push(`writeAgreement:${slug}`);
      if (options.agreementFails) throw options.agreementFails;
    },
    // CV-017.DS-003.US-1 keeps the Journey's language once Mirror holds it, proven in its own test.
    keepLanguage: () => undefined,
    progress: (message, phase) => state.progress.push(`${phase}: ${message}`),
    fail: (message) => state.failed.push(message),
    note: (message) => state.notes.push(message),
    report: (message) => state.reports.push(message),
  };
  return { deps, state, calls };
}

const run = (deps: CreateWithGroundDeps) => createJourneyWithGround(deps, { request: groundRequestFor(form), payload: { slug: "garden", name: "The Garden" } });

describe("the create path writes the working agreement after the folder", () => {
  it("writes it once the Journey is registered and its folder settled, and says so in passing", async () => {
    const { deps, state, calls } = harness();
    expect(await run(deps)).toBe(true);
    expect(calls).toEqual(["prepare", "register", "settle:registered", "writeAgreement:garden"]);
    expect(state.progress).toEqual([
      "working: Writing the working agreement into the briefing of The Garden…",
      "done: The working agreement is in the briefing of The Garden.",
    ]);
    expect(state.reports).toEqual([]);
  });

  it("keeps the Journey when the write fails, and says the agreement was not written and why", async () => {
    const { deps, state } = harness({ agreementFails: "The briefing changed after Nautilus read it, so nothing was written." });
    expect(await run(deps)).toBe(true);
    expect(state.reports).toEqual([
      `The Journey was created in ${FOLDER}, but its working agreement could not be written into its briefing: The briefing changed after Nautilus read it, so nothing was written.`,
    ]);
    expect(state.progress).toEqual(["working: Writing the working agreement into the briefing of The Garden…"]);
  });

  it("still writes it when the starting files could not all be made, and says both", async () => {
    const { deps, state, calls } = harness({ settleFails: true, agreementFails: "Mirror refused to write the briefing: locked" });
    expect(await run(deps)).toBe(true);
    expect(calls).toEqual(["prepare", "register", "settle:registered", "writeAgreement:garden"]);
    expect(state.reports).toEqual([
      `The Journey was created in ${FOLDER}, but its starting files could not all be made: disk full. Its working agreement could not be written into its briefing either: Mirror refused to write the briefing: locked`,
    ]);
  });

  it("writes nothing for a Journey the Core refused", async () => {
    const { deps, calls } = harness({ accept: false });
    expect(await run(deps)).toBe(false);
    expect(calls).not.toContain("writeAgreement:garden");
  });

  it("writes it for a Journey Mirror did create after all, and tells the open dialog when it could not", async () => {
    const { deps, state, calls } = harness({ accept: false, registeredAfterwards: true, agreementFails: "Mirror took more than 60 s to write the briefing, so Nautilus stopped it." });
    expect(await run(deps)).toBe(false);
    expect(calls).toEqual(["prepare", "register", "isRegistered", "settle:registered", "writeAgreement:garden"]);
    expect(state.notes).toEqual([
      "Mirror did create this Journey after all, so its folder was kept and its starting files were made.",
      "Its working agreement could not be written into its briefing: Mirror took more than 60 s to write the briefing, so Nautilus stopped it.",
    ]);
  });

  it("is wired in the create dialog with the tree's passing line", () => {
    const create = appSource.slice(appSource.indexOf("await createJourneyWithGround({"), appSource.indexOf("} else if (journeyAdminDialog.mode === \"edit\")"));
    // CV-017.DS-003.US-1: the sections are written in the language of the form.
    expect(create).toContain("writeAgreement: async (slug, language) => {");
    expect(create).toContain("await writeWorkingAgreement(slug, language)");
    expect(create).toContain("progress: (message, phase) => { setJourneyRegistryRefreshState(phase === \"done\" ? \"succeeded\" : \"idle\"); setJourneyRegistryRefreshMessage(message); },");
  });
});
