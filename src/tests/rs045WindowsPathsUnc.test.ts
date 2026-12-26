import { describe, expect, it } from "vitest";
import { checkableLocalPaths, parseLinkifiedText } from "../app/LinkifiedText";

// A network share (`\\server\share\file.md`) is a full path on Windows, like `C:\…`: the chat offers it as a link and the
// disk decides, also at a desk with no folder known, where a relative name has nothing to be found against.
const share = "\\\\srv\\share\\notes\\a.md";

describe("RS045: a Windows network path in the chat", () => {
  it("is read as a path the disk can confirm", () => {
    const parts = parseLinkifiedText(`See ${share} please`);
    expect(parts.some((part) => part.type === "local_path_candidate" && part.text === share)).toBe(true);
  });

  it("is checked at a desk with no folder known, like a drive path", () => {
    expect(checkableLocalPaths([share, "notes.md"], { desk: true })).toEqual([share]);
  });

  it("is not read from an escaped backslash in prose", () => {
    for (const text of ["a newline is \\n here", "two slashes \\\\ alone", "\\\\x"]) {
      const parts = parseLinkifiedText(text);
      expect(parts.filter((part) => part.type !== "text"), text).toEqual([]);
    }
  });
});
