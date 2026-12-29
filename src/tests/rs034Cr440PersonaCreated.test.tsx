import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { NewPersonaForm } from "../app/PersonaScreen";
import { newPersonaDraft } from "../domain/personaLifecycle";
import appSource from "../app/App.tsx?raw";

// CR440 (finding 6): creating a persona ends there. The form closes and the new persona is selected in the
// Personas list, as a click on its row would select it; its image is chosen later, from its Edit….

const created = appSource.slice(appSource.indexOf("<NewPersonaScreen"), appSource.indexOf("{personaDeletionTarget ? ("));

describe("after Create persona", () => {
  it("closes the form and selects the new persona as its row does", () => {
    expect(created).toMatch(/setCreatingPersona\(false\);/);
    expect(created).toContain("selectPersonaConversation(created.id);");
  });

  it("no longer opens the persona's edit screen", () => {
    expect(created).not.toContain("setOpenPersonaId(created.id)");
  });

  it("still lists and names the persona at once", () => {
    expect(created).toContain("personaListAfterCreate(current.personas, created)");
    expect(created).toContain("namesAfterSave(current, created)");
  });

  it("says on the form where the image is chosen", () => {
    const html = renderToStaticMarkup(
      <NewPersonaForm draft={newPersonaDraft()} state="idle" onDraft={() => undefined} onCreate={() => undefined} onClose={() => undefined} />,
    );
    expect(html).toContain("An image can be chosen later, from the persona&#x27;s Edit….");
  });
});
