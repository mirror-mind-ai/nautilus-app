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
  const PT_PREFIX = "Vamos configurar a Journey \"Caderno de estudos\", dentro de Vida pessoal / Personal growth. "
    + "Eu a descrevo assim: \"Anotações das minhas leituras do ano.\". "
    + "A pasta dela é `~/Mirror Journeys/personal-growth/caderno-de-estudos`, onde o app já escreveu os arquivos iniciais. ";
  const EN_PREFIX = "Let's set up the Journey \"Caderno de estudos\", under Vida pessoal / Personal growth. "
    + "I describe it like this: \"Anotações das minhas leituras do ano.\". "
    + "Its folder is `~/Mirror Journeys/personal-growth/caderno-de-estudos`, where the app has already written the starting files. ";

  it("is the revised Portuguese text for a Journey in Brazilian Portuguese", () => {
    expect(openingMessage(FACTS, PORTUGUESE)).toBe(
      PT_PREFIX
      + "Leia o briefing dela com `mirror identity get journey caderno-de-estudos` e escreva-o inteiro, como diz o Working Agreement dele, "
      + "mantendo o título, o Status e toda seção que você não escreveu. Faça a Description com um ou dois parágrafos de prosa, sem listas nem subtítulos. "
      + "Acrescente uma seção `## Agentic Field` com os principais caminhos da pasta, o que cada um guarda e para que serve, "
      + "e uma seção `## Trails` com as descobertas, decisões e documentos que vão orientar pedidos futuros, cada um com o caminho onde está documentado. "
      + "Troque o Stage e o Current focus pelo que é verdadeiro agora. "
      + "Se a pasta tiver mais do que os arquivos iniciais, liste-a até dois níveis antes, ignorando `node_modules` e caches. "
      + "Se esta Journey tiver filhas, apenas nomeie-as e deixe o que é delas com elas. "
      + "Preencha o `project/readme.md` com o que você entendeu da proposta, mantendo as seções dele. "
      + "Desenhe um ícone para esta Journey em `icon.svg`, na raiz da pasta: um único símbolo central, quadrado, com `viewBox=\"0 0 1024 1024\"`, "
      + "sem texto, sem imagens embutidas, sem referências externas nem scripts, com no máximo três cores sólidas sobre fundo transparente, "
      + "legível em 32 px sobre fundo claro e escuro. "
      + "Converta-o em `icon.png`, de 1024 por 1024 com fundo transparente, com uma ferramenta que esta máquina já tenha, sem instalar nada, "
      + "e confira que os cantos ficaram transparentes; se não houver ferramenta, diga isso e deixe só o SVG. "
      + "Se um dos dois arquivos já existir, não o substitua e me avise. "
      + "O idioma desta Journey é português do Brasil (`pt-BR`): escreva nele e, daqui em diante, responda nele. "
      + "Termine este turno como diz o Working Agreement: diga o que mudou e recomende o próximo comando que eu posso dar.",
    );
  });

  it("is the revised English text for a Journey in English", () => {
    expect(openingMessage(FACTS, ENGLISH)).toBe(
      EN_PREFIX
      + "Read its briefing with `mirror identity get journey caderno-de-estudos` and write it whole, as its Working Agreement says, "
      + "keeping its title, its Status and every section you did not write. Make the Description one or two paragraphs of prose, with no lists or headings. "
      + "Add an `## Agentic Field` section with the main paths of the folder, what each holds and what it is for, "
      + "and a `## Trails` section with the findings, decisions and documents that will guide future requests, each with the path where it is documented. "
      + "Replace Stage and Current focus with what is true now. "
      + "If the folder holds more than the starting files, list it two levels deep first, skipping `node_modules` and caches. "
      + "If this Journey has children, only name them and leave what is theirs to them. "
      + "Fill in `project/readme.md` from what you understood of the proposal, keeping its sections. "
      + "Draw an icon for this Journey as `icon.svg` at the root of its folder: one central symbol, square with `viewBox=\"0 0 1024 1024\"`, "
      + "no text, no embedded images, no external references or scripts, at most three solid colours on a transparent background, "
      + "readable at 32 px on light and dark. "
      + "Convert it to `icon.png`, 1024 by 1024 with a transparent background, using a tool this machine already has and installing nothing, "
      + "and check that its corners are transparent; if there is no such tool, say so and keep only the SVG. "
      + "If either file already exists, leave it and tell me. "
      + "This Journey's language is English (`en`): write in it and reply in it from now on. "
      + "End this turn as the Working Agreement says: tell me what changed and recommend the next command I can give.",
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
    expect(bare.startsWith("Let's set up the Journey \"Solo\". Read its briefing with `mirror identity get journey solo` and write it whole")).toBe(true);
    expect(bare).not.toContain(", under ");
    expect(bare).not.toContain("I describe it");
    expect(bare).not.toContain("Its folder");
    const portuguese = openingMessage({ id: "solo", name: "Solo", chain: [], description: "   ", folder: "" }, PORTUGUESE);
    expect(portuguese.startsWith("Vamos configurar a Journey \"Solo\". Leia o briefing dela com `mirror identity get journey solo` e escreva-o inteiro")).toBe(true);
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

  it("asks no question, repeats none of the working agreement and ends as the agreement says", () => {
    for (const language of [ENGLISH, PORTUGUESE, SPANISH, undefined]) {
      const message = openingMessage(FACTS, language);
      expect(message).not.toContain("?");
      expect(message).not.toContain("process/agreements.md");
      expect(message).not.toContain("Working terms");
      expect(message).not.toContain("Done condition");
      expect(message.split(/\s+/).length).toBeLessThan(400);
      expect(message).toMatch(/(Working Agreement says: tell me what changed and recommend the next command|Working Agreement: diga o que mudou e recomende o próximo comando)/);
    }
  });

  it("asks for the icon and its conversion with a tool the machine already has, and says what to do without one", () => {
    expect(openingMessage(FACTS, ENGLISH)).toContain("using a tool this machine already has and installing nothing");
    expect(openingMessage(FACTS, ENGLISH)).toContain("if there is no such tool, say so and keep only the SVG");
    expect(openingMessage(FACTS, PORTUGUESE)).toContain("com uma ferramenta que esta máquina já tenha, sem instalar nada");
    expect(openingMessage(FACTS, PORTUGUESE)).toContain("se não houver ferramenta, diga isso e deixe só o SVG");
  });
});
