import { mkdirSync, mkdtempSync, realpathSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { answer } from "../../mirror-host/host.mjs";

// CV-015.DS-007.TS-3: the host hands `deliverMirrorContext` the turn's request as the app built
// it, so a field the Core learns (C11's `namedPersona`) needs no change in the host, and a request
// without it reaches the Core exactly as before.

function markedHome() {
  const home = join(realpathSync(mkdtempSync(join(tmpdir(), "ds007-host-"))), "ana");
  mkdirSync(home);
  mkdirSync(join(home, ".mirror-desktop"), { mode: 0o700 });
  writeFileSync(join(home, ".mirror-desktop", "home.json"), JSON.stringify({ line: "0.3", homeId: "home-0000-test", createdAt: "2026-12-23T00:00:00Z" }));
  return home;
}

describe("CV-015.DS-007.TS-3: the host passes a turn's request through", () => {
  it("hands the Core a Journey's request untouched, whatever fields it carries", async () => {
    const home = markedHome();
    const calls = [];
    const core = { deliverMirrorContext: async (...args) => { calls.push(args); return { kind: "delta", block: "b", persona: null, journey: "j1" }; } };
    const line = (id, request) => JSON.stringify({ id, method: "deliverMirrorContext", params: { dbPath: join(home, "memory.db"), request, apiKey: "k" } });

    const plain = { sessionId: "/s/one.jsonl", prompt: "Olá", journeyId: "j1" };
    await answer(core, line(1, plain));
    expect(calls[0][1]).toEqual(plain);

    const named = { ...plain, namedPersona: "strategist" };
    await answer(core, line(2, named));
    expect(calls[1][1]).toEqual(named);
  });
});
