import { useEffect, useRef } from "react";
import type { DocumentationNode } from "../domain/journeyDocumentation";
import { artifactMenuEntries, type ArtifactMenuEntry } from "../domain/fieldFileActions";

type ArtifactContextMenuProps = {
  node: DocumentationNode;
  x: number;
  y: number;
  returnFocusTo: HTMLElement | null;
  /** Why the Composer cannot take a file now, when it cannot; the entry is then shown disabled. */
  composerRefusal?: string;
  /** Why the path cannot be copied, when it cannot; the entry is then shown disabled. */
  pathRefusal?: string;
  onOpen: (node: DocumentationNode) => void;
  onTakeToComposer: (node: DocumentationNode) => void;
  onCopyPath: (node: DocumentationNode) => void;
  onReveal: (node: DocumentationNode) => void;
  onDismiss: () => void;
};

export function ArtifactContextMenu({
  node,
  x,
  y,
  returnFocusTo,
  composerRefusal,
  pathRefusal,
  onOpen,
  onTakeToComposer,
  onCopyPath,
  onReveal,
  onDismiss,
}: ArtifactContextMenuProps) {
  const menuRef = useRef<HTMLDivElement | null>(null);
  const onDismissRef = useRef(onDismiss);
  const returnFocusRef = useRef(returnFocusTo);
  onDismissRef.current = onDismiss;
  returnFocusRef.current = returnFocusTo;

  useEffect(() => {
    const focusTimer = window.setTimeout(() => {
      menuRef.current?.querySelector<HTMLButtonElement>('[role="menuitem"]:not(:disabled)')?.focus();
    }, 0);

    function closeOnOutsidePointer(event: MouseEvent) {
      if (!menuRef.current?.contains(event.target as Node)) onDismissRef.current();
    }

    function closeWithKeyboard(event: KeyboardEvent) {
      if (event.key === "Escape") {
        onDismissRef.current();
        returnFocusRef.current?.focus();
      }
    }

    document.addEventListener("mousedown", closeOnOutsidePointer);
    document.addEventListener("keydown", closeWithKeyboard);
    return () => {
      window.clearTimeout(focusTimer);
      document.removeEventListener("mousedown", closeOnOutsidePointer);
      document.removeEventListener("keydown", closeWithKeyboard);
    };
  }, []);

  const actions: Record<ArtifactMenuEntry["id"], (target: DocumentationNode) => void> = {
    open: onOpen,
    compose: onTakeToComposer,
    copyPath: onCopyPath,
    reveal: onReveal,
  };

  function choose(entry: ArtifactMenuEntry) {
    actions[entry.id](node);
    returnFocusRef.current?.focus();
  }

  return (
    <div
      className="artifact-context-menu"
      role="menu"
      ref={menuRef}
      aria-label={`${node.name} options`}
      style={{ left: x, top: y }}
    >
      {artifactMenuEntries(node, composerRefusal, pathRefusal).map((entry) => (
        <button
          key={entry.id}
          type="button"
          role="menuitem"
          disabled={entry.disabledReason !== undefined}
          title={entry.disabledReason}
          onClick={() => choose(entry)}
        >
          {entry.label}
        </button>
      ))}
    </div>
  );
}
