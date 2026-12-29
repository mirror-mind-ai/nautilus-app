// @ts-expect-error Vitest runs in Node; production code has no Node dependency.
import { readFileSync } from "node:fs";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { JourneyArrivalSurface } from "../app/JourneyArrivalSurface";
import { JourneyThreadState } from "../app/JourneyThreadState";
import { conversationScope, conversationQuestion, journeySetupLine } from "../domain/journeyFirstScreen";
import { howDoIStartIntro } from "../domain/myMirrorStart";
import { journeyLanguageByCode, type JourneyLanguage } from "../domain/journeyLanguages";
import appSource from "../app/App.tsx?raw";
import surfaceSource from "../app/EmptyDesktopConversation.tsx?raw";

const css: string = readFileSync(new URL("../styles/app.css", import.meta.url), "utf8");
const PT = journeyLanguageByCode("pt-BR") as JourneyLanguage;
const EN = journeyLanguageByCode("en") as JourneyLanguage;

// CR440, the Navigator's first validation walk (2026-12-29).

describe("Settings sits with the other controls at the top right", () => {
  const sidebar = appSource.slice(appSource.indexOf('<aside className={`journey-sidebar'), appSource.indexOf("</aside>"));
  const actions = appSource.slice(appSource.indexOf('<div className="chat-header-actions">'));
  it("leaves the sidebar for good", () => {
    expect(sidebar).not.toContain("Open settings");
    expect(sidebar).not.toContain("sidebar-settings-button");
  });
  it("is the last of the header's buttons", () => {
    const at = actions.indexOf('aria-label="Open settings"');
    expect(at).toBeGreaterThan(0);
    expect(actions.slice(0, at)).toContain('aria-label="Search active conversation"');
    expect(actions.slice(0, at)).toContain('aria-label="Journey conversation menu"');
  });
  it("the first screen no longer carries a Settings button of its own", () => {
    expect(appSource).not.toContain("onOpenSettings");
  });
});

describe("the first screen's words", () => {
  it("says what Nautilus is, then what the button does, and where to come back", () => {
    const pt = howDoIStartIntro(PT);
    expect(pt[0]).toMatch(/^Boas-vindas ao Nautilus/);
    expect(pt[1]).toContain("Volte a essa jornada ou acione essa persona sempre que precisar de ajuda para entender ou operar o Mirror.");
    expect(howDoIStartIntro(EN)[0]).toMatch(/^Welcome to Nautilus/);
    expect(howDoIStartIntro(EN)[1]).toContain("Come back to this Journey or call this persona whenever you need help");
    for (const text of [...pt, ...howDoIStartIntro(EN)]) expect(text).not.toMatch(/—|–/);
  });
});

describe("the screen after creating a Journey", () => {
  const html = renderToStaticMarkup(
    <JourneyThreadState journeyName="Book" state={{ kind: "absent" } as never} onStart={() => undefined}
      setup={{ offer: "offered", language: "en", folder: "/x/book", onStartAndSetUp: () => undefined, onStartWithout: () => undefined } as never} />,
  );
  it("is titled NEW JOURNEY and shows no folder line", () => {
    expect(html).toContain('<p class="eyebrow">New Journey</p>');
    expect(html).not.toContain("Nautilus conversation");
    expect(html).not.toContain("/x/book");
    expect(html).not.toContain("journey-setup-folder");
  });
  it("the setup line says what the message builds and recommends sending it as it is", () => {
    expect(journeySetupLine("pt-BR")).toContain("o prompt instrui o agente a criar uma estrutura de memória");
    expect(journeySetupLine("pt-BR")).toContain("recomendamos enviá-la como está");
    expect(journeySetupLine("en")).toContain("we recommend sending it as it is");
  });
});

describe("an empty conversation asks one question and has no starters", () => {
  const surface = (props: object) => renderToStaticMarkup(<JourneyArrivalSurface journeyName="Book" language={EN} {...props} />);
  it("asks, and says whose scope the conversation is in", () => {
    const html = surface({});
    expect(html).toContain("What do you want to do in this conversation?");
    expect(html).toContain("This conversation is within the Journey Book and inherits its briefing and its files.");
    expect(html).not.toContain("journey-arrival-suggestions");
    expect(html).not.toContain("Understand where we are");
  });
  it("speaks of a persona's conversation as the persona's", () => {
    const html = surface({ subject: "persona" });
    expect(html).toContain("This conversation is with the persona Book and inherits its desk.");
  });
  it("follows the Journey's language", () => {
    expect(conversationQuestion("pt-BR")).toBe("O que você quer fazer nesta conversa?");
    expect(conversationScope("Book", "pt-BR", "journey")).toBe("Esta conversa está no âmbito da Journey Book e herda o briefing e o campo de arquivos dela.");
    expect(conversationScope("Ana", "pt-BR", "persona")).toBe("Esta conversa é com a persona Ana e herda a mesa dela.");
  });
  it("is the same in a Journey's other conversations", () => {
    expect(surfaceSource).not.toContain("conversationStarters");
    expect(surfaceSource).toContain("conversationScope(");
  });
  it("keeps the setup invitation when the briefing is incomplete", () => {
    const html = surface({ setUp: { onSetUp: () => undefined, language: "en" } });
    expect(html).toContain("Set up this Journey");
  });
});

describe("the Journey appearance row", () => {
  it("wraps its controls instead of squeezing the icon button into a column", () => {
    expect(css).toMatch(/\.journey-custom-image-control \{\s*display: flex;\s*flex-wrap: wrap;/);
    expect(css).toMatch(/\.journey-custom-image-control > button \{[^}]*white-space: nowrap/);
  });
});
