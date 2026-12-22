import type { CSSProperties } from "react";
import { personaHue, personaLightColour } from "./personaColour";

/**
 * CV-015.DS-001.US-1: the head of a persona's place. Its conversation is drawn on the surface a
 * Journey's uses; the persona's image (CR218) or glyph stands where a Journey's mark does. Its views are the
 * Journey's own switcher, named for a Role (CV-015.DS-004).
 */
export function PersonaPlaceMark({ personaId, image }: { personaId: string; image?: string }) {
  const colour = { "--persona-hue": personaHue(personaId), "--persona-light": personaLightColour(personaId) } as CSSProperties;
  return (
    <span className={`persona-place-mark${image ? " has-image" : ""}`} style={colour} aria-hidden="true">
      {image ? <img src={image} alt="" /> : "◇"}
    </span>
  );
}
