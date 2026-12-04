import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";
// @ts-expect-error Vitest runs in Node; production code has no Node dependency.
import { readFileSync } from "node:fs";
import {
  artifactMenuEntries,
  composerRefusalFor,
  parentFolderPath,
} from "../domain/fieldFileActions";
import { ArtifactContextMenu } from "../app/ArtifactContextMenu";
import { JourneyDocumentationSurface } from "../app/JourneyDocumentationBrowser";
import type { DocumentationNode, DocumentationTree } from "../domain/journeyDocumentation";
import appSource from "../app/App.tsx?raw";
import browserSource from "../app/JourneyDocumentationBrowser.tsx?raw";

const file: DocumentationNode = { relativePath: "guides/start.md", name: "start.md", kind: "file", previewKind: "markdown", children: [] };
const folder: DocumentationNode = { relativePath: "guides", name: "guides", kind: "folder", previewKind: "unavailable", children: [file] };
const tree: DocumentationTree = { status: "ready", rootLabel: "sample", items: [folder] };

describe("CR321: what the field offers to do with an item", () => {
  it("names the folder a file lives in, the Journey's root for one at the top", () => {
    expect(parentFolderPath("guides/deep/start.md")).toBe("guides/deep");
    expect(parentFolderPath("start.md")).toBe("");
    expect(parentFolderPath("")).toBe("");
  });

  it("offers a file to open, to take to the Composer, to copy the path of and to reveal", () => {
    expect(artifactMenuEntries(file, undefined)).toEqual([
      { id: "open", label: "Open" },
      { id: "compose", label: "Take to the Composer" },
      { id: "copyPath", label: "Copy full path" },
      { id: "reveal", label: "Reveal File..." },
    ]);
  });

  it("offers a folder to open, to copy the path of and to reveal, and nothing for the Composer, which takes files only", () => {
    expect(artifactMenuEntries(folder, undefined)).toEqual([
      { id: "open", label: "Open" },
      { id: "copyPath", label: "Copy full path" },
      { id: "reveal", label: "Reveal Folder..." },
    ]);
  });

  it("keeps the Composer entry when it cannot take the file, and says why", () => {
    expect(artifactMenuEntries(file, "A turn is running.")).toContainEqual({ id: "compose", label: "Take to the Composer", disabledReason: "A turn is running." });
  });

  it("refuses for the same reasons the Composer refuses a dropped file", () => {
    expect(composerRefusalFor({ threadReady: true, busy: false, reloading: false })).toBeUndefined();
    expect(composerRefusalFor({ threadReady: false, busy: false, reloading: false })).toMatch(/not ready/i);
    expect(composerRefusalFor({ threadReady: true, busy: true, reloading: false })).toMatch(/turn is running/i);
    expect(composerRefusalFor({ threadReady: true, busy: false, reloading: true })).toMatch(/reloading/i);
  });
});

describe("CR321: the menu and the viewer", () => {
  const render = (node: DocumentationNode, composerRefusal?: string) => renderToStaticMarkup(
    <ArtifactContextMenu node={node} x={1} y={2} returnFocusTo={null} composerRefusal={composerRefusal}
      onOpen={vi.fn()} onTakeToComposer={vi.fn()} onCopyPath={vi.fn()} onReveal={vi.fn()} onDismiss={vi.fn()} />,
  );

  it("draws the entries of a file, in order, with the refused one disabled and titled", () => {
    const html = render(file, "A turn is running.");
    expect(html.match(/role="menuitem"/g)).toHaveLength(4);
    expect(html.indexOf("Open<")).toBeLessThan(html.indexOf("Take to the Composer"));
    expect(html.indexOf("Take to the Composer")).toBeLessThan(html.indexOf("Reveal File..."));
    expect(html).toMatch(/<button[^>]*disabled=""[^>]*title="A turn is running\."[^>]*>Take to the Composer|<button[^>]*title="A turn is running\."[^>]*disabled=""[^>]*>Take to the Composer/);
  });

  it("draws three entries for a folder", () => {
    expect(render(folder).match(/role="menuitem"/g)).toHaveLength(3);
  });

  it("shows a button for the folder of a file that is shown, and none for a folder", () => {
    const shown = (node: DocumentationNode) => renderToStaticMarkup(
      <JourneyDocumentationSurface tree={tree} expandedPaths={new Set()} selectedNode={node} content={{ status: "idle" }} onToggle={vi.fn()} onSelect={vi.fn()} />,
    );
    expect(shown(file)).toContain("Open containing folder");
    expect(shown(folder)).not.toContain("Open containing folder");
  });

  it("opens that folder through the same native call as every other folder, by its parent path", () => {
    expect(browserSource).toContain("openJourneyFolder(journeyId, parentFolderPath(node.relativePath))");
  });
});

describe("CR321: the Composer, reached through the App", () => {
  it("takes the file by its whole path and shows the Conversation where it will be written", () => {
    expect(appSource).toContain("onTakeToComposer={takeFieldFileToComposer}");
    const body = appSource.slice(appSource.indexOf("function takeFieldFileToComposer"));
    const handler = body.slice(0, body.indexOf("\n  }\n"));
    expect(handler).toContain("documentationLocation(");
    expect(handler).toContain("showConversation()");
    expect(handler).toContain("attachDroppedFiles([");
    expect(appSource).toContain("composerRefusal={composerRefusalFor(");
  });
});

describe("CR321: a right-click on a tree item does not select its text", () => {
  const css: string = readFileSync(new URL("../styles/app.css", import.meta.url), "utf8");
  const ruleOf = (selector: string) => css.split("}").filter((block) => block.split("{")[0].split(",").some((part) => part.trim() === selector));

  it.each([".journey-documentation-select", ".journey-documentation-root"])("keeps %s from starting a text selection, as a file manager's rows do", (selector) => {
    expect(ruleOf(selector).some((block) => /(^|[\s;])user-select:\s*none/.test(block))).toBe(true);
    // The macOS floor is 12.0, whose WebKit is 15, which is served by the prefixed property.
    expect(ruleOf(selector).some((block) => /-webkit-user-select:\s*none/.test(block))).toBe(true);
  });

  it("leaves the text of a document that is shown selectable", () => {
    expect(css).not.toMatch(/\.journey-documentation-(content|viewer|markdown)[^{]*\{[^}]*user-select:\s*none/);
  });
});
