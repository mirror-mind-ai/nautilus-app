// @ts-expect-error Vitest runs in Node; production code has no Node dependency.
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";

describe("CV-015.DS-005: a conversation's row does not mark its name when the context gesture falls on it", () => {
  it("is not selectable text, as a persona's row and a Journey's row are not", () => {
    const css: string = readFileSync(new URL("../styles/app.css", import.meta.url), "utf8");
    const start = css.indexOf(".focused-conversation-entry {");
    const block = css.slice(start, css.indexOf("}", start));
    expect(block).toContain("-webkit-user-select: none");
    expect(block).toContain("user-select: none");
  });
});
