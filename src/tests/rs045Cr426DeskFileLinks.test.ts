import { describe, expect, it } from "vitest";
import { BARE_FILE_NAMES_PER_TEXT, checkableLocalPaths, parseLinkifiedText, type LinkifiedTextPart } from "../app/LinkifiedText";
import appSource from "../app/App.tsx?raw";
import linkifiedSource from "../app/LinkifiedText.tsx?raw";

// CR426: in a persona's conversation the files the agent cites at the desk were text. The conversation was drawn
// with no base for a persona, so a relative name had nothing to be found against (the native side fell back to the
// app's own root), and a bare name was a candidate only under a fixed list of folders. The desk's folder is now the
// base, and at a desk a bare word with an extension, with or without a folder, is a candidate the disk decides (D3).
// A Journey's conversation draws what it drew (D4).

const candidates = (parts: LinkifiedTextPart[]) => parts.filter((part) => part.type === "local_path_candidate").map((part) => part.text);

describe("CR426: bare file names at a desk", () => {
  it("offers a bare name with any extension as a candidate at a desk", () => {
    const parts = parseLinkifiedText("Drew icon.png and draft.txt, beside agreements.md and work/plano.md.", { bareFileNames: true });
    expect(candidates(parts)).toEqual(["icon.png", "draft.txt", "agreements.md", "work/plano.md"]);
    expect(parts.map((part) => part.text).join("")).toBe("Drew icon.png and draft.txt, beside agreements.md and work/plano.md.");
  });

  it("leaves a Journey's conversation reading what it read (D4): a name with a folder or a known extension, nothing more", () => {
    expect(candidates(parseLinkifiedText("Drew icon.png and draft.txt, beside agreements.md and work/plano.md."))).toEqual(["agreements.md", "work/plano.md"]);
  });

  it("does not read a name inside a link or an address, nor a number", () => {
    const parts = parseLinkifiedText("See https://example.com/a.png, me@example.com, 3.5 and 1.022.550,99 and docs/c.md.", { bareFileNames: true });
    expect(parts.find((part) => part.type === "url")?.text).toBe("https://example.com/a.png");
    expect(candidates(parts)).toEqual(["docs/c.md"]);
  });

  it("does not take a word with no extension, and keeps the sentence's punctuation as text", () => {
    expect(candidates(parseLinkifiedText("The plan is ready; see work/ and notes", { bareFileNames: true }))).toEqual([]);
    const parts = parseLinkifiedText("Open icon.png.", { bareFileNames: true });
    expect(parts).toEqual([{ type: "text", text: "Open " }, { type: "local_path_candidate", text: "icon.png" }, { type: "text", text: "." }]);
  });

  it("is bounded per text", () => {
    const text = Array.from({ length: BARE_FILE_NAMES_PER_TEXT + 5 }, (_, index) => `f${index}.png`).join(" ");
    expect(candidates(parseLinkifiedText(text, { bareFileNames: true }))).toHaveLength(BARE_FILE_NAMES_PER_TEXT);
  });
});

describe("CR426: what is checked against the desk", () => {
  it("checks every candidate against the desk when the desk is known", () => {
    expect(checkableLocalPaths(["agreements.md", "/tmp/a.md"], { desk: true, basePath: "/Users/a/Mirror Personas/coach" })).toEqual(["agreements.md", "/tmp/a.md"]);
  });

  it("checks no relative name at a persona with no desk, where the app's own root would answer", () => {
    expect(checkableLocalPaths(["agreements.md", "work/a.md", "/tmp/a.md", "~/a.md", "C:\\a.md"], { desk: true })).toEqual(["/tmp/a.md", "~/a.md", "C:\\a.md"]);
  });

  it("changes nothing in a Journey's conversation", () => {
    expect(checkableLocalPaths(["docs/a.md"], { desk: false })).toEqual(["docs/a.md"]);
  });
});

describe("CR426: the persona's conversation is drawn against its desk", () => {
  it("gives the transcript the desk's folder for a persona and the Journey's folder otherwise", () => {
    const transcript = appSource.slice(appSource.indexOf("<ConversationTranscript"), appSource.indexOf("<ConversationTranscript") + 900);
    expect(transcript).toContain("basePath={selectedFieldFolder}");
  });

  it("marks a persona's conversation as a desk's, around the transcript", () => {
    expect(appSource).toContain("<DeskLinksContext.Provider value={Boolean(selectedPersonaId)}>");
  });

  it("reads the mark in the bare text, the code span and the Markdown link", () => {
    expect(linkifiedSource).toContain("parseLinkifiedText(text, { bareFileNames: desk })");
    expect(linkifiedSource.match(/checkableLocalPaths\(/g)?.length ?? 0).toBeGreaterThanOrEqual(4);
  });
});
