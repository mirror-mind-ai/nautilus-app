import type { CSSProperties } from "react";
import { personaHue, personaLightColour } from "./personaColour";
import { personaPlaceViewLabel, type PersonaPlaceView } from "../domain/personaPlace";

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
  onOpenPrompt,
}: {
  personaName: string;
  view: PersonaPlaceView;
  onView: (view: PersonaPlaceView) => void;
  onOpenPrompt: () => void;
}) {
  const tab = (shown: PersonaPlaceView, onClick: () => void) => (
    <button
      key={shown}
      className={`persona-place-view${view === shown ? " selected" : ""}`}
      type="button"
      role="tab"
      aria-selected={view === shown}
      onClick={onClick}
    >
      {personaPlaceViewLabel(shown)}
    </button>
  );
  return (
    <div className="persona-place-views" role="tablist" aria-label={`${personaName} views`}>
      {tab("conversation", () => onView("conversation"))}
      {tab("journal", () => onView("journal"))}
      {tab("prompt", onOpenPrompt)}
    </div>
  );
}
