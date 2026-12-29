/**
 * CV-017.DS-004.TS-1: the message "Start and set up" places in the composer. Like the canvas prompts
 * (CR112) it is a pure composer: the app injects the facts it knows, the text carries only behaviour, and
 * nothing here sends anything. The person reads it, changes it and sends it.
 *
 * It is written by hand in English and Brazilian Portuguese (DS-003). Another kept language gets the
 * English text naming it; a Journey whose language this device does not keep gets the English text
 * pointing at the briefing's Language section, because the app never reads the language back from the
 * briefing. It asks no question and carries none of the working agreement, which is already in the
 * briefing the agent receives; it says what Agentic Field and Trails hold because the agreement does not.
 *
 * The Navigator revised the text on 2026-12-01, after the first try in the dev app and from the exploration's
 * own record: the briefing is written whole, the Description is prose, the folder is listed when it holds more
 * than the starting files, `project/readme.md` is filled in, the agent draws `icon.svg` and converts it to
 * `icon.png` with a tool the machine already has (the app converts nothing until DS-007, and that sentence
 * leaves with it), and the turn ends as the Working Agreement says.
 *
 * CR375 made it one message for every Journey and every time: a new one, one that existed before the app
 * set Journeys up, and one set up again after the app changed. Each part of the 2026-12-01 text is kept as a
 * point of the end state, under a rule that reaches it from wherever the Journey is (read and compare first,
 * leave what meets it, add what is missing, change only what differs, move and delete nothing, and change
 * nothing when nothing is missing), so sending it twice changes nothing the second time. A Journey with
 * files of its own is mapped onto them instead of being given the ones the Working Agreement names, and
 * the folder is no longer said to hold the starting files, which is true only of a new Journey.
 */

import { appTextLanguage } from "./journeyWorkingAgreement";
import type { JourneyLanguage } from "./journeyLanguages";

/** A long description must not push the request down the message. */
export const OPENING_DESCRIPTION_MAX_CHARS = 600;

export type OpeningFacts = {
  id: string;
  name: string;
  /** The names from the root to this Journey's parent; empty for a root Journey. */
  chain: readonly string[];
  description?: string;
  /** The folder the Journey's turn runs in, as an absolute path the agent can use. */
  folder?: string;
};

function oneLine(description: string | undefined): string {
  const line = (description ?? "").replace(/\s+/g, " ").trim();
  if (!line) return "";
  const letters = Array.from(line);
  return letters.length > OPENING_DESCRIPTION_MAX_CHARS ? `${letters.slice(0, OPENING_DESCRIPTION_MAX_CHARS).join("")}…` : line;
}

function sentences(parts: ReadonlyArray<string | false>): string {
  return parts.filter((part): part is string => part !== false && part !== "").join(" ");
}

export function openingMessage(facts: OpeningFacts, language: JourneyLanguage | undefined): string {
  const description = oneLine(facts.description);
  const folder = facts.folder?.trim() ?? "";
  const chain = facts.chain.join(" / ");
  if (language && appTextLanguage(language) === "pt-BR") {
    return sentences([
      `Vamos configurar a Journey "${facts.name}"${chain ? `, dentro de ${chain}` : ""}.`,
      description !== "" && `Eu a descrevo assim: "${description}".`,
      folder !== "" && `A pasta dela é \`${folder}\`.`,
      `Esta mensagem pode ser enviada mais de uma vez: antes de mudar qualquer coisa, leia o briefing com \`mirror identity get journey ${facts.id}\`, liste a pasta até dois níveis, ignorando \`node_modules\` e caches, e compare com cada ponto abaixo: deixe o que já o atende, acrescente o que falta e mude só o que difere, mantendo as minhas palavras. Não mova, renomeie nem apague nada. Se tudo já atender, não mude nada e diga isso.`,
      "O briefing está escrito inteiro, como diz o Working Agreement dele, mantendo o título, o Status e toda seção que você não escreveu: uma Description com um ou dois parágrafos de prosa, sem listas nem subtítulos; uma seção `## Agentic Field` com os principais caminhos da pasta, o que cada um guarda e para que serve; uma seção `## Trails` com as descobertas, decisões e documentos que orientam pedidos futuros, cada um com o caminho onde está documentado; e um Stage e um Current focus que dizem o que é verdadeiro agora.",
      "Onde a pasta já guarda em arquivos próprios o que o Working Agreement lista, não crie os arquivos que ele nomeia: diga no Agentic Field qual arquivo dela guarda cada coisa. Onde houver `project/readme.md`, ele diz o que você entendeu da proposta, mantendo as seções dele. Se esta Journey tiver filhas, apenas nomeie-as.",
      "Desenhe um ícone para esta Journey em `icon.svg`, na raiz da pasta: um único símbolo central, quadrado, com `viewBox=\"0 0 1024 1024\"`, sem texto, sem imagens embutidas, sem referências externas nem scripts, com no máximo três cores sólidas sobre fundo transparente, legível em 32 px sobre fundo claro e escuro. Converta-o em `icon.png`, de 1024 por 1024 com fundo transparente, com uma ferramenta que esta máquina já tenha, sem instalar nada, e confira que os cantos ficaram transparentes; se não houver ferramenta, diga isso e deixe só o SVG. Se um dos dois arquivos já existir, não o substitua e me avise.",
      // CR440 (finding 7): the icon becomes the image only when the person chooses it, with CR429's button.
      "Com o `icon.png` pronto, diga que ele vira a imagem da Journey por Use the Journey's icon, em Edit Journey.",
      "O idioma desta Journey é português do Brasil (`pt-BR`): escreva nele e, daqui em diante, responda nele.",
      "Termine este turno como diz o Working Agreement: diga o que mudou e o que já estava no lugar, e sugira, em palavras simples, o que eu poderia escrever para você em seguida, nunca um comando.",
    ]);
  }
  const languageSentence = language
    ? `This Journey's language is ${language.name} (\`${language.code}\`): write in it and reply in it from now on.`
    : "Write in the language its `## Language` section names, and reply in that language from now on.";
  return sentences([
    `Let's set up the Journey "${facts.name}"${chain ? `, under ${chain}` : ""}.`,
    description !== "" && `I describe it like this: "${description}".`,
    folder !== "" && `Its folder is \`${folder}\`.`,
    `This message can be sent more than once: before changing anything, read the briefing with \`mirror identity get journey ${facts.id}\`, list the folder two levels deep, skipping \`node_modules\` and caches, and compare it with each point below: leave what already meets it, add what is missing, and change only what differs, keeping my own words. Move, rename and delete nothing. If everything already meets it, change nothing and say so.`,
    "The briefing is written whole, as its Working Agreement says, keeping its title, its Status and every section you did not write: a Description of one or two paragraphs of prose, with no lists or headings; an `## Agentic Field` section with the main paths of the folder, what each holds and what it is for; a `## Trails` section with the findings, decisions and documents that guide future requests, each with the path where it is documented; and a Stage and a Current focus that say what is true now.",
    "Where the folder already keeps what the Working Agreement lists in files of its own, create none of the files it names: say in the Agentic Field which of its files holds each. Where it has `project/readme.md`, it says what you understood of the proposal, keeping its sections. If this Journey has children, only name them.",
    "Draw an icon for this Journey as `icon.svg` at the root of its folder: one central symbol, square with `viewBox=\"0 0 1024 1024\"`, no text, no embedded images, no external references or scripts, at most three solid colours on a transparent background, readable at 32 px on light and dark. Convert it to `icon.png`, 1024 by 1024 with a transparent background, using a tool this machine already has and installing nothing, and check that its corners are transparent; if there is no such tool, say so and keep only the SVG. If either file already exists, leave it and tell me.",
    "With `icon.png` ready, tell me Use the Journey's icon in Edit Journey makes it the Journey's image.",
    languageSentence,
    "End this turn as the Working Agreement says: tell me what changed and what was already in place, and suggest, in plain words, what I could write to you next, never a command.",
  ]);
}
