import { describe, expect, it } from "vitest";
import { ENGLISH, journeyLanguageByCode } from "../domain/journeyLanguages";
import { deskOpeningMessage } from "../domain/personaDeskOpeningMessage";

/**
 * CV-015.DS-002.TS-5: the message Start and set up places for a persona's desk, in the words the Navigator
 * approved with the plan on 2026-12-21. A change here is a change in the plan's appendix.
 */
const coach = { id: "coach", name: "Coach", desk: "/Users/ana/Mirror Personas/coach", hasImage: true };

const ENGLISH_MESSAGE =
  "Let's set up the desk of Coach. Its folder is `/Users/ana/Mirror Personas/coach`. This message can be sent more than once: before changing anything, read the briefing with `mirror identity get persona_briefing coach`, list the desk two levels deep, and compare them with each point below: leave what already meets it, add what is missing, and change only what differs, keeping my own words. Move, rename and delete nothing. If everything already meets it, change nothing and say so. The briefing is written whole, as its Working Agreement says, keeping every section you did not write: a `## Description` of one or two paragraphs of prose, with no lists or headings, saying what this Role does for me and how its desk serves it, without repeating its prompt; a `## Desk` section with the main paths of the desk, what each holds and what it is for; and a `## Trails` section with the findings and documents that guide future requests, each with the path where it is kept. `agreements.md` holds the agreements we already have, each with its date and reason, and only its opening line when there are none. `journal.md` begins with the day the desk was set up. `dossier.md` holds a first picture of my territory in this Role's domain, from what you know of me through the Mirror, each item saying where it came from, and names what is still unknown instead of guessing it. `work/` exists. This persona already has its image: draw no icon. This desk's language is English (`en`): write in it and reply in it from now on. End this turn as the Working Agreement says: tell me what changed and what was already in place, and suggest, in plain words, what I could write to you next, never a command.";

const PORTUGUESE_MESSAGE =
  "Vamos montar a mesa de Coach. A pasta dela é `/Users/ana/Mirror Personas/coach`. Esta mensagem pode ser enviada mais de uma vez: antes de mudar qualquer coisa, leia o briefing com `mirror identity get persona_briefing coach`, liste a mesa até dois níveis e compare com cada ponto abaixo: deixe o que já o atende, acrescente o que falta e mude só o que difere, mantendo as minhas palavras. Não mova, renomeie nem apague nada. Se tudo já atender, não mude nada e diga isso. O briefing está escrito inteiro, como diz o Working Agreement dele, mantendo toda seção que você não escreveu: uma `## Description` com um ou dois parágrafos de prosa, sem listas nem subtítulos, dizendo o que este papel faz por mim e como a mesa o serve, sem repetir o prompt dele; uma seção `## Desk` com os principais caminhos da mesa, o que cada um guarda e para que serve; e uma seção `## Trails` com as descobertas e os documentos que orientam pedidos futuros, cada um com o caminho onde está guardado. `agreements.md` guarda os acordos que já temos, cada um com a sua data e o seu motivo, e só a sua linha de abertura quando não houver nenhum. `journal.md` começa pelo dia em que a mesa foi montada. `dossier.md` guarda um primeiro retrato do meu território no domínio deste papel, a partir do que você sabe de mim pelo Mirror, cada item dizendo de onde veio, e nomeia o que ainda não se sabe em vez de adivinhar. `work/` existe. Esta persona já tem a sua imagem: não desenhe ícone. O idioma desta mesa é português do Brasil (`pt-BR`): escreva nele e, daqui em diante, responda nele. Termine este turno como diz o Working Agreement: diga o que mudou e o que já estava no lugar, e sugira, em palavras simples, o que eu poderia escrever para você em seguida, nunca um comando.";

const words = (text: string) => text.split(/\s+/).filter(Boolean).length;

describe("the desk's setup message is the approved words", () => {
  it("in English", () => {
    expect(deskOpeningMessage(coach, ENGLISH)).toBe(ENGLISH_MESSAGE);
  });

  it("in Brazilian Portuguese", () => {
    expect(deskOpeningMessage(coach, journeyLanguageByCode("pt-BR")!)).toBe(PORTUGUESE_MESSAGE);
  });

  it("in another language, the English text naming it", () => {
    const message = deskOpeningMessage(coach, journeyLanguageByCode("es")!);
    expect(message).toBe(ENGLISH_MESSAGE.replace("This desk's language is English (`en`)", "This desk's language is Spanish (`es`)"));
  });

  it("carries the persona's name, its id where a command needs it, and its desk", () => {
    const message = deskOpeningMessage({ id: "prompt-engineer", name: "Prompt Engineer", desk: "C:\\Users\\ana\\Mirror Personas\\prompt-engineer", hasImage: false }, ENGLISH);
    expect(message).toContain("Let's set up the desk of Prompt Engineer.");
    expect(message).toContain("`mirror identity get persona_briefing prompt-engineer`");
    expect(message).toContain("Its folder is `C:\\Users\\ana\\Mirror Personas\\prompt-engineer`.");
  });

  it("stays under 400 words in each language", () => {
    expect(words(ENGLISH_MESSAGE)).toBeLessThan(400);
    expect(words(PORTUGUESE_MESSAGE)).toBeLessThan(400);
  });
});

/**
 * RS045.CR425: the icon, in the words the Navigator approved on 2026-12-26. A persona with no image is asked for
 * one at its desk; one with an image or a medal is told to draw none. The app knows which, as it knows the language.
 * CR440 (finding 7): the drawing ends by asking the agent to say where the icon becomes the image.
 */
const DRAW_ENGLISH = "This persona has no image yet, so draw an icon for it as `icon.svg` in this folder: one central symbol for what this Role does, with no text, on a solid square background of one colour, the symbol kept inside the central circle so the round avatar cuts nothing of it; square with `viewBox=\"0 0 1024 1024\"`, no embedded images, no external references or scripts, at most three solid colours, readable at 32 px on a light and a dark surface. Convert it to `icon.png`, 1024 px, with a tool this machine already has, and install nothing. If either file already exists, leave it. With `icon.png` ready, tell me Use the desk's icon in its Edit… makes it the persona's image.";
const DRAW_PORTUGUESE = "Esta persona ainda não tem imagem, então desenhe um ícone para ela em `icon.svg`, nesta pasta: um único símbolo central para o que este papel faz, sem texto, sobre um fundo quadrado liso de uma cor só, com o símbolo dentro do círculo central para que o avatar redondo não corte nada dele; quadrado, com `viewBox=\"0 0 1024 1024\"`, sem imagens embutidas, sem referências externas nem scripts, com no máximo três cores lisas, legível a 32 px sobre uma superfície clara e uma escura. Converta-o para `icon.png`, de 1024 px, com uma ferramenta que esta máquina já tenha, e não instale nada. Se um dos dois arquivos já existir, deixe-o. Com o `icon.png` pronto, diga que ele vira a imagem da persona por Use the desk's icon, no Edit… dela.";
const HAS_ENGLISH = "This persona already has its image: draw no icon.";
const HAS_PORTUGUESE = "Esta persona já tem a sua imagem: não desenhe ícone.";

describe("RS045.CR425: the icon in the desk's setup message", () => {
  const bare = { ...coach, hasImage: false };

  it("asks a persona with no image for an icon at its desk, in both languages, in place of the sentence that says it has one", () => {
    expect(deskOpeningMessage(bare, ENGLISH)).toBe(ENGLISH_MESSAGE.replace(HAS_ENGLISH, DRAW_ENGLISH));
    expect(deskOpeningMessage(bare, journeyLanguageByCode("pt-BR")!)).toBe(PORTUGUESE_MESSAGE.replace(HAS_PORTUGUESE, DRAW_PORTUGUESE));
  });

  it("tells a persona with an image or a medal to draw none", () => {
    expect(deskOpeningMessage(coach, ENGLISH)).toContain(HAS_ENGLISH);
    expect(deskOpeningMessage(coach, ENGLISH)).not.toContain("icon.svg");
    expect(deskOpeningMessage(coach, journeyLanguageByCode("pt-BR")!)).not.toContain("icon.svg");
  });

  it("asks for the round avatar's look and leaves a file that is there", () => {
    const message = deskOpeningMessage(bare, ENGLISH);
    expect(message).toContain("on a solid square background of one colour, the symbol kept inside the central circle");
    expect(message).toContain("If either file already exists, leave it.");
    expect(message).toContain("install nothing");
  });

  it("stays under 450 words with the icon's request, which the approved words put above DS-002's 400 in Portuguese", () => {
    expect(words(deskOpeningMessage(bare, ENGLISH))).toBeLessThan(450);
    expect(words(deskOpeningMessage(bare, journeyLanguageByCode("pt-BR")!))).toBeLessThan(450);
  });
});
