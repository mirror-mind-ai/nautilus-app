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
      `Leia o briefing dela com \`mirror identity get journey ${facts.id}\`, deixe a Description mais clara se puder e acrescente uma seção \`## Agentic Field\` (o que há na pasta e por onde começar) e uma seção \`## Trails\` (os caminhos do trabalho recorrente), as duas curtas, escrevendo o briefing como diz o Working Agreement dele.`,
      "O idioma desta Journey é português do Brasil (`pt-BR`): escreva nele e, daqui em diante, responda nele.",
      "Depois me diga em poucas linhas o que escreveu.",
    ]);
  }
  const languageSentence = language
    ? `This Journey's language is ${language.name} (\`${language.code}\`): write in it and reply in it from now on.`
    : "Write in the language its `## Language` section names, and reply in that language from now on.";
  return sentences([
    `Let's set up the Journey "${facts.name}"${chain ? `, under ${chain}` : ""}.`,
    description !== "" && `I describe it like this: "${description}".`,
    folder !== "" && `Its folder is \`${folder}\`, where the app has already written the starting files.`,
    `Read its briefing with \`mirror identity get journey ${facts.id}\`, make its Description clearer if it can be, and add an \`## Agentic Field\` section (what is in the folder and where to look first) and a \`## Trails\` section (the paths for recurring work), both short, writing the briefing as its Working Agreement says.`,
    languageSentence,
    "Then tell me in a few lines what you wrote.",
  ]);
}
