import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import appSource from "../app/App.tsx?raw";
import browserSource from "../app/JourneyDocumentationBrowser.tsx?raw";
import { PersonaDeskAbsent } from "../app/PersonaDeskView";

// CV-015.DS-004.US-2: a persona's Desk is what a Journey's Field is, the Field's own browser rooted at the desk the
// Core recorded (TS-1). A link in the persona's conversation to a desk file opens there; its tree is remembered for
// the session; with no desk, or a gone one, it says so in the appendix's words.

const body = (signature: string) => {
  const start = appSource.indexOf(signature);
  return appSource.slice(start, appSource.indexOf("\n  }\n", start));
};

describe("a persona with no desk, or a gone one", () => {
  it("says it has no desk yet and offers Start and set up", () => {
    const html = renderToStaticMarkup(<PersonaDeskAbsent personaName="Writer" desk={{ state: "none" }} onSetUp={() => undefined} />);
    expect(html).toContain("Writer has no desk yet");
    expect(html).toContain("Its desk is a folder of its own, where it keeps its journal, its agreements and its work.");
    expect(html).toContain(">Start and set up<");
  });

  it("says the desk is gone, where it was, and offers Set up desk again", () => {
    const html = renderToStaticMarkup(<PersonaDeskAbsent personaName="Strategist" desk={{ state: "gone", desk: "/Users/ana/Mirror Personas/strategist" }} onSetUp={() => undefined} />);
    expect(html).toContain("Strategist&#x27;s desk is gone");
    expect(html).toContain("It was at /Users/ana/Mirror Personas/strategist. Set the desk up again to work at it.");
    expect(html).toContain(">Set up desk again<");
  });
});

describe("the Desk is the Field", () => {
  const desk = appSource.slice(appSource.indexOf("CV-015.DS-004.US-2: the Desk"), appSource.indexOf("{canvasSurfaceSelected ? ("));

  it("draws the Field's browser for the persona's key, rooted and named at its desk", () => {
    expect(desk).toContain('{selectedPersonaId && personaSurface === "artifacts" ? (');
    expect(desk).toContain("<JourneyDocumentationBrowser");
    expect(desk).toContain("journeyId={selectedJourneyItem.id}");
    expect(desk).toContain("rootLabel={`${selectedJourneyItem.name}'s desk`}");
    expect(desk).toContain("workspaceRoot={selectedPersonaDeskFolder}");
    expect(desk).toContain("onTakeToComposer={takeFieldFileToComposer}");
    expect(browserSource).toContain("const root = rootLabel ? { ...listed, rootLabel } : listed;");
  });

  it("remembers the Desk's tree per persona for the session, never in the Journey view memory", () => {
    expect(desk).toContain("rememberedView={personaFieldOf(personaPlaceMemory, selectedPersonaId)}");
    expect(desk).toContain("onViewChange={rememberDeskView}");
    expect(appSource).toMatch(/const rememberDeskView = useCallback\(\(key: string, field: RememberedFieldView\) => \{[\s\S]{0,200}rememberPersonaField\(current, personaId, field\)/);
  });

  it("is held back with words while there is no desk, or it is gone", () => {
    expect(desk).toContain("<PersonaDeskAbsent");
  });

  it("takes a desk file to the composer by its whole path at the desk", () => {
    expect(body("function takeFieldFileToComposer(")).toContain("documentationLocation(selectedFieldFolder, relativePath, homeDirectory).full");
    expect(appSource).toContain("const selectedFieldFolder = selectedPersonaId ? selectedPersonaDeskFolder : selectedJourneyItem?.projectPath;");
  });

  it("goes back to the persona's own conversation, not a Journey's tab", () => {
    expect(body("function showConversation(")).toContain('if (selectedPersonaId) showPersonaView(selectedPersonaId, "chat");');
  });
});

describe("a link in the persona's conversation", () => {
  it("opens a desk file in the Desk, as a Journey's opens in its Field", () => {
    const handler = appSource.slice(appSource.indexOf("const handleChatLocalPath = useCallback("), appSource.indexOf("function revealConversationEnd("));
    expect(handler).toContain("const ownerPersonaId = personaOfSubject(ownerJourneyId);");
    expect(handler).toContain('if (ownerPersonaId) showPersonaView(ownerPersonaId, "artifacts");');
    expect(handler).toContain("personaDeskFolderRef.current");
  });
});
