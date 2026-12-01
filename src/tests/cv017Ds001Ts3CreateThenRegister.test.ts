import { describe, expect, it } from "vitest";
import { createJourneyWithGround, groundRequestFor, refusedGroundMessage, registeredWithFolder, type CreateWithGroundDeps, type PreparedGround, type SettledGround } from "../domain/journeyGround";
import appSource from "../app/App.tsx?raw";
import storageSource from "../app/journeyGroundStorage.ts?raw";
import tauriSource from "../../src-tauri/src/main.rs?raw";

// CV-017.DS-001.TS-3: the Core registers only a folder that exists, so the create path makes the
// Journey's folder first, empty, and asks the Core after. These tests hold the order, and the rule the
// Navigator set when he validated it: a Journey the Core refuses leaves nothing on disk. The levels and
// the five starting files wait for the registration; a refusal gives the empty folder back.

const FOLDER = "/home/me/Work/house/garden";
const form = { slug: "garden", name: "The Garden", description: "Vegetables.", parentId: "house" as string | null, projectPath: "" };
const settled = (extra: Partial<SettledGround> = {}): SettledGround => ({ folder: FOLDER, foldersCreated: [], created: [], leftAlone: [], kept: [], ...extra });

type Options = {
  prepare?: (folder?: string) => Promise<PreparedGround>;
  accept?: boolean;
  refusal?: string;
  registeredAfterwards?: boolean | null;
  settle?: (outcome: string) => Promise<SettledGround>;
};

function harness(options: Options = {}) {
  const calls: string[] = [];
  const state = {
    failed: [] as string[], notes: [] as string[], reports: [] as string[],
    registered: [] as Array<Record<string, unknown>>, settlements: [] as Array<Record<string, unknown>>, asked: [] as string[],
  };
  const deps: CreateWithGroundDeps = {
    prepare: async (request) => {
      calls.push("prepare");
      return options.prepare ? options.prepare(request.folder) : { folder: request.folder ?? FOLDER, foldersCreated: [request.folder ?? FOLDER] };
    },
    register: async (payload, onRefused) => {
      calls.push("register");
      state.registered.push(payload);
      if (options.accept === false) {
        if (options.refusal) onRefused(options.refusal);
        return false;
      }
      return true;
    },
    isRegistered: async (_slug, folder) => {
      calls.push("isRegistered");
      state.asked.push(folder);
      return options.registeredAfterwards === undefined ? false : options.registeredAfterwards;
    },
    settle: async (input) => {
      calls.push(`settle:${input.outcome}`);
      state.settlements.push(input);
      return options.settle ? options.settle(input.outcome) : settled();
    },
    // CV-017.DS-002.TS-2's fourth step, proven in its own test; here it succeeds and says nothing.
    writeAgreement: async () => undefined,
    // CV-017.DS-003.US-1 keeps the Journey's language once Mirror holds it, proven in its own test.
    keepLanguage: () => undefined,
    progress: () => undefined,
    fail: (message) => state.failed.push(message),
    note: (message) => state.notes.push(message),
    report: (message) => state.reports.push(message),
  };
  return { deps, state, calls };
}

const payloadOf = (extra: Record<string, unknown> = {}) => ({ name: "The Garden", slug: "garden", description: "Vegetables.", parentId: "house", position: 0, ...extra });
const run = (deps: CreateWithGroundDeps, request = groundRequestFor(form)) => createJourneyWithGround(deps, { request, payload: payloadOf() });

describe("the create path makes the folder, registers, then fills it", () => {
  it("makes the folder before create_journey is sent, sends the folder it made and fills it once the Core accepts", async () => {
    const { deps, state, calls } = harness();
    expect(await run(deps)).toBe(true);
    expect(calls).toEqual(["prepare", "register", "settle:registered"]);
    expect(state.registered).toEqual([payloadOf({ projectPath: FOLDER })]);
    // CV-017.DS-003.TS-3: the settle carries the Journey's language, English when the caller gives none.
    expect(state.settlements).toEqual([{ folder: FOLDER, name: "The Garden", description: "Vegetables.", outcome: "registered", language: "en" }]);
    expect(state.failed).toEqual([]);
    expect(state.reports).toEqual([]);
  });

  it("does not register a Journey whose folder could not be made", async () => {
    const { deps, state, calls } = harness({ prepare: async () => { throw new Error("/home/me/Work/house/garden already holds files."); } });
    expect(await run(deps)).toBe(false);
    expect(calls).toEqual(["prepare"]);
    expect(state.failed).toEqual(["/home/me/Work/house/garden already holds files."]);
  });

  it("reports a Journey whose starting files could not be made, since the dialog has closed on the success", async () => {
    const { deps, state } = harness({ settle: async () => { throw new Error("Could not create product/readme.md: disk full"); } });
    expect(await run(deps)).toBe(true);
    expect(state.reports).toHaveLength(1);
    expect(state.reports[0]).toContain("The Journey was created");
    expect(state.reports[0]).toContain(FOLDER);
    expect(state.reports[0]).toContain("disk full");
  });
});

describe("a Journey the Core refuses leaves nothing on disk", () => {
  it("gives the folder back and says Mirror's reason and that nothing was created", async () => {
    const { deps, state, calls } = harness({ accept: false, refusal: "A Journey with id garden now exists in Mirror." });
    expect(await run(deps)).toBe(false);
    expect(calls).toEqual(["prepare", "register", "isRegistered", "settle:refused"]);
    expect(state.settlements).toEqual([{ folder: FOLDER, name: "The Garden", description: "Vegetables.", outcome: "refused", language: "en" }]);
    expect(state.failed).toEqual(["A Journey with id garden now exists in Mirror. Nothing was created."]);
  });

  it("gives the folder back and stays quiet when the refusal was a tree that moved, which the form already explains", async () => {
    const { deps, state, calls } = harness({ accept: false });
    expect(await run(deps)).toBe(false);
    expect(calls).toContain("settle:refused");
    expect(state.failed).toEqual([]);
    expect(state.notes).toEqual([]);
  });

  it("says where a folder stayed when something was put in it meanwhile", async () => {
    const { deps, state } = harness({ accept: false, refusal: "Mirror said no.", settle: async () => settled({ kept: ["/home/me/Work/house", FOLDER] }) });
    await run(deps);
    expect(state.failed).toHaveLength(1);
    expect(state.failed[0]).toContain("Mirror said no.");
    expect(state.failed[0]).toContain(FOLDER);
    expect(state.failed[0]).toMatch(/something is in it/);
    expect(state.failed[0]).not.toContain("Nothing was created");
  });

  it("says a folder that could not be given back, without hiding Mirror's reason", async () => {
    const { deps, state } = harness({ accept: false, refusal: "Mirror said no.", settle: async () => { throw new Error("permission denied"); } });
    await run(deps);
    expect(state.failed).toHaveLength(1);
    expect(state.failed[0]).toContain("Mirror said no.");
    expect(state.failed[0]).toContain(FOLDER);
    expect(state.failed[0]).toContain("permission denied");
  });

  it("never removes the folder of a Journey Mirror did create, when the app failed after the Core said yes", async () => {
    const { deps, state, calls } = harness({ accept: false, refusal: "Could not read the registry back.", registeredAfterwards: true });
    expect(await run(deps)).toBe(false);
    expect(calls).toEqual(["prepare", "register", "isRegistered", "settle:registered"]);
    expect(calls).not.toContain("settle:refused");
    expect(state.notes.join(" ")).toContain("Mirror did create this Journey after all");
  });

  // The Navigator's validation of 2026-11-30: a new Journey given the id of one that already existed was
  // refused, and the app answered "Mirror did create the Journey" because an older one had that id, then
  // filled the folder of the Journey that was never made.
  it("asks about the Journey and its folder, so an older Journey with the same id is not taken for the new one", async () => {
    const { deps, state, calls } = harness({ accept: false, refusal: "Journey slug is invalid or already exists." });
    await run(deps);
    expect(state.asked).toEqual([FOLDER]);
    expect(calls).toContain("settle:refused");
    expect(calls).not.toContain("settle:registered");
  });

  it("reads a Journey as the one just created only when it holds the folder that was made for it", () => {
    expect(registeredWithFolder({ projectPath: FOLDER }, FOLDER)).toBe(true);
    expect(registeredWithFolder({ projectPath: `${FOLDER}/` }, FOLDER)).toBe(true);
    expect(registeredWithFolder({ projectPath: "/home/me/Work/other/garden" }, FOLDER)).toBe(false);
    expect(registeredWithFolder({}, FOLDER)).toBe(false);
    expect(registeredWithFolder(undefined, FOLDER)).toBe(false);
    expect(registeredWithFolder({ projectPath: "C:\\Users\\me\\Work\\house\\garden" }, "c:/users/me/work/house/garden")).toBe(true);
    expect(registeredWithFolder({ projectPath: "/home/me/Work/house/Garden" }, FOLDER)).toBe(false);
  });

  it("leaves the folder alone when it cannot tell whether Mirror created the Journey", async () => {
    const { deps, state, calls } = harness({ accept: false, refusal: "Mirror did not answer.", registeredAfterwards: null });
    expect(await run(deps)).toBe(false);
    expect(calls).toEqual(["prepare", "register", "isRegistered"]);
    expect(state.notes.join(" ")).toContain(FOLDER);
    expect(state.notes.join(" ")).toMatch(/left as it is/);
  });

  it("names the refusal and the kept folder in the words the dialog shows", () => {
    expect(refusedGroundMessage("Mirror said no.", [])).toBe("Mirror said no. Nothing was created.");
    expect(refusedGroundMessage(undefined, [])).toBeUndefined();
    expect(refusedGroundMessage("Mirror said no.", ["/a", "/a/b"])).toBe("Mirror said no. The folder /a/b stays, because something is in it.");
    expect(refusedGroundMessage(undefined, ["/a/b"])).toBe("The folder /a/b stays, because something is in it.");
  });
});

describe("what the create path asks for", () => {
  it("asks the folder the person chose, and registers the folder the command answers", async () => {
    const { deps, state } = harness();
    const request = groundRequestFor({ ...form, projectPath: "  /home/me/chosen  " });
    expect(request).toEqual({ slug: "garden", name: "The Garden", description: "Vegetables.", parentId: "house", folder: "/home/me/chosen" });
    await run(deps, request);
    expect(state.registered[0].projectPath).toBe("/home/me/chosen");
  });

  it("asks for no folder when the person chose none, and trims what it sends", () => {
    expect(groundRequestFor({ ...form, parentId: null, name: "  The Garden ", description: " Vegetables.\n" })).toEqual({
      slug: "garden", name: "The Garden", description: "Vegetables.", parentId: null,
    });
  });
});

describe("where the create path is wired", () => {
  it("runs the create branch through the ground, and leaves the edit operations as they were", () => {
    const create = appSource.slice(appSource.indexOf("async function submitJourneyAdministration"), appSource.indexOf('} else if (journeyAdminDialog.mode === "edit")'));
    expect(create).toContain("createJourneyWithGround(");
    expect(create).not.toContain('executeJourneyMutation("create_journey", {');
    expect(create).toContain('executeJourneyMutation("create_journey", payload');
    const edit = appSource.slice(appSource.indexOf('} else if (journeyAdminDialog.mode === "edit")'), appSource.indexOf('journeyAdminDialog.mode === "move"'));
    expect(edit).toContain('"set_project_path"');
    expect(edit).not.toContain("createJourneyWithGround");
  });

  it("keeps no memory of a folder between attempts, because a refusal leaves none", () => {
    expect(appSource).not.toContain("journeyAdminGround");
    expect(appSource).not.toContain("RememberedGround");
  });

  it("reads whether the Core holds the Journey from a registry read just now", () => {
    const create = appSource.slice(appSource.indexOf("async function submitJourneyAdministration"), appSource.indexOf('} else if (journeyAdminDialog.mode === "edit")'));
    expect(create).toContain("isRegistered:");
    expect(create).toContain("refreshJourneyRegistry()");
    expect(create).toContain("registeredWithFolder(");
  });

  it("reaches the native commands only through its storage module, which names the two commands", () => {
    expect(storageSource).toContain('"prepare_journey_ground"');
    expect(storageSource).toContain('"settle_journey_ground"');
    expect(appSource).not.toContain('"prepare_journey_ground"');
    expect(appSource).not.toContain('"settle_journey_ground"');
    expect(storageSource).not.toContain("create_journey_ground");
    expect(tauriSource).not.toContain("create_journey_ground");
  });

  it("is the only caller of prepare_from_input, so a turn never creates a folder for an existing Journey", () => {
    expect(tauriSource.split("journey_ground::prepare_from_input(").length - 1).toBe(1);
    expect(tauriSource.split("journey_ground::settle_ground(").length - 1).toBe(1);
    expect(tauriSource).toContain("prepare_journey_ground,");
    expect(tauriSource).toContain("settle_journey_ground,");
  });
});
