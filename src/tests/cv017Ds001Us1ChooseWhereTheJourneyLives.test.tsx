// @ts-expect-error Vitest runs in Node; production code has no Node dependency.
import { readFileSync } from "node:fs";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { JourneyGroundField } from "../app/JourneyGroundField";
import { describeGroundPreview, type JourneyGroundPreview } from "../domain/journeyGround";
import appSource from "../app/App.tsx?raw";
import storageSource from "../app/journeyGroundStorage.ts?raw";
import tauriSource from "../../src-tauri/src/main.rs?raw";

const appCss: string = readFileSync(new URL("../styles/app.css", import.meta.url), "utf8");

// CV-017.DS-001.US-1: the New Journey form shows where the folder will be before anything is made,
// and lets the person choose an existing folder instead.

const FIVE = ["project/readme.md", "project/history.md", "process/agreements.md", "product/readme.md", "product/decisions.md"];
const planned = (extra: Partial<JourneyGroundPreview> = {}): JourneyGroundPreview => ({
  folder: "/home/me/Work/house/garden", source: "inside_parent", existing: "nothing", wouldAdd: FIVE, alreadyThere: [], ...extra,
});
const noop = () => undefined;
const field = (props: Partial<Parameters<typeof JourneyGroundField>[0]> = {}) => renderToStaticMarkup(
  <JourneyGroundField choice="make" onChoiceChange={noop} path="" onPathChange={noop} onChoosePath={noop} preview={planned()} slug="garden" {...props} />,
);

describe("the folder choice of the New Journey form", () => {
  it("offers both choices, with 'Create a folder for me' selected by default", () => {
    const html = field();
    expect(html).toContain("Create a folder for me");
    expect(html).toContain("Use an existing folder");
    expect(html).toMatch(/<input[^>]*type="radio"[^>]*checked=""[^>]*>\s*<span>Create a folder for me/);
    expect(html).not.toContain("Full path to project folder");
  });

  it("shows the planned folder and where it sits", () => {
    const html = field();
    expect(html).toContain("/home/me/Work/house/garden");
    expect(html).toContain("Inside its parent&#x27;s folder");
    expect(field({ preview: planned({ source: "default_root", folder: "/home/me/Mirror Journeys/garden" }) })).toContain("Mirror Journeys");
    expect(field({ preview: planned({ source: "shared_root" }) })).toContain("your other root Journeys");
  });

  it("asks for a slug before it can show a folder", () => {
    const html = field({ preview: null, slug: "" });
    expect(html).toContain("Type an id to see the folder");
  });

  it("shows the path input and the picker only for an existing folder", () => {
    const html = field({ choice: "existing", path: "/home/me/chosen", preview: planned({ source: "chosen", folder: "/home/me/chosen" }) });
    expect(html).toContain("Full path to project folder");
    expect(html).toContain("Choose…");
    expect(html).toContain('value="/home/me/chosen"');
  });
});

describe("what the form says about what is already there", () => {
  it("says a planned folder that exists holds files and will not be used unless chosen", () => {
    const text = describeGroundPreview(planned({ existing: "folder_with_files", alreadyThere: ["project/readme.md"], wouldAdd: FIVE.slice(1) }), "make").join(" ");
    expect(text).toContain("already exists and holds files");
    expect(text).toContain("unless you choose it with Use an existing folder");
    expect(text).not.toMatch(/Will add/);
  });

  // The Navigator's validation of 2026-11-30: one sentence for what will be made and one for what is
  // already there, with nothing that says "nothing changes" beside a list of files that will be added.
  it("names what an existing folder will get and what it keeps, in two lines that do not mix", () => {
    const lines = describeGroundPreview(planned({ source: "chosen", existing: "folder_with_files", alreadyThere: ["project/readme.md"], wouldAdd: FIVE.slice(1) }), "existing");
    expect(lines).toEqual([
      "Will add: project/history.md, process/agreements.md, product/readme.md, product/decisions.md.",
      "Already there, kept: project/readme.md.",
    ]);
  });

  it("says nothing of what stays when nothing was there, and does not say nothing will change when files are added", () => {
    const lines = describeGroundPreview(planned({ source: "chosen", existing: "folder_with_files", alreadyThere: [], wouldAdd: FIVE }), "existing");
    expect(lines).toEqual([`Will add: ${FIVE.join(", ")}.`]);
    expect(lines.join(" ")).not.toContain("Nothing in the folder will change");
  });

  it("says when everything is already there", () => {
    const lines = describeGroundPreview(planned({ source: "chosen", existing: "folder_with_files", alreadyThere: FIVE, wouldAdd: [] }), "existing");
    expect(lines).toEqual(["Everything is already there. Nothing will be added."]);
  });

  it("says a link or a file at the path cannot be a Journey's folder", () => {
    expect(describeGroundPreview(planned({ existing: "link", wouldAdd: [] }), "make").join(" ")).toContain("a link");
    expect(describeGroundPreview(planned({ existing: "not_a_folder", wouldAdd: [] }), "make").join(" ")).toContain("a file, not a folder");
  });

  it("says a new folder gets the five starting files, without listing them", () => {
    expect(describeGroundPreview(planned(), "make")).toEqual(["A new folder, with the five starting files."]);
  });

  it("says an empty folder that exists gets the five starting files", () => {
    expect(describeGroundPreview(planned({ existing: "empty_folder" }), "make")).toEqual(["The folder exists and is empty. It gets the five starting files."]);
    expect(describeGroundPreview(planned({ source: "chosen", existing: "empty_folder" }), "existing")).toEqual(["The folder exists and is empty. It gets the five starting files."]);
  });

  it("does not repeat, under a folder the person chose, the path the input above already shows", () => {
    const chosen = field({
      choice: "existing", path: "/home/me/chosen",
      preview: planned({ source: "chosen", folder: "/home/me/chosen", existing: "folder_with_files", alreadyThere: ["process/agreements.md"], wouldAdd: FIVE.filter((f) => f !== "process/agreements.md") }),
    });
    expect(chosen).not.toContain("<code>");
    expect(chosen).not.toContain("The folder you chose");
    expect(chosen).toContain("Will add: project/readme.md");
    expect(chosen).toContain("Already there, kept: process/agreements.md.");
    expect(field()).toContain("<code>/home/me/Work/house/garden</code>");
  });
});

describe("where the choice is wired", () => {
  it("sends the typed path only when the person chose an existing folder", () => {
    expect(appSource).toContain('projectPath: journeyAdminFolderChoice === "existing" ? journeyAdminPath : ""');
    expect(appSource).toContain('setJourneyAdminFolderChoice("make")');
  });

  it("refuses an existing-folder choice with no folder, before anything is made", () => {
    const submit = appSource.slice(appSource.indexOf("async function submitJourneyAdministration"), appSource.indexOf('} else if (journeyAdminDialog.mode === "edit")'));
    expect(submit.indexOf("Choose the folder to use")).toBeGreaterThan(-1);
    expect(submit.indexOf("Choose the folder to use")).toBeLessThan(submit.indexOf("createJourneyWithGround("));
  });

  it("keeps the edit form's project path field as it was", () => {
    expect(appSource).toContain('journeyAdminDialog.mode === "edit"');
    expect(appSource).toContain("(clear to remove)");
  });

  it("reads the preview through its storage module and one native command", () => {
    expect(storageSource).toContain('invoke<JourneyGroundPreview>("preview_journey_ground"');
    expect(appSource).not.toContain('"preview_journey_ground"');
    expect(tauriSource).toContain("preview_journey_ground,");
  });
});

describe("the choice in the dialog's layout", () => {
  // The Navigator's validation of 2026-11-30 saw the two radio buttons stretched across the form and
  // their words pushed out of it: the dialog gives every input the full width and a padding.
  it("keeps a radio button the size of a radio button inside the dialog, beside its words", () => {
    const rule = appCss.slice(appCss.indexOf(".journey-admin-dialog .journey-ground-choice input"));
    const body = rule.slice(0, rule.indexOf("}"));
    expect(body).toContain("width: auto");
    expect(body).toContain("padding: 0");
    expect(body).toContain("flex: none");
    expect(appCss).toMatch(/\.journey-ground-choice span \{[^}]*min-width: 0/);
  });

  it("is more specific than the rule that gives every dialog input the full width", () => {
    expect(appCss).toContain(".journey-admin-dialog input,\n.journey-admin-dialog select,\n.journey-admin-dialog textarea {");
    expect(appCss.indexOf(".journey-admin-dialog .journey-ground-choice input")).toBeGreaterThan(appCss.indexOf(".journey-admin-dialog input,\n.journey-admin-dialog select"));
  });
});

describe("the choice in the light themes", () => {
  it("colours its legend and notes through the light theme muted colour", () => {
    const end = appCss.indexOf(".journey-ground-notes\n) {\n  color: var(--light-muted);");
    expect(end).toBeGreaterThan(-1);
    const block = appCss.slice(appCss.lastIndexOf(":where(", end), end);
    expect(block).toContain(".journey-ground-field legend");
    expect(block).toContain(".journey-appearance-message");
    expect(appCss).toContain(".journey-ground-field {");
  });

  // The Navigator's validation of 2026-11-30: the two choices were bigger than the labels around them and
  // in the muted grey, which made them look undefined. They are a choice to act on, so they read like the
  // checkbox rows of Settings (`.provider-check`): the text colour and the same size.
  it("reads the two choices like the checkbox rows of Settings, in every theme", () => {
    const rule = (selector: string) => appCss.slice(appCss.indexOf(`${selector} {`), appCss.indexOf("}", appCss.indexOf(`${selector} {`)));
    const settingsRow = rule(".provider-check");
    const choice = rule(".journey-ground-choice");
    expect(settingsRow).toContain("color: var(--ui-text)");
    expect(choice).toContain("color: var(--ui-text)");
    expect(choice).toContain("font-size: 0.82rem");
    expect(settingsRow).toContain("font-size: 0.82rem");

    const end = appCss.indexOf(".journey-ground-notes\n) {\n  color: var(--light-muted);");
    const muted = appCss.slice(appCss.lastIndexOf(":where(", end), end);
    expect(muted).not.toContain(".journey-ground-choice");
  });

  it("uses no selector or function the macOS 12 floor lacks", () => {
    const rules = appCss.split("\n").filter((line) => line.includes("journey-ground"));
    expect(rules.length).toBeGreaterThan(0);
    for (const line of rules) {
      expect(line).not.toContain(":has(");
      expect(line).not.toContain("color-mix(");
    }
  });
});
