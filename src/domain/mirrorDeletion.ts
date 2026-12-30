/**
 * RS034 CR437: deleting a Mirror home on purpose, as the native side answers it (`mirror_deletion.rs`).
 * The Mirror is moved whole into `~/Mirror Backups/<name>-<date>/`, never erased; the native side
 * refuses again and moves, and the screen only shows the preview and asks for the name.
 */

/** A folder outside the home the Mirror names; `problem` says why it stays, when it must. */
export type MirrorOutsideFolder = { path: string; problem: string | null };

export type MirrorDeletionPreview = {
  /** The name the person types to confirm: the home's folder name. */
  name: string;
  /** Why it is refused; with one, nothing else is planned. */
  refusal: string | null;
  backup: string | null;
  /** What the app keeps for the home on this computer, when it keeps anything. */
  appState: string | null;
  outside: MirrorOutsideFolder[];
};

export type MirrorDeletionReceipt = {
  backup: string;
  moved: { from: string; to: string }[];
  kept: MirrorOutsideFolder[];
  listProblem: string | null;
};

const UNREADABLE = "Nautilus could not read what deleting this Mirror would do.";

const stringOrNull = (value: unknown): value is string | null => value === null || typeof value === "string";

function folders(value: unknown): MirrorOutsideFolder[] | undefined {
  if (!Array.isArray(value)) return undefined;
  const read = value.map((entry) => {
    const { path, problem } = (entry ?? {}) as Record<string, unknown>;
    return typeof path === "string" && stringOrNull(problem) ? { path, problem } : undefined;
  });
  return read.every(Boolean) ? (read as MirrorOutsideFolder[]) : undefined;
}

export function parseMirrorDeletionPreview(value: unknown): MirrorDeletionPreview {
  const { name, refusal, backup, appState, outside } = (value ?? {}) as Record<string, unknown>;
  const read = folders(outside);
  if (typeof name !== "string" || !stringOrNull(refusal) || !stringOrNull(backup) || !stringOrNull(appState) || !read) throw new Error(UNREADABLE);
  return { name, refusal, backup, appState, outside: read };
}

export function parseMirrorDeletionReceipt(value: unknown): MirrorDeletionReceipt {
  const { backup, moved, kept, listProblem } = (value ?? {}) as Record<string, unknown>;
  const keptFolders = folders(kept);
  const moves = Array.isArray(moved)
    ? moved.flatMap((entry) => {
        const { from, to } = (entry ?? {}) as Record<string, unknown>;
        return typeof from === "string" && typeof to === "string" ? [{ from, to }] : [];
      })
    : undefined;
  if (typeof backup !== "string" || !moves || !keptFolders || !stringOrNull(listProblem ?? null)) throw new Error("Nautilus could not read what was moved.");
  return { backup, moved: moves, kept: keptFolders, listProblem: (listProblem as string | null | undefined) ?? null };
}

/** The native side compares the same way: the Mirror's own name, spaces around it aside. */
export function mirrorNameMatches(typed: string, name: string): boolean {
  return typed.trim() === name;
}

/** The line Settings shows once the Mirror is in its backup. */
export function mirrorDeletionDoneLine(name: string, receipt: MirrorDeletionReceipt): string {
  const lines = [`${name} was moved into ${receipt.backup}.`];
  if (receipt.kept.length > 0) lines.push(`These stayed where they were: ${receipt.kept.map((folder) => folder.path).join(", ")}.`);
  if (receipt.listProblem) lines.push(`The list could not be updated: ${receipt.listProblem}`);
  return lines.join(" ");
}
