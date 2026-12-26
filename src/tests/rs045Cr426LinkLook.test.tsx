// @ts-expect-error Vitest runs in Node; production code has no Node dependency.
import { readFileSync } from "node:fs";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { renderLinkifiedText } from "../app/LinkifiedText";
import linkifiedSource from "../app/LinkifiedText.tsx?raw";

// CR426 (the Navigator, validating, 2026-12-26): a file the agent writes in backticks was a link inside the code
// chip, and the same file written bare was a link with no chip; one file link should look the same whichever way it
// was written. The bare one takes the chip; a Markdown link keeps its prose label, and a path already inside a code
// chip does not get a second one.

const css: string = readFileSync(new URL("../styles/app.css", import.meta.url), "utf8");
const ruleStarting = (selector: string) => {
  const start = css.indexOf(`\n${selector} {`);
  return start < 0 ? "" : css.slice(start, css.indexOf("}", start));
};

describe("CR426: a file link looks the same bare or in backticks", () => {
  it("marks a bare path's link for the chip, and no other link", () => {
    const bare = renderToStaticMarkup(<>{renderLinkifiedText([{ type: "local_path", text: "journal.md" }])}</>);
    expect(bare).toContain('class="inline-link inline-local-path inline-local-path-chip"');
    expect(linkifiedSource.match(/inline-local-path-chip/g)).toHaveLength(1);
  });

  it("draws the chip as the code chip is drawn, the link's own colour kept", () => {
    const chip = ruleStarting(".message-content .inline-local-path-chip");
    for (const declaration of ["background:", "border:", "border-radius:", "padding:"]) expect(chip).toContain(declaration);
    expect(chip).not.toMatch(/(^|[\s;])color:/);
  });

  it("does not draw a second chip when the bare link sits inside a code chip", () => {
    const reset = ruleStarting(".message-content code .inline-local-path-chip");
    expect(reset).toContain("background: none");
    expect(reset).toContain("border: 0");
    expect(reset).toContain("padding: 0");
  });

  it("follows the light themes' raised surface, as the code chip does", () => {
    expect(css).toMatch(/\.message-content \.inline-local-path-chip\)? \{\s*background: var\(--light-raised\);\s*border-color: var\(--light-soft-border\);/);
  });
});
