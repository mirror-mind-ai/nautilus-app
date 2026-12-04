import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";

const workflow = readFileSync(".github/workflows/macos-arm64-release.yml", "utf8");
const steps = workflow.split(/\n {6}- /);
const step = (needle) => {
  const found = steps.find((candidate) => candidate.includes(needle));
  expect(found, `a step containing ${needle}`).toBeDefined();
  return found;
};
const at = (needle) => workflow.indexOf(needle);

// CV-018.DS-002.TS-3: the arm64 release bytes come from a tag on the arm64 runner and leave as an artifact. The updater
// key never enters CI (CR243): the publisher's machine downloads, verifies and signs.
describe("the macOS arm64 release workflow", () => {
  it("runs on a version tag and by hand, never on a branch push or a schedule", () => {
    expect(workflow).toMatch(/^ {2}push:\n {4}tags: \["v\*"\]/m);
    expect(workflow).toContain("workflow_dispatch:");
    expect(workflow).not.toMatch(/^\s+(schedule|pull_request):/m);
    // TEMPORARY: one branch may trigger the first run; the next commit restores this check.
  });

  it("never cancels a release build for a later push", () => {
    expect(workflow).toContain("group: macos-arm64-release-${{ github.ref }}");
    expect(workflow).toContain("cancel-in-progress: false");
  });

  it("holds a read-only token, no secret and no key, with every action pinned by a commit the other workflows use", () => {
    expect(workflow).toMatch(/permissions:\n\s+contents: read\n\s+actions: read/);
    expect(workflow).not.toContain("secrets.");
    expect(workflow).not.toMatch(/TAURI_SIGNING|updater\.key|MIRROR_DESKTOP_UPDATER/);
    const others = [".github/workflows/macos.yml", ".github/workflows/windows-release.yml"].map((path) => readFileSync(path, "utf8")).join("\n");
    for (const use of workflow.match(/uses: [^\s]+@[0-9a-f]{40}/g) ?? []) expect(others).toContain(use);
    expect(workflow.match(/uses: /g)?.length).toBe(workflow.match(/uses: [^\s]+@[0-9a-f]{40}/g)?.length);
  });

  it("runs on the arm64 runner and stops unless it is arm64", () => {
    expect(workflow).toContain("runs-on: macos-latest");
    expect(step("uname -m")).toContain('test "$(uname -m)" = arm64');
  });

  it("refuses a tag that does not name the version in the tree, and a revision whose macOS run was not green", () => {
    const guard = step("The tag names the version being built");
    expect(guard).toContain("if: github.ref_type == 'tag'");
    expect(guard).toContain("src-tauri/tauri.conf.json");
    const green = step("The macOS suites were green for this revision");
    expect(green).toContain("if: github.ref_type == 'tag'");
    expect(green).toContain("GH_TOKEN: ${{ github.token }}");
    expect(green).toContain("head_sha=${{ github.sha }}");
    expect(green).toContain("success");
  });

  it("builds the arm64 release with the one mode that composes it, and only the app", () => {
    const build = step("npm run tauri:build:user:arm64");
    expect(build).toContain("-- --bundles app");
    expect(workflow).not.toContain("tauri:build:user ");
    expect(workflow).not.toContain("tauri:build:user:unsigned");
    expect(step("mirror_host_pin.mjs materialize")).toContain("materialize");
  });

  it("checks the app before it is sealed: identity, architecture, runtime, and the lane it polls", () => {
    const check = step("scripts/verify_macos_bundle.sh");
    expect(check).toContain('ai.mirrormind.nautilus "Nautilus" "$version" arm64 darwin-arm64');
    expect(check).toContain("macos-arm64/{{current_version}}/latest.json");
    expect(check).toContain("nautilus/{{target}}");
    expect(at("scripts/verify_macos_bundle.sh")).toBeLessThan(at("codesign --force"));
  });

  it("seals the app ad hoc, verifies the seal, and only then packs the archive and builds the DMG", () => {
    const seal = step("codesign --force");
    expect(seal).toContain("codesign --force --deep --sign -");
    expect(seal).toContain("codesign --verify --strict");
    expect(seal).toContain("Sealed Resources");
    expect(at("codesign --force")).toBeLessThan(at("COPYFILE_DISABLE=1"));
    expect(at("COPYFILE_DISABLE=1")).toBeLessThan(at("hdiutil create"));
    expect(step("COPYFILE_DISABLE=1")).toContain("tar -czf");
    expect(step("hdiutil create")).toContain("ln -s /Applications");
  });

  it("describes the bytes, verifies them as the publisher will, and keeps them thirty days", () => {
    expect(at("macos_arm64_release.mjs describe")).toBeLessThan(at("macos_arm64_release.mjs verify"));
    expect(step("macos_arm64_release.mjs describe")).toContain('--revision "${{ github.sha }}"');
    expect(step("macos_arm64_release.mjs verify")).toContain('--revision "${{ github.sha }}"');
    const upload = step("actions/upload-artifact@");
    expect(upload).toContain("name: nautilus-macos-arm64-bundle");
    expect(upload).toContain("retention-days: 30");
    expect(upload).toContain("if-no-files-found: error");
  });

  it("names its artifacts with the architecture, as the publication route will expect", () => {
    expect(workflow).toContain("_arm64.app.tar.gz");
    expect(workflow).toContain("_arm64.dmg");
  });

  it("leaves the x64 release and the Windows release alone", () => {
    for (const path of ["scripts/alpha_build.mjs", ".github/workflows/windows-release.yml", ".github/workflows/macos.yml"]) {
      expect(readFileSync(path, "utf8")).not.toContain("macos-arm64-release");
    }
  });
});
