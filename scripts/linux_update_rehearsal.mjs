// The rehearsal of the Linux self update: a build that polls a server of its own, on the machine's loopback,
// and trusts a key made for the rehearsal. It proves the mechanism (the file is offered, verified, replaced
// where it lives, and the app comes back as the new version) without the real endpoint and without the real
// updater key, which this file never reads. The overlay is the shipped updater config with three things
// changed: the endpoint, the public key, and the permission for plain HTTP to the loopback.
//
//   init   --dir D --port P                 a key of its own and the two overlays (version 1 and version 2)
//   stage  --dir D --appimage F --port P    signs the version 2 AppImage and lays it out for the server
//          [--wrong-key]                    ... signed by another key, which the rehearsal build must refuse
//   serve  --dir D --port P                 offers version 2 to version 1 and nothing to version 2
//          [--interrupt BYTES]              ... and cuts the download short after that many bytes
import { spawnSync } from "node:child_process";
import { copyFileSync, createReadStream, existsSync, mkdirSync, readFileSync, readdirSync, statSync, writeFileSync } from "node:fs";
import { createServer } from "node:http";
import { basename, dirname, join, resolve } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import process from "node:process";
import { linuxAppImageName, linuxAppImageUrl } from "./linux_release.mjs";
import { verifyUpdaterSignature } from "./windows_release.mjs";

const repositoryRoot = resolve(dirname(fileURLToPath(import.meta.url)), "..");

export const rehearsalVersions = Object.freeze({ current: "0.4.0-rehearsal.1", next: "0.4.0-rehearsal.2" });
const rehearsalNumber = (version) => Number(String(version).match(/^0\.4\.0-rehearsal\.(\d+)$/)?.[1] ?? NaN);

function assertPort(port) {
  if (!Number.isInteger(port) || port < 1024 || port > 65535) throw new Error("The rehearsal port must be an integer between 1024 and 65535.");
}

/// Always the machine's own loopback: the rehearsal build can reach nothing else.
export function rehearsalBaseUrl(port) {
  assertPort(port);
  return `http://127.0.0.1:${port}`;
}

export function rehearsalOverlay({ pubkey, port, version }) {
  if (!pubkey?.trim()) throw new Error("The rehearsal overlay requires the rehearsal's public key.");
  if (!Object.values(rehearsalVersions).includes(version)) throw new Error(`${version} is not a rehearsal version (${Object.values(rehearsalVersions).join(", ")}).`);
  return {
    version,
    plugins: {
      updater: {
        endpoints: [`${rehearsalBaseUrl(port)}/{{target}}/{{current_version}}/latest.json`],
        pubkey: pubkey.trim(),
        dangerousInsecureTransportProtocol: true,
      },
    },
  };
}

function tauriSigner(tauriCli, args, env) {
  const result = spawnSync(process.execPath, [tauriCli, "signer", ...args], { encoding: "utf8", stdio: "pipe", env: { ...process.env, ...env } });
  if (result.error || result.status !== 0) throw new Error(`tauri signer ${args[0]} failed: ${String(result.stderr || result.error).trim()}`);
}

export function initRehearsal({ dir, port, tauriCli = join(repositoryRoot, "node_modules", "@tauri-apps", "cli", "tauri.js") }) {
  assertPort(port);
  mkdirSync(dir, { recursive: true });
  const keyPath = join(dir, "rehearsal.key");
  tauriSigner(tauriCli, ["generate", "-w", keyPath, "-p", "", "--ci", "-f"], {});
  const pubkey = readFileSync(`${keyPath}.pub`, "utf8").trim();
  for (const [file, version] of [["overlay-1.json", rehearsalVersions.current], ["overlay-2.json", rehearsalVersions.next]]) {
    writeFileSync(join(dir, file), `${JSON.stringify(rehearsalOverlay({ pubkey, port, version }), null, 2)}\n`);
  }
  return { dir, keyPath, pubkey };
}

/// Signs with the rehearsal's key and checks the signature the way the application will, against the same key.
export function signRehearsalAppImage({ appImage, keyPath, pubkey, tauriCli = join(repositoryRoot, "node_modules", "@tauri-apps", "cli", "tauri.js") }) {
  tauriSigner(tauriCli, ["sign", appImage], { TAURI_SIGNING_PRIVATE_KEY: readFileSync(keyPath, "utf8"), TAURI_SIGNING_PRIVATE_KEY_PASSWORD: "" });
  const value = readFileSync(`${appImage}.sig`, "utf8").trim();
  const verified = verifyUpdaterSignature({ data: readFileSync(appImage), signature: value, pubkey });
  return { keyId: verified.keyId, value };
}

/// What the server serves lives under `<dir>/www`; the key stays beside it, outside.
export function stageRehearsal({ dir, appImage, signature, port }) {
  const name = linuxAppImageName(rehearsalVersions.next);
  if (basename(appImage) !== name) throw new Error(`The rehearsal AppImage must be named ${name}, not ${basename(appImage)}.`);
  const artifacts = join(dir, "www", "artifacts");
  mkdirSync(artifacts, { recursive: true });
  copyFileSync(appImage, join(artifacts, name));
  // The release's manifest builder insists on an https address for the notes; the rehearsal has no notes page.
  const manifest = {
    version: rehearsalVersions.next,
    notes: "Rehearsal of the Linux self update.",
    pub_date: new Date().toISOString(),
    url: linuxAppImageUrl(rehearsalVersions.next, rehearsalBaseUrl(port)),
    signature: signature.trim(),
  };
  writeFileSync(join(dir, "www", "next.json"), `${JSON.stringify(manifest, null, 2)}\n`);
  return { name, manifest };
}

/// The same layout as `stageRehearsal`, but signed by a key the rehearsal build does not trust: a key made here,
/// beside the rehearsal's, whose public half the build never sees. The refusal it must meet is the real one.
export function stageRehearsalSignedByAnotherKey({ dir, appImage, port, tauriCli = join(repositoryRoot, "node_modules", "@tauri-apps", "cli", "tauri.js") }) {
  const keyPath = join(dir, "other.key");
  tauriSigner(tauriCli, ["generate", "-w", keyPath, "-p", "", "--ci", "-f"], {});
  const pubkey = readFileSync(`${keyPath}.pub`, "utf8").trim();
  const signature = signRehearsalAppImage({ appImage, keyPath, pubkey, tauriCli });
  stageRehearsal({ dir, appImage, signature: signature.value, port });
  return { signature, pubkey };
}

/// Offers the next version to a current one older than it, and `204 No Content` (no update) to the rest. With
/// `interruptAfter`, the artifact is announced whole and the connection is cut after that many bytes.
export function createRehearsalServer({ dir, onRequest = () => {}, interruptAfter }) {
  const www = join(dir, "www");
  return createServer((request, response) => {
    const send = (status, headers = {}, body) => {
      onRequest(`${request.method} ${request.url} -> ${status}`);
      response.writeHead(status, headers);
      response.end(body);
    };
    let path;
    try { path = decodeURIComponent(new URL(request.url, "http://127.0.0.1").pathname); } catch { return send(400); }
    const poll = path.match(/^\/linux\/([^/]+)\/latest\.json$/);
    if (poll) {
      const next = JSON.parse(readFileSync(join(www, "next.json"), "utf8"));
      if (rehearsalNumber(poll[1]) < rehearsalNumber(next.version)) return send(200, { "content-type": "application/json" }, JSON.stringify(next));
      return send(204);
    }
    const artifact = path.match(/^\/artifacts\/([^/]+)$/);
    const file = artifact && join(www, "artifacts", artifact[1]);
    if (file && !artifact[1].includes("..") && existsSync(file) && readdirSync(join(www, "artifacts")).includes(artifact[1])) {
      onRequest(`${request.method} ${request.url} -> 200${interruptAfter ? ` (cut after ${interruptAfter} bytes)` : ""}`);
      const size = statSync(file).size;
      response.writeHead(200, { "content-type": "application/octet-stream", "content-length": size });
      if (!interruptAfter) return createReadStream(file).pipe(response);
      return createReadStream(file, { start: 0, end: Math.min(interruptAfter, size) - 1 }).on("end", () => setTimeout(() => response.destroy(), 50)).pipe(response, { end: false });
    }
    return send(404);
  });
}

function parseArguments(argv) {
  const options = { command: argv[0] };
  for (let index = 1; index < argv.length; index += 1) {
    const flag = argv[index];
    if (flag === "--wrong-key") options.wrongKey = true;
    else if (["--dir", "--port", "--appimage", "--interrupt"].includes(flag) && argv[index + 1]) {
      options[flag.slice(2)] = ["--port", "--interrupt"].includes(flag) ? Number(argv[index + 1]) : resolve(argv[index + 1]);
      index += 1;
    } else throw new Error(`Unsupported rehearsal argument ${flag}.`);
  }
  return options;
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  try {
    const options = parseArguments(process.argv.slice(2));
    if (!options.dir) throw new Error("--dir is required.");
    if (options.command === "init") {
      const init = initRehearsal({ dir: options.dir, port: options.port });
      console.log(`Rehearsal key and overlays written to ${options.dir}\n  overlay-1.json  version ${rehearsalVersions.current}\n  overlay-2.json  version ${rehearsalVersions.next}\n  public key ${init.pubkey.slice(0, 24)}…`);
    } else if (options.command === "stage") {
      if (!options.appimage) throw new Error("stage requires --appimage.");
      if (options.wrongKey) {
        const { signature } = stageRehearsalSignedByAnotherKey({ dir: options.dir, appImage: options.appimage, port: options.port });
        console.log(`Staged ${basename(options.appimage)} for ${rehearsalVersions.next}, signed by ANOTHER key ${signature.keyId}: the rehearsal build must refuse it`);
      } else {
        const pubkey = readFileSync(join(options.dir, "rehearsal.key.pub"), "utf8").trim();
        const signature = signRehearsalAppImage({ appImage: options.appimage, keyPath: join(options.dir, "rehearsal.key"), pubkey });
        stageRehearsal({ dir: options.dir, appImage: options.appimage, signature: signature.value, port: options.port });
        console.log(`Staged ${basename(options.appimage)} for ${rehearsalVersions.next}, signed by key ${signature.keyId}`);
      }
    } else if (options.command === "serve") {
      assertPort(options.port);
      const server = createRehearsalServer({ dir: options.dir, interruptAfter: options.interrupt, onRequest: (line) => console.log(`${new Date().toISOString()} ${line}`) });
      server.listen(options.port, "127.0.0.1", () => console.log(`Serving the rehearsal on ${rehearsalBaseUrl(options.port)} (Ctrl+C to stop)`));
    } else throw new Error("Usage: linux_update_rehearsal.mjs init|stage|serve --dir <dir> --port <port> [--appimage <file>] [--wrong-key] [--interrupt <bytes>]");
  } catch (error) {
    console.error(`Linux update rehearsal: BLOCKED\n${error.message}`);
    process.exit(1);
  }
}
