import { spawn } from "node:child_process";
import { existsSync, mkdirSync, mkdtempSync, realpathSync, rmSync, statSync, symlinkSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join, resolve } from "node:path";
import { createInterface } from "node:readline";
import { fileURLToPath } from "node:url";
import { describe, expect, it, vi } from "vitest";
import { answer, HOST_METHODS } from "../../mirror-host/host.mjs";
import { layoutHost, readPin } from "../../scripts/mirror_host_pin.mjs";

// CR363: the host passes the Core's `deleteConversation` (Core CR234) through as a sibling of
// `renameConversation`, and a Core that predates the call answers a named refusal instead of an
// internal error the app could only show as generic.

const root = resolve(dirname(fileURLToPath(import.meta.url)), "../..");

vi.setConfig({ testTimeout: 60_000 });

function markedHome(prefix) {
  const home = join(realpathSync(mkdtempSync(join(tmpdir(), prefix))), "ana");
  mkdirSync(join(home, ".mirror-desktop"), { recursive: true, mode: 0o700 });
  writeFileSync(join(home, ".mirror-desktop", "home.json"), JSON.stringify({ line: "0.3", homeId: "home-0000-test", createdAt: "2026-10-29T00:00:00Z" }));
  return home;
}

const line = (id, method, params) => JSON.stringify({ id, method, params });

describe("CR363: deleting a conversation through the host", () => {
  it("is one of the host's methods", () => {
    expect(HOST_METHODS).toContain("deleteConversation");
  });

  it("hands the core the request as given and answers with its receipt", async () => {
    const dbPath = join(markedHome("cr363-host-"), "memory.db");
    const calls = [];
    const receipt = { conversationId: "c1", journeyId: "j1", backup: { path: "/h/backups/b.db", sha256: "ab", sizeBytes: 10 } };
    const core = { deleteConversation: (...args) => { calls.push(args); return receipt; } };
    const request = { conversationId: "c1", journeyId: "j1" };
    expect(await answer(core, line(1, "deleteConversation", { dbPath, request }))).toEqual({ id: 1, ok: true, result: receipt });
    expect(calls).toEqual([[dbPath, request]]);
  });

  it("names the core's refusal with its reason", async () => {
    const dbPath = join(markedHome("cr363-host-refused-"), "memory.db");
    class ConversationCallRejectedError extends Error {
      constructor(reason) { super(reason); this.reason = reason; }
    }
    const core = { ConversationCallRejectedError, deleteConversation: () => { throw new ConversationCallRejectedError("backup_failed"); } };
    expect(await answer(core, line(2, "deleteConversation", { dbPath, request: { conversationId: "c1", journeyId: "j1" } })))
      .toEqual({ id: 2, ok: false, error: { name: "ConversationCallRejectedError", reason: "backup_failed", message: "backup_failed" } });
  });

  it("answers a core without the call with a named refusal", async () => {
    const dbPath = join(markedHome("cr363-host-old-"), "memory.db");
    expect(await answer({}, line(3, "deleteConversation", { dbPath, request: { conversationId: "c1", journeyId: "j1" } })))
      .toMatchObject({ id: 3, ok: false, error: { name: "CoreCallMissingError", reason: "not_in_this_core" } });
  });

  it("refuses an unmarked home before the core is called", async () => {
    let called = false;
    const core = { deleteConversation: () => { called = true; } };
    expect(await answer(core, line(4, "deleteConversation", { dbPath: "/tmp/unmarked/memory.db", request: { conversationId: "c1", journeyId: "j1" } })))
      .toMatchObject({ ok: false, error: { name: "HomeNotMarkedError" } });
    expect(called).toBe(false);
  });
});

// Until a Core release carries the call, the end-to-end contract runs only against a local Core
// checkout named by MIRROR_CORE_CHECKOUT, on a scratch home. Without it the test is skipped.
const checkout = process.env.MIRROR_CORE_CHECKOUT;

describe.skipIf(!checkout)("CR363: the contract against a local Core checkout", () => {
  function startHost(hostDir) {
    const child = spawn(process.execPath, [join(hostDir, "host.mjs")], { cwd: hostDir, env: {}, stdio: ["pipe", "pipe", "pipe"] });
    const lines = createInterface({ input: child.stdout });
    const queue = [];
    const waiting = [];
    lines.on("line", (text) => (waiting.length ? waiting.shift()(text) : queue.push(text)));
    let stderr = "";
    child.stderr.on("data", (chunk) => { stderr += chunk; });
    const next = () => new Promise((resolveLine, reject) => {
      if (queue.length) return resolveLine(queue.shift());
      const timer = setTimeout(() => reject(new Error(`no line; stderr: ${stderr}`)), 30_000);
      waiting.push((text) => { clearTimeout(timer); resolveLine(text); });
    });
    const send = async (request) => { child.stdin.write(`${JSON.stringify(request)}\n`); return JSON.parse(await next()); };
    return { child, next, send };
  }

  it("deletes a conversation behind a backup, refuses it twice, and keeps the backup", async () => {
    const hostDir = join(mkdtempSync(join(tmpdir(), "cr363-layout-")), "host");
    layoutHost({ root, pin: readPin(root), outDir: hostDir });
    rmSync(join(hostDir, "node_modules", "mirror-mind"), { recursive: true, force: true });
    symlinkSync(resolve(checkout), join(hostDir, "node_modules", "mirror-mind"), "dir");
    const host = startHost(hostDir);
    await host.next();
    const parent = realpathSync(mkdtempSync(join(tmpdir(), "cr363-home-")));
    const created = await host.send({ id: 1, method: "createMarkedHome", params: { request: { homePath: join(parent, "ana"), userName: "ana" } } });
    const dbPath = created.result.dbPath;
    const description = "A Journey made for the deletion contract.";
    expect(await host.send({ id: 2, method: "addJourney", params: { dbPath, request: { slug: "escrita", name: "Escrita", description, parentId: null, position: 0 } } })).toMatchObject({ ok: true });
    const ensured = await host.send({ id: 3, method: "ensureConversation", params: { dbPath, request: { sessionId: "/s/one.jsonl", journeyId: "escrita", title: "Uma", interface: "nautilus" } } });
    const conversationId = ensured.result.conversationId;
    await host.send({ id: 4, method: "appendConversationMessages", params: { dbPath, request: { schemaVersion: "1.0.0", conversationId, journeyId: "escrita", sourceInterface: "nautilus", messages: [{ id: "m-1", role: "user", content: "olá", createdAt: "2026-12-09T12:00:00Z" }] } } });

    const deleted = await host.send({ id: 5, method: "deleteConversation", params: { dbPath, request: { conversationId, journeyId: "escrita" } } });
    expect(deleted).toMatchObject({ ok: true, result: { conversationId, journeyId: "escrita", backup: { path: expect.any(String), sha256: expect.any(String), sizeBytes: expect.any(Number) } } });
    const backup = deleted.result.backup.path;
    expect(existsSync(backup)).toBe(true);
    expect(statSync(backup).mode & 0o077).toBe(0);
    expect(await host.send({ id: 6, method: "listJourneyConversations", params: { dbPath, request: { journeyId: "escrita", limit: 10 } } })).toMatchObject({ ok: true, result: [] });
    expect(await host.send({ id: 7, method: "deleteConversation", params: { dbPath, request: { conversationId, journeyId: "escrita" } } }))
      .toMatchObject({ ok: false, error: { name: "ConversationCallRejectedError", reason: "conversation_unavailable" } });
    expect(await host.send({ id: 8, method: "deleteConversation", params: { dbPath, request: { conversationId, journeyId: "nenhuma" } } }))
      .toMatchObject({ ok: false, error: { name: "ConversationCallRejectedError", reason: "unknown_journey" } });
    host.child.stdin.end();
    rmSync(parent, { recursive: true, force: true });
  });
});
