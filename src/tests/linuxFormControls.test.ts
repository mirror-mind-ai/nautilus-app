// @ts-expect-error Vitest runs in Node; production code has no Node dependency.
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";

// CV-016.DS-002.US-1: on the Linux bench the provider dropdown of the first-run setup read almost white
// on a light box. The inspector showed the author's background (`rgba(7, 18, 22, 0.74)`) computed on the
// select and `appearance: auto`: WebKitGTK paints a closed select with the system theme (Mint's is
// light) and keeps only the author's text colour. A select that draws itself keeps its own colours.

const css: string = readFileSync(new URL("../styles/app.css", import.meta.url), "utf8");

/** Every block whose selector line is exactly `selector`, joined: a selector may be styled in more than one rule. */
function rule(selector: string): string {
  const blocks: string[] = [];
  for (let start = css.indexOf(`\n${selector} {`); start >= 0; start = css.indexOf(`\n${selector} {`, start + 1)) {
    blocks.push(css.slice(start, css.indexOf("}", start)));
  }
  if (blocks.length === 0) throw new Error(`no rule for ${selector}`);
  return blocks.join("\n");
}

describe("the provider dropdown on WebKitGTK", () => {
  it("does not leave its drawing to the system theme", () => {
    const own = rule(".provider-field select");
    expect(own).toContain("-webkit-appearance: none;");
    expect(own).toMatch(/\n\s+appearance: none;/);
  });

  it("keeps an arrow of its own, which the light themes' background shorthand does not clear", () => {
    // `.app-shell .provider-field select` outranks the themes' `.app-shell:is(...) :where(...)` rule.
    const arrow = rule(".app-shell .provider-field select");
    expect(arrow).toContain('background-image: url("data:image/svg+xml,');
    expect(arrow).toContain("background-repeat: no-repeat;");
    expect(rule(".provider-field select")).toMatch(/padding-right: \d+px;/);
  });
});
