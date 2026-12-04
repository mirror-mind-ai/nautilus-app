import { describe, expect, it } from "vitest";
import appSource from "../app/App.tsx?raw";
import browserSource from "../app/JourneyDocumentationBrowser.tsx?raw";

// The behaviour is in journeyViewMemory.ts and is tested there. These guards pin the two seams the
// pure module cannot show: the App leaves and arrives at a Journey through it, and the field reports
// its place only once the tree of that Journey has been put back.
describe("CR320 wiring", () => {
  it("has the App record the tab of the Journey it leaves and present the one it arrives at", () => {
    expect(appSource).toContain("journeyViewMemoryRef");
    expect(appSource).toContain("surfaceToPresentForJourney(");
    expect(appSource).toMatch(/useLayoutEffect\(\(\) => \{[^]*?previousJourneyRef[^]*?\}, \[selectedJourney\]\)/);
  });

  it("hands the field its remembered place and takes its changes back, per Journey", () => {
    expect(appSource).toMatch(/rememberedView=\{recallJourneyView\(journeyViewMemoryRef\.current, selectedJourneyItem\.id\)\?\.field\}/);
    expect(appSource).toContain("onViewChange={rememberFieldView}");
  });

  it("puts the remembered folders back with the tree and reports only for the Journey the state belongs to", () => {
    expect(browserSource).toContain("rememberedView?: RememberedFieldView");
    expect(browserSource).toContain("foldersToReadForFieldView(");
    expect(browserSource).toContain("viewOwnerRef");
    expect(browserSource).toMatch(/viewOwnerRef\.current = undefined/);
    expect(browserSource).toMatch(/viewOwnerRef\.current = journeyId/);
    expect(browserSource).toMatch(/if \(tree\.status !== "ready" \|\| viewOwnerRef\.current !== journeyId\) return;/);
  });
});
