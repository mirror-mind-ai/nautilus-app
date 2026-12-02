import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import appSource from "../app/App.tsx?raw";
import bridgeSource from "../../src-tauri/src/mirror_host_bridge.rs?raw";
import { InstallationIncomplete } from "../app/InstallationIncomplete";
import { MirrorHomeSetup } from "../app/MirrorHomeSetup";
import { RUNTIME_MISSING, RUNTIME_NODE_STALE, installationProblemOf } from "../domain/installationProblem";

// When the bundled runtime is not the one the app was built with, `check_bundled_runtime` refuses it and the
// runtime channel answers "invalid" with the reason. Until now every "invalid" was shown as a Mirror home
// that can no longer be opened, under "Create your Mirror", with the buttons to create a new home or open
// another. For these two reasons the home is fine and the app is not: the person is told to install again,
// and is not offered a new home.

describe("An app that is incomplete says so, and does not offer a new Mirror home", () => {
  it("knows the two sentences the bundled runtime's check answers with, word for word", () => {
    const bridge: string = bridgeSource;
    expect(bridge).toContain(`pub(crate) const RUNTIME_MISSING: &str = ${JSON.stringify(RUNTIME_MISSING)};`);
    expect(bridge).toContain(`pub(crate) const RUNTIME_NODE_STALE: &str = ${JSON.stringify(RUNTIME_NODE_STALE)};`);
    expect(installationProblemOf({ status: "invalid", message: RUNTIME_NODE_STALE })).toBe(RUNTIME_NODE_STALE);
    expect(installationProblemOf({ status: "invalid", message: RUNTIME_MISSING })).toBe(RUNTIME_MISSING);
  });

  it("takes any other reason, and any other status, for what it was", () => {
    expect(installationProblemOf({ status: "invalid", message: "The Mirror home at C:\\x is not marked for Nautilus." })).toBeUndefined();
    expect(installationProblemOf({ status: "unbound", message: RUNTIME_NODE_STALE })).toBeUndefined();
    expect(installationProblemOf({ status: "validated" })).toBeUndefined();
    expect(installationProblemOf(undefined)).toBeUndefined();
  });

  it("shows the reason, says the Mirror home is not affected, and has nothing to create or open", () => {
    const html = renderToStaticMarkup(<InstallationIncomplete message={RUNTIME_NODE_STALE} />);
    expect(html).toContain("Install Nautilus again");
    expect(html).toContain(RUNTIME_NODE_STALE);
    expect(html).toContain("Your Mirror home is not affected");
    expect(html).not.toMatch(/<button|<input|<form/);
    expect(html).not.toMatch(/Create your Mirror|Create my Mirror|Open an existing Mirror home/);
  });

  it("is what the setup screen shows for such a reason, before the screen that creates a home", () => {
    const app: string = appSource;
    expect(app).toMatch(/const installationProblem = installationProblemOf\(runtimeChannel\);/);
    expect(app).toMatch(/\{runtimeSetupNeedsConnection && installationProblem \? <InstallationIncomplete message=\{installationProblem\} \/>\s*: runtimeSetupNeedsConnection && homeAdoptionReview \?/);
    // The screen that creates a home still says why an earlier home no longer opens, for every other reason.
    const setup = renderToStaticMarkup(
      <MirrorHomeSetup binding={false} brokenHome="The Mirror home at C:\x is not marked for Nautilus." onCreate={() => {}} onChooseFolder={async () => undefined} onChoose={() => {}} />,
    );
    expect(setup).toContain("can no longer be opened");
  });
});
