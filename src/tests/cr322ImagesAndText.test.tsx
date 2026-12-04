import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";
import { normalizeDocumentationContent, normalizeDocumentationTree } from "../domain/journeyDocumentation";
import type { DocumentationNode, DocumentationTree } from "../domain/journeyDocumentation";
import { JourneyDocumentationSurface } from "../app/JourneyDocumentationBrowser";
import browserSource from "../app/JourneyDocumentationBrowser.tsx?raw";
// @ts-expect-error Vitest runs in Node; production code has no Node dependency.
import { readFileSync } from "node:fs";

const picture: DocumentationNode = { relativePath: "art/cover.png", name: "cover.png", kind: "file", previewKind: "image", children: [] };
const folder: DocumentationNode = { relativePath: "art", name: "art", kind: "folder", previewKind: "unavailable", children: [picture] };
const tree: DocumentationTree = { status: "ready", rootLabel: "sample", items: [folder] };
const handlers = { onToggle: vi.fn(), onSelect: vi.fn() };

const shown = (content: Parameters<typeof JourneyDocumentationSurface>[0]["content"], node: DocumentationNode = picture) => renderToStaticMarkup(
  <JourneyDocumentationSurface tree={tree} expandedPaths={new Set(["art"])} selectedNode={node} content={content} {...handlers} />,
);

describe("CR322: an image the native side returns", () => {
  const ready = { status: "ready", relativePath: "art/cover.png", previewKind: "image", content: "data:image/png;base64,AQID" };

  it("is accepted when it is a data URL of an image the viewer draws", () => {
    for (const media of ["png", "jpeg", "gif", "webp", "svg+xml"]) {
      expect(normalizeDocumentationContent({ ...ready, content: `data:image/${media};base64,AQID` })).toMatchObject({ previewKind: "image" });
    }
  });

  it("is refused when its content is anything else, so a page can never be loaded into the viewer", () => {
    for (const content of ["https://example.com/a.png", "javascript:alert(1)", "data:text/html;base64,AQID", "data:image/png,AQID", "file:///etc/passwd", ""]) {
      expect(() => normalizeDocumentationContent({ ...ready, content })).toThrow();
    }
  });

  it("is a kind a tree node may carry", () => {
    const read = normalizeDocumentationTree({ status: "ready", rootLabel: "x", items: [{ relativePath: "a.png", name: "a.png", kind: "file", previewKind: "image", children: [] }] });
    expect(read.items[0].previewKind).toBe("image");
  });
});

describe("CR322: the viewer", () => {
  it("draws an image as an image, named for the file, and not as text", () => {
    const html = shown({ status: "ready", relativePath: "art/cover.png", previewKind: "image", content: "data:image/png;base64,AQID" });
    expect(html).toMatch(/<img[^>]*src="data:image\/png;base64,AQID"[^>]*alt="cover\.png"|<img[^>]*alt="cover\.png"[^>]*src="data:image\/png;base64,AQID"/);
    expect(html).not.toContain("<pre>");
  });

  it("shows plain text as plain text", () => {
    const html = shown({ status: "ready", relativePath: "data.json", previewKind: "text", content: '{"a": 1}' }, { ...picture, relativePath: "data.json", name: "data.json", previewKind: "unavailable" });
    expect(html).toContain("<pre>");
    expect(html).not.toContain("<img");
  });

  it("says what it cannot show, and why, for the binary and the too large", () => {
    const refused = (reason: string) => shown({ status: "unavailable", relativePath: "a.bin", previewKind: "unavailable", reason }, { ...picture, relativePath: "a.bin", name: "a.bin", previewKind: "unavailable" });
    expect(refused("unsupported_type")).toMatch(/neither text nor an image/i);
    expect(refused("oversized")).toMatch(/1 MiB.*20 MiB|20 MiB.*1 MiB/);
  });

  it("asks the native side to look at every file, instead of refusing one by its extension", () => {
    const showNode = browserSource.slice(browserSource.indexOf("function showNode"), browserSource.indexOf("async function toggleFolder"));
    expect(showNode).not.toContain('node.previewKind === "unavailable"');
    expect(showNode).toContain("readJourneyDocument(journeyId, node.relativePath)");
  });

  it("fits an image to the panel and leaves it its own proportions", () => {
    const css: string = readFileSync(new URL("../styles/app.css", import.meta.url), "utf8");
    expect(css).toMatch(/\.journey-documentation-body\.content-image img\s*\{[^}]*max-width:\s*100%[^}]*object-fit:\s*contain/);
  });
});
