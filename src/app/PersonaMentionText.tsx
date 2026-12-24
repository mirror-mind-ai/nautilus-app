import { useContext, type CSSProperties, type ReactNode } from "react";
import { personaMentions } from "../domain/personaMention";
import { personaListLabel } from "../domain/personaList";
import { highlightConversationText } from "./conversationHighlight";
import { personaHue } from "./personaColour";
import { PersonaImagesContext } from "./personaImageContext";
import { PersonaMentionListContext } from "./personaMentionContext";
import { PersonaOpenableContext, PersonaOpenerContext } from "./personaOpener";
import { PersonaAvatar } from "./PersonaSidebarSection";

/**
 * CV-015.DS-007.US-2 (the Navigator, 2026-12-24): text in which an @ that names a persona is drawn
 * as a pill, the @ as written with the persona's mark before it, and a way into its place, as its
 * name beside an answer is. An @ the composer would not read as a persona stays text.
 */
export function PersonaMentionText({ text, highlightQuery }: { text: string; highlightQuery?: string }) {
  const personas = useContext(PersonaMentionListContext);
  const openPersona = useContext(PersonaOpenerContext);
  const canOpenPersona = useContext(PersonaOpenableContext);
  const images = useContext(PersonaImagesContext);
  const mentions = personas.length > 0 ? personaMentions(text, personas) : [];
  if (mentions.length === 0) return <>{highlightConversationText(text, highlightQuery)}</>;

  const parts: ReactNode[] = [];
  let cursor = 0;
  for (const mention of mentions) {
    if (mention.start > cursor) parts.push(highlightConversationText(text.slice(cursor, mention.start), highlightQuery));
    const written = text.slice(mention.start, mention.end);
    const entry = personas.find((persona) => persona.id === mention.personaId);
    const name = entry ? personaListLabel(entry) : mention.personaId;
    const style = { "--persona-hue": personaHue(mention.personaId) } as CSSProperties;
    const image = images[mention.personaId];
    const inside = (
      <>
        <PersonaAvatar personaId={mention.personaId} {...(image ? { image } : {})} />
        {highlightConversationText(written, highlightQuery)}
      </>
    );
    parts.push(
      openPersona && (canOpenPersona?.(mention.personaId) ?? true) ? (
        <button
          key={mention.start}
          type="button"
          className="persona-mention-pill"
          style={style}
          aria-label={`Open the persona ${name}`}
          title={`Open the persona ${name}`}
          onClick={() => openPersona(mention.personaId)}
        >
          {inside}
        </button>
      ) : (
        <span key={mention.start} className="persona-mention-pill" style={style} title={name}>
          {inside}
        </span>
      ),
    );
    cursor = mention.end;
  }
  if (cursor < text.length) parts.push(highlightConversationText(text.slice(cursor), highlightQuery));
  return <>{parts}</>;
}
