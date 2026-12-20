import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";

const manual = join(dirname(fileURLToPath(import.meta.url)), "../../docs/manual/_skill");

describe("the manual's Pi extension", () => {
  it("hands Pi the folder it lives in, and nothing else", async () => {
    const { default: register } = await import(/* @vite-ignore */ join(manual, "extension.mjs"));
    const handlers = {};
    register({ on: (event, handler) => (handlers[event] = handler) });
    expect(Object.keys(handlers)).toEqual(["resources_discover"]);
    expect(await handlers.resources_discover({ type: "resources_discover", cwd: "/anywhere", reason: "startup" })).toEqual({ skillPaths: [manual] });
  });
});
