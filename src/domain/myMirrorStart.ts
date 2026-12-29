/**
 * RS034 CR404: My Mirror, the Journey a Mirror made from now on starts in (the Core seeds it as `my-mirror`
 * from `mirror-mind@0.45.0-next.4`, C14), and the one thing its first screen offers, How do I Start.
 *
 * The Navigator settled on 2026-12-29 that it starts without a folder and without a setup, since the
 * conversation needs neither, and that its message is sent at once: the only start that sends, because the
 * person who has just arrived has nothing to read or change in a message they did not write. The label and
 * the message are written by hand in English and Brazilian Portuguese, like the setup message; any other
 * language gets the English ones naming it. The label departs from the rule that keeps the app's start
 * buttons in English, for this button only (decided 2026-12-28).
 *
 * The message asks for a short word on what the Mirror is and how it helps, an offer to answer questions
 * and to guide the person through the app, and the first Journey as the first step. It asks the agent to
 * end every answer with the next command the person can give, which the Mirror Guide's own text also says.
 */

import { appTextLanguage } from "./journeyWorkingAgreement";
import type { JourneyLanguage } from "./journeyLanguages";
import { choosePersona, type PersonaChoices } from "./personaChoice";

export const MY_MIRROR_JOURNEY_ID = "my-mirror";

/** RS034 CR420: the persona the Core seeds to answer in My Mirror, and names as its default persona. */
export const MIRROR_GUIDE_PERSONA_ID = "mirror-guide";

export function isMyMirror(journeyId: string): boolean {
  return journeyId === MY_MIRROR_JOURNEY_ID;
}

/**
 * RS034 CR420: the Guide fixed in My Mirror's Conversation (`key`, its composer draft's), with the choice a
 * person can make in any Journey, so it answers the first turn and the ones after until they change it. A
 * persona the person already chose there is theirs and stays.
 */
export function withMirrorGuide(choices: PersonaChoices, key: string): PersonaChoices {
  return Object.prototype.hasOwnProperty.call(choices, key) ? choices : choosePersona(choices, key, MIRROR_GUIDE_PERSONA_ID);
}

export function howDoIStartLabel(language: JourneyLanguage): string {
  return appTextLanguage(language) === "pt-BR" ? "Como eu começo" : "How do I Start";
}

export function howDoIStartMessage(language: JourneyLanguage): string {
  if (appTextLanguage(language) === "pt-BR") {
    return [
      "Acabei de criar o meu Mirror e ainda não o conheço.",
      "Em poucas palavras, me explique o que é o Mirror e como ele pode me ajudar, e diga que você está aqui para tirar as minhas dúvidas e me guiar pelo que o app faz.",
      "Termine sugerindo o meu primeiro passo, que é criar a minha primeira Journey, e me pergunte o que da minha vida ou do meu trabalho eu gostaria que ela acompanhasse.",
      "Responda em português do Brasil.",
      "Daqui em diante, termine cada resposta recomendando o próximo comando que eu posso dar.",
    ].join(" ");
  }
  return [
    "I have just created my Mirror and I do not know it yet.",
    "In a few words, tell me what the Mirror is and how it can help me, and say that you are here to answer my questions and to guide me through what the app does.",
    "End by suggesting my first step, which is to create my first Journey, and ask me what in my life or my work I would like it to accompany.",
    `Reply in ${language.name}.`,
    "From now on, end every answer by recommending the next command I can give.",
  ].join(" ");
}
