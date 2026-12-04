import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";
import { artifactMenuEntries, copyPathRefusalFor } from "../domain/fieldFileActions";
import { copyArtifactPath } from "../app/artifactPathCopy";
import { ArtifactContextMenu } from "../app/ArtifactContextMenu";
import type { DocumentationNode } from "../domain/journeyDocumentation";
import browserSource from "../app/JourneyDocumentationBrowser.tsx?raw";

const file: DocumentationNode = { relativePath: "guides/start.md", name: "start.md", kind: "file", previewKind: "markdown", children: [] };
const folder: DocumentationNode = { relativePath: "guides", name: "guides", kind: "folder", previewKind: "unavailable", children: [file] };
const root: DocumentationNode = { relativePath: "", name: "sample", kind: "folder", previewKind: "unavailable", children: [folder] };

describe("CR323: the menu entry", () => {
  it("is offered for a file after the Composer and before Reveal", () => {
    expect(artifactMenuEntries(file, undefined).map((entry) => entry.id)).toEqual(["open", "compose", "copyPath", "reveal"]);
    expect(artifactMenuEntries(file, undefined)).toContainEqual({ id: "copyPath", label: "Copy full path" });
  });

  it("is offered for a folder and for the root, between Open and Reveal", () => {
    expect(artifactMenuEntries(folder, undefined).map((entry) => entry.id)).toEqual(["open", "copyPath", "reveal"]);
    expect(artifactMenuEntries(root, undefined).map((entry) => entry.id)).toEqual(["open", "copyPath", "reveal"]);
  });

  it("is shown disabled, with the reason, when the Journey's folder is not known", () => {
    expect(copyPathRefusalFor("/home/a/journey/guides")).toBeUndefined();
    expect(copyPathRefusalFor(undefined)).toMatch(/folder is not known/i);
    expect(artifactMenuEntries(folder, undefined, copyPathRefusalFor(undefined))).toContainEqual(
      { id: "copyPath", label: "Copy full path", disabledReason: "The Journey's folder is not known." },
    );
  });

  it("is drawn by the menu, a button more for each item", () => {
    const html = (node: DocumentationNode) => renderToStaticMarkup(
      <ArtifactContextMenu node={node} x={1} y={2} returnFocusTo={null} onOpen={vi.fn()} onTakeToComposer={vi.fn()}
        onCopyPath={vi.fn()} onReveal={vi.fn()} onDismiss={vi.fn()} />,
    );
    expect(html(file)).toContain("Copy full path");
    expect(html(file).match(/role="menuitem"/g)).toHaveLength(4);
    expect(html(folder).match(/role="menuitem"/g)).toHaveLength(3);
  });
});

describe("CR323: what is copied", () => {
  it("is the path alone, exactly as the field knows it", async () => {
    const write = vi.fn(async () => undefined);
    expect(await copyArtifactPath("/Users/a b/journey/guides/start.md", write)).toBe("copied");
    expect(write).toHaveBeenCalledExactlyOnceWith("/Users/a b/journey/guides/start.md");
  });

  it("says it failed, and does not throw, when the clipboard refuses", async () => {
    expect(await copyArtifactPath("/x", async () => { throw new Error("denied"); })).toBe("failed");
  });

  it("copies nothing when there is no path", async () => {
    const write = vi.fn(async () => undefined);
    expect(await copyArtifactPath(undefined, write)).toBe("failed");
    expect(write).not.toHaveBeenCalled();
  });
});

describe("CR323: the field", () => {
  it("copies the whole path of the item, resolved with the home folder, and says when it could not", () => {
    const handler = browserSource.slice(browserSource.indexOf("async function copyFullPath"));
    const body = handler.slice(0, handler.indexOf("\n  }\n"));
    expect(body).toContain("documentationLocation(workspaceRoot, node.relativePath, homeDirectory).full");
    expect(body).toContain("copyArtifactPath(");
    expect(body).toContain("setArtifactActionError(");
    expect(browserSource).toContain("onCopyPath={(node) => void copyFullPath(node)}");
    expect(browserSource).toContain("pathRefusal={copyPathRefusalFor(");
  });
});
