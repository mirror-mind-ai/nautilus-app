import { describe, expect, it } from "vitest";
import { projectAgentTurnPresentation } from "../app/conversationTurnPresentation";
import { initialRuntimeProjectionState } from "../app/runtimeActivityModel";
import type { RuntimeProjectionState } from "../app/runtimeActivityModel";

// CR314. The turn that has just ended shows its Ariad blocks raw, inside a code box; when the next turn is
// sent they become components. The settled message is stripped of its blocks, but the comments of the live
// run come straight from the stream (`projection.agentComments`) and only lose the speaker's signature.
const block = "<<<ARIAD:ARTIFACTS_MATERIALIZED>>>\nArtifacts\nWritten: a.md\n<<<END:ARTIFACTS_MATERIALIZED>>>";
const fenced = `Blocos do Ariad, como saíram:\n\n\`\`\`\n${block}\n\`\`\`\n\nSeguimos.`;

function projectionWith(comments: string[], status: RuntimeProjectionState["status"]): RuntimeProjectionState {
  return { ...initialRuntimeProjectionState, status, agentComments: comments };
}

function present(runtimeProjection: RuntimeProjectionState, content = "") {
  return projectAgentTurnPresentation({
    messageId: "assistant-1",
    content,
    createdAt: "2026-11-30T00:00:00Z",
    linkedActivity: [],
    runtimeProjection,
  });
}

describe("CR314: the comments of a live run carry no Ariad block", () => {
  it("shows the closing comment of a completed run without the block or its fence", () => {
    const presentation = present(projectionWith([fenced], "completed"), fenced);
    expect(presentation.closingComment).toBe("Blocos do Ariad, como saíram:\n\nSeguimos.");
  });

  it("keeps the block as a component while the settled message is not there yet", () => {
    const presentation = present(projectionWith([fenced], "completed"));
    expect(presentation.systemSurfaces.map((surface) => surface.title)).toEqual(["Ariad surface: ARTIFACTS_MATERIALIZED"]);
  });

  it("does not show the same component twice when the settled message has it too", () => {
    const presentation = present(projectionWith([fenced], "completed"), fenced);
    expect(presentation.systemSurfaces).toHaveLength(1);
  });

  it("strips the notes of the trail as well, while the run is still going", () => {
    const presentation = present(projectionWith([fenced, "Mais um passo."], "working"));
    expect(presentation.commentTrail?.join("\n")).not.toContain("<<<");
    expect(presentation.commentTrail?.join("\n")).not.toContain("```");
  });

  it("leaves a comment without a block as it was", () => {
    const presentation = present(projectionWith(["Só texto, com `código`."], "completed"));
    expect(presentation.closingComment).toBe("Só texto, com `código`.");
  });
});
