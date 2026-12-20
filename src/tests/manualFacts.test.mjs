import { describe, expect, it } from "vitest";
import { existsSync, readFileSync, readdirSync } from "node:fs";
import { join } from "node:path";
import { appIdentifiers, hostsOf, repoPathsIn, shippedPageTexts } from "../../scripts/manual_facts.mjs";

// CV-019.DS-006.TS-3: the facts the manual states that a script can check, over every shipped page, so a new page needs no new test.
// It proves a stated host, identifier, path or number agrees with its source today; it does not prove a sentence is true.
const read = (path) => readFileSync(path, "utf8");
const pages = shippedPageTexts(join("docs", "manual"));
const body = (text) => text.replace(/^---\n[\s\S]*?\n---\n/, "").replace(/<!--[\s\S]*?-->/g, "");

describe("the readers of a page's facts", () => {
  it("find the hosts of its URLs, the identifiers it names and the repository paths in backticks", () => {
    expect(hostsOf("see <https://a.example/x?y=1> and (https://b.example)")).toEqual(["a.example", "b.example"]);
    expect(appIdentifiers("`ai.mirrormind.nautilus` and ai.mirrormind.nautilus.dev.")).toEqual(["ai.mirrormind.nautilus", "ai.mirrormind.nautilus.dev"]);
    expect(repoPathsIn("`src/a.ts`, `docs/<x>/b.md`, `~/.pi/auth.json`, `src/*`")).toEqual(["src/a.ts"]);
  });
});

describe("every shipped page", () => {
  it("is found, from every shipped part", () => {
    expect(pages.map((page) => page.path)).toEqual(expect.arrayContaining(["guide/install-and-update.md", "troubleshooting/when-a-turn-goes-wrong.md"]));
  });

  it("names only hosts the app or the project holds: the update host of the configs, and a short list of outside ones", () => {
    const updater = JSON.parse(read(join("src-tauri", "tauri.nautilus-update.conf.json"))).plugins.updater.endpoints.map((url) => new URL(url).host);
    const outside = ["github.com", "raw.githubusercontent.com", "support.microsoft.com"];
    for (const { path, text } of pages) for (const host of hostsOf(body(text))) expect([...updater, ...outside], `${path}: ${host}`).toContain(host);
  });

  it("writes the update host the same bare as in a URL, since the privacy page once had the wrong one", () => {
    const host = new URL(JSON.parse(read(join("src-tauri", "tauri.nautilus-update.conf.json"))).plugins.updater.endpoints[0]).host;
    for (const { path, text } of pages) for (const [named] of body(text).matchAll(/\b(?!ai\.)[a-z0-9-]+\.mirrormind\.[a-z]+\b/g)) expect(named, path).toBe(host);
  });

  it("names only the identifiers the tauri configurations hold", () => {
    const held = readdirSync("src-tauri").filter((name) => /^tauri.*\.json$/.test(name)).map((name) => JSON.parse(read(join("src-tauri", name))).identifier).filter(Boolean);
    for (const { path, text } of pages) for (const id of appIdentifiers(body(text))) expect(held, `${path}: ${id}`).toContain(id);
  });

  it("names, in backticks, only repository paths that exist", () => {
    for (const { path, text } of pages) for (const file of repoPathsIn(body(text))) expect(existsSync(file), `${path}: ${file}`).toBe(true);
  });

  it("states the numbers its sources hold", () => {
    const all = pages.map((page) => body(page.text)).join("\n").replace(/\s+/g, " ");
    const main = read(join("src-tauri", "src", "main.rs"));
    const appearance = read(join("src-tauri", "src", "journey_appearance.rs"));
    const facts = [
      ["256 MiB", main, /PI_TRANSCRIPT_WINDOW_BOUND: u64 = 256 \* 1024 \* 1024/],
      ["20 MiB for an image", main, /IMAGE_PREVIEW_MAX_BYTES: u64 = 20 \* 1024 \* 1024/],
      ["1 MiB for text", main, /DOCUMENT_PREVIEW_MAX_BYTES: u64 = 1024 \* 1024/],
      ["at most 5 MiB", appearance, /MAX_SOURCE_BYTES: u64 = 5 \* 1024 \* 1024/],
      ["at most 2 MiB", appearance, /MAX_NORMALIZED_BYTES: usize = 2 \* 1024 \* 1024/],
      ["512 px", appearance, /IMAGE_SIZE: u32 = 512/],
      ["at most 20 MB", read(join("src-tauri", "src", "pasted_image.rs")), /PASTED_IMAGE_MAX_BYTES: usize = 20 \* 1024 \* 1024/],
      ["about 135 MB", read(join("src", "app", "ModelProvidersPanel.tsx")), /about 135 MB/],
      ["about 100 MB", read(join("src", "app", "VoiceComposerControl.tsx")), /roughly 100 MB/],
      ["glibc 2.35", read(join("docs", "release", "linux-release.md")), /glibc 2\.35/],
      ["WebKitGTK 4.1", read(join("docs", "release", "linux-release.md")), /WebKitGTK 4\.1/],
    ];
    for (const [stated, source, pattern] of facts) {
      expect(all, stated).toContain(stated);
      expect(source, `${stated} in its source`).toMatch(pattern);
    }
  });

  it("states a number only where the table above holds its source", () => {
    // A new "N MiB" or "N MB" in a page must be added to the table, or it states a fact no script reads.
    const known = new Set(["256 MiB", "20 MiB", "1 MiB", "5 MiB", "2 MiB", "20 MB", "135 MB", "100 MB", "269 MB", "400 MB"]);
    for (const { path, text } of pages) for (const [, size] of body(text).replace(/\s+/g, " ").matchAll(/\b(\d[\d,.]*\s?(?:MiB|MB))\b/g)) expect(known, `${path}: ${size}`).toContain(size.replace(/\s+/g, " "));
  });
});
