import { describe, expect, it } from "vitest";
import { stripMirrorModeBlocks, stripMirrorSurfaceBlocks } from "../app/ImportedActivity";
import { projectAgentTurnPresentation } from "../app/conversationTurnPresentation";

// CR315. After the Navigator activated Explorer Mode, the agent returned the mode banner inside a code fence
// and went on writing prose. The banner was taken out and the closing line of the fence went with it (the
// block runs to the next blank line), so the opening fence was left without a pair and the rest of the
// message was drawn as one code box: monospaced, cut at the edge, with `**` showing.
const banner = [
  "╭────────────────────────────────────────────────────────╮",
  "│        △  EXPLORER MODE ACTIVE                         │",
  "│  active journey: alissonvale-com                       │",
  "│  Explorer preserves uncertainty.                       │",
  "╰────────────────────────────────────────────────────────╯",
].join("\n");
const fenced = `Explorer ativo.\n\n\`\`\`\n${banner}\n\`\`\`\n\nO que me chama a atenção é que **a unidade muda**.\n\nOutro parágrafo.`;
const clean = (content: string) => stripMirrorModeBlocks(stripMirrorSurfaceBlocks(content));

describe("CR315: a mode banner returned inside a code fence takes its fence with it", () => {
  it("leaves the prose after the banner as prose, with no code fence left", () => {
    const text = clean(fenced);
    expect(text).toBe("Explorer ativo.\n\nO que me chama a atenção é que **a unidade muda**.\n\nOutro parágrafo.");
    expect(text).not.toContain("```");
  });

  it("keeps the banner's own fence when the fence held more than the banner", () => {
    const content = `\`\`\`\n${banner}\n\numa nota\n\`\`\`\n\nDepois.`;
    const text = clean(content);
    expect(text).toContain("uma nota");
    expect((text.match(/```/g) ?? []).length).toBe(2);
  });

  it("still takes out a banner that came without a fence, and a message without a banner is untouched", () => {
    expect(clean(`Antes.\n\n${banner}\n\nDepois.`)).toBe("Antes.\n\nDepois.");
    expect(clean("Texto com ```código``` no meio.\n\n```\nx\n```")).toBe("Texto com ```código``` no meio.\n\n```\nx\n```");
  });

  it("shows the turn comment without an unpaired fence", () => {
    const presentation = projectAgentTurnPresentation({
      content: fenced,
      messageId: "mirror-1",
      createdAt: "2026-12-01T00:00:00Z",
      linkedActivity: [],
    } as never);
    expect(presentation.agentComment).not.toContain("```");
    expect(presentation.agentComment).toContain("**a unidade muda**");
  });
});
