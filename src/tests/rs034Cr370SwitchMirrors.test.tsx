import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";
import { KnownMirrorsList } from "../app/KnownMirrorsList";
import { parseKnownMirrors, type KnownMirror } from "../domain/knownMirrors";
import appSource from "../app/App.tsx?raw";
import storageSource from "../app/runtimeChannelStorage.ts?raw";

/**
 * RS034 CR370: the app remembered one home, the one bound, so going back to the Mirror just left meant
 * finding its folder again. Settings lists the Mirrors opened, marks the open one, and switches with
 * the same steps as choosing a folder: a home Nautilus made opens at once, any other is reviewed.
 */
const mirror = (overrides: Partial<KnownMirror>): KnownMirror => ({
  homePath: "/Users/ana/Mirror Homes/ana",
  name: "ana",
  lastUsedAt: "2026-12-28T10:00:00.000Z",
  open: false,
  available: true,
  ...overrides,
});

function functionBody(name: string): string {
  const start = appSource.indexOf(`function ${name}(`);
  expect(start, name).toBeGreaterThan(-1);
  return appSource.slice(start, appSource.indexOf("\n  }\n", start));
}

describe("the list the native side answers", () => {
  it("keeps the well-formed entries and drops the rest", () => {
    expect(parseKnownMirrors([
      mirror({}),
      { homePath: "/x", name: "x" },
      { homePath: 3, name: "y", lastUsedAt: "t", open: false, available: true },
      mirror({ homePath: "/Users/ana/Mirror Homes/rehearsal", name: "rehearsal", open: true }),
    ])).toEqual([mirror({}), mirror({ homePath: "/Users/ana/Mirror Homes/rehearsal", name: "rehearsal", open: true })]);
    expect(parseKnownMirrors(null)).toEqual([]);
    expect(parseKnownMirrors({ mirrors: [] })).toEqual([]);
  });

  it("is read and forgotten through two native commands", () => {
    expect(storageSource).toContain('invoke<unknown>("list_known_mirrors")');
    expect(storageSource).toContain('invoke("forget_known_mirror", { homePath })');
  });
});

describe("the list of Mirrors in Settings", () => {
  const handlers = () => ({ onSwitch: vi.fn(), onForget: vi.fn(), onDelete: vi.fn() });

  it("shows nothing while the open Mirror is the only one", () => {
    expect(renderToStaticMarkup(<KnownMirrorsList mirrors={[mirror({ open: true })]} busy={false} {...handlers()} />)).toBe("");
    expect(renderToStaticMarkup(<KnownMirrorsList mirrors={[]} busy={false} {...handlers()} />)).toBe("");
  });

  it("marks the open Mirror, offers Switch on another, and Remove from list on one that is gone", () => {
    const html = renderToStaticMarkup(
      <KnownMirrorsList
        mirrors={[
          mirror({ open: true }),
          mirror({ homePath: "/Users/ana/Mirror Homes/rehearsal", name: "rehearsal" }),
          mirror({ homePath: "/Users/ana/Mirror Homes/old", name: "old", available: false }),
        ]}
        busy={false}
        {...handlers()}
      />,
    );
    expect(html).toContain('aria-label="Mirrors opened in this app"');
    expect(html).toContain("<h4>Mirrors opened in this app</h4>");
    expect(html).toContain("<strong>rehearsal</strong>");
    expect(html).toContain("<code>/Users/ana/Mirror Homes/rehearsal</code>");
    expect(html).toContain(">Open now</span>");
    expect(html.match(/>Switch<\/button>/g)).toHaveLength(1);
    expect(html).toContain(">Not found on this computer</span>");
    expect(html.match(/>Remove from list<\/button>/g)).toHaveLength(1);
    // The note takes the settings' own text class, not a bare paragraph that sits against the last item.
    // RS034 CR437 changed its words: removing keeps the folder, and Delete Mirror… moves it into a backup.
    expect(html).toContain('<p class="provider-note">Removing a Mirror from this list keeps its folder. Delete Mirror… moves it into ~/Mirror Backups.</p>');
  });

  it("holds its buttons while a Mirror is being opened", () => {
    const html = renderToStaticMarkup(
      <KnownMirrorsList
        mirrors={[mirror({ open: true }), mirror({ homePath: "/b", name: "b" }), mirror({ homePath: "/c", name: "c", available: false })]}
        busy
        {...handlers()}
      />,
    );
    expect(html).toMatch(/<button[^>]*disabled=""[^>]*>Switch<\/button>/);
    expect(html).toMatch(/<button[^>]*disabled=""[^>]*>Remove from list<\/button>/);
  });
});

describe("switching in the app", () => {
  it("lists the Mirrors in the Mirror home section", () => {
    expect(appSource).toContain("<KnownMirrorsList");
    expect(appSource).toContain("onSwitch={(homePath) => void switchToMirror(homePath)}");
    expect(appSource).toContain("onForget={(homePath) => void forgetMirror(homePath)}");
  });

  it("reads the list when the Mirror tab of Settings opens", () => {
    expect(appSource).toMatch(/if \(!settingsOpen \|\| settingsTab !== "mirror" \|\| runtimeChannel\?\.status !== "validated"\) return;\s+void readKnownMirrors\(\);/);
  });

  it("refuses a switch while an agent works, then opens the home the way a chosen one opens", () => {
    const body = functionBody("switchToMirror");
    expect(body).toContain("mirrorSwitchRefusal()");
    expect(body).toContain("await openMirrorHomeAt(homePath)");
    expect(body.indexOf("mirrorSwitchRefusal()")).toBeLessThan(body.indexOf("openMirrorHomeAt("));
    expect(functionBody("chooseAndBindMirrorHome")).toContain("await openMirrorHomeAt(homePath)");
  });

  it("opens a marked home at once and reviews any other, as choosing a folder does", () => {
    const body = functionBody("openMirrorHomeAt");
    expect(body).toContain("wslHomeLocation(homePath)");
    expect(body).toContain("inspectHomeForAdoption(homePath)");
    expect(body).toContain("if (inspection.marked)");
    expect(body).toContain("await bindMirrorHome(homePath)");
    expect(body).toContain("setHomeAdoption(inspection)");
  });

  it("forgets an entry and reads the list again", () => {
    const body = functionBody("forgetMirror");
    expect(body).toContain("await forgetKnownMirror(homePath)");
    expect(body).toContain("await readKnownMirrors()");
  });
});
