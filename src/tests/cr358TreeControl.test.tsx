import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";
import { JourneyDocumentationSurface } from "../app/JourneyDocumentationBrowser";
import type { DocumentationNode, DocumentationTree } from "../domain/journeyDocumentation";

// CR358: the control that hides and shows the tree was a text button, the longest in the bar, last
// among the file's own actions. It is a glyph beside the navigation now, at the tree's side of the bar.
const plan: DocumentationNode = { relativePath: "docs/plan.md", name: "plan.md", kind: "file", previewKind: "markdown", children: [] };
const docs: DocumentationNode = { relativePath: "docs", name: "docs", kind: "folder", previewKind: "unavailable", childrenLoaded: true, children: [plan] };
const tree: DocumentationTree = { status: "ready", rootLabel: "sample", items: [docs] };

function bar(previewExpanded: boolean): { nav: string; actions: string; whole: string } {
  const html = renderToStaticMarkup(
    <JourneyDocumentationSurface tree={tree} expandedPaths={new Set(["docs"])} content={{ status: "idle" }} selectedNode={plan}
      previewExpanded={previewExpanded} onToggle={vi.fn()} onSelect={vi.fn()} />,
  );
  const whole = html.slice(html.indexOf('class="agentic-field-toolbar"'), html.indexOf('id="journey-artifact-workspace-tree"'));
  const actionsAt = whole.indexOf('class="agentic-field-actions"');
  return { nav: whole.slice(0, actionsAt), actions: whole.slice(actionsAt), whole };
}

describe("CR358: the tree control", () => {
  it("is in the navigation group, first, and not among the file's actions", () => {
    const { nav, actions } = bar(false);
    expect(nav).toContain('aria-label="Hide the tree"');
    expect(nav.indexOf("Hide the tree")).toBeLessThan(nav.indexOf('aria-label="Back"'));
    expect(actions).not.toContain("tree");
    expect(actions).not.toContain("preview");
  });

  it("is a glyph with a name and a tooltip, not a text button", () => {
    const { whole } = bar(false);
    expect(whole).not.toContain("Expand preview");
    expect(whole).not.toContain("Show workspace tree");
    expect(whole).toMatch(/<button[^>]*aria-label="Hide the tree"[^>]*title="Hide the tree"[^>]*><svg/);
  });

  it("says what it will do, and whether the tree is shown, in both states", () => {
    const shown = bar(false).nav;
    expect(shown).toContain('aria-expanded="true"');
    const hidden = bar(true).nav;
    expect(hidden).toContain('aria-label="Show the tree"');
    expect(hidden).toContain('aria-expanded="false"');
    expect(hidden).toMatch(/title="Show the tree"/);
  });

  it("is in the same place in both states, so the way back is where the way out was", () => {
    expect(bar(true).nav.indexOf("the tree")).toBe(bar(false).nav.indexOf("the tree"));
  });
});
