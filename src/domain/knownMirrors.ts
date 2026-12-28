/**
 * RS034 CR370: a Mirror this app has opened, as the native list answers it (`known_mirrors.rs`): where
 * its home is, the name shown (the home's folder name), when it was last used, whether it is the one
 * open now and whether its home is still there to be opened.
 */
export type KnownMirror = {
  homePath: string;
  name: string;
  lastUsedAt: string;
  open: boolean;
  available: boolean;
};

/** The entries that can be read; an answer that is not a list reads as an empty one. */
export function parseKnownMirrors(value: unknown): KnownMirror[] {
  if (!Array.isArray(value)) return [];
  return value.flatMap((entry): KnownMirror[] => {
    if (!entry || typeof entry !== "object") return [];
    const { homePath, name, lastUsedAt, open, available } = entry as Record<string, unknown>;
    if (typeof homePath !== "string" || typeof name !== "string" || typeof lastUsedAt !== "string") return [];
    if (typeof open !== "boolean" || typeof available !== "boolean") return [];
    return [{ homePath, name, lastUsedAt, open, available }];
  });
}
