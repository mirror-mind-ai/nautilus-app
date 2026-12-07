import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";
import { JourneyDocumentationSurface, openOnDoubleClick } from "../app/JourneyDocumentationBrowser";
import type { DocumentationNode, DocumentationTree } from "../domain/journeyDocumentation";
import browserSource from "../app/JourneyDocumentationBrowser.tsx?raw";

// CR327: a double-click on a file in the tree opens it, as the Open file button does. A folder is not
// opened by it, since a double-click on one is not asked to do anything.
const plan: DocumentationNode = { relativePath: "docs/plan.md", name: "plan.md", kind: "file", previewKind: "markdown", children: [] };
const docs: DocumentationNode = { relativePath: "docs", name: "docs", kind: "folder", previewKind: "unavailable", childrenLoaded: true, children: [plan] };

describe("CR327: double-click opens a file", () => {
  it("opens a file", () => {
    const onOpen = vi.fn();
    openOnDoubleClick(plan, onOpen);
    expect(onOpen).toHaveBeenCalledWith(plan);
  });

  it("does not open a folder", () => {
    const onOpen = vi.fn();
    openOnDoubleClick(docs, onOpen);
    expect(onOpen).not.toHaveBeenCalled();
  });

  it("is wired to the file's row in the tree, through the same open the button uses", () => {
    expect(browserSource).toContain("onDoubleClick={() => openOnDoubleClick(node, onOpen)}");
    expect(browserSource).toContain("onOpen={(node) => void openSelectedNode(node)}");
    const tree: DocumentationTree = { status: "ready", rootLabel: "sample", items: [docs] };
    const html = renderToStaticMarkup(
      <JourneyDocumentationSurface tree={tree} expandedPaths={new Set(["docs"])} content={{ status: "idle" }} onToggle={vi.fn()} onSelect={vi.fn()} />,
    );
    expect(html).toContain("plan.md");
  });
});
