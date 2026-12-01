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
      folder !== "" && `A pasta dela é \`${folder}\`, onde o app já escreveu os arquivos iniciais.`,
      `Leia o briefing dela com \`mirror identity get journey ${facts.id}\` e escreva-o inteiro, como diz o Working Agreement dele, mantendo o título, o Status e toda seção que você não escreveu. Faça a Description com um ou dois parágrafos de prosa, sem listas nem subtítulos. Acrescente uma seção \`## Agentic Field\` com os principais caminhos da pasta, o que cada um guarda e para que serve, e uma seção \`## Trails\` com as descobertas, decisões e documentos que vão orientar pedidos futuros, cada um com o caminho onde está documentado. Troque o Stage e o Current focus pelo que é verdadeiro agora.`,
      "Se a pasta tiver mais do que os arquivos iniciais, liste-a até dois níveis antes, ignorando `node_modules` e caches. Se esta Journey tiver filhas, apenas nomeie-as e deixe o que é delas com elas. Preencha o `project/readme.md` com o que você entendeu da proposta, mantendo as seções dele.",
      "Desenhe um ícone para esta Journey em `icon.svg`, na raiz da pasta: um único símbolo central, quadrado, com `viewBox=\"0 0 1024 1024\"`, sem texto, sem imagens embutidas, sem referências externas nem scripts, com no máximo três cores sólidas sobre fundo transparente, legível em 32 px sobre fundo claro e escuro. Converta-o em `icon.png`, de 1024 por 1024 com fundo transparente, com uma ferramenta que esta máquina já tenha, sem instalar nada, e confira que os cantos ficaram transparentes; se não houver ferramenta, diga isso e deixe só o SVG. Se um dos dois arquivos já existir, não o substitua e me avise.",
      "O idioma desta Journey é português do Brasil (`pt-BR`): escreva nele e, daqui em diante, responda nele.",
      "Termine este turno como diz o Working Agreement: diga o que mudou e recomende o próximo comando que eu posso dar.",
    ]);
  }
  const languageSentence = language
    ? `This Journey's language is ${language.name} (\`${language.code}\`): write in it and reply in it from now on.`
    : "Write in the language its `## Language` section names, and reply in that language from now on.";
  return sentences([
    `Let's set up the Journey "${facts.name}"${chain ? `, under ${chain}` : ""}.`,
    description !== "" && `I describe it like this: "${description}".`,
    folder !== "" && `Its folder is \`${folder}\`, where the app has already written the starting files.`,
    `Read its briefing with \`mirror identity get journey ${facts.id}\` and write it whole, as its Working Agreement says, keeping its title, its Status and every section you did not write. Make the Description one or two paragraphs of prose, with no lists or headings. Add an \`## Agentic Field\` section with the main paths of the folder, what each holds and what it is for, and a \`## Trails\` section with the findings, decisions and documents that will guide future requests, each with the path where it is documented. Replace Stage and Current focus with what is true now.`,
    "If the folder holds more than the starting files, list it two levels deep first, skipping `node_modules` and caches. If this Journey has children, only name them and leave what is theirs to them. Fill in `project/readme.md` from what you understood of the proposal, keeping its sections.",
    "Draw an icon for this Journey as `icon.svg` at the root of its folder: one central symbol, square with `viewBox=\"0 0 1024 1024\"`, no text, no embedded images, no external references or scripts, at most three solid colours on a transparent background, readable at 32 px on light and dark. Convert it to `icon.png`, 1024 by 1024 with a transparent background, using a tool this machine already has and installing nothing, and check that its corners are transparent; if there is no such tool, say so and keep only the SVG. If either file already exists, leave it and tell me.",
    languageSentence,
    "End this turn as the Working Agreement says: tell me what changed and recommend the next command I can give.",
  ]);
}
