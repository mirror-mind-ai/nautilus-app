import { describe, expect, it } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import { PersonaSidebarSection } from "../app/PersonaSidebarSection";

// @ts-expect-error Vitest runs in Node; production code has no Node dependency.
const read = (path: string) => require("node:fs").readFileSync(new URL(path, import.meta.url), "utf8") as string;
const appSource = read("../app/App.tsx");

const strategist = { id: "strategist", name: "Strategist", description: null };
const coach = { id: "coach", name: "Coach", description: null };

function section(expanded: readonly string[]) {
  return renderToStaticMarkup(
    <PersonaSidebarSection
      reading={{ state: "ready", personas: [coach, strategist] }}
      images={{}}
      query=""
      onOpenPersona={() => undefined}
      onRetry={() => undefined}
      onCreatePersona={() => undefined}
      onPersonaMenu={() => undefined}
      expandedPersonaIds={new Set(expanded)}
      onToggleConversations={() => undefined}
      renderConversations={(personaId) => <div className="test-conversations">{`conversations of ${personaId}`}</div>}
    />,
  );
}

describe("CV-015.DS-005.US-1: more than one conversation with a persona", () => {
  it("opens a persona's row on its conversations, with the appendix's words, as a Journey's row opens", () => {
    const markup = section(["strategist"]);
    expect(markup).toContain('aria-label="Hide Strategist&#x27;s conversations"');
    expect(markup).toContain('aria-label="Show Coach&#x27;s conversations"');
    expect(markup).toContain('aria-expanded="true"');
    expect(markup).toContain("conversations of strategist");
    expect(markup).not.toContain("conversations of coach");
    expect(section([])).not.toContain("test-conversations");
  });

  it("lists a persona's conversations from the app's catalog alone, never asking the Mirror for its history", () => {
    expect(appSource).toContain("const mirrorEntries = personaOfSubject(ownerJourneyId) ? [] : await loadMirrorConversationCatalog({");
    expect(appSource).toContain("offerMirrorHistoryFilter={MIRROR_HISTORY_SUPPORTED && !personaOfSubject(journey.id)}");
  });

  it("draws the Journey's list under the persona's row, by the persona's key and name", () => {
    expect(appSource).toContain("expandedPersonaIds={expandedPersonaIds}");
    expect(appSource).toContain("onToggleConversations={(personaId) => { const key = personaSubjectKey(personaId); if (key) toggleJourneyConversations(key); }}");
    expect(appSource).toMatch(/renderConversations=\{\(personaId, personaName\) => \{\s*const key = personaSubjectKey\(personaId\);\s*return key \? renderJourneyConversations\(\{ id: key, name: personaName \}, 0\) : null;/);
  });

  it("creates in the persona's name, and leaves its screen for the conversation chosen", () => {
    expect(appSource).toContain("onCreateConversation={() => requestBlankDesktopConversation(journey.id, journey.name)}");
    expect(appSource).toContain("if (personaOfSubject(journey.id)) setOpenPersonaId(null);");
    expect(appSource).toContain("function requestBlankDesktopConversation(journeyId: string = selectedJourney, name?: string) {");
  });
});
