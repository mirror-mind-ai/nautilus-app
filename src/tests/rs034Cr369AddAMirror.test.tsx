import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";
import { MirrorHomeSetup } from "../app/MirrorHomeSetup";
import { mirrorSwitchAvailability } from "../domain/mirrorSwitch";
import appSource from "../app/App.tsx?raw";

/**
 * RS034 CR369: "Create your Mirror" was only the door of a first run. Settings gains Add a Mirror…,
 * which opens the same screen over the Mirror that is open, with a Cancel back to it. Opening another
 * Mirror reloads the window, so it is refused with a sentence while an agent works (the Navigator,
 * 2026-12-28); the native side refuses the bind as well, since CR174.
 */
const handlers = () => ({ onCreate: vi.fn(), onChooseFolder: vi.fn(async () => undefined), onChoose: vi.fn() });

function functionBody(name: string): string {
  const start = appSource.indexOf(`function ${name}(`);
  expect(start, name).toBeGreaterThan(-1);
  return appSource.slice(start, appSource.indexOf("\n  }\n", start));
}

describe("whether another Mirror can be opened now", () => {
  const nameOf = (id: string) => ({ "mirror-desktop": "Nautilus App", "persona--coach": "Coach" } as Record<string, string>)[id];

  it("is allowed when no agent is working", () => {
    expect(mirrorSwitchAvailability({ scope: { runningJourneyIds: [], uncertain: false }, starting: false, nameOf })).toEqual({ allowed: true });
  });

  it("is refused while an agent works, naming where", () => {
    expect(mirrorSwitchAvailability({ scope: { runningJourneyIds: ["mirror-desktop"], uncertain: false }, starting: false, nameOf })).toEqual({
      allowed: false,
      reason: "An agent is working in Nautilus App. Wait for its turn to end, or stop it, then open another Mirror.",
    });
    expect(mirrorSwitchAvailability({ scope: { runningJourneyIds: ["persona--coach"], uncertain: false }, starting: false, nameOf })).toMatchObject({
      reason: "An agent is working in Coach. Wait for its turn to end, or stop it, then open another Mirror.",
    });
  });

  it("is refused while a turn is starting or runs where no name is known", () => {
    const refused = "An agent is working in this Mirror. Wait for its turn to end, or stop it, then open another Mirror.";
    expect(mirrorSwitchAvailability({ scope: { runningJourneyIds: [], uncertain: false }, starting: true, nameOf })).toMatchObject({ allowed: false, reason: refused });
    expect(mirrorSwitchAvailability({ scope: { runningJourneyIds: ["gone"], uncertain: false }, starting: false, nameOf })).toMatchObject({ allowed: false, reason: refused });
  });

  it("is refused when Nautilus cannot tell", () => {
    expect(mirrorSwitchAvailability({ scope: { runningJourneyIds: [], uncertain: true }, starting: false, nameOf })).toEqual({
      allowed: false,
      reason: "Nautilus cannot tell whether an agent is working right now. Try again in a moment.",
    });
  });
});

describe("the setup screen over an open Mirror", () => {
  it("offers Cancel and speaks of another Mirror when there is one to go back to", () => {
    const html = renderToStaticMarkup(<MirrorHomeSetup binding={false} onCancel={vi.fn()} {...handlers()} />);
    expect(html).toContain("<h1>Add a Mirror</h1>");
    expect(html).toContain("The Mirror open now stays as it is.");
    expect(html).toContain(">Cancel</button>");
    expect(html).toContain(">Open an existing Mirror home…</button>");
    expect(html).toContain(">Create my Mirror</button>");
  });

  it("stays the first run's screen, with no Cancel, when there is none", () => {
    const html = renderToStaticMarkup(<MirrorHomeSetup binding={false} {...handlers()} />);
    expect(html).toContain("<h1>Create your Mirror</h1>");
    expect(html).not.toContain(">Cancel</button>");
  });

  it("holds Cancel while a Mirror is being created or opened", () => {
    const html = renderToStaticMarkup(<MirrorHomeSetup binding onCancel={vi.fn()} {...handlers()} />);
    expect(html).toMatch(/<button[^>]*disabled=""[^>]*>Cancel<\/button>/);
  });
});

describe("Add a Mirror… in Settings", () => {
  it("sits beside Choose Mirror home… and opens the setup screen only when allowed", () => {
    expect(appSource).toContain("onClick={addAMirror}");
    expect(appSource).toContain(">Add a Mirror…</button>");
    const body = functionBody("addAMirror");
    expect(body).toContain("mirrorSwitchRefusal()");
    expect(body).toContain("setRuntimeOnboardingEditing(true)");
    expect(body.indexOf("mirrorSwitchRefusal()")).toBeLessThan(body.indexOf("setRuntimeOnboardingEditing(true)"));
  });

  it("refuses Choose Mirror home… the same way", () => {
    const body = functionBody("chooseAndBindMirrorHome");
    expect(body).toContain("mirrorSwitchRefusal()");
    expect(body).toContain("setRuntimeHomeChosen(true)");
  });

  it("gives the setup screen a Cancel only over a Mirror that opens", () => {
    expect(appSource).toContain('onCancel={runtimeChannel?.status === "validated" ? cancelAddingAMirror : undefined}');
  });

  it("cancels back to the Mirror that was open, clearing only what the screen started", () => {
    const body = functionBody("cancelAddingAMirror");
    for (const step of [
      "setRuntimeOnboardingEditing(false)",
      "setHomeAdoption(undefined)",
      "setWslHome(undefined)",
      "setRuntimeChannelError(undefined)",
      "setRuntimeHomeChosen(false)",
    ]) expect(body).toContain(step);
    expect(body).not.toContain("bindMirrorHome");
    expect(body).not.toContain("reloadForBoundHome");
  });

  it("asks the running scope that guards the tree, and names a persona by its label", () => {
    const body = functionBody("mirrorSwitchRefusal");
    expect(body).toContain("scope: runningJourneys");
    expect(body).toContain("starting: Boolean(runStartReservation)");
    expect(body).toContain("personaOfSubject(");
  });
});
