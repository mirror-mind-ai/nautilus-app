import { useEffect, useRef } from "react";

type Props = {
  journeyId: string;
  threadId: string;
  title: string;
  x: number;
  y: number;
  /** The conversation is working or its turn waits for the person: Delete is refused. */
  inMotion: boolean;
  /** Rename and Delete need the conversation's catalog entry; without it they are refused with `unavailableReason`. */
  renameDisabled: boolean;
  unavailableReason?: string;
  returnFocusTo: HTMLElement | null;
  onOpen: (journeyId: string, threadId: string) => void;
  onRename: (journeyId: string, threadId: string) => void;
  onDelete: (journeyId: string, threadId: string) => void;
  onDismiss: () => void;
};

/**
 * CR362: the menu of a conversation line under a Journey's row in the Activity view. Open, Rename and
 * Delete, and no Hide: Hide acts on the sidebar's list and its effect on a line here cannot be predicted.
 * It rides the Journey menu's look so the family reads as one.
 */
export function ActivityConversationContextMenu(props: Props) {
  const menuRef = useRef<HTMLDivElement | null>(null);
  const onDismissRef = useRef(props.onDismiss);
  const returnFocusRef = useRef(props.returnFocusTo);
  onDismissRef.current = props.onDismiss;
  returnFocusRef.current = props.returnFocusTo;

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

  const unavailable = props.renameDisabled ? props.unavailableReason : undefined;
  const deleteTitle = unavailable
    ?? (props.inMotion ? "This conversation is in motion. Delete it when it is idle." : "Delete this conversation and its history, after a confirmation.");

  return (
    <div
      className="journey-item-context-menu conversation-entry-context-menu"
      role="menu"
      ref={menuRef}
      aria-label={`${props.title} options`}
      style={{ left: props.x, top: props.y }}
    >
      <button type="button" role="menuitem" onClick={() => { props.onOpen(props.journeyId, props.threadId); props.onDismiss(); }}>
        Open Conversation
      </button>
      <button
        type="button"
        role="menuitem"
        disabled={props.renameDisabled}
        title={unavailable}
        onClick={() => { props.onDismiss(); props.onRename(props.journeyId, props.threadId); }}
      >
        Rename Conversation…
      </button>
      <div className="context-menu-separator" role="separator" />
      <button
        className="danger-menu-item"
        type="button"
        role="menuitem"
        disabled={props.renameDisabled || props.inMotion}
        title={deleteTitle}
        onClick={() => { props.onDismiss(); props.onDelete(props.journeyId, props.threadId); }}
      >
        Delete Conversation…
      </button>
    </div>
  );
}
