import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";
import { JourneyThreadState } from "../app/JourneyThreadState";
import { OpeningMessageLine } from "../app/OpeningMessageLine";
import { JourneyArrivalSurface } from "../app/JourneyArrivalSurface";
import { EmptyDesktopConversation } from "../app/EmptyDesktopConversation";
import { journeyLanguageByCode, type JourneyLanguage } from "../domain/journeyLanguages";
import { firstScreenLanguage, journeySetupScreen, journeySetupLine, journeySetupQuestion } from "../domain/journeyFirstScreen";
import appSource from "../app/App.tsx?raw";

// CR440 (findings 4 and 5, CR438): the first screen of a Journey says in one sentence what setting up does,
// as a persona's desk does; the line over the setup message says what the message is; and an empty
// conversation of a Journey whose briefing is incomplete asks one question and offers Set up this Journey
// instead of four starters that have nothing to summarize. The texts are the Navigator's, approved on
// 2026-12-29: buttons in English, sentences in the Journey's language.

const PT = journeyLanguageByCode("pt-BR") as JourneyLanguage;
const EN = journeyLanguageByCode("en") as JourneyLanguage;
const noop = () => undefined;

describe("the texts", () => {
  it("follow the Journey's language: Brazilian Portuguese for a pt-BR Journey, English otherwise", () => {
    expect(firstScreenLanguage(PT)).toBe("pt-BR");
    expect(firstScreenLanguage(EN)).toBe("en");
    expect(firstScreenLanguage(undefined)).toBe("en");
  });

  it("are the approved ones for the first screen", () => {
    expect(journeySetupScreen("The Garden", "en")).toEqual({
      title: "Set up The Garden",
      sentence: "Setting up writes this Journey's briefing and a map of its folder, so the agent knows what the Journey is for and where your work is. It is done once; Set up this Journey again brings it up to date.",
      folderLabel: "Folder:",
    });
    expect(journeySetupScreen("O Jardim", "pt-BR")).toEqual({
      title: "Configure O Jardim",
      sentence: "Configurar escreve o briefing desta Journey e um mapa da pasta dela, para que o agente saiba para que ela serve e onde está o seu trabalho. É feito uma vez; Set up this Journey again atualiza depois.",
      folderLabel: "Pasta:",
    });
  });

  it("are the approved ones for the line over the setup message", () => {
    expect(journeySetupLine("en")).toBe("This is the setup message Nautilus wrote for this Journey. Read it, change what you like and send it: the agent writes the briefing and the folder map. Nothing is sent until you send it.");
    expect(journeySetupLine("pt-BR")).toBe("Esta é a mensagem de configuração que o Nautilus escreveu para esta Journey. Leia, mude o que quiser e envie: o agente escreve o briefing e o mapa da pasta. Nada é enviado até você enviar.");
  });

  it("are the approved ones for the empty conversation", () => {
    expect(journeySetupQuestion("The Garden", "en")).toEqual({
      title: "What do you want to do in The Garden?",
      sentence: "Write it below, in your own words. If you want the agent to know this Journey first, set it up.",
    });
    expect(journeySetupQuestion("O Jardim", "pt-BR")).toEqual({
      title: "O que você quer fazer em O Jardim?",
      sentence: "Escreva abaixo, com suas palavras. Se quiser que o agente conheça esta Journey antes, configure-a.",
    });
  });
});

describe("the first screen of a Journey not started", () => {
  const screen = (language?: "en" | "pt-BR") => renderToStaticMarkup(
    <JourneyThreadState
      journeyName="The Garden"
      state={{ kind: "absent" } as never}
      onStart={noop}
      setup={{ offer: "offered", folder: "~/Mirror Journeys/ana/the-garden", onStartAndSetUp: noop, onStartWithout: noop, ...(language ? { language } : {}) }}
    />,
  );

  it("has the title, the sentence, the two buttons and the folder line, and none of the old notice", () => {
    const html = screen();
    expect(html).toContain("<h2>Set up The Garden</h2>");
    expect(html).toContain("Setting up writes this Journey&#x27;s briefing and a map of its folder");
    expect(html).toMatch(/Folder: <code>~\/Mirror Journeys\/ana\/the-garden<\/code>/);
    expect(html).toMatch(/<button[^>]*class="journey-thread-start"[^>]*>Start and set up<\/button>/);
    expect(html).toMatch(/<button[^>]*class="journey-thread-start secondary-button"[^>]*>Start without setting up<\/button>/);
    expect(html).not.toContain("has not started in Nautilus");
    expect(html).not.toContain("We recommend setting up");
  });

  it("speaks Portuguese for a pt-BR Journey, the buttons staying in English", () => {
    const html = screen("pt-BR");
    expect(html).toContain("<h2>Configure The Garden</h2>");
    expect(html).toMatch(/Pasta: <code>/);
    expect(html).toContain(">Start and set up<");
  });
});

describe("the line over the setup message", () => {
  it("says what a Journey's setup message is, in the Journey's language", () => {
    expect(renderToStaticMarkup(<OpeningMessageLine subject="journey" language="en" />)).toContain("This is the setup message Nautilus wrote for this Journey.");
    expect(renderToStaticMarkup(<OpeningMessageLine subject="journey" language="pt-BR" />)).toContain("Esta é a mensagem de configuração");
  });

  it("keeps its general words for a persona's desk message", () => {
    expect(renderToStaticMarkup(<OpeningMessageLine subject="persona" language="en" />)).toContain("Nautilus wrote this message for you.");
  });
});

describe("an empty conversation of a Journey", () => {
  it("asks one question and offers Set up this Journey when the briefing is incomplete, with no starters", () => {
    const onSetUp = vi.fn();
    const html = renderToStaticMarkup(<JourneyArrivalSurface journeyName="The Garden" onChoose={noop} setUp={{ onSetUp, language: "en" }} />);
    expect(html).toContain("What do you want to do in The Garden?");
    expect(html).toContain("If you want the agent to know this Journey first, set it up.");
    expect(html).toMatch(/<button[^>]*>Set up this Journey<\/button>/);
    expect(html).not.toContain("Understand where we are");
    expect(html).not.toContain("Where would you like to begin?");
  });

  it("keeps the four starters when the briefing is complete", () => {
    const html = renderToStaticMarkup(<JourneyArrivalSurface journeyName="The Garden" onChoose={noop} />);
    expect(html).toContain("Understand where we are");
    expect(html).not.toContain("Set up this Journey");
  });

  it("holds the button back while the composer holds text, so nothing written is replaced", () => {
    const html = renderToStaticMarkup(<JourneyArrivalSurface journeyName="The Garden" onChoose={noop} setUp={{ onSetUp: noop, language: "en", disabled: true }} />);
    expect(html).toMatch(/<button[^>]*disabled=""[^>]*>Set up this Journey<\/button>/);
  });

  it("does the same in a new conversation of the Journey", () => {
    const entry = { kind: "desktop_conversation", conversationId: "c1", title: "Second thread", updatedAt: "2026-12-29T09:00:00.000Z", messageCount: 0 } as never;
    const html = renderToStaticMarkup(<EmptyDesktopConversation entry={entry} journeyName="O Jardim" onChoose={noop} setUp={{ onSetUp: noop, language: "pt-BR" }} />);
    expect(html).toContain("O que você quer fazer em O Jardim?");
    expect(html).toContain(">Set up this Journey<");
    expect(html).not.toContain("Understand where we are");
  });
});

describe("in App.tsx", () => {
  it("no longer shows the card of six items", () => {
    expect(appSource).not.toContain("<JourneyLevelCard");
  });

  it("offers the setup in an empty conversation where the card was, never for My Mirror, through Set up again", () => {
    expect(appSource).toMatch(/const journeySetupInvitation = [^;]*levelCardVisible\(levelCheck, selectedLevel\)/s);
    expect(appSource).toMatch(/const journeySetupInvitation = [^;]*!myMirrorFirstStart/s);
    expect(appSource).toMatch(/onSetUp: \(\) => void setUpJourneyAgain\(\)/);
    expect(appSource).toContain("setUp={journeySetupInvitation}");
  });

  it("gives the first screen and the line the Journey's language", () => {
    expect(appSource).toMatch(/onStartWithout: \(\) => void startSelectedJourney\(\),\s*language: firstScreenLanguage\(selectedJourneyLanguage\),/);
    expect(appSource).toMatch(/<OpeningMessageLine subject=\{selectedPersonaId \? "persona" : "journey"\} language=\{firstScreenLanguage\(selectedJourneyLanguage\)\} \/>/);
  });
});
