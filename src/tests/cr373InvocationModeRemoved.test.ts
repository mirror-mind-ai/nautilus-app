import { describe, expect, it } from "vitest";
import appSource from "../app/App.tsx?raw";
import agentProfileSource from "../domain/agentProfile.ts?raw";

// CR373 (after CR292 put it in Settings > Advanced): the invocation mode is not a choice. Raw local Pi
// dropped the Journey authority, the Mirror context, the person's extensions and MCP servers, so the
// option offered only a way to lose what the app is for. The route stays in the code for safe test mode.

function between(source: string, start: string, end: string): string {
  const from = source.indexOf(start);
  if (from < 0) throw new Error(`missing ${start}`);
  const to = source.indexOf(end, from + start.length);
  if (to < 0) throw new Error(`missing ${end}`);
  return source.slice(from, to);
}

describe("CR373: Settings no longer offers the invocation mode", () => {
  const models = between(appSource, 'aria-label="Global agent defaults"', "<ModelIntentsPanel");
  const advanced = between(appSource, 'id="settings-panel-advanced"', '{settingsTab === "diagnostics" ? (');

  it("shows it neither among the models nor in Advanced", () => {
    for (const panel of [models, advanced]) {
      expect(panel).not.toContain("Invocation mode");
      expect(panel).not.toContain("Raw local Pi");
      expect(panel).not.toContain("chooseInvocationMode");
    }
  });

  it("keeps the other options of Advanced", () => {
    expect(advanced).toContain("Prompt cache notices");
    expect(advanced).toContain("Usage limits");
  });

  it("has no way left to write the mode alone", () => {
    expect(appSource).not.toContain("chooseInvocationMode");
    expect(agentProfileSource).not.toContain("export function setInvocationMode");
  });

  it("still keeps the mode for what the session runs", () => {
    expect(appSource).toContain("setProviderInvocationMode(next.globalProfile.invocationMode);");
    expect(appSource).toContain("invocationMode: current.globalProfile.invocationMode");
  });
});
