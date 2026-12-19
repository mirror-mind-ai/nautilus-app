import { describe, expect, it } from "vitest";
import { existsSync, lstatSync, readFileSync, readdirSync } from "node:fs";
import { dirname, join, normalize, relative, sep } from "node:path";
import { BUNDLE_ENTRIES } from "../../scripts/mirror_host_pin.mjs";

// CV-019.DS-001.TS-2: the shipped part of the manual is a resource of every build, `nautilus-manual/`,
// declared once in the stable config so a cargo run lays it beside the executable as a packaged build
// lays it in the app. The source keeps `SKILL.md` and `extension.mjs` in `docs/manual/_skill/`; the
// resource puts them at its root, beside the shipped chapters. `technical/` and the translations stay
// on GitHub, and the pinned runtime never carries the manual.
const read = (path) => readFileSync(path, "utf8");
const tauriDir = "src-tauri";
const manualDir = join("docs", "manual");
const SHIPPED_PARTS = ["guide", "reference", "troubleshooting"];
const resources = JSON.parse(read(join(tauriDir, "tauri.conf.json"))).bundle.resources;
const manualResources = Object.entries(resources).filter(([, target]) => target.startsWith("nautilus-manual/"));

function filesUnder(dir) {
  return readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
    const path = join(dir, entry.name);
    return entry.isDirectory() && !entry.isSymbolicLink() ? [path, ...filesUnder(path)] : [path];
  });
}

const shippedSources = () => [
  join(manualDir, "_skill"),
  ...SHIPPED_PARTS.map((part) => join(manualDir, part)).filter((dir) => existsSync(dir)),
];

describe("the manual as a resource of the bundle", () => {
  it("puts the skill and its extension at the root of nautilus-manual/", () => {
    expect(resources["../docs/manual/_skill/SKILL.md"]).toBe("nautilus-manual/SKILL.md");
    expect(resources["../docs/manual/_skill/extension.mjs"]).toBe("nautilus-manual/extension.mjs");
  });

  it("ships the skill, its extension and the shipped parts, and nothing else", () => {
    const allowed = new Map([
      ["../docs/manual/_skill/SKILL.md", "nautilus-manual/SKILL.md"],
      ["../docs/manual/_skill/extension.mjs", "nautilus-manual/extension.mjs"],
      ...SHIPPED_PARTS.map((part) => [`../docs/manual/${part}/`, `nautilus-manual/${part}/`]),
    ]);
    expect(manualResources.length).toBeGreaterThan(0);
    for (const [source, target] of manualResources) expect(allowed.get(source), source).toBe(target);
  });

  it("declares every shipped part that exists, so a new chapter folder cannot stay behind", () => {
    for (const part of SHIPPED_PARTS.filter((name) => existsSync(join(manualDir, name)))) {
      expect(resources[`../docs/manual/${part}/`], part).toBe(`nautilus-manual/${part}/`);
    }
  });

  it("holds no symlink", () => {
    for (const dir of shippedSources()) {
      for (const path of [dir, ...filesUnder(dir)]) expect(lstatSync(path).isSymbolicLink(), path).toBe(false);
    }
  });

  it("has no relative link that leaves what ships", () => {
    const shipped = SHIPPED_PARTS.map((part) => join(manualDir, part));
    const leaves = [];
    for (const dir of shippedSources()) {
      for (const file of filesUnder(dir).filter((path) => path.endsWith(".md"))) {
        // In the resource, `_skill/` is the root: its links resolve from `docs/manual/`.
        const base = file.startsWith(join(manualDir, "_skill") + sep) ? manualDir : dirname(file);
        for (const [, target] of read(file).matchAll(/\]\(([^)\s]+)\)/g)) {
          if (/^[a-z][a-z0-9+.-]*:/i.test(target) || target.startsWith("#")) continue;
          const resolved = normalize(join(base, target.split("#")[0]));
          if (!shipped.some((part) => !relative(part, resolved).startsWith(".."))) leaves.push(`${file} -> ${target}`);
        }
      }
    }
    expect(leaves).toEqual([]);
  });

  it("is kept by every channel's merge, beside the licence and the runtime", () => {
    for (const file of readdirSync(tauriDir).filter((name) => /^tauri\..+\.conf\.json$/.test(name))) {
      const overlay = JSON.parse(read(join(tauriDir, file)))?.bundle?.resources;
      if (overlay === undefined) continue;
      for (const [source] of manualResources) expect(overlay[source] ?? resources[source], `${file} ${source}`).toBe(resources[source]);
    }
    expect(resources["../LICENSE"]).toBe("LICENSE");
  });

  it("is not part of the pinned runtime, so a manual edit changes no pin receipt", () => {
    expect(BUNDLE_ENTRIES.some((entry) => /manual|skill/i.test(entry))).toBe(false);
  });
});
