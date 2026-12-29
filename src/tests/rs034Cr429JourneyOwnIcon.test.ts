import { describe, expect, it } from "vitest";
import appSource from "../app/App.tsx?raw";
import storageSource from "../app/journeyAppearanceStorage.ts?raw";

// CR429 (CR440, finding 8): Edit Journey offers the icon a Journey's setup asked the agent to draw at the root of
// its folder as the Journey's image, in one step, as a persona's form offers its desk's icon (CR425). The button
// shows only when the file is there, and nothing changes until the person presses it.

describe("the two native calls", () => {
  it("ask whether the Journey's folder holds icon.png, and take it, by the Journey's id alone", () => {
    expect(storageSource).toContain('invoke<boolean>("journey_folder_icon", { journeyId })');
    expect(storageSource).toContain('invoke<unknown>("use_journey_folder_icon", { journeyId })');
    expect(storageSource).toMatch(/export async function takeJourneyIconAsImage\(journeyId: string\): Promise<string>/);
  });
});

describe("Edit Journey", () => {
  const appearance = appSource.slice(appSource.indexOf('<legend>Journey appearance</legend>'), appSource.indexOf('{journeyAppearanceMessage ?'));

  it("offers Use the Journey's icon beside Choose custom image… only when the folder holds the file", () => {
    expect(appearance).toMatch(/\{journeyFolderIcon === journeyAdminDialog\.journeyId \? \(\s*<button[^>]*onClick=\{\(\) => void takeJourneyFolderIcon\(journeyAdminDialog\.journeyId!\)\}/);
    expect(appearance).toContain("Use the Journey&apos;s icon");
    expect(appearance.indexOf("Choose custom image…")).toBeLessThan(appearance.indexOf("Use the Journey&apos;s icon"));
  });

  it("asks once each time the form opens for a Journey, and forgets the answer for another", () => {
    expect(appSource).toMatch(/journeyFolderHasIcon\(journeyId\)\.then\(\(present\) => \{ if \(!cancelled && present\) setJourneyFolderIcon\(journeyId\); \}/);
  });

  it("makes the icon the Journey's custom image as an imported one is", () => {
    const use = appSource.slice(appSource.indexOf("async function takeJourneyFolderIcon("), appSource.indexOf("async function chooseUserAvatar("));
    expect(use).toContain("const image = await takeJourneyIconAsImage(journeyId);");
    expect(use).toContain("cacheJourneyCustomImage(journeyId, image);");
    expect(use).toContain('[journeyId]: { kind: "custom" }');
  });
});
