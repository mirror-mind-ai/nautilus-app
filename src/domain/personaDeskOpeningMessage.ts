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
 * and Brazilian Portuguese; another language gets the English text naming it.
 *
 * RS045.CR425 (approved 2026-12-26) reverses DS-002's "no icon to draw" for the persona that has neither image nor
 * medal: the app says which it is, and the agent draws `icon.svg` and `icon.png` at the desk only then, on a solid
 * square that the round avatar does not cut. The person chooses the drawn icon as the image; nothing takes it alone.
 */
export type DeskOpeningFacts = {
  id: string;
  name: string;
  /** The desk's folder, as an absolute path the agent can use. */
  desk: string;
  /** Whether the persona already has an image or a medal on this device; only one with neither is asked for an icon. */
  hasImage: boolean;
};

export function deskOpeningMessage({ id, name, desk, hasImage }: DeskOpeningFacts, language: JourneyLanguage): string {
  if (appTextLanguage(language) === "pt-BR") {
    return [
      `Vamos montar a mesa de ${name}.`,
      `A pasta dela é \`${desk}\`.`,
      `Esta mensagem pode ser enviada mais de uma vez: antes de mudar qualquer coisa, leia o briefing com \`mirror identity get persona_briefing ${id}\`, liste a mesa até dois níveis e compare com cada ponto abaixo: deixe o que já o atende, acrescente o que falta e mude só o que difere, mantendo as minhas palavras. Não mova, renomeie nem apague nada. Se tudo já atender, não mude nada e diga isso.`,
      "O briefing está escrito inteiro, como diz o Working Agreement dele, mantendo toda seção que você não escreveu: uma `## Description` com um ou dois parágrafos de prosa, sem listas nem subtítulos, dizendo o que este papel faz por mim e como a mesa o serve, sem repetir o prompt dele; uma seção `## Desk` com os principais caminhos da mesa, o que cada um guarda e para que serve; e uma seção `## Trails` com as descobertas e os documentos que orientam pedidos futuros, cada um com o caminho onde está guardado.",
      "`agreements.md` guarda os acordos que já temos, cada um com a sua data e o seu motivo, e só a sua linha de abertura quando não houver nenhum. `journal.md` começa pelo dia em que a mesa foi montada. `dossier.md` guarda um primeiro retrato do meu território no domínio deste papel, a partir do que você sabe de mim pelo Mirror, cada item dizendo de onde veio, e nomeia o que ainda não se sabe em vez de adivinhar. `work/` existe.",
      hasImage
        ? "Esta persona já tem a sua imagem: não desenhe ícone."
        : "Esta persona ainda não tem imagem, então desenhe um ícone para ela em `icon.svg`, nesta pasta: um único símbolo central para o que este papel faz, sem texto, sobre um fundo quadrado liso de uma cor só, com o símbolo dentro do círculo central para que o avatar redondo não corte nada dele; quadrado, com `viewBox=\"0 0 1024 1024\"`, sem imagens embutidas, sem referências externas nem scripts, com no máximo três cores lisas, legível a 32 px sobre uma superfície clara e uma escura. Converta-o para `icon.png`, de 1024 px, com uma ferramenta que esta máquina já tenha, e não instale nada. Se um dos dois arquivos já existir, deixe-o."
          // CR440 (finding 7): the icon becomes the image only when the person chooses it, with CR425's button.
          + " Com o `icon.png` pronto, diga que ele vira a imagem da persona por Use the desk's icon, no Edit… dela.",
      "O idioma desta mesa é português do Brasil (`pt-BR`): escreva nele e, daqui em diante, responda nele.",
      "Termine este turno como diz o Working Agreement: diga o que mudou e o que já estava no lugar, e sugira, em palavras simples, o que eu poderia escrever para você em seguida, nunca um comando.",
    ].join(" ");
  }
  return [
    `Let's set up the desk of ${name}.`,
    `Its folder is \`${desk}\`.`,
    `This message can be sent more than once: before changing anything, read the briefing with \`mirror identity get persona_briefing ${id}\`, list the desk two levels deep, and compare them with each point below: leave what already meets it, add what is missing, and change only what differs, keeping my own words. Move, rename and delete nothing. If everything already meets it, change nothing and say so.`,
    "The briefing is written whole, as its Working Agreement says, keeping every section you did not write: a `## Description` of one or two paragraphs of prose, with no lists or headings, saying what this Role does for me and how its desk serves it, without repeating its prompt; a `## Desk` section with the main paths of the desk, what each holds and what it is for; and a `## Trails` section with the findings and documents that guide future requests, each with the path where it is kept.",
    "`agreements.md` holds the agreements we already have, each with its date and reason, and only its opening line when there are none. `journal.md` begins with the day the desk was set up. `dossier.md` holds a first picture of my territory in this Role's domain, from what you know of me through the Mirror, each item saying where it came from, and names what is still unknown instead of guessing it. `work/` exists.",
    hasImage
      ? "This persona already has its image: draw no icon."
      : "This persona has no image yet, so draw an icon for it as `icon.svg` in this folder: one central symbol for what this Role does, with no text, on a solid square background of one colour, the symbol kept inside the central circle so the round avatar cuts nothing of it; square with `viewBox=\"0 0 1024 1024\"`, no embedded images, no external references or scripts, at most three solid colours, readable at 32 px on a light and a dark surface. Convert it to `icon.png`, 1024 px, with a tool this machine already has, and install nothing. If either file already exists, leave it."
        + " With `icon.png` ready, tell me Use the desk's icon in its Edit… makes it the persona's image.",
    `This desk's language is ${language.name} (\`${language.code}\`): write in it and reply in it from now on.`,
    "End this turn as the Working Agreement says: tell me what changed and what was already in place, and suggest, in plain words, what I could write to you next, never a command.",
  ].join(" ");
}
