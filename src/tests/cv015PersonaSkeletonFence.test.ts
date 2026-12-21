// @ts-expect-error Vitest runs in Node; production frontend has no Node dependency.
import { readdirSync, readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import packageJson from "../../package.json";
import channelLauncher from "../../scripts/mirror_desktop_channel.mjs?raw";
import cargoToml from "../../src-tauri/Cargo.toml?raw";

// CV-015.DS-001.TS-2: the fixture Journey is scaffolding for a skeleton that never reaches `main`.
// It is compiled only with `--features persona-skeleton`, which nothing that builds or releases the
// app passes; the dev app takes it by hand: `npm run tauri:dev -- --features persona-skeleton`.
const FEATURE = "persona-skeleton";

function featureLine(name: string): string | undefined {
  const features = cargoToml.split("[features]")[1]?.split(/\n\[/)[0] ?? "";
  return features.split("\n").find((line: string) => line.startsWith(`${name} =`));
}

describe("CV-015.DS-001.TS-2: no release build compiles the persona skeleton", () => {
  it("is a feature of its own, outside the default set, and only beside the development channel", () => {
    expect(featureLine(FEATURE)).toBe(`${FEATURE} = ["development-channel"]`);
    expect(featureLine("default")).not.toContain(FEATURE);
  });

  it("is passed by no channel of the launcher and by no npm script", () => {
    expect(channelLauncher).not.toContain(FEATURE);
    expect(JSON.stringify(packageJson.scripts)).not.toContain(FEATURE);
  });

  it("is passed by no workflow", () => {
    const workflows = new URL("../../.github/workflows/", import.meta.url);
    const names = readdirSync(workflows).filter((name: string) => name.endsWith(".yml"));
    expect(names.length).toBeGreaterThan(3);
    const offenders = names.filter((name: string) => readFileSync(new URL(name, workflows), "utf8").includes(FEATURE));
    expect(offenders).toEqual([]);
  });

  it("is passed by no script that prepares or publishes a release", () => {
    const scripts = new URL("../../scripts/", import.meta.url);
    const offenders = readdirSync(scripts)
      .filter((name: string) => /\.(mjs|js|sh)$/.test(name))
      .filter((name: string) => readFileSync(new URL(name, scripts), "utf8").includes(FEATURE));
    expect(offenders).toEqual([]);
  });
});
