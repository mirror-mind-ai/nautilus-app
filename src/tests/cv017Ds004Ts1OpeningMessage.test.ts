import { describe, expect, it } from "vitest";
import { OPENING_DESCRIPTION_MAX_CHARS, openingMessage } from "../domain/journeyOpeningMessage";
import { ENGLISH, journeyLanguageByCode } from "../domain/journeyLanguages";

// CV-017.DS-004.TS-1: the message Start and set up places in the composer. Written by hand, as the appendix
// of the plan has it; the facts the app knows are the only things injected.

const PORTUGUESE = journeyLanguageByCode("pt-BR")!;
const SPANISH = journeyLanguageByCode("es")!;

const FACTS = {
  id: "caderno-de-estudos",
  name: "Caderno de estudos",
  chain: ["Vida pessoal", "Personal growth"],
  description: "Anotações das minhas leituras do ano.",
  folder: "~/Mirror Journeys/personal-growth/caderno-de-estudos",
};

describe("CV-017.DS-004.TS-1 the opening message", () => {
  it("is the Portuguese text of the plan's appendix for a Journey in Brazilian Portuguese", () => {
    expect(openingMessage(FACTS, PORTUGUESE)).toBe(
      "Vamos configurar a Journey \"Caderno de estudos\", dentro de Vida pessoal / Personal growth. "
      + "Eu a descrevo assim: \"Anotações das minhas leituras do ano.\". "
      + "A pasta dela é `~/Mirror Journeys/personal-growth/caderno-de-estudos`, onde o app já escreveu os arquivos iniciais. "
      + "Leia o briefing dela com `mirror identity get journey caderno-de-estudos`, deixe a Description mais clara se puder "
      + "e acrescente uma seção `## Agentic Field` (o que há na pasta e por onde começar) e uma seção `## Trails` "
      + "(os caminhos do trabalho recorrente), as duas curtas, escrevendo o briefing como diz o Working Agreement dele. "
      + "O idioma desta Journey é português do Brasil (`pt-BR`): escreva nele e, daqui em diante, responda nele. "
      + "Depois me diga em poucas linhas o que escreveu.",
    );
  });

  it("is the English text of the appendix for a Journey in English", () => {
    expect(openingMessage(FACTS, ENGLISH)).toBe(
      "Let's set up the Journey \"Caderno de estudos\", under Vida pessoal / Personal growth. "
      + "I describe it like this: \"Anotações das minhas leituras do ano.\". "
      + "Its folder is `~/Mirror Journeys/personal-growth/caderno-de-estudos`, where the app has already written the starting files. "
      + "Read its briefing with `mirror identity get journey caderno-de-estudos`, make its Description clearer if it can be, "
      + "and add an `## Agentic Field` section (what is in the folder and where to look first) and a `## Trails` section "
      + "(the paths for recurring work), both short, writing the briefing as its Working Agreement says. "
      + "This Journey's language is English (`en`): write in it and reply in it from now on. "
      + "Then tell me in a few lines what you wrote.",
    );
  });

  it("is the English text naming the language when the kept language is another one", () => {
    const message = openingMessage(FACTS, SPANISH);
    expect(message).toContain("Let's set up the Journey \"Caderno de estudos\"");
    expect(message).toContain("This Journey's language is Spanish (`es`): write in it and reply in it from now on.");
    expect(message).not.toContain("português");
  });

  it("points at the Language section when the app keeps no language for the Journey", () => {
    const message = openingMessage(FACTS, undefined);
    expect(message).toContain("Write in the language its `## Language` section names, and reply in that language from now on.");
    expect(message).not.toContain("This Journey's language is");
  });

  it("leaves out the sentence whose fact is missing", () => {
    const bare = openingMessage({ id: "solo", name: "Solo", chain: [] }, ENGLISH);
    expect(bare.startsWith("Let's set up the Journey \"Solo\". Read its briefing with `mirror identity get journey solo`")).toBe(true);
    expect(bare).not.toContain("under");
    expect(bare).not.toContain("I describe it");
    expect(bare).not.toContain("Its folder");
    const portuguese = openingMessage({ id: "solo", name: "Solo", chain: [], description: "   ", folder: "" }, PORTUGUESE);
    expect(portuguese.startsWith("Vamos configurar a Journey \"Solo\". Leia o briefing dela")).toBe(true);
    expect(portuguese).not.toContain("dentro de");
    expect(portuguese).not.toContain("Eu a descrevo");
    expect(portuguese).not.toContain("A pasta dela");
  });

  it("puts the description on one line and cuts it at the bound", () => {
    const multiline = openingMessage({ ...FACTS, description: "Primeira linha.\n\nSegunda   linha." }, ENGLISH);
    expect(multiline).toContain("\"Primeira linha. Segunda linha.\"");
    expect(multiline).not.toContain("\n");
    const long = openingMessage({ ...FACTS, description: "x".repeat(OPENING_DESCRIPTION_MAX_CHARS + 50) }, ENGLISH);
    expect(long).toContain(`"${"x".repeat(OPENING_DESCRIPTION_MAX_CHARS)}…"`);
    expect(OPENING_DESCRIPTION_MAX_CHARS).toBe(600);
  });

  it("asks no question and carries none of the working agreement", () => {
    for (const language of [ENGLISH, PORTUGUESE, SPANISH, undefined]) {
      const message = openingMessage(FACTS, language);
      expect(message).not.toContain("?");
      expect(message).not.toContain("process/agreements.md");
      expect(message).not.toContain("Working terms");
      expect(message.split(/\s+/).length).toBeLessThan(140);
    }
  });
});
