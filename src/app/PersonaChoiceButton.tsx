import { useEffect, useRef, useState, type KeyboardEvent } from "react";
import { personaChoiceOptions, whoAnswers, type PersonaChoiceOption } from "../domain/personaChoice";
import type { PersonaImages } from "../domain/personaImages";
import type { PersonaListEntry } from "../domain/personaList";
import { PersonaAvatar } from "./PersonaSidebarSection";

/**
 * CV-015.DS-007.US-1: who answers in a Journey's conversation, under the composer (D1). With
 * nothing chosen it is the muted @ (the Navigator, 2026-12-24: the @ that names one message, in place of the ◇) and Mirror chooses; with a persona chosen, a chip with its
 * image or glyph, its name and a × that gives the choice back. A click opens the list (D2).
 */
export function PersonaChoiceButton({
  personas,
  images,
  chosen,
  lastTurn,
  gone,
  disabled,
  nameOf,
  onChoose,
}: {
  personas: readonly PersonaListEntry[];
  images: PersonaImages;
  chosen?: string;
  lastTurn?: string;
  gone?: string;
  disabled?: boolean;
  nameOf: (personaId: string) => string;
  onChoose: (personaId: string | null) => void;
}) {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [activeIndex, setActiveIndex] = useState(0);
  const buttonRef = useRef<HTMLButtonElement | null>(null);
  const rootRef = useRef<HTMLDivElement | null>(null);
  const words = whoAnswers({ ...(chosen ? { chosen } : {}), ...(lastTurn ? { lastTurn } : {}), ...(gone ? { gone } : {}) }, nameOf);
  const options = personaChoiceOptions(personas, { ...(chosen ? { chosen } : {}), ...(lastTurn ? { lastTurn } : {}) }, query);

  useEffect(() => {
    if (!open) return;
    function closeOnOutsidePointer(event: MouseEvent) {
      if (rootRef.current && event.target instanceof Node && !rootRef.current.contains(event.target)) setOpen(false);
    }
    document.addEventListener("mousedown", closeOnOutsidePointer);
    return () => document.removeEventListener("mousedown", closeOnOutsidePointer);
  }, [open]);

  function openList() {
    setQuery("");
    setActiveIndex(0);
    setOpen((current) => !current);
  }

  function close() {
    setOpen(false);
    buttonRef.current?.focus();
  }

  function choose(option: PersonaChoiceOption) {
    onChoose(option.kind === "mirror" ? null : option.personaId);
    close();
  }

  function moveWithKeys(event: KeyboardEvent) {
    if (event.key === "ArrowDown") {
      event.preventDefault();
      setActiveIndex((index) => Math.min(index + 1, options.length - 1));
    } else if (event.key === "ArrowUp") {
      event.preventDefault();
      setActiveIndex((index) => Math.max(index - 1, 0));
    } else if (event.key === "Enter") {
      event.preventDefault();
      const option = options[activeIndex];
      if (option) choose(option);
    } else if (event.key === "Escape") {
      event.preventDefault();
      close();
    }
  }

  return (
    <div className="persona-choice" ref={rootRef}>
      {words.chosen ? (
        <span className="persona-choice-chip">
          <button
            ref={buttonRef}
            className="persona-choice-chip-open"
            type="button"
            onClick={openList}
            disabled={disabled}
            aria-haspopup="listbox"
            aria-expanded={open}
            title={words.title}
          >
            <PersonaAvatar personaId={words.chosen} {...(images[words.chosen] ? { image: images[words.chosen] } : {})} />
            <span>{words.label}</span>
          </button>
          <button className="persona-choice-clear" type="button" onClick={() => onChoose(null)} disabled={disabled} aria-label="Let Mirror choose" title="Let Mirror choose">
            ×
          </button>
        </span>
      ) : (
        <button
          ref={buttonRef}
          className="icon-button persona-choice-button"
          type="button"
          onClick={openList}
          disabled={disabled}
          aria-haspopup="listbox"
          aria-expanded={open}
          aria-label={words.label}
          title={words.title}
        >
          @
        </button>
      )}
      {open ? (
        <PersonaChoiceList
          options={options}
          personas={personas}
          images={images}
          chosen={chosen}
          activeIndex={activeIndex}
          query={query}
          nameOf={nameOf}
          onQuery={(next) => {
            setQuery(next);
            setActiveIndex(0);
          }}
          onActive={setActiveIndex}
          onChoose={choose}
          onKey={moveWithKeys}
        />
      ) : null}
    </div>
  );
}

/** D2: the list the button opens, above it: a search, then the options. */
export function PersonaChoiceList({
  options,
  personas,
  images,
  chosen,
  activeIndex,
  query,
  nameOf,
  onQuery,
  onActive,
  onChoose,
  onKey,
}: {
  options: readonly PersonaChoiceOption[];
  personas: readonly PersonaListEntry[];
  images: PersonaImages;
  chosen: string | undefined;
  activeIndex: number;
  query: string;
  nameOf: (personaId: string) => string;
  onQuery: (query: string) => void;
  onActive: (index: number) => void;
  onChoose: (option: PersonaChoiceOption) => void;
  onKey: (event: KeyboardEvent) => void;
}) {
  const descriptionOf = (personaId: string) => personas.find((entry) => entry.id === personaId)?.description?.split("\n")[0];
  return (
    <div className="persona-choice-list" role="dialog" aria-label="Who answers">
      <input
        className="persona-choice-search"
        type="search"
        value={query}
        placeholder="Search personas"
        aria-label="Search personas"
        autoFocus
        onChange={(event) => onQuery(event.target.value)}
        onKeyDown={onKey}
      />
      <div role="listbox" aria-label="Who answers">
        {options.map((option, index) => {
          const selected = option.kind === "mirror" ? !chosen : option.kind === "persona" && option.personaId === chosen;
          const key = option.kind === "mirror" ? "mirror" : `${option.kind}-${option.personaId}`;
          const description = option.kind === "persona" ? descriptionOf(option.personaId) : option.kind === "keep" ? "Answered the last turn" : undefined;
          return (
            <div
              key={key}
              role="option"
              aria-selected={selected}
              className={`persona-choice-option${index === activeIndex ? " active" : ""}`}
              onMouseEnter={() => onActive(index)}
              onMouseDown={(event) => event.preventDefault()}
              onClick={() => onChoose(option)}
            >
              {option.kind === "mirror"
                ? <span className="persona-choice-mirror" aria-hidden="true">◌</span>
                : <PersonaAvatar personaId={option.personaId} {...(images[option.personaId] ? { image: images[option.personaId] } : {})} />}
              <span className="persona-choice-text">
                <b>{option.kind === "mirror" ? "Mirror chooses" : option.kind === "keep" ? `Keep ${nameOf(option.personaId)}` : nameOf(option.personaId)}</b>
                {description ? <small>{description}</small> : null}
              </span>
              <span className="persona-choice-check" aria-hidden="true">{selected ? "✓" : ""}</span>
            </div>
          );
        })}
      </div>
    </div>
  );
}
