import { describe, expect, it } from "vitest";
import { ENGLISH, journeyLanguageByCode } from "../domain/journeyLanguages";
import { deskOpeningMessage } from "../domain/personaDeskOpeningMessage";

/**
 * CV-015.DS-002.TS-5: the message Start and set up places for a persona's desk, in the words the Navigator
 * approved with the plan on 2026-12-21. A change here is a change in the plan's appendix.
 */
const coach = { id: "coach", name: "Coach", desk: "/Users/ana/Mirror Personas/coach" };

const ENGLISH_MESSAGE =
  "Let's set up the desk of Coach. Its folder is `/Users/ana/Mirror Personas/coach`. This message can be sent more than once: before changing anything, read the briefing with `mirror identity get persona_briefing coach`, list the desk two levels deep, and compare them with each point below: leave what already meets it, add what is missing, and change only what differs, keeping my own words. Move, rename and delete nothing. If everything already meets it, change nothing and say so. The briefing is written whole, as its Working Agreement says, keeping every section you did not write: a `## Description` of one or two paragraphs of prose, with no lists or headings, saying what this Role does for me and how its desk serves it, without repeating its prompt; a `## Desk` section with the main paths of the desk, what each holds and what it is for; and a `## Trails` section with the findings and documents that guide future requests, each with the path where it is kept. `agreements.md` holds the agreements we already have, each with its date and reason, and only its opening line when there are none. `journal.md` begins with the day the desk was set up. `dossier.md` holds a first picture of my territory in this Role's domain, from what you know of me through the Mirror, each item saying where it came from, and names what is still unknown instead of guessing it. `work/` exists. This desk's language is English (`en`): write in it and reply in it from now on. End this turn as the Working Agreement says: tell me what changed and what was already in place, and recommend the next command I can give.";

const PORTUGUESE_MESSAGE =
  "Vamos montar a mesa de Coach. A pasta dela é `/Users/ana/Mirror Personas/coach`. Esta mensagem pode ser enviada mais de uma vez: antes de mudar qualquer coisa, leia o briefing com `mirror identity get persona_briefing coach`, liste a mesa até dois níveis e compare com cada ponto abaixo: deixe o que já o atende, acrescente o que falta e mude só o que difere, mantendo as minhas palavras. Não mova, renomeie nem apague nada. Se tudo já atender, não mude nada e diga isso. O briefing está escrito inteiro, como diz o Working Agreement dele, mantendo toda seção que você não escreveu: uma `## Description` com um ou dois parágrafos de prosa, sem listas nem subtítulos, dizendo o que este papel faz por mim e como a mesa o serve, sem repetir o prompt dele; uma seção `## Desk` com os principais caminhos da mesa, o que cada um guarda e para que serve; e uma seção `## Trails` com as descobertas e os documentos que orientam pedidos futuros, cada um com o caminho onde está guardado. `agreements.md` guarda os acordos que já temos, cada um com a sua data e o seu motivo, e só a sua linha de abertura quando não houver nenhum. `journal.md` começa pelo dia em que a mesa foi montada. `dossier.md` guarda um primeiro retrato do meu território no domínio deste papel, a partir do que você sabe de mim pelo Mirror, cada item dizendo de onde veio, e nomeia o que ainda não se sabe em vez de adivinhar. `work/` existe. O idioma desta mesa é português do Brasil (`pt-BR`): escreva nele e, daqui em diante, responda nele. Termine este turno como diz o Working Agreement: diga o que mudou e o que já estava no lugar, e recomende o próximo comando que eu posso dar.";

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
    const message = deskOpeningMessage({ id: "prompt-engineer", name: "Prompt Engineer", desk: "C:\\Users\\ana\\Mirror Personas\\prompt-engineer" }, ENGLISH);
    expect(message).toContain("Let's set up the desk of Prompt Engineer.");
    expect(message).toContain("`mirror identity get persona_briefing prompt-engineer`");
    expect(message).toContain("Its folder is `C:\\Users\\ana\\Mirror Personas\\prompt-engineer`.");
  });

  it("stays under 400 words in each language", () => {
    expect(words(ENGLISH_MESSAGE)).toBeLessThan(400);
    expect(words(PORTUGUESE_MESSAGE)).toBeLessThan(400);
  });
});
