import type { CSSProperties, ReactNode } from "react";
import { filterPersonaList, personaListLabel, type PersonaListEntry, type PersonaListSort } from "../domain/personaList";
import { JOURNEY_TOOL_LABELS, JourneyToolIcon } from "./JourneyToolIcon";
import type { PersonaImages } from "../domain/personaImages";
import { personaHue, personaLightColour } from "./personaColour";
import { JourneyAgentStatusIndicator } from "./JourneyAgentStatusIndicator";
import { journeyAgentStatusLabel } from "./journeyAgentStatus";
import type { JourneyActivityStatus } from "../domain/journeyActivity";

/**
 * CV-015.DS-006: a persona's mark wherever the sidebar draws it beside a Journey's (Activity, the collapsed rail):
 * its image, or its glyph, in its own colour, as its row in the Personas tab shows it.
 */
export function PersonaAvatar({ personaId, image, className }: { personaId: string; image?: string; className?: string }) {
  const colour = { "--persona-hue": personaHue(personaId), "--persona-light": personaLightColour(personaId) } as CSSProperties;
  return (
    <span className={`persona-sidebar-avatar${image ? " has-image" : ""}${className ? ` ${className}` : ""}`} style={colour} aria-hidden="true">
      {image ? <img src={image} alt="" /> : "◇"}
    </span>
  );
}

/** CV-015.DS-006.US-2: a persona's state as Activity derives it: its status, and whether it is in one of its other conversations. */
export type PersonaSidebarState = { status: JourneyActivityStatus; inside?: boolean };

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
  expandedPersonaIds,
  onToggleConversations,
  renderConversations,
  canHaveConversations,
  stateOf,
  sort,
  onChooseSort,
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
  /** CV-015.DS-005.US-1: the personas whose conversations are shown under their row, as a Journey's are. */
  expandedPersonaIds?: ReadonlySet<string>;
  onToggleConversations?: (personaId: string) => void;
  renderConversations?: (personaId: string, personaName: string) => ReactNode;
  /** CV-015.DS-005: false for a persona whose desk is not set up, whose disclosure then stays shut and disabled. */
  canHaveConversations?: (personaId: string) => boolean;
  /** CV-015.DS-006.US-2: the persona's state, from the rows Activity reads; at rest when unknown. */
  stateOf?: (personaId: string) => PersonaSidebarState | undefined;
  /** CR421: the order the rows come in (the reading is already in it), and the choice of another. */
  sort?: PersonaListSort;
  onChooseSort?: (sort: PersonaListSort) => void;
}) {
  const shown = filterPersonaList(reading.personas, query);
  return (
    <section className="persona-sidebar-section" aria-label="Personas">
      {/* The tab already names the view and counts it; the tool row is New Journey's twin. */}
      <div className="journey-tree-tools" role="group" aria-label="Persona tools">
        <button className="journey-tree-create persona-sidebar-create" type="button" onClick={onCreatePersona} aria-label="New persona" title="New persona">
          <span aria-hidden="true">＋</span> New persona
        </button>
        {sort && onChooseSort ? (
          <div className="journey-tool-switch" role="group" aria-label="Order the list by">
            {(["recent", "name"] as const).map((choice) => (
              <button
                key={choice}
                type="button"
                aria-pressed={sort === choice}
                aria-label={JOURNEY_TOOL_LABELS[choice]}
                title={JOURNEY_TOOL_LABELS[choice]}
                onClick={() => onChooseSort(choice)}
              >
                <JourneyToolIcon name={choice} />
              </button>
            ))}
          </div>
        ) : null}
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
            state={stateOf?.(persona.id)}
            {...(onToggleConversations ? {
              conversations: {
                available: canHaveConversations?.(persona.id) ?? true,
                expanded: expandedPersonaIds?.has(persona.id) === true,
                onToggle: () => onToggleConversations(persona.id),
                render: () => renderConversations?.(persona.id, personaListLabel(persona)) ?? null,
              },
            } : {})}
          />
        ))}
      </div>
    </section>
  );
}

/**
 * CV-015.DS-006.US-3 (D7): the collapsed sidebar on the Personas tab, a rail of the personas as the other tabs keep
 * one of the Journeys: one tile per persona in the tab's order, its mark and its state, opening the persona on a
 * click and its menu on the context gesture. It follows the sidebar's search, as the Journeys' rail does.
 */
export function PersonaRail({
  reading,
  images,
  openPersonaId,
  query,
  stateOf,
  orderOf,
  onOpenPersona,
  onPersonaMenu,
}: {
  reading: PersonaListReading;
  images: PersonaImages;
  openPersonaId?: string | null;
  query: string;
  stateOf?: (personaId: string) => PersonaSidebarState | undefined;
  /** CR432: where the tile sits in the one column it shares with the Journeys' tiles; without it the rail is its own block. */
  orderOf?: (personaId: string) => number;
  onOpenPersona: (personaId: string) => void;
  onPersonaMenu: (personaId: string, trigger: HTMLElement, x: number, y: number) => void;
}) {
  const personas = filterPersonaList(reading.personas, query);
  if (personas.length === 0) return null;
  return (
    <div className={`persona-rail${orderOf ? " is-inline" : ""}`} aria-label="Personas">
      {personas.map((persona) => {
        const label = personaListLabel(persona);
        const state = stateOf?.(persona.id);
        const status = state?.status ?? "idle";
        const name = status === "idle" ? label : `${label}, ${journeyAgentStatusLabel(status)}`;
        const isOpen = persona.id === openPersonaId;
        const image = images[persona.id];
        return (
          <button
            key={persona.id}
            className={`persona-rail-tile${isOpen ? " is-open" : ""}`}
            type="button"
            data-persona-id={persona.id}
            aria-haspopup="menu"
            aria-current={isOpen ? "true" : undefined}
            aria-label={name}
            title={name}
            {...(orderOf ? { style: { order: orderOf(persona.id) } } : {})}
            onClick={() => onOpenPersona(persona.id)}
            onContextMenu={(event) => {
              event.preventDefault();
              event.stopPropagation();
              onPersonaMenu(persona.id, event.currentTarget, event.clientX, event.clientY);
            }}
            onKeyDown={(event) => {
              if (event.key === "ContextMenu" || (event.shiftKey && event.key === "F10")) {
                event.preventDefault();
                event.stopPropagation();
                const rect = event.currentTarget.getBoundingClientRect();
                onPersonaMenu(persona.id, event.currentTarget, rect.left + 24, rect.top + 24);
              }
            }}
          >
            <PersonaAvatar personaId={persona.id} {...(image ? { image } : {})} />
            <JourneyAgentStatusIndicator
              journeyName={label}
              status={status}
              placement="sidebar"
              locus={state?.inside ? "inside" : undefined}
              quietEnd={state?.inside === true}
            />
          </button>
        );
      })}
    </div>
  );
}

function PersonaRow({
  persona,
  image,
  isOpen,
  onOpen,
  onMenu,
  conversations,
  state,
}: {
  persona: PersonaListEntry;
  image: string | undefined;
  isOpen: boolean;
  onOpen: () => void;
  onMenu: (trigger: HTMLElement, x: number, y: number) => void;
  conversations?: { available: boolean; expanded: boolean; onToggle: () => void; render: () => ReactNode };
  state?: PersonaSidebarState | undefined;
}) {
  const colour = { "--persona-hue": personaHue(persona.id), "--persona-light": personaLightColour(persona.id) } as CSSProperties;
  const label = personaListLabel(persona);
  return (
    <div className={`persona-sidebar-item${conversations ? " has-conversations" : ""}`}>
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
      {/* CV-015.DS-005: the Journey's own state mark. CV-015.DS-006.US-2: it follows the persona's turn, drawn as its
          Activity row draws it, the end of a turn in another conversation as the quiet ring. */}
      <JourneyAgentStatusIndicator
        journeyName={label}
        status={state?.status ?? "idle"}
        placement="sidebar"
        locus={state?.inside ? "inside" : undefined}
        quietEnd={state?.inside === true}
      />
      {/* CV-015.DS-005.US-1: the persona's own conversations, opened as a Journey's row opens its own. */}
      {conversations ? (
        <button
          className="journey-conversation-toggle persona-conversation-toggle"
          type="button"
          onClick={(event) => {
            event.stopPropagation();
            conversations.onToggle();
          }}
          disabled={!conversations.available}
          aria-label={`${conversations.expanded ? "Hide" : "Show"} ${label}'s conversations`}
          aria-expanded={conversations.expanded}
          title={conversations.available
            ? `${conversations.expanded ? "Hide" : "Show"} ${label}'s conversations`
            : `Set up ${label}'s desk to give it more conversations.`}
        >
          <span aria-hidden="true">{conversations.expanded ? "⌃" : "⌄"}</span>
        </button>
      ) : null}
      {conversations?.available && conversations.expanded ? <div className="persona-sidebar-conversations">{conversations.render()}</div> : null}
    </div>
  );
}
