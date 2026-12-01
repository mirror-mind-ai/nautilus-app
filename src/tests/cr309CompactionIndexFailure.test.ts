import { describe, expect, it } from "vitest";
import appSource from "../app/App.tsx?raw";
import { compactionResultOutput } from "../domain/compactionChapters";

describe("CR309: a compaction that worked is not reported as failed because its index was not refreshed", () => {
  it("says what happened to the chapter and to its index, in that order", () => {
    expect(compactionResultOutput("Ship it.")).toBe("Chapter closed: Ship it.");
    expect(compactionResultOutput("Ship it.", "Pi Segment source exceeds its entry bound."))
      .toBe("Chapter closed: Ship it. (The chapter index was not updated: Pi Segment source exceeds its entry bound.)");
  });

  const start = appSource.indexOf("async function compactSelectedConversationNow()");
  const body = appSource.slice(start, appSource.indexOf("async function loadCompleteSegmentHistory()", start));
  const success = body.slice(0, body.indexOf("} catch (error) {\n      const message"));

  it("keeps the index in its own try, after the compaction settled", () => {
    const refresh = success.indexOf("await refreshConversationSegments(authority)");
    expect(refresh).toBeGreaterThan(-1);
    const opening = success.lastIndexOf("try {", refresh);
    expect(opening).toBeGreaterThan(success.indexOf("await compactJourneySession("));
    const closing = success.indexOf("} catch (error) {", refresh);
    expect(closing).toBeGreaterThan(-1);
    expect(success.slice(closing, closing + 200)).toContain("indexFailure =");
    expect(success.indexOf("await publishConversationSegmentProjections(")).toBeLessThan(closing);
  });

  it("reports the notice as completed and names the index failure in it", () => {
    expect(success).toContain("output: compactionResultOutput(chapterTitleFromSummary(result.summary), indexFailure),");
    expect(success).not.toContain("output: `Chapter closed:");
  });

  it("does not hold the waiting messages for it", () => {
    const failure = body.slice(body.indexOf("} catch (error) {\n      const message"));
    expect(failure.match(/holdWaitingQueue\(/g)).toHaveLength(1);
    expect(success).not.toContain("holdWaitingQueue(");
  });
});
