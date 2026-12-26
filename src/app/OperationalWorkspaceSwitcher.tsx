import { useEffect, useRef, useState, type KeyboardEvent } from "react";
import { isOperationalSurfaceShown } from "./journeySurfaceAvailability";
import { DEFAULT_APP_CHAMBERS, type AppChambers } from "../domain/appChambers";
import { isPersonaSurface, isPersonaSurfaceShown, personaSurfaceLabel } from "../domain/personaPlace";

export type OperationalSurface = "chat" | "briefing" | "artifacts" | "canvas" | "deskCanvas" | "memory" | "ariad";

type OperationalWorkspaceSwitcherProps = {
  value: OperationalSurface;
  onChange: (surface: OperationalSurface) => void;
  disabled?: boolean;
  /** CR393: which chambers and views the person has on. */
  chambers?: Readonly<AppChambers>;
  /** CR395: the compact layout keeps three tabs in the row and puts the rest behind More. */
  compact?: boolean;
  /**
   * CV-015.DS-004: whose place the views are of. A persona's shows the same positions, named for a Role
   * (Desk, Journal), and has no Ariad.
   */
  place?: OperationalPlace;
  /** RS045.CR419: whether the persona's desk keeps a canvas, which shows its Canvas; a Journey's place ignores it. */
  deskCanvas?: boolean;
};

export type OperationalPlace = "journey" | "persona";

const operationalSurfaces = [
  { id: "chat", label: "Conversation", icon: "◌", iconName: "conversation" },
  // CR105: the surface stopped being a list of artifacts and became a partial view of what
  // effectively entered the agent's context. The id stays `artifacts` because it is persisted
  // selection state, not a label. Field and territory went back to the Nautilus method.
  // CV-012.DS-001: named the Agentic Field, the Nautilus framework's name for it (Navigator,
  // 2026-11-04 as "Agent Field", corrected to "Agentic Field" 2026-11-16). CR395: the row carries
  // the short names (Field, Canvas, Memory, Briefing); Settings keeps the long ones.
  { id: "artifacts", label: "Field", icon: "▱", iconName: "artifacts" },
  // CR112: the drawing the Journey's agent keeps, hosted rather than computed, and deliberately
  // not named by genre. Context Map answers what entered this Conversation; Agent’s Canvas shows
  // whatever the Journey decided deserves to be drawn.
  { id: "canvas", label: "Canvas", icon: "▤", iconName: "canvas" },
  // RS045.CR419: a persona's desk's own Canvas, its projects in progress. Never a view of a Journey.
  { id: "deskCanvas", label: "Canvas", icon: "▤", iconName: "canvas" },
  // CR394 (RS040): what Mirror kept from the Journey, moved out of the ⋯ menu to sit with the Field
  // and the Canvas. It is Mirror's data, not an extension, so it has no switch.
  { id: "memory", label: "Memory", icon: "◇", iconName: "memory" },
  // CR401 (RS040): the Journey's briefing. It is Mirror's identity layer for the Journey, the text
  // the agent reads every turn, so it is not an extension and has no switch. CR395: last in the row,
  // where the Navigator placed it after the views worked with every day.
  { id: "briefing", label: "Briefing", icon: "◈", iconName: "briefing" },
  { id: "ariad", label: "Ariad", icon: "△", iconName: "ariad" },
] as const satisfies readonly {
  id: OperationalSurface;
  label: string;
  icon: string;
  iconName: string;
}[];

// CR395 (RS040): how many tabs the compact layout keeps in the row before the rest go behind More.
const COMPACT_ROW_TABS = 3;

function surfacesOf(place: OperationalPlace, chambers: Readonly<AppChambers>, deskCanvas = false) {
  if (place === "journey") return operationalSurfaces.filter(({ id }) => isOperationalSurfaceShown(id, chambers));
  return operationalSurfaces.flatMap((surface) => isPersonaSurface(surface.id) && isPersonaSurfaceShown(surface.id, chambers, deskCanvas)
    ? [{ ...surface, label: personaSurfaceLabel(surface.id) }]
    : []);
}

export function splitOperationalRow(chambers: Readonly<AppChambers>, compact: boolean, place: OperationalPlace = "journey", deskCanvas = false) {
  const shown = surfacesOf(place, chambers, deskCanvas);
  if (!compact) return { row: shown, more: [] as typeof shown };
  return { row: shown.slice(0, COMPACT_ROW_TABS), more: shown.slice(COMPACT_ROW_TABS) };
}

export function OperationalWorkspaceSwitcher({
  value,
  onChange,
  disabled = false,
  chambers = DEFAULT_APP_CHAMBERS,
  compact = false,
  place = "journey",
  deskCanvas = false,
}: OperationalWorkspaceSwitcherProps) {
  const [moreOpen, setMoreOpen] = useState(false);
  const moreRef = useRef<HTMLDivElement>(null);
  const moreButtonRef = useRef<HTMLButtonElement>(null);
  useEffect(() => {
    if (!moreOpen) return;
    function closeOnOutsidePointer(event: MouseEvent) {
      if (!moreRef.current?.contains(event.target as Node)) setMoreOpen(false);
    }
    document.addEventListener("mousedown", closeOnOutsidePointer);
    // The menu opens with the current view, or its first, under the keyboard.
    const items = [...(moreRef.current?.querySelectorAll<HTMLButtonElement>('[role="menuitemradio"]') ?? [])];
    (items.find((item) => item.getAttribute("aria-checked") === "true") ?? items[0])?.focus();
    return () => document.removeEventListener("mousedown", closeOnOutsidePointer);
  }, [moreOpen]);
  const shown = surfacesOf(place, chambers, deskCanvas);
  // CV-012.DS-001: a switcher with one tab offers no choice, so it is not drawn.
  if (shown.length <= 1) return null;
  const selectedValue = shown.some(({ id }) => id === value) ? value : "chat";
  const { row, more } = splitOperationalRow(chambers, compact, place, deskCanvas);
  // While a view behind More is open, More takes its name: the views carry no title of their own.
  const openBehindMore = more.find(({ id }) => id === selectedValue);
  const walkMenu = (event: KeyboardEvent<HTMLDivElement>) => {
    if (event.key === "Escape") {
      setMoreOpen(false);
      moreButtonRef.current?.focus();
      return;
    }
    if (event.key !== "ArrowDown" && event.key !== "ArrowUp") return;
    event.preventDefault();
    const items = [...event.currentTarget.querySelectorAll<HTMLButtonElement>('[role="menuitemradio"]')];
    const at = items.indexOf(document.activeElement as HTMLButtonElement);
    const step = event.key === "ArrowDown" ? 1 : -1;
    items[(at + step + items.length) % items.length]?.focus();
  };
  return (
    <>
      <div className="operational-workspace-switcher" role="tablist" aria-label="Operational workspace">
        {row.map((surface) => {
          const selected = surface.id === selectedValue;
          return (
            <button
              key={surface.id}
              className={`operational-workspace-option ${selected ? "selected" : ""}`}
              type="button"
              role="tab"
              aria-selected={selected}
              aria-disabled={disabled}
              aria-controls={`operational-${surface.id}-panel`}
              disabled={disabled}
              tabIndex={selected ? 0 : -1}
              onClick={() => onChange(surface.id)}
            >
              <span
                className="selector-option-icon"
                data-icon={surface.iconName}
                aria-hidden="true"
              >
                {surface.icon}
              </span>
              <span>{surface.label}</span>
            </button>
          );
        })}
      </div>
      {more.length > 0 ? (
        // CR395: named More in words, because the header already carries the conversation's ⋯ menu.
        <div className="operational-more-wrap" ref={moreRef} onKeyDown={walkMenu}>
          <button
            ref={moreButtonRef}
            className={`operational-workspace-option operational-workspace-more${openBehindMore ? " selected" : ""}`}
            type="button"
            aria-haspopup="menu"
            aria-expanded={moreOpen}
            aria-disabled={disabled}
            disabled={disabled}
            title="More views"
            onClick={() => setMoreOpen((open) => !open)}
          >
            {openBehindMore ? (
              <span className="selector-option-icon" data-icon={openBehindMore.iconName} aria-hidden="true">
                {openBehindMore.icon}
              </span>
            ) : null}
            <span>{openBehindMore ? openBehindMore.label : "More"}</span>
            <span className="operational-more-chevron" aria-hidden="true">▾</span>
          </button>
          {moreOpen ? (
            <div className="journey-menu operational-more-menu" role="menu" aria-label="More views">
              {more.map((surface) => (
                <button
                  key={surface.id}
                  type="button"
                  role="menuitemradio"
                  aria-checked={surface.id === selectedValue}
                  aria-controls={`operational-${surface.id}-panel`}
                  onClick={() => {
                    onChange(surface.id);
                    setMoreOpen(false);
                  }}
                >
                  <span className="selector-option-icon" data-icon={surface.iconName} aria-hidden="true">
                    {surface.icon}
                  </span>
                  <span>{surface.label}</span>
                  {surface.id === selectedValue ? <span className="operational-more-check" aria-hidden="true">✓</span> : null}
                </button>
              ))}
            </div>
          ) : null}
        </div>
      ) : null}
    </>
  );
}
