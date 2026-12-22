import type { CSSProperties } from "react";
import { personaHue, personaLightColour } from "./personaColour";
import { PERSONA_PLACE_VIEWS, personaPlaceViewLabel, type PersonaPlaceView } from "../domain/personaPlace";

/**
 * CV-015.DS-001.US-1: the head of a persona's place. Its conversation is drawn on the surface a
 * Journey's uses; the persona's image (CR218) or glyph stands where a Journey's mark does, and its
 * views stand where a Journey's altitudes do (CV-015.DS-004).
 */
export function PersonaPlaceMark({ personaId, image }: { personaId: string; image?: string }) {
  const colour = { "--persona-hue": personaHue(personaId), "--persona-light": personaLightColour(personaId) } as CSSProperties;
  return (
    <span className={`persona-place-mark${image ? " has-image" : ""}`} style={colour} aria-hidden="true">
      {image ? <img src={image} alt="" /> : "◇"}
    </span>
  );
}

export function PersonaPlaceViews({
  personaName,
  view,
  onView,
  unsaved = { prompt: false, settings: false },
}: {
  personaName: string;
  view: PersonaPlaceView;
  onView: (view: PersonaPlaceView) => void;
  /** D7: the views holding a change not yet saved. */
  unsaved?: { prompt: boolean; settings: boolean };
}) {
  return (
    <div className="persona-place-views" role="tablist" aria-label={`${personaName} views`}>
      {PERSONA_PLACE_VIEWS.map((shown) => (
        <button
          key={shown}
          className={`persona-place-view${view === shown ? " selected" : ""}`}
          type="button"
          role="tab"
          aria-selected={view === shown}
          onClick={() => onView(shown)}
        >
          {personaPlaceViewLabel(shown)}
          {(shown === "prompt" || shown === "settings") && unsaved[shown]
            ? <span className="persona-place-view-unsaved" aria-label="not saved"></span>
            : null}
        </button>
      ))}
    </div>
  );
}
