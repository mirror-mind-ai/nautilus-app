import { execFileSync } from "node:child_process";
import { createHash } from "node:crypto";
import { existsSync, mkdtempSync, readFileSync, writeFileSync } from "node:fs";
import { rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { afterEach, describe, expect, it } from "vitest";
import {
  createRehearsalServer,
  initRehearsal,
  rehearsalBaseUrl,
  rehearsalOverlay,
  rehearsalVersions,
  signRehearsalAppImage,
  stageRehearsal,
  stageRehearsalSignedByAnotherKey,
} from "../../scripts/linux_update_rehearsal.mjs";
import { linuxAppImageName } from "../../scripts/linux_release.mjs";
import { releaseLineFor } from "../../scripts/release_line.mjs";
import { mergeConfig } from "../../scripts/self_update_preflight.mjs";
import { verifyUpdaterSignature } from "../../scripts/windows_release.mjs";

// CV-016.DS-005.US-1: the self update is proven on the bench with a build that polls a server of its own and
// trusts a key made for the rehearsal. What the rehearsal proves is the mechanism, so the build must differ from
// the shipped one in the updater's endpoint and key and in nothing else; and the real key never comes near it.

const repositoryRoot = resolve(dirname(fileURLToPath(import.meta.url)), "..", "..");
const tauriCli = join(repositoryRoot, "node_modules", "@tauri-apps", "cli", "tauri.js");
const readJson = (path) => JSON.parse(readFileSync(resolve(repositoryRoot, path), "utf8"));
const sha256 = (bytes) => createHash("sha256").update(bytes).digest("hex");

const temporaryRoots = [];
afterEach(async () => {
  await Promise.all(temporaryRoots.splice(0).map((root) => rm(root, { recursive: true, force: true })));
});
function temporaryPath() {
  const root = mkdtempSync(join(tmpdir(), "nautilus-rehearsal-"));
  temporaryRoots.push(root);
  return root;
}

describe("the rehearsal build is the shipped build with its own updater", () => {
  const shipped = mergeConfig(readJson("src-tauri/tauri.conf.json"), readJson("src-tauri/tauri.nautilus-update.conf.json"));
  const overlay = rehearsalOverlay({ pubkey: "cmVoZWFyc2FsLWtleQ==", port: 8099, version: rehearsalVersions.current });
  const rehearsal = mergeConfig(shipped, overlay);

  it("changes the updater's endpoint and key, allows plain HTTP to the loopback, and sets the version", () => {
    expect(rehearsal.plugins.updater.endpoints).toEqual(["http://127.0.0.1:8099/{{target}}/{{current_version}}/latest.json"]);
    expect(rehearsal.plugins.updater.pubkey).toBe("cmVoZWFyc2FsLWtleQ==");
    expect(rehearsal.plugins.updater.dangerousInsecureTransportProtocol).toBe(true);
    expect(rehearsal.version).toBe(rehearsalVersions.current);
  });

  it("changes nothing else: the identity, the product, the bundle and the rest of the updater are the shipped ones", () => {
    const strip = (config) => {
      const { version, plugins, ...rest } = config;
      const { endpoints, pubkey, dangerousInsecureTransportProtocol, ...updater } = plugins.updater;
      return { rest, updater, otherPlugins: { ...plugins, updater: undefined } };
    };
    expect(strip(rehearsal)).toEqual(strip(shipped));
    expect(Object.keys(overlay).sort()).toEqual(["plugins", "version"]);
    expect(Object.keys(overlay.plugins)).toEqual(["updater"]);
    expect(Object.keys(overlay.plugins.updater).sort()).toEqual(["dangerousInsecureTransportProtocol", "endpoints", "pubkey"]);
  });

  it("is the only place that allows plain HTTP: the shipped updater config still forbids it and polls the real host", () => {
    const real = readJson("src-tauri/tauri.nautilus-update.conf.json").plugins.updater;
    expect(real.dangerousInsecureTransportProtocol).toBeUndefined();
    expect(real.endpoints).toEqual(["https://updates.mirrormind.sh/nautilus/{{target}}/{{current_version}}/latest.json"]);
    expect(overlay.plugins.updater.pubkey).not.toBe(real.pubkey);
  });

  it("polls the machine's own loopback and nothing else", () => {
    expect(rehearsalBaseUrl(8099)).toBe("http://127.0.0.1:8099");
    for (const port of [0, 80, 70000, "8099; rm", 1.5, undefined]) expect(() => rehearsalOverlay({ pubkey: "k", port, version: rehearsalVersions.current })).toThrow(/port/);
    expect(() => rehearsalOverlay({ pubkey: "", port: 8099, version: rehearsalVersions.current })).toThrow(/public key/);
  });

  it("builds two versions of the 0.4 line, the second newer, neither one that was ever released", () => {
    expect(releaseLineFor(rehearsalVersions.current).line).toBe("0.4");
    expect(releaseLineFor(rehearsalVersions.next).line).toBe("0.4");
    expect(rehearsalVersions.current).toMatch(/^0\.4\.0-rehearsal\.1$/);
    expect(rehearsalVersions.next).toMatch(/^0\.4\.0-rehearsal\.2$/);
    expect(() => rehearsalOverlay({ pubkey: "k", port: 8099, version: "0.4.0-alpha.36" })).toThrow(/rehearsal version/);
  });

  it("never reads the real updater key", () => {
    const source = readFileSync(resolve(repositoryRoot, "scripts", "linux_update_rehearsal.mjs"), "utf8");
    expect(source).not.toMatch(/\.mirror-desktop-updater|MIRROR_DESKTOP_UPDATER|defaultSigningKey/);
  });
});

describe("the rehearsal's key and the signature of the next AppImage", () => {
  it("makes a key of its own, writes overlays that carry its public half only, and signs a file that verifies", () => {
    const dir = temporaryPath();
    const init = initRehearsal({ dir, port: 8099, tauriCli });
    const privateKey = readFileSync(join(dir, "rehearsal.key"), "utf8");
    for (const file of ["overlay-1.json", "overlay-2.json"]) {
      const text = readFileSync(join(dir, file), "utf8");
      expect(text).not.toContain(privateKey.trim());
      expect(JSON.parse(text).plugins.updater.pubkey).toBe(init.pubkey);
    }
    expect(JSON.parse(readFileSync(join(dir, "overlay-1.json"), "utf8")).version).toBe(rehearsalVersions.current);
    expect(JSON.parse(readFileSync(join(dir, "overlay-2.json"), "utf8")).version).toBe(rehearsalVersions.next);

    const appImage = join(dir, linuxAppImageName(rehearsalVersions.next));
    writeFileSync(appImage, "next appimage bytes");
    const signature = signRehearsalAppImage({ appImage, keyPath: join(dir, "rehearsal.key"), pubkey: init.pubkey, tauriCli });
    expect(signature.keyId).toMatch(/^[0-9A-F]{16}$/);
    // The shipped build trusts another key: a signature made here is refused by it, naming both.
    const shippedPubkey = readJson("src-tauri/tauri.nautilus-update.conf.json").plugins.updater.pubkey;
    expect(() => verifyUpdaterSignature({ data: readFileSync(appImage), signature: signature.value, pubkey: shippedPubkey })).toThrow(/made by key/);
  });
});

describe("the server the rehearsal build polls", () => {
  async function served(current) {
    const dir = temporaryPath();
    const init = initRehearsal({ dir, port: 0 + 8099, tauriCli });
    const appImage = join(dir, linuxAppImageName(rehearsalVersions.next));
    const bytes = Buffer.from("next appimage bytes");
    writeFileSync(appImage, bytes);
    const signature = signRehearsalAppImage({ appImage, keyPath: join(dir, "rehearsal.key"), pubkey: init.pubkey, tauriCli });
    stageRehearsal({ dir, appImage, signature: signature.value, port: 8099 });
    const server = createRehearsalServer({ dir });
    await new Promise((done) => server.listen(0, "127.0.0.1", done));
    const origin = `http://127.0.0.1:${server.address().port}`;
    return { dir, origin, bytes, signature, close: () => new Promise((done) => server.close(done)), current };
  }

  it("offers the next version to the current one, and nothing to the next", async () => {
    const s = await served();
    try {
      const offer = await fetch(`${s.origin}/linux/${rehearsalVersions.current}/latest.json`);
      expect(offer.status).toBe(200);
      const manifest = await offer.json();
      expect(manifest).toMatchObject({ version: rehearsalVersions.next, signature: s.signature.value });
      expect(manifest.url).toBe(`http://127.0.0.1:8099/artifacts/${encodeURIComponent(linuxAppImageName(rehearsalVersions.next))}`);
      const none = await fetch(`${s.origin}/linux/${rehearsalVersions.next}/latest.json`);
      expect(none.status).toBe(204);
    } finally { await s.close(); }
  });

  it("serves the AppImage's own bytes and nothing outside its folder", async () => {
    const s = await served();
    try {
      const file = await fetch(`${s.origin}/artifacts/${encodeURIComponent(linuxAppImageName(rehearsalVersions.next))}`);
      expect(sha256(Buffer.from(await file.arrayBuffer()))).toBe(sha256(s.bytes));
      expect((await fetch(`${s.origin}/artifacts/..%2Frehearsal.key`)).status).toBe(404);
      expect((await fetch(`${s.origin}/artifacts/../rehearsal.key`)).status).toBe(404);
      expect((await fetch(`${s.origin}/linux/${rehearsalVersions.current}/other.json`)).status).toBe(404);
    } finally { await s.close(); }
  });

  it("keeps the private key out of the folder it serves", async () => {
    const s = await served();
    try {
      expect(existsSync(join(s.dir, "www", "rehearsal.key"))).toBe(false);
      expect((await fetch(`${s.origin}/rehearsal.key`)).status).toBe(404);
    } finally { await s.close(); }
  });
});

// CV-016.DS-005.US-2: the refusals are seen on the bench, so the rehearsal can stage them: an update signed by
// a key the build does not trust, and a download that is cut short.
describe("the rehearsal can stage the refusals", () => {
  const next = linuxAppImageName(rehearsalVersions.next);

  it("signs the next AppImage with another key, which the rehearsal build would refuse and its own key would not", () => {
    const dir = temporaryPath();
    const init = initRehearsal({ dir, port: 8099, tauriCli });
    const appImage = join(dir, next);
    writeFileSync(appImage, "next appimage bytes");
    const staged = stageRehearsalSignedByAnotherKey({ dir, appImage, port: 8099, tauriCli });
    const manifest = JSON.parse(readFileSync(join(dir, "www", "next.json"), "utf8"));
    expect(manifest.signature).toBe(staged.signature.value);
    expect(manifest.version).toBe(rehearsalVersions.next);
    // Valid under the other key, refused under the one the rehearsal build trusts, naming both.
    const otherPubkey = readFileSync(join(dir, "other.key.pub"), "utf8").trim();
    expect(verifyUpdaterSignature({ data: readFileSync(appImage), signature: manifest.signature, pubkey: otherPubkey }).keyId).toBe(staged.signature.keyId);
    expect(() => verifyUpdaterSignature({ data: readFileSync(appImage), signature: manifest.signature, pubkey: init.pubkey })).toThrow(/made by key [0-9A-F]{16}, not by [0-9A-F]{16}/);
    expect(otherPubkey).not.toBe(init.pubkey);
    // Nothing of the other key's private half is served.
    expect(existsSync(join(dir, "www", "other.key"))).toBe(false);
  });

  it("cuts the download short when asked, after a number of bytes, announcing the whole length", async () => {
    const dir = temporaryPath();
    const init = initRehearsal({ dir, port: 8099, tauriCli });
    const appImage = join(dir, next);
    writeFileSync(appImage, Buffer.alloc(100_000, 7));
    const signature = signRehearsalAppImage({ appImage, keyPath: join(dir, "rehearsal.key"), pubkey: init.pubkey, tauriCli });
    stageRehearsal({ dir, appImage, signature: signature.value, port: 8099 });
    const server = createRehearsalServer({ dir, interruptAfter: 20_000 });
    await new Promise((done) => server.listen(0, "127.0.0.1", done));
    try {
      const url = `http://127.0.0.1:${server.address().port}/artifacts/${encodeURIComponent(next)}`;
      const response = await fetch(url);
      expect(response.headers.get("content-length")).toBe("100000");
      await expect(response.arrayBuffer()).rejects.toThrow();
      // The manifest is still offered whole: only the file is cut.
      expect((await fetch(`http://127.0.0.1:${server.address().port}/linux/${rehearsalVersions.current}/latest.json`)).status).toBe(200);
    } finally {
      await new Promise((done) => server.close(done));
    }
  });
});
