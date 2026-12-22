import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import screenSource from "../app/PersonaScreen.tsx?raw";
import { PersonaForm } from "../app/PersonaScreen";
import { draftFromPersona, type Persona } from "../domain/personaEditing";

const persona: Persona = { id: "coach", name: "Coach", description: null, prompt: "# Coach", routingKeywords: [], updatedAt: "t" };

function form(overrides: Partial<Parameters<typeof PersonaForm>[0]> = {}) {
  return renderToStaticMarkup(
    <PersonaForm
      persona={persona}
      draft={draftFromPersona(persona)}
      state="idle"
      onDraft={() => {}}
      onSave={() => {}}
      onClose={() => {}}
      onChooseImage={() => {}}
      onRemoveImage={() => {}}
      {...overrides}
    />,
  );
}

describe("CR224: a persona's image says it was saved, where it was chosen", () => {
  it("says Image saved. beside the image buttons, and leaves Save as it was", () => {
    const html = form({ imageSaved: true });
    expect(html).toMatch(/<p class="persona-image-saved" role="status">Image saved\.<\/p>/);
    expect(html.indexOf("Image saved.")).toBeLessThan(html.indexOf("<label>Name"));
    expect(html).toMatch(/<button type="submit" disabled="">Save<\/button>/);
    expect(form()).not.toContain("Image saved.");
  });

  it("says a refusal instead, never both", () => {
    const html = form({ imageSaved: true, imageMessage: "Only PNG, JPEG, and WebP images are supported." });
    expect(html).toContain("Only PNG, JPEG, and WebP images are supported.");
    expect(html).not.toContain("Image saved.");
  });

  it("is said after a choice or a removal, not after a closed dialog, and leaves on the next edit or image action", () => {
    // CV-015.DS-004 moved the change into `usePersonaImageChange`, which the persona's Settings view shares.
    const hook = screenSource.slice(screenSource.indexOf("export function usePersonaImageChange"));
    const change = hook.slice(hook.indexOf("const change"), hook.indexOf("return {"));
    expect(change).toContain("setSaved(false);");
    expect(change).toMatch(/if \(next !== null\) \{\s*onImageChanged\(personaId, next\);\s*setSaved\(true\);/);
    expect(screenSource).toMatch(/onDraft=\{\(next\) => \{\s*imageChange\.clearSaved\(\);/);
    expect(screenSource).toContain("imageSaved={imageChange.saved}");
  });
});
