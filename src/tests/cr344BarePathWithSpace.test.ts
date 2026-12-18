import { describe, expect, it } from "vitest";
import {
  applyVerifiedLocalPaths,
  BARE_PATH_EXTRA_WORDS,
  parseLinkifiedText,
  type LinkifiedTextPart,
} from "../app/LinkifiedText";

// CR344: a path written bare in a sentence stopped at its first space, so `/home/a/Mirror Journeys/x/ola.md`
// was offered to the disk as `/home/a/Mirror`, which is no file, and stayed text. The Journey folders are
// named with spaces by the app's own convention, so it reached every system. The parser now offers the longer
// readings too; the disk still decides, and only the longest one it confirms becomes the link.
const PATH = "/home/a/Mirror Journeys/x/ola.md";

const joined = (parts: LinkifiedTextPart[]) => parts.map((part) => part.text).join("");
const candidate = (parts: LinkifiedTextPart[]) =>
  parts.find((part): part is Extract<LinkifiedTextPart, { type: "local_path_candidate" }> => part.type === "local_path_candidate");

describe("a bare path with a space in it", () => {
  it("offers the longer readings beside the short one", () => {
    const parts = parseLinkifiedText(`Wrote ${PATH} for you`);
    expect(candidate(parts)?.text).toBe("/home/a/Mirror");
    expect(candidate(parts)?.longer).toContain(PATH);
    expect(joined(parts)).toBe(`Wrote ${PATH} for you`);
  });

  it("becomes one link over the whole path when the disk confirms the long reading, and the rest stays text", () => {
    const parts = applyVerifiedLocalPaths(parseLinkifiedText(`Wrote ${PATH} and then more`), new Set([PATH]));
    expect(parts.filter((part) => part.type === "local_path")).toEqual([{ type: "local_path", text: PATH }]);
    expect(joined(parts)).toBe(`Wrote ${PATH} and then more`);
    expect(parts.at(-1)).toEqual({ type: "text", text: " and then more" });
  });

  it("leaves the words after a path that really ends at the space as text", () => {
    const parts = applyVerifiedLocalPaths(parseLinkifiedText("Open /home/a/Mirror Journeys now"), new Set(["/home/a/Mirror"]));
    expect(parts.filter((part) => part.type === "local_path")).toEqual([{ type: "local_path", text: "/home/a/Mirror" }]);
    expect(joined(parts)).toBe("Open /home/a/Mirror Journeys now");
  });

  it("keeps the sentence's punctuation out of the link", () => {
    const parts = applyVerifiedLocalPaths(parseLinkifiedText(`Saved at ${PATH}.`), new Set([PATH]));
    expect(parts.filter((part) => part.type === "local_path")).toEqual([{ type: "local_path", text: PATH }]);
    expect(joined(parts)).toBe(`Saved at ${PATH}.`);
  });

  it("chooses the longest reading the disk confirms", () => {
    const parts = applyVerifiedLocalPaths(
      parseLinkifiedText(`Wrote ${PATH} ok`),
      new Set(["/home/a/Mirror", "/home/a/Mirror Journeys/x", PATH]),
    );
    expect(parts.filter((part) => part.type === "local_path")).toEqual([{ type: "local_path", text: PATH }]);
  });

  it("works for a home path and a Windows path too", () => {
    expect(candidate(parseLinkifiedText("See ~/Mirror Journeys/x/ola.md please"))?.longer).toContain("~/Mirror Journeys/x/ola.md");
    expect(candidate(parseLinkifiedText("See C:\\Mirror Journeys\\x\\ola.md please"))?.longer).toContain("C:\\Mirror Journeys\\x\\ola.md");
  });

  it("is bounded: a few words past the first space, on one line", () => {
    const sentence = `Path /a/b ${"word ".repeat(30)}end`;
    expect(candidate(parseLinkifiedText(sentence))?.longer).toHaveLength(BARE_PATH_EXTRA_WORDS);
    const twoLines = candidate(parseLinkifiedText("Path /a/b first\nsecond third"));
    expect(twoLines?.longer).toEqual(["/a/b first"]);
  });

  it("offers nothing past two spaces in a row, or past the sentence's own punctuation", () => {
    expect(candidate(parseLinkifiedText("Path /a/b  two spaces"))?.longer).toBeUndefined();
    expect(candidate(parseLinkifiedText("Path /a/b. Next sentence"))?.longer).toBeUndefined();
  });

  it("changes nothing for a path with no space (backticks and Markdown links go the other ways)", () => {
    expect(parseLinkifiedText("Wrote /Users/example/note.md")).toEqual([
      { type: "text", text: "Wrote " },
      { type: "local_path_candidate", text: "/Users/example/note.md" },
    ]);
  });
});
