/**
 * CV-015.DS-004.TS-1: a persona's journal as the native side answers it, from the desk the Core recorded.
 * A journal that is read but cannot be shown (too large, not text) is said with why, as unreadable.
 */
export type PersonaJournal =
  | { state: "none" }
  | { state: "gone"; desk: string }
  | { state: "missing"; desk: string }
  | { state: "unreadable"; desk: string; reason: string }
  | { state: "ready"; desk: string; text: string; modifiedAt?: number };

const UNAVAILABLE: Record<string, string> = {
  oversized: "it is too large to show",
  invalid_utf8: "it is not text",
  unsupported_type: "it is not text",
  folder: "it is a folder",
};

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

export function parsePersonaJournal(value: unknown): PersonaJournal | undefined {
  if (!isRecord(value)) return undefined;
  const { state, desk } = value;
  if (state === "none") return { state };
  if (typeof desk !== "string" || desk === "") return undefined;
  if (state === "gone") return { state, desk };
  if (state === "missing") return { state, desk };
  if (state === "unreadable") return typeof value.reason === "string" ? { state, desk, reason: value.reason } : undefined;
  if (state !== "read" || !isRecord(value.document)) return undefined;
  const { status, previewKind, content, modifiedAt, reason } = value.document;
  if (status === "unavailable") {
    return { state: "unreadable", desk, reason: (typeof reason === "string" && UNAVAILABLE[reason]) || "it cannot be shown" };
  }
  if (status !== "ready" || (previewKind !== "markdown" && previewKind !== "text") || typeof content !== "string") return undefined;
  return { state: "ready", desk, text: content, ...(typeof modifiedAt === "number" ? { modifiedAt } : {}) };
}

function twoDigits(value: number): string {
  return String(value).padStart(2, "0");
}

function sameDay(left: Date, right: Date): boolean {
  return left.getFullYear() === right.getFullYear() && left.getMonth() === right.getMonth() && left.getDate() === right.getDate();
}

/** `today at 13:20`, `yesterday at 09:05` or `on 2026-11-03 at 18:00`, in local time. */
export function journalChangedLabel(modifiedAt: number, now: Date): string {
  const changed = new Date(modifiedAt);
  const time = `${twoDigits(changed.getHours())}:${twoDigits(changed.getMinutes())}`;
  if (sameDay(changed, now)) return `today at ${time}`;
  const yesterday = new Date(now.getFullYear(), now.getMonth(), now.getDate() - 1);
  if (sameDay(changed, yesterday)) return `yesterday at ${time}`;
  return `on ${changed.getFullYear()}-${twoDigits(changed.getMonth() + 1)}-${twoDigits(changed.getDate())} at ${time}`;
}
