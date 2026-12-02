/**
 * The two sentences `check_bundled_runtime` answers with (`src-tauri/src/mirror_host_bridge.rs`), word for
 * word. They say the app is incomplete, not that the Mirror home is: a damaged install, or an update whose
 * installer could not write `node.exe` and left the previous version's there.
 *
 * The runtime channel reports them as "invalid", the status of a home that can no longer be opened, and
 * that status leads to the screen that creates a home. For these two the home is as it was, so the person
 * is told to install again and is not offered a new one.
 */
export const RUNTIME_MISSING = "Nautilus is missing its Mirror host runtime. Reinstall the app.";
export const RUNTIME_NODE_STALE = "Nautilus was updated, but its Node runtime is from another version. Close Nautilus and install it again.";

export function installationProblemOf(diagnostic: { status: string; message?: string } | null | undefined): string | undefined {
  if (diagnostic?.status !== "invalid") return undefined;
  return diagnostic.message === RUNTIME_MISSING || diagnostic.message === RUNTIME_NODE_STALE ? diagnostic.message : undefined;
}
