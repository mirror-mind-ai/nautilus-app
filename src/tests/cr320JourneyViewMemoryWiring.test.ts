import { describe, expect, it } from "vitest";
import appSource from "../app/App.tsx?raw";
import browserSource from "../app/JourneyDocumentationBrowser.tsx?raw";

// The behaviour is in domain/journeyViewMemory.ts and is tested there. These guards pin the seams the
// pure module cannot show: the App leaves and arrives at a Journey through it and keeps it in the
// preference file, and the field reports its place only once the tree of that Journey has been put back.
describe("CR320 wiring", () => {
  it("has the App record the tab of the Journey it leaves and present the one it arrives at, once preferences are read", () => {
    expect(appSource).toContain("journeyViewMemoryRef");
    expect(appSource).toContain("surfaceToPresentForJourney(");
    expect(appSource).toMatch(/useLayoutEffect\(\(\) => \{[^]*?previousJourneyRef[^]*?\}, \[selectedJourney, preferencesLoaded\]\)/);
  });

  it("keeps the memory in the preference file and reads it back with the rest", () => {
    expect(appSource).toContain("journeyViewById: journeyViewMemory,");
    expect(appSource).toContain("setJourneyViewMemory(sanitizedPreferences.journeyViewById ?? EMPTY_JOURNEY_VIEW_MEMORY);");
    expect(appSource).toMatch(/\}, \[[^\]]*journeyViewMemory[^\]]*registryLoaded, preferencesLoaded\]\);/);
  });

  it("hands the field its remembered place and takes its changes back, per Journey", () => {
    expect(appSource).toMatch(/rememberedView=\{recallJourneyView\(journeyViewMemory, selectedJourneyItem\.id\)\?\.field\}/);
    expect(appSource).toContain("onViewChange={rememberFieldView}");
  });

  it("puts the remembered folders and the preview back with the tree and reports only for the Journey the state belongs to", () => {
    expect(browserSource).toContain("rememberedView?: RememberedFieldView");
    expect(browserSource).toContain("foldersToReadForFieldView(");
    expect(browserSource).toContain("setPreviewExpanded(rememberedView?.previewExpanded ?? false)");
    expect(browserSource).toContain("previewExpanded,");
    expect(browserSource).toContain("viewOwnerRef");
    expect(browserSource).toMatch(/viewOwnerRef\.current = undefined/);
    expect(browserSource).toMatch(/viewOwnerRef\.current = journeyId/);
    expect(browserSource).toMatch(/if \(tree\.status !== "ready" \|\| viewOwnerRef\.current !== journeyId\) return;/);
  });
});
