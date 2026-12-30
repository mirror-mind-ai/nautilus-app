import { spawn } from "node:child_process";
import { mkdirSync, mkdtempSync, readFileSync, realpathSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join, resolve } from "node:path";
import { createInterface } from "node:readline";
import { fileURLToPath } from "node:url";
import { beforeAll, describe, expect, it, vi } from "vitest";
import { createMarkedHome } from "../../mirror-host/host.mjs";
import { layoutHost, readPin } from "../../scripts/mirror_host_pin.mjs";

// RS034 CR404: a Mirror made from now on starts in My Mirror, named by the Core in the language the app
// passes when it creates the home (C14.4, `mirror-mind@0.45.0-next.4`). The host passes the language
// through and answers the one the Core seeded; it decides nothing about it.

const root = resolve(dirname(fileURLToPath(import.meta.url)), "../..");
let hostDir;

vi.setConfig({ testTimeout: 60_000 });

beforeAll(() => {
  hostDir = join(mkdtempSync(join(tmpdir(), "mirror-first-journey-layout-")), "host");
  layoutHost({ root, pin: readPin(root), outDir: hostDir });
});

function startHost() {
  const child = spawn(process.execPath, [join(hostDir, "host.mjs")], { cwd: hostDir, env: {}, stdio: ["pipe", "pipe", "pipe"] });
  const lines = createInterface({ input: child.stdout });
  const queue = [];
  const waiting = [];
  lines.on("line", (line) => (waiting.length ? waiting.shift()(line) : queue.push(line)));
  const next = () => new Promise((resolveLine) => (queue.length ? resolveLine(queue.shift()) : waiting.push(resolveLine)));
  const send = async (request) => {
    child.stdin.write(`${JSON.stringify(request)}\n`);
    return JSON.parse(await next());
  };
  return { child, next, send };
}

function scratchParent() {
  return realpathSync(mkdtempSync(join(tmpdir(), "mirror-first-journey-")));
}

describe("the language a new Mirror is made in", () => {
  it("is passed to the Core as the app names it, and the language seeded comes back", () => {
    const calls = [];
    const desktop = {
      createHome: (request) => {
        calls.push(request);
        mkdirSync(request.homePath);
        return { homePath: request.homePath, seeded: {}, language: "pt-BR" };
      },
    };
    const parent = scratchParent();
    const created = createMarkedHome(desktop, { homePath: join(parent, "ana"), userName: "ana", language: "pt-BR" });
    expect(calls).toHaveLength(1);
    expect(calls[0]).toMatchObject({ userName: "ana", language: "pt-BR" });
    expect(created.language).toBe("pt-BR");
  });

  it("is not named to the Core when the app names none, so the Core seeds its own default", () => {
    const calls = [];
    const desktop = {
      createHome: (request) => {
        calls.push(request);
        mkdirSync(request.homePath);
        return { homePath: request.homePath, seeded: {}, language: "en" };
      },
    };
    createMarkedHome(desktop, { homePath: join(scratchParent(), "ana"), userName: "ana" });
    expect(Object.prototype.hasOwnProperty.call(calls[0], "language")).toBe(false);
  });
});

describe("a Mirror made from now on", () => {
  it("starts in My Mirror with the Mirror Guide, and holds no Personal Growth", async () => {
    const host = startHost();
    await host.next();
    const created = await host.send({ id: 1, method: "createMarkedHome", params: { request: { homePath: join(scratchParent(), "ana"), userName: "ana", language: "en" } } });
    expect(created).toMatchObject({ ok: true, result: { language: "en" } });
    const dbPath = created.result.dbPath;
    expect(await host.send({ id: 2, method: "readJourney", params: { dbPath, request: { journeyId: "my-mirror" } } }))
      .toMatchObject({ ok: true, result: { id: "my-mirror", name: "My Mirror" } });
    expect(await host.send({ id: 3, method: "readJourney", params: { dbPath, request: { journeyId: "personal-growth" } } }))
      .toMatchObject({ ok: false, error: { reason: "unknown_journey" } });
    const personas = await host.send({ id: 4, method: "listPersonas", params: { dbPath } });
    expect(JSON.stringify(personas.result)).toContain("mirror-guide");
    host.child.stdin.end();
  });

  it("is named Meu Mirror when the app makes it in Brazilian Portuguese", async () => {
    const host = startHost();
    await host.next();
    const created = await host.send({ id: 1, method: "createMarkedHome", params: { request: { homePath: join(scratchParent(), "ana"), userName: "ana", language: "pt-BR" } } });
    expect(created).toMatchObject({ ok: true, result: { language: "pt-BR" } });
    expect(await host.send({ id: 2, method: "readJourney", params: { dbPath: created.result.dbPath, request: { journeyId: "my-mirror" } } }))
      .toMatchObject({ ok: true, result: { name: "Meu Mirror" } });
    host.child.stdin.end();
  });
});

describe("the app's side of the language", () => {
  const source = (path) => readFileSync(join(root, path), "utf8");

  it("passes the language for new Journeys from the first-run screen to the host", () => {
    const app = source("src/app/App.tsx");
    const create = app.slice(app.indexOf("async function createAndBindMirrorHome("));
    expect(create.slice(0, create.indexOf("\n  }\n"))).toContain("await createMirrorHome(userName, folder, newJourneyDefault.code, normalizeDisplayName(typedName))");
    const bridge = source("src-tauri/src/mirror_host_bridge.rs");
    const createHome = bridge.slice(bridge.indexOf("pub(crate) fn create_home("));
    expect(createHome.slice(0, createHome.indexOf("\n}\n"))).toContain("\"language\"");
  });
});
