import { describe, expect, it } from "vitest";
import { extractMirrorSurfaceEventsFromContent, stripMirrorSurfaceBlocks } from "../app/ImportedActivity";

// CR359. The agent of an Explorer conversation drew the Story Thickened card as box art inside a code
// fence. The scan found the card and took it out, and an empty code box stayed above the text. CR312
// had handled a fence only after a `<<<` block, whose range ends before its newline; the range of a
// boxed card ends after its own, so the fence's closing line was not seen. Other shapes of fence left
// the same box behind.
const card = [
  "╭────────────────────────────────────────────────────────╮",
  "│        △  STORY THICKENED                              │",
  "│                                                        │",
  "│  what changed                                          │",
  "│  A tension was kept.                                   │",
  "╰────────────────────────────────────────────────────────╯",
].join("\n");
const block = "<<<ARIAD:STORY_THICKENED>>>\nStory\nwhat changed\n<<<END:STORY_THICKENED>>>";
const fence = (inner: string, mark = "```", info = "") => `${mark}${info}\n${inner}\n${mark}`;

describe("CR359: a surface returned inside a fence leaves no fence behind", () => {
  it("takes the fence out with a boxed card, first in the message and in the middle", () => {
    expect(stripMirrorSurfaceBlocks(`${fence(card)}\n\nTexto.`)).toBe("Texto.");
    expect(stripMirrorSurfaceBlocks(`Antes.\n\n${fence(card)}\n\nDepois.`)).toBe("Antes.\n\nDepois.");
    expect(stripMirrorSurfaceBlocks(`Antes.\n\n${fence(card, "```", "text")}\n\nDepois.`)).toBe("Antes.\n\nDepois.");
  });

  it("still finds the boxed card as a surface", () => {
    const events = extractMirrorSurfaceEventsFromContent({ content: `${fence(card)}\n\nTexto.`, messageId: "m", createdAt: "2026-12-07T00:00:00Z" });
    expect(events).toHaveLength(1);
    expect(events[0].title).toBe("Ariad surface: STORY_THICKENED");
  });

  it("takes out a fence of four backticks or of tildes", () => {
    expect(stripMirrorSurfaceBlocks(`Antes.\n\n${fence(block, "````")}\n\nDepois.`)).toBe("Antes.\n\nDepois.");
    expect(stripMirrorSurfaceBlocks(`Antes.\n\n${fence(block, "~~~")}\n\nDepois.`)).toBe("Antes.\n\nDepois.");
    expect(stripMirrorSurfaceBlocks(`Antes.\n\n${fence(card, "~~~")}\n\nDepois.`)).toBe("Antes.\n\nDepois.");
  });

  it("takes out a fence glued to the markers of the block", () => {
    expect(stripMirrorSurfaceBlocks(`Antes.\n\n\`\`\`${block}\n\`\`\`\n\nDepois.`)).toBe("Antes.\n\nDepois.");
    expect(stripMirrorSurfaceBlocks(`Antes.\n\n\`\`\`\n${block}\`\`\`\n\nDepois.`)).toBe("Antes.\n\nDepois.");
  });

  it("takes out a fence in a message with Windows line endings", () => {
    const content = `Antes.\n\n${fence(block)}\n\nDepois.`.replace(/\n/g, "\r\n");
    expect(stripMirrorSurfaceBlocks(content)).not.toContain("```");
    expect(stripMirrorSurfaceBlocks(content)).toContain("Depois.");
  });

  it("takes out a fence inside a blockquote", () => {
    const quoted = fence(block).split("\n").map((line) => `> ${line}`).join("\n");
    const result = stripMirrorSurfaceBlocks(`Antes.\n\n${quoted}\n\nDepois.`);
    expect(result).not.toContain("```");
    expect(result).toContain("Depois.");
  });

  it("keeps a fence that holds more than the surface, or that was empty before", () => {
    expect(stripMirrorSurfaceBlocks(fence(`${card}\n\numa nota`))).toBe("```\n\numa nota\n```");
    expect(stripMirrorSurfaceBlocks("Texto.\n\n~~~\n\n~~~\n\nFim.")).toBe("Texto.\n\n~~~\n\n~~~\n\nFim.");
  });

  it("leaves a fence with no pair, and a message with no surface, as they are", () => {
    expect(stripMirrorSurfaceBlocks(`\`\`\`\n${card}\n\nTexto.`)).toContain("```");
    expect(stripMirrorSurfaceBlocks("Texto.\n\n```\ncódigo\n```\n\nFim.")).toBe("Texto.\n\n```\ncódigo\n```\n\nFim.");
  });
});
