import { describe, expect, it } from "vitest";
import { createJourneyWithGround, groundRequestFor, keptGroundMessage, type CreateWithGroundDeps, type JourneyGround, type RememberedGround } from "../domain/journeyGround";
import appSource from "../app/App.tsx?raw";
import storageSource from "../app/journeyGroundStorage.ts?raw";
import tauriSource from "../../src-tauri/src/main.rs?raw";

// CV-017.DS-001.TS-3: the Core registers only a folder that exists, so the create path makes the
// ground first and registers the Journey after it. These tests hold the order, the refusal that
// keeps the folder, and the second attempt that does not make it again.

const form = { slug: "garden", name: "The Garden", description: "Vegetables.", parentId: "house" as string | null, projectPath: "" };
const ground = (folder: string): JourneyGround => ({ folder, foldersCreated: [folder], created: [`${folder}/project/readme.md`], leftAlone: [] });

function harness(options: { makeGround?: (folder?: string) => Promise<JourneyGround>; accept?: boolean; refusal?: string } = {}) {
  const calls: string[] = [];
  const state = { remembered: null as RememberedGround | null, failed: [] as string[], notes: [] as string[], registered: [] as Array<Record<string, unknown>>, grounds: 0 };
  const deps: CreateWithGroundDeps = {
    makeGround: async (request) => {
      calls.push("ground");
      state.grounds += 1;
      return options.makeGround ? options.makeGround(request.folder) : ground(request.folder ?? "/home/me/Work/house/garden");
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
    remember: (value) => { state.remembered = value; },
    fail: (message) => state.failed.push(message),
    note: (message) => state.notes.push(message),
  };
  return { deps, state, calls };
}

const payloadOf = (extra: Record<string, unknown> = {}) => ({ name: "The Garden", slug: "garden", description: "Vegetables.", parentId: "house", position: 0, ...extra });

describe("the create path makes the ground, then registers", () => {
  it("makes the folder before create_journey is sent, and sends the folder it made", async () => {
    const { deps, state, calls } = harness();
    const ok = await createJourneyWithGround(deps, { request: groundRequestFor(form), payload: payloadOf(), remembered: null });
    expect(ok).toBe(true);
    expect(calls).toEqual(["ground", "register"]);
    expect(state.registered).toEqual([payloadOf({ projectPath: "/home/me/Work/house/garden" })]);
    expect(state.remembered).toBeNull();
    expect(state.failed).toEqual([]);
  });

  it("does not register a Journey whose folder could not be made", async () => {
    const { deps, state, calls } = harness({ makeGround: async () => { throw new Error("/home/me/Work/house/garden already holds files."); } });
    const ok = await createJourneyWithGround(deps, { request: groundRequestFor(form), payload: payloadOf(), remembered: null });
    expect(ok).toBe(false);
    expect(calls).toEqual(["ground"]);
    expect(state.failed).toEqual(["/home/me/Work/house/garden already holds files."]);
    expect(state.remembered).toBeNull();
  });

  it("keeps the folder when the registration is refused, and says where it is and that nothing was removed", async () => {
    const { deps, state } = harness({ accept: false, refusal: "A Journey with id garden now exists in Mirror." });
    const ok = await createJourneyWithGround(deps, { request: groundRequestFor(form), payload: payloadOf(), remembered: null });
    expect(ok).toBe(false);
    expect(state.failed).toHaveLength(1);
    expect(state.failed[0]).toContain("/home/me/Work/house/garden");
    expect(state.failed[0]).toContain("A Journey with id garden now exists in Mirror.");
    expect(state.failed[0]).toMatch(/nothing was removed/i);
    expect(state.remembered?.ground.folder).toBe("/home/me/Work/house/garden");
  });

  it("says where the folder is even when the refusal was not Mirror's words (a tree that moved)", async () => {
    const { deps, state } = harness({ accept: false });
    await createJourneyWithGround(deps, { request: groundRequestFor(form), payload: payloadOf(), remembered: null });
    expect(state.failed).toEqual([]);
    expect(state.notes).toHaveLength(1);
    expect(state.notes[0]).toContain("/home/me/Work/house/garden");
    expect(state.remembered?.ground.folder).toBe("/home/me/Work/house/garden");
  });

  it("makes nothing again on a second attempt with the same slug, parent and folder", async () => {
    const first = harness({ accept: false, refusal: "stale" });
    await createJourneyWithGround(first.deps, { request: groundRequestFor(form), payload: payloadOf(), remembered: null });
    const remembered = first.state.remembered;
    expect(remembered).not.toBeNull();

    const second = harness();
    const ok = await createJourneyWithGround(second.deps, { request: groundRequestFor(form), payload: payloadOf(), remembered });
    expect(ok).toBe(true);
    expect(second.calls).toEqual(["register"]);
    expect(second.state.registered).toEqual([payloadOf({ projectPath: "/home/me/Work/house/garden" })]);
    expect(second.state.remembered).toBeNull();
  });

  it("makes a new ground when the slug, the parent or the chosen folder changed", async () => {
    const first = harness({ accept: false, refusal: "stale" });
    await createJourneyWithGround(first.deps, { request: groundRequestFor(form), payload: payloadOf(), remembered: null });
    for (const changed of [{ slug: "orchard" }, { parentId: null }, { projectPath: "/home/me/chosen" }]) {
      const next = harness();
      await createJourneyWithGround(next.deps, { request: groundRequestFor({ ...form, ...changed }), payload: payloadOf(), remembered: first.state.remembered });
      expect(next.calls, JSON.stringify(changed)).toEqual(["ground", "register"]);
    }
  });

  it("asks the folder the person chose to be filled, and registers the folder the command answers", async () => {
    const { deps, state } = harness({ makeGround: async (folder) => ground(`${folder}`) });
    const request = groundRequestFor({ ...form, projectPath: "  /home/me/chosen  " });
    expect(request).toEqual({ slug: "garden", name: "The Garden", description: "Vegetables.", parentId: "house", folder: "/home/me/chosen" });
    await createJourneyWithGround(deps, { request, payload: payloadOf({ projectPath: "/home/me/chosen" }), remembered: null });
    expect(state.registered[0].projectPath).toBe("/home/me/chosen");
  });

  it("asks for no folder when the person chose none, and trims what it sends", () => {
    expect(groundRequestFor({ ...form, parentId: null, name: "  The Garden ", description: " Vegetables.\n" })).toEqual({
      slug: "garden", name: "The Garden", description: "Vegetables.", parentId: null,
    });
  });

  it("names the folder and the reason in the words the dialog shows", () => {
    expect(keptGroundMessage("/a/b", "Mirror said no.")).toBe("The folder /a/b was made and stays there. Mirror did not create the Journey: Mirror said no. Nothing was removed.");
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

  it("reaches the native command only through its storage module, which names the one command", () => {
    expect(storageSource).toContain('invoke<JourneyGround>("create_journey_ground"');
    expect(appSource).not.toContain('"create_journey_ground"');
  });

  it("is the only caller of make_ground, so a turn never creates a folder for an existing Journey", () => {
    const callers = tauriSource.split("journey_ground::make_ground(").length - 1;
    expect(callers).toBe(1);
    expect(tauriSource).toContain("create_journey_ground,");
  });
});
