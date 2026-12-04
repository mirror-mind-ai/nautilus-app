import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { LiveRuntimeActivity } from "../app/LiveRuntimeActivity";
import type { RuntimeProjectionState } from "../app/runtimeActivityModel";

// CR319: what the app says of a thought it kept only in part. The note names the app's copy, not the
// model's thinking, and the header measures characters, which is what the bound counts.

function settledThought(content: string, flags: { truncated?: true; elided?: true } = {}) {
  const projection: RuntimeProjectionState = {
    status: "completed",
    operations: [{ id: "glob-1", name: "glob", status: "completed" }],
    reasoningSummaries: [{ id: "reasoning-1", content, status: "completed" as const, ...flags }],
    activityOrder: [
      { type: "reasoning_summary", id: "reasoning-1" },
      { type: "operation", id: "glob-1" },
    ],
  };
  return renderToStaticMarkup(<LiveRuntimeActivity projection={projection} />);
}

describe("CR319: the note under a thought the app cut", () => {
  it("says the app keeps only the beginning, not that a block limit in KB was hit", () => {
    const html = settledThought("x".repeat(8192), { truncated: true });
    expect(html).toContain("This thought is longer than the app keeps, so only its beginning is kept.");
    expect(html).not.toMatch(/block limit|8 KB|Reasoning truncated/);
  });

  it("says the turn filled what the app keeps, when it reached the ceiling", () => {
    const html = settledThought("a short one", { elided: true });
    expect(html).toContain("This turn&#x27;s thinking already filled what the app keeps, so the rest was not kept.");
    expect(html).not.toMatch(/64 KB|turn limit\./);
  });
});

describe("CR319: the size in a thought's header", () => {
  it("counts characters, with 1000 as the thousand, and no longer calls them KB", () => {
    expect(settledThought("x".repeat(1297))).toContain("1.3k characters");
    expect(settledThought("x".repeat(1297))).not.toContain("KB");
  });

  it("reads 8.2k characters for a block that was cut, which is true of what is on screen", () => {
    expect(settledThought("x".repeat(8192), { truncated: true })).toContain("8.2k characters");
  });

  it("shows no size, and no note, for a short thought", () => {
    const html = settledThought("a short thought");
    expect(html).not.toContain("characters");
    expect(html).not.toContain("runtime-reasoning-truncation");
  });
});
