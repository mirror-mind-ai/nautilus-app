import type { DocumentationNode } from "./journeyDocumentation";

// CR321: what the Agentic Field offers to do with an item of its tree. The menu draws what this
// says, so that the entries, their order and the reason one is refused are decided, and tested,
// apart from the component.

export type ArtifactMenuEntry = {
  id: "open" | "compose" | "reveal";
  label: string;
  /** Present when the entry cannot be used now; the menu shows it disabled with this as its title. */
  disabledReason?: string;
};

/** The folder a workspace path lives in; the Journey's root, the empty path, for one at the top. */
export function parentFolderPath(relativePath: string): string {
  const components = relativePath.split("/");
  return components.slice(0, -1).join("/");
}

/**
 * A folder is opened or revealed; a file can also be taken to the Composer. The Composer attaches
 * files and refuses a directory, so a folder is not offered it rather than offered and refused.
 */
export function artifactMenuEntries(node: DocumentationNode, composerRefusal: string | undefined): ArtifactMenuEntry[] {
  const reveal: ArtifactMenuEntry = { id: "reveal", label: node.kind === "folder" ? "Reveal Folder..." : "Reveal File..." };
  if (node.kind === "folder") return [{ id: "open", label: "Open" }, reveal];
  return [
    { id: "open", label: "Open" },
    { id: "compose", label: "Take to the Composer", ...(composerRefusal ? { disabledReason: composerRefusal } : {}) },
    reveal,
  ];
}

/** The reasons the Composer would not take a file now, the ones it already refuses a dropped file for. */
export function composerRefusalFor(state: { threadReady: boolean; busy: boolean; reloading: boolean }): string | undefined {
  if (!state.threadReady) return "The conversation is not ready.";
  if (state.busy) return "A turn is running.";
  if (state.reloading) return "The Journey is reloading.";
  return undefined;
}
