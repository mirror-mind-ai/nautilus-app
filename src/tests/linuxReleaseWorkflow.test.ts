import { describe, expect, it } from "vitest";
// @ts-expect-error Vitest runs in Node; production code has no Node dependency.
import { readFileSync } from "node:fs";

const read = (path: string): string => readFileSync(new URL(`../../${path}`, import.meta.url), "utf8");
const workflow = read(".github/workflows/linux-release.yml");
const steps: string[] = workflow.split(/\n {6}- /);
const step = (needle: string) => {
  const found = steps.find((candidate: string) => candidate.includes(needle));
  expect(found, `a step containing ${needle}`).toBeDefined();
  return found as string;
};
const at = (needle: string) => workflow.indexOf(needle);

// CV-016.DS-004.TS-3: the AppImage comes from a tag on a runner and leaves as an artifact with a descriptor. The
// updater key never enters CI: the publisher's machine downloads, verifies and signs (DS-005).
describe("the Linux release workflow", () => {
  it("runs on a version tag and by hand, never on a branch push or a schedule", () => {
    expect(workflow).toMatch(/^ {2}push:\n {4}tags: \["v\*"\]/m);
    expect(workflow).toContain("workflow_dispatch:");
    expect(workflow).not.toMatch(/^\s+(schedule|pull_request):/m);
    expect(workflow).not.toMatch(/branches:/);
  });

  it("never cancels a release build for a later push", () => {
    expect(workflow).toContain("group: linux-release-${{ github.ref }}");
    expect(workflow).toContain("cancel-in-progress: false");
  });

  it("holds a read-only token, no secret and no key, with every action pinned by a commit the other workflows use", () => {
    expect(workflow).toMatch(/permissions:\n\s+contents: read\n/);
    expect(workflow).not.toContain("secrets.");
    expect(workflow).not.toMatch(/TAURI_SIGNING|updater\.key|MIRROR_DESKTOP_UPDATER/);
    const others = [".github/workflows/macos.yml", ".github/workflows/windows-release.yml"].map(read).join("\n");
    for (const use of workflow.match(/uses: [^\s]+@[0-9a-f]{40}/g) ?? []) expect(others).toContain(use);
    expect(workflow.match(/uses: /g)?.length).toBe(workflow.match(/uses: [^\s]+@[0-9a-f]{40}/g)?.length);
  });

  it("runs on Ubuntu 22.04, the glibc floor, and not on a moving label", () => {
    expect(workflow).toContain("runs-on: ubuntu-22.04");
    expect(workflow).not.toMatch(/runs-on: ubuntu-(latest|24\.04)/);
  });

  it("installs the build libraries and the virtual display before it builds", () => {
    const deps = step("libwebkit2gtk-4.1-dev");
    for (const name of ["libayatana-appindicator3-dev", "librsvg2-dev", "libxdo-dev", "libssl-dev", "patchelf", "xvfb", "x11-utils"]) expect(deps).toContain(name);
    expect(at("libwebkit2gtk-4.1-dev")).toBeLessThan(at("npm run tauri:build:user:unsigned"));
  });

  it("refuses a tag that does not name the version in the tree", () => {
    const guard = step("The tag names the version being built");
    expect(guard).toContain("if: github.ref_type == 'tag'");
    expect(guard).toContain("src-tauri/tauri.conf.json");
    expect(guard).toContain("github.ref_name");
  });

  it("runs the suites, lays out the linux-x64 runtime and builds only the AppImage, without the updater signature", () => {
    expect(step("npx vitest run")).toContain("npx vitest run");
    expect(step("cargo test --locked")).toContain("src-tauri");
    expect(step("mirror_host_pin.mjs materialize")).toContain("materialize");
    const build = step("npm run tauri:build:user:unsigned");
    expect(build).toContain("-- --bundles appimage");
    expect(workflow).not.toMatch(/tauri:build:user(?!:unsigned)/);
    expect(at("npx vitest run")).toBeLessThan(at("mirror_host_pin.mjs materialize"));
    expect(at("mirror_host_pin.mjs materialize")).toBeLessThan(at("npm run tauri:build:user:unsigned"));
  });

  it("starts the built AppImage under a virtual display before it describes it", () => {
    const smoke = step("scripts/linux_appimage_smoke.sh");
    expect(smoke).toContain("_amd64.AppImage");
    const script = read("scripts/linux_appimage_smoke.sh");
    expect(script).toContain("Xvfb :99");
    expect(script).toContain("--appimage-extract-and-run");
    expect(script).toContain("squashfs-root/usr/lib/$product/mirror-host");
    expect(at("scripts/linux_appimage_smoke.sh")).toBeLessThan(at("scripts/linux_release.mjs describe"));
  });

  it("describes the AppImage with the revision of the run and keeps both as one artifact", () => {
    const describeStep = step("scripts/linux_release.mjs describe");
    expect(describeStep).toContain("--revision \"${{ github.sha }}\"");
    expect(describeStep).toContain("--out linux-release");
    const upload = step("actions/upload-artifact");
    expect(upload).toContain("name: nautilus-linux-x64-appimage");
    expect(upload).toContain("path: linux-release/");
    expect(upload).toContain("if-no-files-found: error");
  });
});
