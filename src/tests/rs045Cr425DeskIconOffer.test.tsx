import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { PersonaForm } from "../app/PersonaScreen";
import { draftFromPersona, type Persona } from "../domain/personaEditing";
import screenSource from "../app/PersonaScreen.tsx?raw";
import storageSource from "../app/personaImageStorage.ts?raw";
import appSource from "../app/App.tsx?raw";
import nativeSource from "../../src-tauri/src/main.rs?raw";

// CR425: the agent draws an icon at the desk of a persona with no image, and the person may take it as the image in
// one step (D2: a button in the persona's form, beside choosing an image and a medal, only when the desk holds
// `icon.png`). Nothing takes it alone; the desk is found by the persona's id, the frontend names no path.

const persona: Persona = { id: "coach", name: "Coach", description: null, prompt: "p", routingKeywords: [], updatedAt: "t" };

function form(options: { image?: string; onUseDeskIcon?: () => void; imageBusy?: boolean }) {
  return renderToStaticMarkup(<PersonaForm persona={persona} draft={draftFromPersona(persona)} state="idle"
    onDraft={() => {}} onSave={() => {}} onClose={() => {}} onChooseImage={() => {}} onRemoveImage={() => {}}
    imageBusy={options.imageBusy ?? false}
    {...(options.image ? { image: options.image } : {})}
    {...(options.onUseDeskIcon ? { onUseDeskIcon: options.onUseDeskIcon } : {})} />);
}

describe("CR425: the desk's icon offered as the persona's image", () => {
  it("shows Use the desk's icon only when the desk holds one", () => {
    expect(form({})).not.toContain("Use the desk&#x27;s icon");
    expect(form({ onUseDeskIcon: () => {} })).toMatch(/<button[^>]*>Use the desk&#x27;s icon<\/button>/);
  });

  it("is offered beside an image too, the person choosing whether to replace it, and waits while an image is saved", () => {
    expect(form({ image: "data:image/png;base64,AAAA", onUseDeskIcon: () => {} })).toContain("Use the desk&#x27;s icon");
    expect(form({ onUseDeskIcon: () => {}, imageBusy: true })).toMatch(/disabled=""[^>]*>Use the desk&#x27;s icon/);
  });

  it("asks the native side by the persona's id alone, and the screen offers it only when the desk holds the file", () => {
    expect(storageSource).toContain('invoke<boolean>("persona_desk_icon", { persona })');
    expect(storageSource).toContain('invoke<unknown>("use_persona_desk_icon", { persona })');
    expect(nativeSource).toContain("persona_desk::persona_desk_icon,");
    expect(nativeSource).toContain("persona_desk::use_persona_desk_icon,");
    expect(screenSource).toContain("personaDeskHasIcon(personaId)");
    expect(screenSource).toContain("{...(deskIcon ? { onUseDeskIcon: () => changeImage(() => takeDeskIconAsPersonaImage(personaId)) } : {})}");
  });

  it("tells the setup message whether the persona already has an image or a medal", () => {
    expect(appSource).toContain("deskOpeningMessage({ id: personaId, name: personaName, desk, hasImage: Boolean(personaImages[personaId]) }, language)");
  });
});
