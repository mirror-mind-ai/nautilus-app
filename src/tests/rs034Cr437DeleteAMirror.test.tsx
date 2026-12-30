import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";
import { KnownMirrorsList } from "../app/KnownMirrorsList";
import { MirrorDeletionForm } from "../app/MirrorDeletionDialog";
import {
  mirrorDeletionDoneLine,
  mirrorNameMatches,
  parseMirrorDeletionPreview,
  parseMirrorDeletionReceipt,
  type MirrorDeletionPreview,
} from "../domain/mirrorDeletion";
import type { KnownMirror } from "../domain/knownMirrors";
import appSource from "../app/App.tsx?raw";
import storageSource from "../app/runtimeChannelStorage.ts?raw";

/**
 * RS034 CR437: nothing in the app deleted a Mirror home, and the list said so. A Mirror that is not
 * open can now be deleted from the list: it is moved whole into `~/Mirror Backups/<name>-<date>/` with
 * what the app keeps for it, and with its folders outside when the person checks it, after the person
 * types its name. The native side refuses again and moves; the screen only shows and asks.
 */
const HOME = "/Users/ana/Mirror Homes/rehearsal";
const BACKUP = "/Users/ana/Mirror Backups/rehearsal-2026-12-29";
const STATE = "/Users/ana/Library/Application Support/ai.mirrormind.nautilus.dev/homes/home-1";
const DESKS = "/Users/ana/Mirror Personas/rehearsal";
const JOURNEYS = "/Users/ana/Mirror Journeys/rehearsal";

const preview = (overrides: Partial<MirrorDeletionPreview> = {}): MirrorDeletionPreview => ({
  name: "rehearsal",
  refusal: null,
  backup: BACKUP,
  appState: STATE,
  outside: [{ path: DESKS, problem: null }],
  ...overrides,
});

const mirror = (overrides: Partial<KnownMirror>): KnownMirror => ({
  homePath: HOME,
  name: "rehearsal",
  lastUsedAt: "2026-12-29T10:00:00.000Z",
  open: false,
  available: true,
  ...overrides,
});

function form(props: Partial<Parameters<typeof MirrorDeletionForm>[0]> = {}): string {
  return renderToStaticMarkup(
    <MirrorDeletionForm
      homePath={HOME}
      preview={preview()}
      typed=""
      takeOutside={false}
      deleting={false}
      onTyped={vi.fn()}
      onTakeOutside={vi.fn()}
      onConfirm={vi.fn()}
      onClose={vi.fn()}
      {...props}
    />,
  );
}

describe("what the native side answers", () => {
  it("reads a preview and refuses any other shape", () => {
    const answer = { name: "rehearsal", refusal: null, backup: BACKUP, appState: STATE, outside: [{ path: DESKS, problem: null }, { path: JOURNEYS, problem: "shared" }] };
    expect(parseMirrorDeletionPreview(answer)).toEqual({ ...answer });
    expect(parseMirrorDeletionPreview({ name: "rehearsal", refusal: "This Mirror is open.", backup: null, appState: null, outside: [] }).refusal).toBe("This Mirror is open.");
    expect(() => parseMirrorDeletionPreview({ name: 3 })).toThrow("Nautilus could not read");
    expect(() => parseMirrorDeletionPreview(null)).toThrow("Nautilus could not read");
  });

  it("reads a receipt", () => {
    const receipt = parseMirrorDeletionReceipt({
      backup: BACKUP,
      moved: [{ from: HOME, to: `${BACKUP}/rehearsal` }],
      kept: [{ path: DESKS, problem: null }],
      listProblem: null,
    });
    expect(receipt.backup).toBe(BACKUP);
    expect(receipt.kept).toEqual([{ path: DESKS, problem: null }]);
    expect(() => parseMirrorDeletionReceipt({ moved: [] })).toThrow("Nautilus could not read");
  });

  it("is previewed and carried out through two native commands", () => {
    expect(storageSource).toContain('invoke<unknown>("preview_mirror_deletion", { homePath })');
    expect(storageSource).toContain('invoke<unknown>("delete_mirror", { homePath, typedName, takeOutsideFolders })');
  });
});

describe("the name typed", () => {
  it("matches only the Mirror's own name, spaces around it aside", () => {
    expect(mirrorNameMatches("rehearsal", "rehearsal")).toBe(true);
    expect(mirrorNameMatches(" rehearsal ", "rehearsal")).toBe(true);
    for (const typed of ["", "Rehearsal", "rehearsa", HOME]) expect(mirrorNameMatches(typed, "rehearsal")).toBe(false);
  });
});

describe("the list of Mirrors", () => {
  const handlers = () => ({ onSwitch: vi.fn(), onForget: vi.fn(), onDelete: vi.fn() });

  it("offers Delete Mirror… only on a Mirror that is there and not open, and says where it goes", () => {
    const html = renderToStaticMarkup(
      <KnownMirrorsList
        mirrors={[mirror({ homePath: "/Users/ana/Mirror Homes/ana", name: "ana", open: true }), mirror({}), mirror({ homePath: "/old", name: "old", available: false })]}
        busy={false}
        {...handlers()}
      />,
    );
    expect(html.match(/>Delete Mirror…<\/button>/g)).toHaveLength(1);
    expect(html).toContain('<p class="provider-note">Removing a Mirror from this list keeps its folder. Delete Mirror… moves it into ~/Mirror Backups.</p>');
    expect(html).not.toContain("never deletes it");
  });

  it("holds Delete Mirror… while a Mirror is being opened", () => {
    const html = renderToStaticMarkup(<KnownMirrorsList mirrors={[mirror({ homePath: "/a", open: true }), mirror({})]} busy {...handlers()} />);
    expect(html).toMatch(/<button[^>]*disabled=""[^>]*>Delete Mirror…<\/button>/);
  });
});

describe("the confirmation", () => {
  it("waits for the preview, and shows a refusal with nothing to confirm", () => {
    expect(form({ preview: undefined })).toContain("Reading what this Mirror holds…");
    const refused = form({ preview: preview({ refusal: "This Mirror is open. Switch to another Mirror first, then delete it.", backup: null, appState: null, outside: [] }) });
    expect(refused).toContain('role="alert">This Mirror is open. Switch to another Mirror first, then delete it.</p>');
    expect(refused).not.toContain("<input");
    expect(refused).toMatch(/<button[^>]*disabled=""[^>]*>Delete Mirror<\/button>/);
    expect(form({ preview: undefined, previewError: "Could not read." })).toContain('role="alert">Could not read.</p>');
  });

  it("says where the Mirror goes, that nothing is erased, and what moves with it", () => {
    const html = form();
    expect(html).toContain('aria-label="Delete Mirror"');
    expect(html).toContain("<h2>rehearsal</h2>");
    expect(html).toContain(`Nautilus moves this Mirror whole into <code>${BACKUP}</code> and erases nothing.`);
    expect(html).toContain("Add a Mirror…");
    expect(html).toContain('aria-label="Will be moved"');
    expect(html).toContain(`<code>${HOME}</code>`);
    expect(html).toContain(`<code>${STATE}</code>`);
  });

  it("offers the folders outside behind a checkbox, and names the ones that stay", () => {
    const unchecked = form({ preview: preview({ outside: [{ path: DESKS, problem: null }, { path: JOURNEYS, problem: `${JOURNEYS} is named after the Mirror at /x/rehearsal too, so it is not deleted.` }] }) });
    expect(unchecked).toMatch(/<input type="checkbox"(?![^>]*checked)[^>]*>/);
    expect(unchecked).toContain("Also move its folders outside the Mirror");
    expect(unchecked).toContain(`<code>${DESKS}</code>`);
    expect(unchecked).toContain("Unchecked, they stay where they are.");
    expect(unchecked).toContain('aria-label="Will stay"');
    expect(unchecked).toContain("is named after the Mirror at /x/rehearsal too");
    expect(form({ takeOutside: true })).toMatch(/<input type="checkbox"[^>]*checked=""/);
    expect(form({ takeOutside: true })).not.toContain("Unchecked, they stay where they are.");
    expect(form({ preview: preview({ outside: [] }) })).not.toContain('type="checkbox"');
  });

  it("asks for the name and confirms only when it is typed", () => {
    expect(form()).toContain("Type <strong>rehearsal</strong> to confirm");
    expect(form({ typed: "rehearsa" })).toMatch(/<button[^>]*disabled=""[^>]*>Delete Mirror<\/button>/);
    expect(form({ typed: "rehearsal" })).toMatch(/<button class="danger-button" type="submit">Delete Mirror<\/button>/);
    expect(form({ typed: "rehearsal", deleting: true })).toContain("Moving…");
    expect(form({ typed: "rehearsal", message: "Could not move it. Nothing was moved." })).toContain('role="alert">Could not move it. Nothing was moved.</p>');
  });
});

describe("after the move", () => {
  it("says where it went and what stayed", () => {
    expect(mirrorDeletionDoneLine("rehearsal", { backup: BACKUP, moved: [], kept: [], listProblem: null })).toBe(`rehearsal was moved into ${BACKUP}.`);
    expect(mirrorDeletionDoneLine("rehearsal", { backup: BACKUP, moved: [], kept: [{ path: DESKS, problem: null }, { path: JOURNEYS, problem: "shared" }], listProblem: "busy" })).toBe(
      `rehearsal was moved into ${BACKUP}. These stayed where they were: ${DESKS}, ${JOURNEYS}. The list could not be updated: busy`,
    );
  });

  it("is wired in Settings: the list opens the confirmation, and a move reads the list again", () => {
    expect(appSource).toContain("onDelete={(homePath) => setMirrorDeletionTarget(homePath)}");
    expect(appSource).toContain("<MirrorDeletionDialog");
    const start = appSource.indexOf("<MirrorDeletionDialog");
    const dialog = appSource.slice(start, appSource.indexOf("/>", start));
    expect(dialog).toContain("setMirrorDeletionNote(mirrorDeletionDoneLine(");
    expect(dialog).toContain("void readKnownMirrors()");
  });
});
