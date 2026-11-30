import { describe, expect, it } from "vitest";
import { extractMirrorSurfaceEventsFromContent, stripMirrorSurfaceBlocks } from "../app/ImportedActivity";
import { projectAgentTurnPresentation } from "../app/conversationTurnPresentation";

// CR312. From 2026-11-29 the agent of this Journey began to return the Ariad blocks inside a code fence,
// introduced by "Blocos do Ariad, como saíram:". The scan finds the block inside the fence and takes it
// out, and the fence stays behind: an empty code box in the chat where the component should be.
const block = "<<<ARIAD:ARTIFACTS_MATERIALIZED>>>\nArtifacts\nWritten: a.md\n<<<END:ARTIFACTS_MATERIALIZED>>>";
const other = "<<<ARIAD:DEBT_REVIEW_STARTED>>>\nDebt\nnone\n<<<END:DEBT_REVIEW_STARTED>>>";
const fence = (inner: string, info = "") => `\`\`\`${info}\n${inner}\n\`\`\``;

describe("CR312: a block returned inside a code fence leaves no fence behind", () => {
  it("takes the fence out with the block it held", () => {
    for (const info of ["", "text"]) {
      expect(stripMirrorSurfaceBlocks(`Antes.\n\n${fence(block, info)}\n\nDepois.`)).toBe("Antes.\n\nDepois.");
    }
  });

  it("takes out each fence of several blocks, and the surfaces are all still found", () => {
    const content = `Blocos do Ariad, como saíram:\n\n${fence(block)}\n\n${fence(other)}\n\nFim.`;
    expect(stripMirrorSurfaceBlocks(content)).toBe("Blocos do Ariad, como saíram:\n\nFim.");
    expect(extractMirrorSurfaceEventsFromContent({ content, messageId: "m", createdAt: "2026-11-30T00:00:00Z" }))
      .toHaveLength(2);
  });

  it("keeps a fence that holds more than the block", () => {
    const content = `${fence(`${block}\n\numa nota do agente`)}`;
    expect(stripMirrorSurfaceBlocks(content)).toBe("```\n\numa nota do agente\n```");
  });

  it("keeps a fence that was empty before, and leaves a message without a block alone", () => {
    expect(stripMirrorSurfaceBlocks("Texto.\n\n```\n\n```\n\nFim.")).toBe("Texto.\n\n```\n\n```\n\nFim.");
    expect(stripMirrorSurfaceBlocks(`Texto.\n\n${block}\n\nFim.`)).toBe("Texto.\n\nFim.");
  });

  it("shows the turn comment without the empty code box", () => {
    const presentation = projectAgentTurnPresentation({
      content: `Blocos do Ariad, como saíram:\n\n${fence(block)}\n\nSeguimos.`,
      messageId: "mirror-1",
      createdAt: "2026-11-30T00:00:00Z",
      linkedActivity: [],
    } as never);
    expect(presentation.agentComment).not.toContain("```");
    expect(presentation.agentComment).toContain("Seguimos.");
  });
});
