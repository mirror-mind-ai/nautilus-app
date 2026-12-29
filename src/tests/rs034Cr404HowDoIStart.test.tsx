// @ts-expect-error Vitest runs in Node; production code has no Node dependency.
import { readFileSync } from "node:fs";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";
import { JourneyThreadState } from "../app/JourneyThreadState";
import { journeyLanguageByCode, type JourneyLanguage } from "../domain/journeyLanguages";
import { howDoIStartIntro, howDoIStartLabel, howDoIStartTitle, howDoIStartMessage, isMyMirror, MY_MIRROR_JOURNEY_ID } from "../domain/myMirrorStart";

// RS034 CR404: a Mirror made from now on starts in My Mirror, and its first screen offers one thing to do,
// How do I Start. It starts the Journey without a folder or a setup and sends its message at once, the
// only start that sends: the person who has just arrived has nothing to read or change in it.

const language = (code: string) => journeyLanguageByCode(code) as JourneyLanguage;

describe("RS034 CR404 which Journey is My Mirror", () => {
  it("is the Journey the Core seeds as my-mirror, and no other", () => {
    expect(MY_MIRROR_JOURNEY_ID).toBe("my-mirror");
    expect(isMyMirror("my-mirror")).toBe(true);
    expect(isMyMirror("personal-growth")).toBe(false);
    expect(isMyMirror("my-mirror-2")).toBe(false);
  });
});

describe("RS034 CR404 the button and its message", () => {
  it("is labelled by hand in English and in Brazilian Portuguese, and in English for any other language", () => {
    expect(howDoIStartLabel(language("en"))).toBe("Start now");
    expect(howDoIStartLabel(language("pt-BR"))).toBe("Comece agora");
    expect(howDoIStartLabel(language("es"))).toBe("Start now");
  });

  it("asks a question as the first screen's title, in both languages", () => {
    expect(howDoIStartTitle(language("en"))).toBe("Ready to start?");
    expect(howDoIStartTitle(language("pt-BR"))).toBe("Vamos Começar?");
    expect(howDoIStartTitle(language("es"))).toBe("Ready to start?");
  });

  it("asks, in English, for a short word on what the Mirror is and how it helps, an offer to guide, and the first Journey as the first step", () => {
    const message = howDoIStartMessage(language("en"));
    expect(message).toContain("what the Mirror is");
    expect(message).toContain("how it can help me");
    expect(message).toContain("answer my questions");
    expect(message).toContain("guide me");
    expect(message).toContain("first Journey");
    expect(message).toContain("Reply in English");
    expect(message).toContain("end every answer by suggesting, in plain words, what I could write to you next");
    expect(message).toContain("never a terminal command");
    // Found in validation: the Journey the Guide made with the `mirror` command did not reach the list.
    expect(message).toContain("guide me through the app itself");
    expect(message).toContain("Journeys tab");
    expect(message).toContain("+ New Journey");
    expect(message).toContain("do not create it yourself");
    expect(message).toContain("Nautilus manual");
    expect(message).not.toMatch(/recommending the next command/);
  });

  it("is written in Brazilian Portuguese for a Mirror in that language", () => {
    const message = howDoIStartMessage(language("pt-BR"));
    expect(message).toContain("o que é o Mirror");
    expect(message).toContain("como ele pode me ajudar");
    expect(message).toContain("tirar as minhas dúvidas");
    expect(message).toContain("primeira Journey");
    expect(message).toContain("Responda em português do Brasil");
    expect(message).toContain("termine cada resposta sugerindo, em palavras simples, o que eu poderia escrever para você em seguida");
    expect(message).toContain("nunca um comando de terminal");
    expect(message).toContain("me guie pelo próprio app");
    expect(message).toContain("aba Journeys");
    expect(message).toContain("+ New Journey");
    expect(message).toContain("não a crie você mesmo");
    expect(message).toContain("manual do Nautilus");
    expect(message).not.toMatch(/próximo comando/);
    expect(message).not.toContain("Reply in");
  });

  it("names any other language in English", () => {
    expect(howDoIStartMessage(language("es"))).toContain("Reply in Spanish");
  });

  it("asks for no folder and no setup, since My Mirror has neither", () => {
    for (const code of ["en", "pt-BR", "es"]) {
      const message = howDoIStartMessage(language(code)).toLowerCase();
      for (const word of ["folder", "pasta", "set up", "configur", "briefing", "icon"]) expect(message).not.toContain(word);
    }
  });
});

describe("RS034 CR404 what the first screen says before the button", () => {
  it("says where the person is and what pressing the button does, in English and in Brazilian Portuguese", () => {
    const en = howDoIStartIntro(language("en"));
    expect(en.join(" ")).toContain("My Mirror");
    expect(en.join(" ")).toContain("Mirror Guide");
    expect(en.join(" ")).toContain("first Journey");
    expect(en.join(" ")).toContain("You are in the Journey My Mirror");
    expect(en.join(" ")).toContain("the Mirror Guide persona introduces itself");
    expect(en.join(" ")).not.toContain("Nothing is created");
    const pt = howDoIStartIntro(language("pt-BR"));
    expect(pt.join(" ")).toContain("Meu Mirror");
    expect(pt.join(" ")).toContain("Mirror Guide");
    expect(pt.join(" ")).toContain("primeira Journey");
    expect(pt.join(" ")).toContain("Você está na jornada Meu Mirror");
    expect(pt.join(" ")).toContain("a persona Mirror Guide se apresenta");
    expect(pt.join(" ")).not.toContain("Nada é criado");
    expect(howDoIStartIntro(language("es"))).toEqual(en);
  });
});

describe("RS034 CR404 My Mirror's first screen", () => {
  const render = (props: Record<string, unknown>) => renderToStaticMarkup(createElement(JourneyThreadState, {
    journeyName: "My Mirror",
    state: { kind: "absent" },
    ...props,
  } as never));

  it("shows the Journey's name and one button, How do I Start, and none of the other starts", () => {
    const html = render({ onStart: vi.fn(), firstStart: { title: "Ready to start?", label: "Start now", onPress: vi.fn(), intro: ["You are in My Mirror.", "Pressing it starts."] } });
    expect(html).toContain("<h2>Ready to start?</h2>");
    expect(html).not.toContain("<h2>My Mirror</h2>");
    expect(html).toContain("<p>You are in My Mirror.</p><p>Pressing it starts.</p>");
    expect(html.match(/<button/g)).toHaveLength(1);
    expect(html).toContain(">Start now</button>");
    for (const other of ["Start and set up", "Start without setting up", "Start this Journey", "has not started"]) expect(html).not.toContain(other);
  });

  it("keeps the button, disabled with the reason, when starting is not available", () => {
    const html = render({ firstStart: { title: "Vamos Começar?", label: "Comece agora" }, startUnavailableReason: "Choose a model first." });
    expect(html).toMatch(/<button[^>]*disabled=""[^>]*>Comece agora<\/button>/);
    expect(html).toContain("Choose a model first.");
  });

  it("says why a start did not complete, and offers the same button again", () => {
    const html = render({ firstStart: { title: "Ready to start?", label: "Start now", onPress: vi.fn() }, error: "native_slot_busy" });
    expect(html).toContain("Start did not complete: native_slot_busy");
    expect(html).toContain(">Start now</button>");
  });
});

describe("RS034 CR404 the start in App.tsx", () => {
  const app = readFileSync(new URL("../app/App.tsx", import.meta.url), "utf8");
  const body = (marker: string) => {
    const start = app.indexOf(marker);
    expect(start, marker).toBeGreaterThan(-1);
    return app.slice(start, app.indexOf("\n  }\n", start));
  };

  it("gives My Mirror the first screen in place of the setup offer, and only to My Mirror", () => {
    expect(app).toContain("const myMirrorFirstStart = !selectedPersonaId && isMyMirror(selectedJourney);");
    expect(app).toContain("firstStart={myMirrorFirstStart && journeyThreadState.kind === \"absent\"");
    expect(app).toContain("setup={!myMirrorFirstStart && journeyThreadState.kind === \"absent\" && setupOffer !== \"plain\"");
  });

  it("never shows My Mirror the card that asks a Journey to be set up", () => {
    // CR440: the card became the empty conversation's setup invitation, still never for My Mirror.
    expect(app).toContain("const journeySetupInvitation = !selectedPersonaId && !myMirrorFirstStart && levelCardVisible(levelCheck, selectedLevel)");
  });

  it("starts My Mirror without its setup, so no briefing section is written and no folder is asked for", () => {
    const start = body("async function startMyMirror(");
    expect(start).toContain("startSelectedJourney(false, undefined, ");
    expect(start).not.toContain("writeSetupSections(");
    expect(start).not.toContain("setupMessageFor(");
  });

  it("sends the message once the conversation is ready, only while the composer still holds it, and only once", () => {
    const send = app.slice(app.indexOf("// RS034 CR404: How do I Start sends"), app.indexOf("// RS034 CR404: How do I Start sends") + 900);
    expect(send).toContain("journeyThreadState.kind !== \"ready\"");
    expect(send).toContain("draftRef.current.trim() !== pending.content.trim()");
    expect(send).toContain("setFirstSend(undefined)");
    expect(send).toContain("void generatePacket(\"live\")");
  });

  it("shows the Mirror's own view of the Journeys, not the Personas tab a previous Mirror left, when a Mirror is created", () => {
    const create = app.slice(app.indexOf("async function createAndBindMirrorHome("));
    const made = create.slice(0, create.indexOf("\n  }\n"));
    expect(made).toContain('saveSidebarView(presentationChannel, "journeys")');
    expect(made.indexOf('saveSidebarView(presentationChannel, "journeys")')).toBeLessThan(made.indexOf("reloadForBoundHome()"));
  });

  it("leaves every other start placing its message without sending it", () => {
    const start = body("async function startSelectedJourney(");
    expect(start).toContain("change and send. It never replaces what they had already written, and nothing is sent.");
    expect(start).not.toContain("generatePacket(");
  });
});
