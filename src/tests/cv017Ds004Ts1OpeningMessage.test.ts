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
    + "A pasta dela é `~/Mirror Journeys/personal-growth/caderno-de-estudos`. ";
  const EN_PREFIX = "Let's set up the Journey \"Caderno de estudos\", under Vida pessoal / Personal growth. "
    + "I describe it like this: \"Anotações das minhas leituras do ano.\". "
    + "Its folder is `~/Mirror Journeys/personal-growth/caderno-de-estudos`. ";

  it("is the revised Portuguese text for a Journey in Brazilian Portuguese (CR375: written to be sent more than once)", () => {
    expect(openingMessage(FACTS, PORTUGUESE)).toBe(
      PT_PREFIX
      + "Esta mensagem pode ser enviada mais de uma vez: "
      + "antes de mudar qualquer coisa, leia o briefing com `mirror identity get journey caderno-de-estudos`, liste a pasta até dois níveis, ignorando `node_modules` e caches, e compare com cada ponto abaixo: "
      + "deixe o que já o atende, acrescente o que falta e mude só o que difere, mantendo as minhas palavras. "
      + "Não mova, renomeie nem apague nada. "
      + "Se tudo já atender, não mude nada e diga isso. "
      + "O briefing está escrito inteiro, como diz o Working Agreement dele, mantendo o título, o Status e toda seção que você não escreveu: "
      + "uma Description com um ou dois parágrafos de prosa, sem listas nem subtítulos; "
      + "uma seção `## Agentic Field` com os principais caminhos da pasta, o que cada um guarda e para que serve; "
      + "uma seção `## Trails` com as descobertas, decisões e documentos que orientam pedidos futuros, cada um com o caminho onde está documentado; "
      + "e um Stage e um Current focus que dizem o que é verdadeiro agora. "
      + "Onde a pasta já guarda em arquivos próprios o que o Working Agreement lista, não crie os arquivos que ele nomeia: "
      + "diga no Agentic Field qual arquivo dela guarda cada coisa. "
      + "Onde houver `project/readme.md`, ele diz o que você entendeu da proposta, mantendo as seções dele. "
      + "Se esta Journey tiver filhas, apenas nomeie-as. "
      + "Desenhe um ícone para esta Journey em `icon.svg`, na raiz da pasta: "
      + "um único símbolo central, quadrado, com `viewBox=\"0 0 1024 1024\"`, sem texto, sem imagens embutidas, sem referências externas nem scripts, com no máximo três cores sólidas sobre fundo transparente, legível em 32 px sobre fundo claro e escuro. "
      + "Converta-o em `icon.png`, de 1024 por 1024 com fundo transparente, com uma ferramenta que esta máquina já tenha, sem instalar nada, e confira que os cantos ficaram transparentes; "
      + "se não houver ferramenta, diga isso e deixe só o SVG. "
      + "Se um dos dois arquivos já existir, não o substitua e me avise. "
      + "Com o `icon.png` pronto, diga que ele vira a imagem da Journey por Use the Journey's icon, em Edit Journey. "
      + "O idioma desta Journey é português do Brasil (`pt-BR`): "
      + "escreva nele e, daqui em diante, responda nele. "
      + "Termine este turno como diz o Working Agreement: "
      + "diga o que mudou e o que já estava no lugar, e sugira, em palavras simples, o que eu poderia escrever para você em seguida, nunca um comando.",
    );
  });

  it("is the revised English text for a Journey in English (CR375: written to be sent more than once)", () => {
    expect(openingMessage(FACTS, ENGLISH)).toBe(
      EN_PREFIX
      + "This message can be sent more than once: "
      + "before changing anything, read the briefing with `mirror identity get journey caderno-de-estudos`, list the folder two levels deep, skipping `node_modules` and caches, and compare it with each point below: "
      + "leave what already meets it, add what is missing, and change only what differs, keeping my own words. "
      + "Move, rename and delete nothing. "
      + "If everything already meets it, change nothing and say so. "
      + "The briefing is written whole, as its Working Agreement says, keeping its title, its Status and every section you did not write: "
      + "a Description of one or two paragraphs of prose, with no lists or headings; "
      + "an `## Agentic Field` section with the main paths of the folder, what each holds and what it is for; "
      + "a `## Trails` section with the findings, decisions and documents that guide future requests, each with the path where it is documented; "
      + "and a Stage and a Current focus that say what is true now. "
      + "Where the folder already keeps what the Working Agreement lists in files of its own, create none of the files it names: "
      + "say in the Agentic Field which of its files holds each. "
      + "Where it has `project/readme.md`, it says what you understood of the proposal, keeping its sections. "
      + "If this Journey has children, only name them. "
      + "Draw an icon for this Journey as `icon.svg` at the root of its folder: "
      + "one central symbol, square with `viewBox=\"0 0 1024 1024\"`, no text, no embedded images, no external references or scripts, at most three solid colours on a transparent background, readable at 32 px on light and dark. "
      + "Convert it to `icon.png`, 1024 by 1024 with a transparent background, using a tool this machine already has and installing nothing, and check that its corners are transparent; "
      + "if there is no such tool, say so and keep only the SVG. "
      + "If either file already exists, leave it and tell me. "
      + "With `icon.png` ready, tell me Use the Journey's icon in Edit Journey makes it the Journey's image. "
      + "This Journey's language is English (`en`): "
      + "write in it and reply in it from now on. "
      + "End this turn as the Working Agreement says: "
      + "tell me what changed and what was already in place, and suggest, in plain words, what I could write to you next, never a command.",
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
    expect(bare.startsWith("Let's set up the Journey \"Solo\". This message can be sent more than once: before changing anything, read the briefing with `mirror identity get journey solo`")).toBe(true);
    expect(bare).not.toContain(", under ");
    expect(bare).not.toContain("I describe it");
    expect(bare).not.toContain("Its folder");
    const portuguese = openingMessage({ id: "solo", name: "Solo", chain: [], description: "   ", folder: "" }, PORTUGUESE);
    expect(portuguese.startsWith("Vamos configurar a Journey \"Solo\". Esta mensagem pode ser enviada mais de uma vez: antes de mudar qualquer coisa, leia o briefing com `mirror identity get journey solo`")).toBe(true);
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
      // CR440 (finding 7): one sentence naming the icon's button took the message past 400 words; the bound moved to 420.
      expect(message.split(/\s+/).length).toBeLessThan(430); // the plain-words sentence on what to write next took it from 417 to 425
      expect(message).toMatch(/(Working Agreement says: tell me what changed and what was already in place, and suggest, in plain words|Working Agreement: diga o que mudou e o que já estava no lugar, e sugira, em palavras simples)/);
    }
  });

  it("asks for the icon and its conversion with a tool the machine already has, and says what to do without one", () => {
    expect(openingMessage(FACTS, ENGLISH)).toContain("using a tool this machine already has and installing nothing");
    expect(openingMessage(FACTS, ENGLISH)).toContain("if there is no such tool, say so and keep only the SVG");
    expect(openingMessage(FACTS, PORTUGUESE)).toContain("com uma ferramenta que esta máquina já tenha, sem instalar nada");
    expect(openingMessage(FACTS, PORTUGUESE)).toContain("se não houver ferramenta, diga isso e deixe só o SVG");
  });
});
