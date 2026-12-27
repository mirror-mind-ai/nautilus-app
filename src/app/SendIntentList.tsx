import { useEffect, useRef, useState, type KeyboardEvent } from "react";
import { movedSendIntentIndex, type SendIntentChoice, type TurnIntent } from "../domain/sendIntentChoice";

type SendIntentListProps = {
  choices: readonly SendIntentChoice[];
  /** Where the cursor opens: the intent of the last turn, when it can still run. */
  initialIndex: number;
  onChoose: (choice: TurnIntent) => void;
  /** Esc or a click outside: nothing is sent and the message stays in the composer. */
  onClose: () => void;
};

// CR433: the list a send opens when the intent is chosen at sending. The arrows move between the
// intents that can run, Enter on one sends the turn with it, and Esc closes the list.
export function SendIntentList({ choices, initialIndex, onChoose, onClose }: SendIntentListProps) {
  const [active, setActive] = useState(initialIndex);
  const listRef = useRef<HTMLDivElement>(null);
  const itemRefs = useRef<(HTMLButtonElement | null)[]>([]);

  useEffect(() => {
    itemRefs.current[active]?.focus();
  }, [active]);

  useEffect(() => {
    const closeOutside = (event: MouseEvent) => {
      if (listRef.current && !listRef.current.contains(event.target as Node)) onClose();
    };
    document.addEventListener("mousedown", closeOutside);
    return () => document.removeEventListener("mousedown", closeOutside);
  }, [onClose]);

  const onKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    if (event.key === "Escape") {
      event.preventDefault();
      event.stopPropagation();
      onClose();
    } else if (event.key === "ArrowDown") {
      event.preventDefault();
      setActive((index) => movedSendIntentIndex(choices, index, 1));
    } else if (event.key === "ArrowUp") {
      event.preventDefault();
      setActive((index) => movedSendIntentIndex(choices, index, -1));
    }
  };

  return (
    <div ref={listRef} className="model-intent-menu send-intent-list" role="menu" aria-label="Send with an intent" onKeyDown={onKeyDown}>
      <p className="send-intent-list-heading">Send with</p>
      {choices.map((choice, index) => (
        <button
          key={choice.intent.id}
          ref={(element) => { itemRefs.current[index] = element; }}
          type="button"
          role="menuitem"
          className={`model-intent-menu-item${index === active ? " selected" : ""}`}
          aria-current={index === active ? "true" : undefined}
          tabIndex={index === active ? 0 : -1}
          disabled={!choice.binding}
          onClick={() => { if (choice.binding) onChoose({ intent: choice.intent, binding: choice.binding }); }}
        >
          <span className="model-intent-menu-label">{choice.intent.label}</span>
          {choice.intent.whenToUse ? <span className="model-intent-use">{choice.intent.whenToUse}</span> : null}
          {choice.binding ? (
            <span className="model-intent-binding">
              {choice.binding.model.provider}/{choice.binding.model.model} · thinking {choice.binding.thinkingLevel}
            </span>
          ) : <span className="model-intent-unavailable">No provider of this intent can run now.</span>}
        </button>
      ))}
    </div>
  );
}
