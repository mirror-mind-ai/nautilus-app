import type { PersonaImages } from "../domain/personaImages";
import { personaListLabel, type PersonaListEntry } from "../domain/personaList";
import { PersonaAvatar } from "./PersonaSidebarSection";

/**
 * CV-015.DS-007.US-2 (D4): the list an @ opens over the composer, the same personas the button's
 * list offers, narrowed by what follows the @. Focus stays in the composer: the textarea hands it
 * the arrows, Enter, Tab and Escape while it is open.
 */
export function PersonaMentionList({
  options,
  images,
  activeIndex,
  onActive,
  onChoose,
}: {
  options: readonly PersonaListEntry[];
  images: PersonaImages;
  activeIndex: number;
  onActive: (index: number) => void;
  onChoose: (personaId: string) => void;
}) {
  return (
    <div className="persona-choice-list persona-mention-list" role="listbox" aria-label="Name a persona for this message">
      {options.length === 0 ? <p className="persona-mention-empty">No persona by that name</p> : null}
      {options.map((entry, index) => (
        <div
          key={entry.id}
          role="option"
          aria-selected={index === activeIndex}
          className={`persona-choice-option${index === activeIndex ? " active" : ""}`}
          onMouseEnter={() => onActive(index)}
          onMouseDown={(event) => event.preventDefault()}
          onClick={() => onChoose(entry.id)}
        >
          <PersonaAvatar personaId={entry.id} {...(images[entry.id] ? { image: images[entry.id] } : {})} />
          <span className="persona-choice-text">
            <b>{personaListLabel(entry)}</b>
            <small>@{entry.id}</small>
          </span>
          <span className="persona-choice-check" aria-hidden="true" />
        </div>
      ))}
    </div>
  );
}

/**
 * The persona the draft's @ names, said above the composer (the Navigator, 2026-12-23): the
 * textarea cannot draw a token in place of `@coach`, so this line is the @'s visible mark.
 */
export function PersonaMentionLine({ personaId, name, image }: { personaId: string; name: string; image?: string }) {
  return (
    <p className="composer-mention-line" role="status">
      <PersonaAvatar personaId={personaId} {...(image ? { image } : {})} />
      <span>{name} answers this message</span>
    </p>
  );
}
