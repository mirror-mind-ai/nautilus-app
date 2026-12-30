import { invoke } from "@tauri-apps/api/core";
import { listen, type UnlistenFn } from "@tauri-apps/api/event";
import { homePathSeparator, parseHomeAdoptionInspection, type HomeAdoptionInspection } from "../domain/mirrorHomeAdoption";
import { parseKnownMirrors, type KnownMirror } from "../domain/knownMirrors";
import { parseMirrorDeletionPreview, parseMirrorDeletionReceipt, type MirrorDeletionPreview, type MirrorDeletionReceipt } from "../domain/mirrorDeletion";

export type RuntimeChannelDiagnostic = {
  channel: "user" | "development" | "evaluation";
  productName: string;
  bundleIdentifier: string;
  appDataRoot: string;
  mirrorRoot?: string;
  mirrorHome?: string;
  mirrorUser?: string;
  dbPath?: string;
  status: "unbound" | "invalid" | "validated";
  message?: string;
  /** CV-010.DS-005 slice 3b: on a validated home, whether the app's own Pi is installed. */
  piInstalled?: boolean;
  /** CR173: on a validated home, whether the app's own Claude models are installed. */
  anthropicInstalled?: boolean;
  /** CR275: present while an earlier pin's Claude models wait to be brought up to this version's. */
  anthropicUpdating?: boolean;
  /** CR275: present when turns on Claude run on the person's own `pi-claude-bridge`. */
  claudeBridgeBorrowed?: boolean;
};

const ALLOWED_KEYS = [
  "channel", "productName", "bundleIdentifier", "appDataRoot", "mirrorRoot",
  "mirrorHome", "mirrorUser", "dbPath", "status", "message", "piInstalled",
  "anthropicInstalled", "anthropicUpdating", "claudeBridgeBorrowed",
] as const;
const COORDINATE_KEYS = ["mirrorRoot", "mirrorHome", "mirrorUser", "dbPath"] as const;

export function parseRuntimeChannelDiagnostic(value: unknown): RuntimeChannelDiagnostic {
  if (!value || typeof value !== "object" || Array.isArray(value)) {
    throw new Error("Runtime channel diagnostic is invalid.");
  }
  const diagnostic = value as Record<string, unknown>;
  if (Object.keys(diagnostic).some((key) => !ALLOWED_KEYS.includes(key as typeof ALLOWED_KEYS[number]))) {
    throw new Error("Runtime channel diagnostic contains unsupported fields.");
  }
  for (const key of ["channel", "productName", "bundleIdentifier", "appDataRoot", "status"] as const) {
    if (typeof diagnostic[key] !== "string" || diagnostic[key].length === 0) {
      throw new Error("Runtime channel diagnostic contains invalid identity fields.");
    }
  }
  if (!["user", "development", "evaluation"].includes(diagnostic.channel as string)
    || !["unbound", "invalid", "validated"].includes(diagnostic.status as string)) {
    throw new Error("Runtime channel diagnostic contains an unsupported identity.");
  }
  const expectedIdentifier = diagnostic.channel === "development"
    ? "ai.mirrormind.nautilus.dev"
    : "ai.mirrormind.nautilus";
  if (diagnostic.bundleIdentifier !== expectedIdentifier) {
    throw new Error("Runtime channel diagnostic diverges from its bundle identity.");
  }
  const coordinates = COORDINATE_KEYS.map((key) => diagnostic[key]);
  if (diagnostic.status === "validated") {
    // CV-010.DS-005 slice 2d-1: a 0.3 diagnostic names its home and database; the Python source
    // tree and user are gone, and present only in diagnostics of the retired Python binding.
    const required = [diagnostic.mirrorHome, diagnostic.dbPath];
    const optional = [diagnostic.mirrorRoot, diagnostic.mirrorUser];
    if (!required.every((field) => typeof field === "string" && field.length > 0)
      || !optional.every((field) => field === undefined || (typeof field === "string" && field.length > 0))) {
      throw new Error("Validated runtime channel diagnostic lacks required coordinates.");
    }
  } else if (coordinates.some((field) => field !== undefined)
    || typeof diagnostic.message !== "string" || diagnostic.message.length === 0) {
    throw new Error("Unavailable runtime channel diagnostic contains invalid details.");
  }
  if (diagnostic.piInstalled !== undefined
    && (typeof diagnostic.piInstalled !== "boolean" || diagnostic.status !== "validated")) {
    throw new Error("Runtime channel diagnostic reports Pi outside a validated home.");
  }
  if (diagnostic.anthropicInstalled !== undefined
    && (typeof diagnostic.anthropicInstalled !== "boolean" || diagnostic.status !== "validated")) {
    throw new Error("Runtime channel diagnostic reports Claude models outside a validated home.");
  }
  for (const key of ["anthropicUpdating", "claudeBridgeBorrowed"] as const) {
    if (diagnostic[key] !== undefined && (typeof diagnostic[key] !== "boolean" || diagnostic.status !== "validated")) {
      throw new Error("Runtime channel diagnostic reports Claude models outside a validated home.");
    }
  }
  return diagnostic as RuntimeChannelDiagnostic;
}

export async function inspectRuntimeChannel(): Promise<RuntimeChannelDiagnostic> {
  return parseRuntimeChannelDiagnostic(await invoke<unknown>("inspect_runtime_channel"));
}

/**
 * CV-010.DS-005 slice 2f-2: the 0.3 line asks for a Mirror home, and since slice 3a for the folder
 * a new one is created in.
 */
export async function chooseRuntimeDirectory(kind: "mirrorHome" | "homeFolder"): Promise<string | undefined> {
  return (await invoke<string | null>("choose_runtime_directory", { kind })) ?? undefined;
}

/** CV-010.DS-005 slice 2d-1: bind this app to a Mirror home made for Nautilus. */
export async function bindMirrorHome(homePath: string): Promise<RuntimeChannelDiagnostic> {
  return parseRuntimeChannelDiagnostic(await invoke<unknown>("bind_mirror_home", { homePath }));
}

/**
 * CV-010.DS-005 slice 5a: what a chosen folder is, changing nothing. A home Nautilus made
 * answers `marked: true`; any other, what adopting it would change. Rejects an answer it cannot read.
 */
export async function inspectHomeForAdoption(homePath: string): Promise<HomeAdoptionInspection> {
  const inspection = parseHomeAdoptionInspection(await invoke<unknown>("inspect_home_for_adoption", { homePath }));
  if (!inspection) throw new Error("Nautilus could not read what this home holds. Choose it again.");
  return inspection;
}

/**
 * CR364: copy a home that lives inside WSL into the Windows user's Mirror Homes, checked file by
 * file, and answer where the copy is. The home in WSL is only read.
 */
export async function copyWslHomeToWindows(homePath: string): Promise<string> {
  const copyPath = await invoke<unknown>("copy_wsl_home_to_windows", { homePath });
  if (typeof copyPath !== "string" || homePathSeparator(copyPath) !== "\\") throw new Error("Nautilus could not tell where the copy was made.");
  return copyPath;
}

/** RS034 CR370: the Mirrors this app has opened, the most recently used first. */
export async function listKnownMirrors(): Promise<KnownMirror[]> {
  return parseKnownMirrors(await invoke<unknown>("list_known_mirrors"));
}

/** RS034 CR370: take a Mirror out of the list; its home is never touched. */
export async function forgetKnownMirror(homePath: string): Promise<void> {
  await invoke("forget_known_mirror", { homePath });
}

/** RS034 CR437: what deleting a Mirror would move and keep, or why it is refused; nothing is touched. */
export async function previewMirrorDeletion(homePath: string): Promise<MirrorDeletionPreview> {
  return parseMirrorDeletionPreview(await invoke<unknown>("preview_mirror_deletion", { homePath }));
}

/** RS034 CR437: move a Mirror that is not open into ~/Mirror Backups, after every refusal again. */
export async function deleteMirror(homePath: string, typedName: string, takeOutsideFolders: boolean): Promise<MirrorDeletionReceipt> {
  return parseMirrorDeletionReceipt(await invoke<unknown>("delete_mirror", { homePath, typedName, takeOutsideFolders }));
}

/** CV-010.DS-005 slice 5a: migrate exactly `expectedPending` behind a verified backup, mark the home, and bind it. */
export async function adoptMirrorHome(homePath: string, expectedPending: string[]): Promise<RuntimeChannelDiagnostic> {
  return parseRuntimeChannelDiagnostic(await invoke<unknown>("adopt_mirror_home", { homePath, expectedPending }));
}

/** CV-010.DS-005 slice 3a: create a 0.3 home for `userName` in `folder` (or `~/Mirror Homes`) and bind it. */
/** RS034 CR404: `language` is the one the Core seeds the home in (`en` or `pt-BR`; any other seeds English). */
export async function createMirrorHome(userName: string, folder?: string, language?: string, displayName?: string): Promise<RuntimeChannelDiagnostic> {
  // RS034 CR435: `displayName` is what the person typed; the native side tells it to the new Mirror's identity.
  return parseRuntimeChannelDiagnostic(await invoke<unknown>("create_mirror_home", { userName, folder: folder ?? null, language: language ?? null, displayName: displayName ?? null }));
}

export type PiInstallProgress = { phase: "download" | "unpack" | "check"; done: number; total: number };

/**
 * CV-010.DS-005 slice 3b: install the app's own Pi, reporting each step to `onProgress`. Resolves
 * once Pi is installed and resolvable; rejects with a sentence that says what to do.
 */
export async function installPi(onProgress: (step: PiInstallProgress) => void): Promise<void> {
  const unlisten: UnlistenFn = await listen<PiInstallProgress>("pi-install-progress", (event) => onProgress(event.payload));
  try {
    await invoke("install_pi");
  } finally {
    unlisten();
  }
}

/**
 * CR173: install the app's own Claude models (its copy of Claude Code and the provider Pi loads),
 * reporting each step to `onProgress`. Resolves once installed; rejects with a sentence.
 */
export async function installAnthropicProvider(onProgress: (step: PiInstallProgress) => void): Promise<void> {
  const unlisten: UnlistenFn = await listen<PiInstallProgress>("anthropic-install-progress", (event) => onProgress(event.payload));
  try {
    await invoke("install_anthropic_provider");
  } finally {
    unlisten();
  }
}

/**
 * CR275: bring Claude models installed by an earlier version up to this version's pin, or wait for
 * the install already running; reports each step to `onProgress`. Rejects with a sentence.
 */
export async function updateAnthropicProvider(onProgress: (step: PiInstallProgress) => void): Promise<void> {
  const unlisten: UnlistenFn = await listen<PiInstallProgress>("anthropic-install-progress", (event) => onProgress(event.payload));
  try {
    await invoke("update_anthropic_provider");
  } finally {
    unlisten();
  }
}
