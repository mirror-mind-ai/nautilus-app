import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { MirrorHomeAdoption } from "../app/MirrorHomeAdoption";
import { WslHomeCopyOffer } from "../app/WslHomeCopyOffer";
import appSource from "../app/App.tsx?raw";
import storageSource from "../app/runtimeChannelStorage.ts?raw";
import mainSource from "../../src-tauri/src/main.rs?raw";
import { parseHomeAdoptionInspection, type HomeAdoptionInspection } from "../domain/mirrorHomeAdoption";
import { wslHomeLocation } from "../domain/wslHome";

// CR364: on Windows, a Mirror home chosen for adoption must be read in Windows paths, and a home
// that lives inside WSL is not opened across the bridge: Nautilus says why and offers to copy it to
// a Windows folder, then reviews the copy as any other home.

const WINDOWS_HOME = String.raw`C:\Users\ana\Mirror Homes\ana`;
const WINDOWS_DB = String.raw`C:\Users\ana\Mirror Homes\ana\memory.db`;
const WSL_HOME = String.raw`\\wsl.localhost\Ubuntu\home\ana\.mirror-minds\ana`;
const contents = { journeys: 3, conversations: 40, memories: 120, personas: 2 };
const report = { state: "pending", pending: ["018_drop_hook_injected"], unknown: [], coreVersion: "0.44.2" };

function inspected(value: unknown): Extract<HomeAdoptionInspection, { marked: false }> {
  const inspection = parseHomeAdoptionInspection(value);
  if (!inspection || inspection.marked) throw new Error("not a home under review");
  return inspection;
}

describe("a home answered in Windows paths", () => {
  it("is read, with the database named by the host's own separator", () => {
    expect(parseHomeAdoptionInspection({ homePath: WINDOWS_HOME, dbPath: WINDOWS_DB, marked: true }))
      .toEqual({ homePath: WINDOWS_HOME, dbPath: WINDOWS_DB, marked: true });
    expect(inspected({ homePath: WINDOWS_HOME, dbPath: WINDOWS_DB, marked: false, report, contents }))
      .toMatchObject({ homePath: WINDOWS_HOME, report: { state: "pending" } });
    const share = String.raw`\\server\share\ana`;
    expect(parseHomeAdoptionInspection({ homePath: share, dbPath: `${share}\\memory.db`, marked: true })).not.toBeNull();
  });

  it("still refuses what is not an absolute home with its database inside", () => {
    for (const bad of [
      { homePath: "ana", dbPath: "ana\\memory.db", marked: true },
      { homePath: "C:ana", dbPath: "C:ana\\memory.db", marked: true },
      { homePath: WINDOWS_HOME, dbPath: `${WINDOWS_HOME}/memory.db`, marked: true },
      { homePath: WINDOWS_HOME, dbPath: String.raw`C:\Users\ana\other\memory.db`, marked: true },
      { homePath: "/Users/ana/h", dbPath: "/Users/ana/h\\memory.db", marked: true },
    ]) {
      expect(parseHomeAdoptionInspection(bad), JSON.stringify(bad)).toBeNull();
    }
  });

  it("names the backup folder the way the home is written", () => {
    const html = renderToStaticMarkup(
      <MirrorHomeAdoption inspection={inspected({ homePath: WINDOWS_HOME, dbPath: WINDOWS_DB, marked: false, report, contents })} adopting={false} onAdopt={() => {}} onCancel={() => {}} />,
    );
    expect(html).toContain(String.raw`C:\Users\ana\Mirror Homes\ana\backups`);
    expect(html).not.toContain("ana/backups");
  });
});

describe("a home that lives inside WSL", () => {
  it("is recognised by the share Windows gives to WSL, in either form and any case", () => {
    expect(wslHomeLocation(WSL_HOME)).toEqual({ distro: "Ubuntu", linuxPath: "/home/ana/.mirror-minds/ana" });
    expect(wslHomeLocation(String.raw`\\wsl$\Ubuntu-22.04\home\ana\.mirror-minds\ana`))
      .toEqual({ distro: "Ubuntu-22.04", linuxPath: "/home/ana/.mirror-minds/ana" });
    expect(wslHomeLocation(String.raw`\\WSL.LOCALHOST\Debian\home\bo`)).toEqual({ distro: "Debian", linuxPath: "/home/bo" });
    expect(wslHomeLocation("//wsl.localhost/Ubuntu/home/ana")).toEqual({ distro: "Ubuntu", linuxPath: "/home/ana" });
    expect(wslHomeLocation(String.raw`\\wsl.localhost\Ubuntu`)).toEqual({ distro: "Ubuntu", linuxPath: "/" });
  });

  it("is not confused with a Windows folder, a network share or a macOS path", () => {
    for (const path of [WINDOWS_HOME, String.raw`\\server\share\ana`, String.raw`\\wslserver\share\ana`, "/Users/ana/.mirror-minds/ana", "", String.raw`\\wsl.localhost\\`]) {
      expect(wslHomeLocation(path), path).toBeNull();
    }
  });

  it("says why it is not opened there, what a copy means, and offers the copy", () => {
    const html = renderToStaticMarkup(
      <WslHomeCopyOffer homePath={WSL_HOME} location={{ distro: "Ubuntu", linuxPath: "/home/ana/.mirror-minds/ana" }} copying={false} onCopy={() => {}} onCancel={() => {}} />,
    );
    expect(html).toContain(WSL_HOME);
    expect(html).toContain("Ubuntu");
    expect(html).toContain("/home/ana/.mirror-minds/ana");
    expect(html).toMatch(/does not open a Mirror database through the bridge between Windows and WSL/);
    expect(html).toMatch(/Mirror Homes/);
    expect(html).toMatch(/Close the Mirror in WSL before copying/);
    expect(html).toMatch(/home in WSL is not changed/);
    expect(html).toMatch(/backups folder is not copied/);
    expect(html).toMatch(/two homes/);
    expect(html).toContain(">Copy to Windows and open</button>");
    expect(html).toContain(">Choose another home</button>");
  });

  it("disables every action while copying, and shows a refusal as an alert", () => {
    const html = renderToStaticMarkup(
      <WslHomeCopyOffer homePath={WSL_HOME} location={{ distro: "Ubuntu", linuxPath: "/home/ana" }} copying error="The home changed while it was copied." onCopy={() => {}} onCancel={() => {}} />,
    );
    expect(html).toContain("Copying…");
    expect(html.match(/disabled=""/g)?.length).toBe(2);
    expect(html).toContain('role="alert"');
  });
});

describe("the app's wiring", () => {
  it("offers the copy before inspecting a WSL home, then reviews the copy as any other home", () => {
    // RS034 CR370: the steps after the folder is chosen are shared with Switch, in openMirrorHomeAt.
    expect(appSource).toContain("    await openMirrorHomeAt(homePath);\n  }");
    const choose = appSource.slice(appSource.indexOf("async function openMirrorHomeAt("));
    const body = choose.slice(0, choose.indexOf("\n  }\n") + 4);
    const recognised = body.indexOf("wslHomeLocation(homePath)");
    expect(recognised).toBeGreaterThan(0);
    expect(recognised).toBeLessThan(body.indexOf("await inspectHomeForAdoption(homePath)"));
    expect(body).toContain("setWslHome(");

    const copy = appSource.slice(appSource.indexOf("async function copyWslHomeAndReview()"));
    const copyBody = copy.slice(0, copy.indexOf("\n  }\n") + 4);
    expect(copyBody.indexOf("await copyWslHomeToWindows(")).toBeGreaterThan(0);
    expect(copyBody.indexOf("await copyWslHomeToWindows(")).toBeLessThan(copyBody.indexOf("await inspectHomeForAdoption(copyPath)"));
    expect(copyBody).toContain("setHomeAdoption(inspection)");
    expect(appSource).toContain("<WslHomeCopyOffer");
    expect(storageSource).toContain('invoke<unknown>("copy_wsl_home_to_windows", { homePath })');
  });

  it("registers the copy command, serialised, and refuses a source outside WSL in the shell", () => {
    expect(mainSource).toContain("            copy_wsl_home_to_windows,");
    const start = mainSource.indexOf("fn copy_wsl_home_to_windows(");
    expect(start).toBeGreaterThan(0);
    const body = mainSource.slice(start, mainSource.indexOf("\n}\n", start));
    expect(body).toContain("native_command_serialization::acquire()");
    expect(body.indexOf("wsl_home::wsl_location(")).toBeGreaterThan(0);
    expect(body.indexOf("wsl_home::wsl_location(")).toBeLessThan(body.indexOf("wsl_home::copy_home("));
    expect(body).toContain("home_switch_refusal(");
  });
});
