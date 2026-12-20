import { describe, expect, it } from "vitest";
import { existsSync, readFileSync } from "node:fs";
import { dirname, join, normalize } from "node:path";
import { UPDATE_RESTART_NOTE } from "../app/UpdateRestartNote";

// CV-019.DS-001.US-2: the first chapter of the manual, reached from the README in two clicks. Its facts
// are compared here with the files they come from, so a change there fails until the chapter follows.
const read = (path) => readFileSync(path, "utf8");
const chapterPath = join("docs", "manual", "guide", "install-and-update.md");
const indexPath = join("docs", "manual", "index.md");
const chapter = () => read(chapterPath);
const relativeLinks = (file) =>
  [...read(file).matchAll(/\]\(([^)\s]+)\)/g)].map(([, target]) => target).filter((target) => !/^[a-z][a-z0-9+.-]*:/i.test(target) && !target.startsWith("#"));

describe("the chapter on installing and updating", () => {
  it("is reached from the README, then from the manual's index", () => {
    expect(relativeLinks("README.md")).toContain("docs/manual/index.md");
    expect(relativeLinks(indexPath)).toContain("guide/install-and-update.md");
  });

  it("opens with covers:, naming files that exist", () => {
    const header = chapter().match(/^---\n([\s\S]*?)\n---\n/);
    expect(header, "a front matter").not.toBeNull();
    const covers = [...header[1].matchAll(/^\s+-\s+(\S+)\s*$/gm)].map(([, path]) => path);
    expect(header[1]).toMatch(/^covers:$/m);
    expect(covers.length).toBeGreaterThan(0);
    for (const path of covers) expect(existsSync(path), path).toBe(true);
  });

  it("has relative links that resolve, in the index and in the chapter", () => {
    for (const file of [indexPath, chapterPath]) {
      for (const target of relativeLinks(file)) expect(existsSync(normalize(join(dirname(file), target.split("#")[0]))), `${file} -> ${target}`).toBe(true);
    }
  });

  it("says what the Linux build needs as the compatibility floor records it", () => {
    const floor = JSON.parse(read("config/linux-compatibility.json"));
    expect(chapter()).toContain(`glibc ${floor.minimumGlibc}`);
    expect(chapter()).toContain(`WebKitGTK ${floor.webkit2gtk}`);
    expect(chapter()).toContain(`\`${floor.mountHelper.package}\``);
    expect(chapter()).toContain("APPIMAGE_EXTRACT_AND_RUN=1");
  });

  it("gives the Windows line and the downloads as the README and get.ps1 have them", () => {
    const line = read("README.md").match(/^irm \S+ \| iex$/m)[0];
    expect(chapter()).toContain(line);
    const windowsBase = read("get.ps1").match(/else \{ "(https:\/\/[^"]+\/downloads\/windows)" \}/)[1];
    expect(chapter()).toContain(`${windowsBase}/nautilus-latest-setup.exe`);
    expect(chapter()).toContain("https://updates.mirrormind.sh/nautilus/downloads/macos/nautilus-latest-arm64.dmg");
    expect(chapter()).toContain("https://updates.mirrormind.sh/nautilus/downloads/macos/nautilus-latest.dmg");
    expect(chapter()).toContain("https://updates.mirrormind.sh/nautilus/downloads/linux/nautilus-latest-amd64.AppImage");
  });

  it("says whether Smart App Control can be turned back on, with Microsoft's page as its source", () => {
    // US-1, 2026-12-20: the agent said it cannot be turned back on without reinstalling Windows. Microsoft's FAQ,
    // read the same day, says recent Windows updates allow it; the chapter says so and links the page that does.
    const smartAppControl = chapter().split('### "An Application Control policy has blocked this file"')[1].split("\n## ")[0];
    expect(smartAppControl).toContain("https://support.microsoft.com/en-us/topic/what-is-smart-app-control-285ea03d-fa88-4d56-882e-6698afdb7003");
    expect(smartAppControl).toMatch(/turn it back on/);
    expect(smartAppControl).toMatch(/reset or a reinstall/);
  });

  it("quotes what the app says during an update and after an incomplete one, word for word", () => {
    expect(chapter()).toContain(UPDATE_RESTART_NOTE);
    expect(read("src/app/InstallationIncomplete.tsx")).toContain("<h1>Install Nautilus again</h1>");
    expect(chapter()).toContain("Install Nautilus again");
  });
});
