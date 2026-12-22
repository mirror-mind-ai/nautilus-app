import type { CSSProperties } from "react";
import { filterPersonaList, personaListLabel, type PersonaListEntry } from "../domain/personaList";
import type { PersonaImages } from "../domain/personaImages";
import { personaHue, personaLightColour } from "./personaColour";

export type PersonaListReading =
  | { state: "loading"; personas: readonly PersonaListEntry[] }
  | { state: "ready"; personas: readonly PersonaListEntry[] }
  | { state: "error"; personas: readonly PersonaListEntry[]; message: string };

/**
 * CR221: the personas the Mirror keeps. CR367 moved them from a fold under the Journeys to a view of
 * their own beside them, always open, filtered by the sidebar's one search. A click opens the persona
 * screen CR217 built; CR222 added the ＋; CR223, the row's menu with Delete, which CV-015.DS-002 moved from a ⋯ to the context gesture.
 */
export function PersonaSidebarSection({
  reading,
  images,
  openPersonaId,
  query,
  onOpenPersona,
  onRetry,
  onCreatePersona,
  onPersonaMenu,
  notice,
}: {
  reading: PersonaListReading;
  images: PersonaImages;
  openPersonaId?: string | null;
  /** The sidebar's search, as typed. */
  query: string;
  onOpenPersona: (personaId: string) => void;
  onRetry: () => void;
  onCreatePersona: () => void;
  /** The row's context gesture: where it was, and the row to return the focus to. The menu is the app's (`PersonaContextMenu`). */
  onPersonaMenu: (personaId: string, trigger: HTMLElement, x: number, y: number) => void;
  /** CR223: what Nautilus could not remove of its own after a deletion. */
  notice?: string;
}) {
  const shown = filterPersonaList(reading.personas, query);
  return (
    <section className="persona-sidebar-section" aria-label="Personas">
      {/* The tab already names the view and counts it; the tool row is New Journey's twin. */}
      <div className="journey-tree-tools" role="group" aria-label="Persona tools">
        <button className="journey-tree-create persona-sidebar-create" type="button" onClick={onCreatePersona} aria-label="New persona" title="New persona">
          <span aria-hidden="true">＋</span> New persona
        </button>
      </div>
      {notice ? <p className="persona-sidebar-status" role="status">{notice}</p> : null}
      {reading.state === "loading" ? <p className="persona-sidebar-status" role="status">Reading the personas from Mirror…</p> : null}
      {reading.state === "error" ? (
        <p className="persona-sidebar-status" role="alert">
          {reading.message}{" "}
          <button className="persona-sidebar-retry" type="button" onClick={onRetry}>Try again</button>
        </p>
      ) : null}
      {reading.state === "ready" && reading.personas.length === 0 ? (
        <p className="persona-sidebar-status">Mirror keeps no personas yet.</p>
      ) : null}
      {reading.personas.length > 0 && shown.length === 0 ? (
        <p className="persona-sidebar-status">No persona matches “{query.trim()}”.</p>
      ) : null}
      <div className="persona-sidebar-list">
        {shown.map((persona) => (
          <PersonaRow
            key={persona.id}
            persona={persona}
            image={images[persona.id]}
            isOpen={persona.id === openPersonaId}
            onOpen={() => onOpenPersona(persona.id)}
            onMenu={(trigger, x, y) => onPersonaMenu(persona.id, trigger, x, y)}
          />
        ))}
      </div>
    </section>
  );
}

function PersonaRow({
  persona,
  image,
  isOpen,
  onOpen,
  onMenu,
}: {
  persona: PersonaListEntry;
  image: string | undefined;
  isOpen: boolean;
  onOpen: () => void;
  onMenu: (trigger: HTMLElement, x: number, y: number) => void;
}) {
  const colour = { "--persona-hue": personaHue(persona.id), "--persona-light": personaLightColour(persona.id) } as CSSProperties;
  const label = personaListLabel(persona);
  return (
    <div className="persona-sidebar-item">
      <button
        className={`persona-sidebar-row${isOpen ? " is-open" : ""}`}
        type="button"
        style={colour}
        onClick={onOpen}
        onContextMenu={(event) => {
          event.preventDefault();
          event.stopPropagation();
          onMenu(event.currentTarget, event.clientX, event.clientY);
        }}
        onKeyDown={(event) => {
          if (event.key === "ContextMenu" || (event.shiftKey && event.key === "F10")) {
            event.preventDefault();
            event.stopPropagation();
            const rect = event.currentTarget.getBoundingClientRect();
            onMenu(event.currentTarget, rect.left + 24, rect.top + 24);
          }
        }}
        aria-haspopup="menu"
        aria-current={isOpen ? "true" : undefined}
        title={persona.description ?? label}
      >
        <span className={`persona-sidebar-avatar${image ? " has-image" : ""}`} aria-hidden="true">
          {image ? <img src={image} alt="" /> : "◇"}
        </span>
        <span className="persona-sidebar-copy">
          <span className="persona-sidebar-name">{label}</span>
          {persona.description ? <small>{persona.description}</small> : null}
        </span>
      </button>
    </div>
  );
}
