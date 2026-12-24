import { useEffect, useRef } from "react";

type Props = {
  personaId: string;
  label: string;
  x: number;
  y: number;
  returnFocusTo: HTMLElement | null;
  onOpen: (personaId: string) => void;
  /** CV-015.DS-004.US-3: the persona's form, as Edit Journey… opens a Journey's. */
  onEdit: (personaId: string) => void;
  onSetUpDeskAgain: (personaId: string) => void;
  onDelete: (personaId: string) => void;
  onDismiss: () => void;
};

/**
 * The menu of a persona's row in the Personas tab, opened by the row's context gesture and floating where
 * the gesture was, as a Journey's and a conversation line's do (CR223 first drew it inline under the row,
 * which pushed the list; CV-015.DS-002 moved it, on the Navigator's word, 2026-12-22). It closes on a press
 * outside it and on Escape, which returns the focus to the row.
 */
export function PersonaContextMenu({ personaId, label, x, y, returnFocusTo, onOpen, onEdit, onSetUpDeskAgain, onDelete, onDismiss }: Props) {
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

  return (
    <div className="journey-item-context-menu persona-context-menu" role="menu" ref={menuRef} aria-label={`${label} options`} style={{ left: x, top: y }}>
      <button type="button" role="menuitem" onClick={() => { onDismiss(); onOpen(personaId); }}>Open</button>
      <button type="button" role="menuitem" onClick={() => { onDismiss(); onEdit(personaId); }}>Edit…</button>
      <button type="button" role="menuitem" onClick={() => { onDismiss(); onSetUpDeskAgain(personaId); }}>Set up desk again</button>
      <div className="context-menu-separator" role="separator" />
      <button type="button" role="menuitem" className="danger-menu-item" onClick={() => { onDismiss(); onDelete(personaId); }}>Delete persona…</button>
    </div>
  );
}
