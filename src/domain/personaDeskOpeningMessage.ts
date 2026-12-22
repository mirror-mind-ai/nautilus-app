import type { JourneyLanguage } from "./journeyLanguages";
import { appTextLanguage } from "./journeyWorkingAgreement";

/**
 * CV-015.DS-002.TS-5: the message Start and set up places in a persona's composer, and Set up again places
 * once more. Like a Journey's (CR375, `journeyOpeningMessage.ts`) it is a pure composer, idempotent by
 * inspection: it says the end state a set-up desk has and the rule that reaches it from wherever the desk
 * is (read and compare first, leave what meets it, add what is missing, change only what differs, move and
 * delete nothing, change nothing when nothing is missing), so sending it twice changes nothing the second
 * time. The app puts in the facts it knows; nothing here sends anything.
 *
 * The words are the plan's appendix as the Navigator approved it on 2026-12-21, written by hand in English
 * and Brazilian Portuguese; another language gets the English text naming it. There is no icon to draw: a
 * persona has its image or medal.
 */
export type DeskOpeningFacts = {
  id: string;
  name: string;
  /** The desk's folder, as an absolute path the agent can use. */
  desk: string;
};

export function deskOpeningMessage({ id, name, desk }: DeskOpeningFacts, language: JourneyLanguage): string {
  if (appTextLanguage(language) === "pt-BR") {
    return [
      `Vamos montar a mesa de ${name}.`,
      `A pasta dela é \`${desk}\`.`,
      `Esta mensagem pode ser enviada mais de uma vez: antes de mudar qualquer coisa, leia o briefing com \`mirror identity get persona_briefing ${id}\`, liste a mesa até dois níveis e compare com cada ponto abaixo: deixe o que já o atende, acrescente o que falta e mude só o que difere, mantendo as minhas palavras. Não mova, renomeie nem apague nada. Se tudo já atender, não mude nada e diga isso.`,
      "O briefing está escrito inteiro, como diz o Working Agreement dele, mantendo toda seção que você não escreveu: uma `## Description` com um ou dois parágrafos de prosa, sem listas nem subtítulos, dizendo o que este papel faz por mim e como a mesa o serve, sem repetir o prompt dele; uma seção `## Desk` com os principais caminhos da mesa, o que cada um guarda e para que serve; e uma seção `## Trails` com as descobertas e os documentos que orientam pedidos futuros, cada um com o caminho onde está guardado.",
      "`agreements.md` guarda os acordos que já temos, cada um com a sua data e o seu motivo, e só a sua linha de abertura quando não houver nenhum. `journal.md` começa pelo dia em que a mesa foi montada. `dossier.md` guarda um primeiro retrato do meu território no domínio deste papel, a partir do que você sabe de mim pelo Mirror, cada item dizendo de onde veio, e nomeia o que ainda não se sabe em vez de adivinhar. `work/` existe.",
      "O idioma desta mesa é português do Brasil (`pt-BR`): escreva nele e, daqui em diante, responda nele.",
      "Termine este turno como diz o Working Agreement: diga o que mudou e o que já estava no lugar, e recomende o próximo comando que eu posso dar.",
    ].join(" ");
  }
  return [
    `Let's set up the desk of ${name}.`,
    `Its folder is \`${desk}\`.`,
    `This message can be sent more than once: before changing anything, read the briefing with \`mirror identity get persona_briefing ${id}\`, list the desk two levels deep, and compare them with each point below: leave what already meets it, add what is missing, and change only what differs, keeping my own words. Move, rename and delete nothing. If everything already meets it, change nothing and say so.`,
    "The briefing is written whole, as its Working Agreement says, keeping every section you did not write: a `## Description` of one or two paragraphs of prose, with no lists or headings, saying what this Role does for me and how its desk serves it, without repeating its prompt; a `## Desk` section with the main paths of the desk, what each holds and what it is for; and a `## Trails` section with the findings and documents that guide future requests, each with the path where it is kept.",
    "`agreements.md` holds the agreements we already have, each with its date and reason, and only its opening line when there are none. `journal.md` begins with the day the desk was set up. `dossier.md` holds a first picture of my territory in this Role's domain, from what you know of me through the Mirror, each item saying where it came from, and names what is still unknown instead of guessing it. `work/` exists.",
    `This desk's language is ${language.name} (\`${language.code}\`): write in it and reply in it from now on.`,
    "End this turn as the Working Agreement says: tell me what changed and what was already in place, and recommend the next command I can give.",
  ].join(" ");
}
