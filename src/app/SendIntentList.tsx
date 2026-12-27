import { useEffect, useRef, useState, type KeyboardEvent } from "react";
import { movedSendBinding, movedSendIntentIndex, type SendIntentChoice, type TurnIntent } from "../domain/sendIntentChoice";

type SendIntentListProps = {
  choices: readonly SendIntentChoice[];
  /** Where the cursor opens: the intent of the last turn, when it can still run. */
  initialIndex: number;
  /** The model each intent opens on, by intent id, as an index into its runnable models. */
  initialBindings?: Record<string, number>;
  /** The model's name as the footer says it: bare where unambiguous, with its provider where not. */
  modelNameOf: (providerModel: string) => string;
  onChoose: (choice: TurnIntent) => void;
  /** Esc or a click outside: nothing is sent and the message stays in the composer. */
  onClose: () => void;
};

// CR433: the list a send opens when the intent is chosen at sending. The arrows move between the
// intents that can run, Enter on one sends the turn with it, and Esc closes the list.
export function SendIntentList({ choices, initialIndex, initialBindings = {}, modelNameOf, onChoose, onClose }: SendIntentListProps) {
  const [active, setActive] = useState(initialIndex);
  // The Navigator, 2026-12-27: an intent with more than one model changes it on its own line.
  const [bindings, setBindings] = useState<Record<string, number>>(initialBindings);
  const bindingOf = (choice: SendIntentChoice) => choice.runnable[bindings[choice.intent.id] ?? 0] ?? choice.binding;
  const moveBinding = (choice: SendIntentChoice, step: 1 | -1) => {
    setBindings((current) => ({ ...current, [choice.intent.id]: movedSendBinding(choice, current[choice.intent.id] ?? 0, step) }));
  };
  const listRef = useRef<HTMLDivElement>(null);
  const itemRefs = useRef<(HTMLButtonElement | null)[]>([]);

  useEffect(() => {
    itemRefs.current[active]?.focus();
  }, [active]);

  useEffect(() => {
    const closeOutside = (event: MouseEvent) => {
      // The send button beside the list is its own toggle, so a press there is not a click outside.
      const anchor = listRef.current?.parentElement ?? listRef.current;
      if (anchor && !anchor.contains(event.target as Node)) onClose();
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
    } else if (event.key === "ArrowRight" || event.key === "ArrowLeft") {
      event.preventDefault();
      if (choices[active]) moveBinding(choices[active], event.key === "ArrowRight" ? 1 : -1);
    }
  };

  return (
    <div ref={listRef} className="model-intent-menu send-intent-list" role="menu" aria-label="Send with an intent" onKeyDown={onKeyDown}>
      {/* The Navigator, 2026-12-27: compact, one line per intent, its name with the model; when to use
          it and the exact binding stay on the pointer. */}
      {choices.map((choice, index) => {
        const binding = bindingOf(choice);
        const position = choice.runnable.indexOf(binding as never);
        const exact = binding ? `${binding.model.provider}/${binding.model.model}` : undefined;
        return (
          <button
            key={choice.intent.id}
            ref={(element) => { itemRefs.current[index] = element; }}
            type="button"
            role="menuitem"
            className={`model-intent-menu-item send-intent-item${index === active ? " selected" : ""}`}
            title={[
              choice.intent.whenToUse,
              binding ? `${exact} · thinking ${binding.thinkingLevel}` : "No provider of this intent can run now.",
              choice.runnable.length > 1 ? "Left and right arrows change the model." : undefined,
            ].filter(Boolean).join(" · ")}
            aria-current={index === active ? "true" : undefined}
            tabIndex={index === active ? 0 : -1}
            disabled={!binding}
            onClick={() => { if (binding) onChoose({ intent: choice.intent, binding }); }}
          >
            <span className="send-intent-name">{choice.intent.label}</span>
            {" "}
            <span className="send-intent-model">
              {exact ? `with ${modelNameOf(exact)}` : "unavailable"}
            </span>
            {choice.runnable.length > 1 ? (
              <>
                {" "}
                <span
                  className="send-intent-models"
                  aria-label={`Model ${position + 1} of ${choice.runnable.length}; press to change`}
                  onClick={(event) => {
                    // Changing the model is not sending: the line's own click must not run.
                    event.preventDefault();
                    event.stopPropagation();
                    setActive(index);
                    moveBinding(choice, 1);
                  }}
                >
                  ‹ {position + 1}/{choice.runnable.length} ›
                </span>
              </>
            ) : null}
          </button>
        );
      })}
    </div>
  );
}
