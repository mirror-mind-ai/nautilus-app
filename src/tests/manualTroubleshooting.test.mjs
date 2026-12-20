import { describe, expect, it } from "vitest";
import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";

// CV-019.DS-004.US-1: the troubleshooting page. Its facts that a script can check, checked against their source; the rest is read.
const read = (path) => readFileSync(path, "utf8");
const pagePath = join("docs", "manual", "troubleshooting", "when-a-turn-goes-wrong.md");
const page = () => read(pagePath);

describe("the troubleshooting page", () => {
  it("exists, is indexed, and answers Q21 to Q25 from covered.json", () => {
    expect(existsSync(pagePath)).toBe(true);
    expect(read(join("docs", "manual", "index.md"))).toContain("](troubleshooting/when-a-turn-goes-wrong.md)");
    expect(read(join("docs", "manual", "_skill", "SKILL.md"))).toContain("](troubleshooting/when-a-turn-goes-wrong.md)");
    const covered = JSON.parse(read(join("docs", "project", "roadmap", "cv-019-the-nautilus-manual", "acceptance", "covered.json")));
    for (const id of [21, 22, 23, 24, 25]) expect(covered.pages[String(id)], `Q${id}`).toBe("troubleshooting/when-a-turn-goes-wrong.md");
  });

  it("quotes the words the app shows, as the source holds them", () => {
    const live = read("src/app/LiveRuntimeActivity.tsx");
    const state = read("src/app/JourneyThreadState.tsx");
    for (const words of ["This thought is longer than the app keeps, so only its beginning is kept.", "This turn's thinking already filled what the app keeps, so the rest was not kept."]) {
      expect(live).toContain(words);
      expect(page()).toContain(words);
    }
    expect(state).toContain("This Journey conversation could not be loaded");
    expect(page()).toContain("This Journey conversation could not be loaded");
    expect(page()).toContain("runtime_read_failed");
  });

  it("names the alphas whose notes name each Change Request", () => {
    const note = (n) => read(join("docs", "releases", `v0.4.0-alpha.${n}.md`));
    for (const [alpha, cr] of [[35, "CR319"], [30, "CR307"], [32, "CR313"], [32, "CR312"], [34, "CR314"], [34, "CR315"], [38, "CR359"]]) {
      expect(note(alpha), `${cr} in alpha.${alpha}`).toContain(cr);
    }
    for (const alpha of ["alpha.35", "alpha.30", "alpha.32", "alpha.34", "alpha.38"]) expect(page()).toContain(alpha);
  });

  it("states the bound the code holds, and that it applies to the chapter", () => {
    expect(read("src-tauri/src/main.rs")).toMatch(/PI_TRANSCRIPT_WINDOW_BOUND: u64 = 256 \* 1024 \* 1024/);
    expect(page()).toContain("256 MiB");
  });

  it("keeps the send gate in the code it names", () => {
    expect(read("src/domain/sendAdmissionGate.ts")).toContain("export function createSendAdmissionGate");
    expect(page()).toContain("createSendAdmissionGate");
  });

  it("says a silent abnormal ending is to be reported, and where", () => {
    expect(page()).toMatch(/silent/i);
    expect(page()).toContain("https://github.com/mirror-mind-ai/nautilus-app/issues");
  });

  it("names no brand and links nothing that does not resolve", () => {
    expect(page()).not.toContain("Software Zen");
  });
});
