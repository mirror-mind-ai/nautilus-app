import { useEffect, useState, type CSSProperties } from "react";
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
 * screen CR217 built; CR222 added the ＋; CR223, the row's ⋯ with Delete.
 */
export function PersonaSidebarSection({
  reading,
  images,
  openPersonaId,
  query,
  onOpenPersona,
  onRetry,
  onCreatePersona,
  onDeletePersona,
  onSetUpDeskAgain,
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
  onDeletePersona: (personaId: string) => void;
  /** CV-015.DS-002.US-2: bring the persona's desk up to date and place the setup message. */
  onSetUpDeskAgain: (personaId: string) => void;
  /** CR223: what Nautilus could not remove of its own after a deletion. */
  notice?: string;
}) {
  const [menuFor, setMenuFor] = useState<string | null>(null);
  // CR223: a press anywhere but the open menu's row closes it. WebKit does not focus a pressed
  // button, so a blur would not tell.
  useEffect(() => {
    if (menuFor === null) return undefined;
    const close = (event: MouseEvent) => {
      if (!(event.target instanceof Element && event.target.closest(".persona-sidebar-item.has-menu"))) setMenuFor(null);
    };
    document.addEventListener("mousedown", close);
    return () => document.removeEventListener("mousedown", close);
  }, [menuFor]);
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
            menuOpen={menuFor === persona.id}
            onOpen={() => onOpenPersona(persona.id)}
            onMenu={() => setMenuFor((current) => (current === persona.id ? null : persona.id))}
            onSetUpDeskAgain={() => {
              setMenuFor(null);
              onSetUpDeskAgain(persona.id);
            }}
            onDelete={() => {
              setMenuFor(null);
              onDeletePersona(persona.id);
            }}
            onDismissMenu={() => setMenuFor(null)}
          />
        ))}
      </div>
    </section>
  );
}

/** CR223: the row's ⋯, a menu of what can be done to the persona. */
export function PersonaRowMenu({ label, onOpen, onSetUpDeskAgain, onDelete, onDismiss }: { label: string; onOpen: () => void; onSetUpDeskAgain: () => void; onDelete: () => void; onDismiss: () => void }) {
  return (
    <div
      className="journey-item-context-menu persona-sidebar-menu"
      role="menu"
      aria-label={label}
      onKeyDown={(event) => {
        if (event.key === "Escape") onDismiss();
      }}
    >
      <button type="button" role="menuitem" onClick={onOpen}>Open</button>
      <button type="button" role="menuitem" onClick={onSetUpDeskAgain}>Set up desk again</button>
      <button type="button" role="menuitem" className="danger-menu-item" onClick={onDelete}>Delete persona…</button>
    </div>
  );
}

function PersonaRow({
  persona,
  image,
  isOpen,
  menuOpen,
  onOpen,
  onMenu,
  onSetUpDeskAgain,
  onDelete,
  onDismissMenu,
}: {
  persona: PersonaListEntry;
  image: string | undefined;
  isOpen: boolean;
  menuOpen: boolean;
  onOpen: () => void;
  onMenu: () => void;
  onSetUpDeskAgain: () => void;
  onDelete: () => void;
  onDismissMenu: () => void;
}) {
  const colour = { "--persona-hue": personaHue(persona.id), "--persona-light": personaLightColour(persona.id) } as CSSProperties;
  const label = personaListLabel(persona);
  return (
    <div className={`persona-sidebar-item${menuOpen ? " has-menu" : ""}`}>
      <button
        className={`persona-sidebar-row${isOpen ? " is-open" : ""}`}
        type="button"
        style={colour}
        onClick={onOpen}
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
      <button
        className="persona-sidebar-more"
        type="button"
        onClick={onMenu}
        aria-label={`More for ${label}`}
        aria-haspopup="menu"
        aria-expanded={menuOpen}
        title="More"
      >⋯</button>
      {menuOpen ? (
        <PersonaRowMenu
          label={label}
          onOpen={() => {
            onDismissMenu();
            onOpen();
          }}
          onSetUpDeskAgain={onSetUpDeskAgain}
          onDelete={onDelete}
          onDismiss={onDismissMenu}
        />
      ) : null}
    </div>
  );
}
