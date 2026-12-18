import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { SelfUpdateNotification, plainReleaseHighlight } from "../app/SelfUpdateNotification";
import type { SelfUpdateCheckResult } from "../app/selfUpdateStorage";

// @ts-expect-error Vitest runs in Node; production code has no Node dependency.
import { readFileSync } from "node:fs";

// The digest and the first highlights of the alpha.42 release note, as alpha.41 showed them: long enough that
// the popover ran past the bottom of the window and its buttons could not be reached.
const alpha42: SelfUpdateCheckResult & { status: "available" } = {
  status: "available",
  version: "0.4.0-alpha.42",
  currentVersion: "0.4.0-alpha.41",
  update: {} as never,
  releaseReading: {
    schemaVersion: "1.0.0",
    product: "Mirror Desktop",
    version: "0.4.0-alpha.42",
    title: "PowerShell for the agent on Windows, and any Journey set up",
    digest: "A Windows machine needs neither Git for Windows nor WSL for the agent to run commands: its shell is PowerShell. Any Journey can be set up, and set up again, with a message written to be sent more than once; the conversation sits in one centred reading column of a width the person chooses; usage limits can be shown under the composer. Eight pull requests from outside carry the Windows MCP and first-use fixes.",
    highlights: [
      "**On Windows the agent's shell is PowerShell.** Every turn declares `powershell` and not `bash`, so a machine without Git for Windows, or with WSL's launcher and no distribution, no longer answers \"No bash shell found\" or `execvpe(/bin/bash) failed`. The change reaches Conversations that already exist (CR371).",
      "**Any Journey can be set up, and set up again.** One that comes from a connected Mirror, or already has files, is offered \"Start and set up\"; a started one has \"Set up this Journey again...\" in its menu and in the Briefing panel (CR375).",
      "**The conversation sits in one centred reading column.** Its width is a choice in Settings (CR374).",
    ],
    body: "# v0.4.0-alpha.42",
    bodySha256: "0".repeat(64),
    releaseNotesUrl: "https://updates.mirrormind.sh/nautilus/releases/v0.4.0-alpha.42.md",
  },
};
const cssSource = readFileSync(new URL("../styles/app.css", import.meta.url), "utf8");
const never = () => new Promise<never>(() => undefined);
const open = (props: Partial<Parameters<typeof SelfUpdateNotification>[0]>) => renderToStaticMarkup(
  <SelfUpdateNotification runtimeBusy={false} initialOpen checkUpdates={never} getCurrentVersion={never} installUpdate={never} onReview={() => undefined} {...props} />,
);
const ruleOf = (selector: string) => {
  const start = cssSource.indexOf(`\n${selector} {`);
  expect(start, `${selector} has a rule`).toBeGreaterThan(-1);
  return cssSource.slice(start, cssSource.indexOf("}", start));
};

describe("the update popover fits the window, whatever the release note says", () => {
  it("keeps the buttons outside the part that scrolls, in every form of the popover", () => {
    const available = open({ initialUpdate: alpha42 });
    expect(available).toMatch(/<div class="self-update-popover-body">.*Eight pull requests.*<\/div><div class="self-update-popover-actions">.*>Update<\/button><\/div><\/div>/);
    const whatsNew = open({ initialCurrentVersion: "0.4.0-alpha.42", installedReleaseReading: alpha42.releaseReading, installedReminder: true });
    expect(whatsNew).toMatch(/<div class="self-update-popover-body">.*<\/div><div class="self-update-popover-actions">.*Got it<\/button><\/div><\/div>/);
    const upToDate = open({ initialCurrentVersion: "0.4.0-alpha.42" });
    expect(upToDate).toMatch(/<div class="self-update-popover-body">.*You are up to date\..*<\/div><div class="self-update-popover-actions">/);
  });

  it("is never taller than the window, and its body scrolls while the buttons stay in view", () => {
    const popover = ruleOf(".self-update-popover");
    expect(popover).toContain("display: flex;");
    expect(popover).toContain("flex-direction: column;");
    expect(popover).toMatch(/max-height: calc\(100vh - \d+px\);/);
    const body = ruleOf(".self-update-popover-body");
    expect(body).toContain("overflow-y: auto;");
    expect(body).toContain("min-height: 0;");
    expect(ruleOf(".self-update-popover-actions")).toContain("flex-shrink: 0;");
  });
});

describe("the popover's highlights read as text, not as Markdown source", () => {
  it("drops the emphasis and code markers a release note's highlights are written with", () => {
    expect(plainReleaseHighlight(alpha42.releaseReading!.highlights[0]))
      .toBe("On Windows the agent's shell is PowerShell. Every turn declares powershell and not bash, so a machine without Git for Windows, or with WSL's launcher and no distribution, no longer answers \"No bash shell found\" or execvpe(/bin/bash) failed. The change reaches Conversations that already exist (CR371).");
    expect(plainReleaseHighlight("Keeps *one* word and __another__ and a_snake_name.")).toBe("Keeps one word and another and a_snake_name.");
    expect(plainReleaseHighlight("2 * 3 stays, and so does a lone ` mark.")).toBe("2 * 3 stays, and so does a lone ` mark.");
  });

  it("shows them so in the popover; the full notes in Settings keep their Markdown", () => {
    const html = open({ initialUpdate: alpha42 });
    expect(html).toContain("<li>On Windows the agent&#x27;s shell is PowerShell. Every turn declares powershell and not bash");
    expect(html).not.toContain("**");
    expect(html).not.toContain("`");
  });
});
