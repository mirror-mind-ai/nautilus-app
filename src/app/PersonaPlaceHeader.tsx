import type { CSSProperties } from "react";
import { personaHue, personaLightColour } from "./personaColour";

/**
 * CV-015.DS-001.US-1: the head of a persona's place. Its conversation is drawn on the surface a
 * Journey's uses; the persona's image (CR218) or glyph stands where a Journey's mark does, and its
 * two views stand where a Journey's altitudes do. Prompt opens the screen CR217 built, unchanged.
 */
export function PersonaPlaceMark({ personaId, image }: { personaId: string; image?: string }) {
  const colour = { "--persona-hue": personaHue(personaId), "--persona-light": personaLightColour(personaId) } as CSSProperties;
  return (
    <span className={`persona-place-mark${image ? " has-image" : ""}`} style={colour} aria-hidden="true">
      {image ? <img src={image} alt="" /> : "◇"}
    </span>
  );
}

export function PersonaPlaceViews({ personaName, onOpenPrompt }: { personaName: string; onOpenPrompt: () => void }) {
  return (
    <div className="persona-place-views" role="tablist" aria-label={`${personaName} views`}>
      <button className="persona-place-view selected" type="button" role="tab" aria-selected="true">Conversation</button>
      <button className="persona-place-view" type="button" role="tab" aria-selected="false" onClick={onOpenPrompt}>Prompt</button>
    </div>
  );
}
