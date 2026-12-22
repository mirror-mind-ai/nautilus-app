import { describe, expect, it } from "vitest";
import { existsSync, readFileSync } from "node:fs";
import { dirname, join, normalize } from "node:path";
import { manualPageFor } from "../../scripts/manual_questions_judge.mjs";

// CV-019.DS-003.US-1: the chapter on what stays on the machine (Q6 to Q9). Its facts are compared here
// with the files they come from, so a change there fails until the chapter follows.
const read = (path) => readFileSync(path, "utf8");
const chapterPath = join("docs", "manual", "guide", "what-stays-on-my-machine.md");
const chapter = () => read(chapterPath);
const relativeLinks = (file) =>
  [...read(file).matchAll(/\]\(([^)\s]+)\)/g)].map(([, target]) => target).filter((target) => !/^[a-z][a-z0-9+.-]*:/i.test(target) && !target.startsWith("#"));

describe("the chapter on what stays on my machine", () => {
  it("is reached from the manual's index and indexed by the skill", () => {
    expect(relativeLinks(join("docs", "manual", "index.md"))).toContain("guide/what-stays-on-my-machine.md");
    expect(read(join("docs", "manual", "_skill", "SKILL.md"))).toContain("](guide/what-stays-on-my-machine.md)");
  });

  it("opens with covers:, naming files that exist, among them the sources of its claims", () => {
    const header = chapter().match(/^---\n([\s\S]*?)\n---\n/);
    expect(header, "a front matter").not.toBeNull();
    const covers = [...header[1].matchAll(/^\s+-\s+(\S+)\s*$/gm)].map(([, path]) => path);
    for (const path of covers) expect(existsSync(path), path).toBe(true);
    for (const source of ["docs/privacy.md", "src-tauri/src/home_state.rs", "src/app/MirrorHomeSetup.tsx", "src/app/InstallationIncomplete.tsx"])
      expect(covers).toContain(source);
  });

  it("has relative links that resolve", () => {
    for (const target of relativeLinks(chapterPath)) expect(existsSync(normalize(join(dirname(chapterPath), target.split("#")[0]))), target).toBe(true);
  });

  it("names the app's own requests, at the host the updater configs poll", () => {
    const endpoints = JSON.parse(read("src-tauri/tauri.nautilus-update.conf.json")).plugins.updater.endpoints;
    const host = new URL(endpoints[0]).host;
    expect(chapter()).toContain(host);
    expect(chapter()).toMatch(/telemetry/i);
    expect(chapter()).toMatch(/account/i);
  });

  it("says where the state lives as home_state.rs lays it out", () => {
    const source = read("src-tauri/src/home_state.rs");
    expect(chapter()).toContain(`${source.match(/HOMES_DIRECTORY: &str = "([^"]+)"/)[1]}/<home id>/`);
    for (const folder of ["pi-sessions", "journey-threads", "dedicated-journey-conversations"]) expect(chapter()).toContain(`\`${folder}/\``);
    for (const path of ["~/Library/Application Support/ai.mirrormind.nautilus/", "~/.local/share/ai.mirrormind.nautilus/"]) expect(chapter()).toContain(path);
  });

  it("names no brand: the publisher stays unnamed in the manual, whose name is still being decided", () => {
    expect(chapter()).not.toContain("Software Zen");
  });

  it("gives the Windows path, read on a Windows install: Tauri's app data folder is the roaming one, named after the identifier", () => {
    const identifier = JSON.parse(read("src-tauri/tauri.conf.json")).identifier;
    expect(chapter()).toContain(`- Windows: \`%APPDATA%\\${identifier}\\\``);
    expect(chapter()).not.toContain("has not been read on a Windows machine");
  });

  it("says what the Mirror home screen says, in the screen's own words", () => {
    const screen = read("src/app/MirrorHomeSetup.tsx");
    for (const words of ["Create your Mirror", "What should your Mirror call you?", "Your Mirror name", "Create my Mirror", "Open an existing Mirror home…"]) {
      expect(screen).toContain(words);
      expect(chapter()).toContain(words);
    }
    expect(chapter()).toContain(read("src/domain/mirrorHomeCreation.ts").match(/DEFAULT_HOMES_FOLDER_LABEL = "([^"]+)"/)[1]);
  });

  it("says what an incomplete installation shows and that the home is untouched", () => {
    const screen = read("src/app/InstallationIncomplete.tsx");
    expect(screen).toContain("Install Nautilus again");
    expect(chapter()).toContain("Install Nautilus again");
    expect(chapter()).toMatch(/home is not affected|home untouched|does not touch/i);
  });

  it("says an uninstall leaves the data", () => {
    expect(chapter()).toMatch(/uninstall/i);
    expect(chapter()).toMatch(/Pi's (own )?folder/);
  });
});

describe("the page a covered question is judged against", () => {
  it("is the install chapter by default and the chapter the map names otherwise", () => {
    const map = { covered: [1, 6], pages: { 6: "guide/what-stays-on-my-machine.md" } };
    expect(manualPageFor(map, 1)).toBe("guide/install-and-update.md");
    expect(manualPageFor(map, 6)).toBe("guide/what-stays-on-my-machine.md");
  });
});
