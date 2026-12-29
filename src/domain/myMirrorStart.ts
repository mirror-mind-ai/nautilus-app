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
 * end every answer with what the person could write next, in plain words (the first try said "command" and
 * the model answered with a terminal command, 2026-12-29), which the Mirror Guide's own text also says.
 * In the same validation the Guide made the first Journey with the `mirror` command, which the list did not
 * show, so the message asks it to guide the person through the app's own + New Journey instead, and to read
 * the Nautilus manual for questions about the app. This is the app's to say: the Guide's text is the Core's,
 * and holds in a terminal as well.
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

/** The first screen's title: a question, not the Journey's name, which the header already shows. */
export function howDoIStartTitle(language: JourneyLanguage): string {
  return appTextLanguage(language) === "pt-BR" ? "Vamos Começar?" : "Ready to start?";
}

/** What the first screen says before the button: where the person is, and what pressing it does. */
export function howDoIStartIntro(language: JourneyLanguage): string[] {
  if (appTextLanguage(language) === "pt-BR") {
    return [
      "Boas-vindas ao Nautilus, o app que leva a inteligência contextual do Mirror Mind aos agentes de IA com que você trabalha: eles passam a conhecer quem você é, o que você faz e onde está o seu trabalho.",
      "Ao apertar o botão, você inicia a jornada Meu Mirror, onde a persona Mirror Guide se apresenta, explica em poucas palavras o que é o Mirror e como ele pode ajudar você, e sugere o seu primeiro passo: criar a sua primeira Journey. Volte a essa jornada ou acione essa persona sempre que precisar de ajuda para entender ou operar o Mirror.",
    ];
  }
  return [
    "Welcome to Nautilus, the app that brings the contextual intelligence of Mirror Mind to the AI agents you work with, so they know who you are, what you do and where your work is.",
    "When you press the button, you start the Journey My Mirror, where the Mirror Guide persona introduces itself, says in a few words what the Mirror is and how it can help you, and suggests your first step: creating your first Journey. Come back to this Journey or call this persona whenever you need help understanding or operating the Mirror.",
  ];
}

export function howDoIStartLabel(language: JourneyLanguage): string {
  return appTextLanguage(language) === "pt-BR" ? "Comece agora" : "Start now";
}

/**
 * RS034 CR439: Skip, beside the button, starts the conversation without the Guide's first message, for a person
 * who already knows the Mirror; the line under it says where it leads. Proposed in CR440, to be reviewed by the
 * Navigator in the dev build.
 */
export function howDoIStartSkipLabel(language: JourneyLanguage): string {
  return appTextLanguage(language) === "pt-BR" ? "Pular" : "Skip";
}

export function howDoIStartSkipLine(language: JourneyLanguage): string {
  return appTextLanguage(language) === "pt-BR"
    ? "Pular abre o app na hora, sem a apresentação do Guia; o Guia continua à mão com @mirror-guide."
    : "Skip opens the app at once, without the Guide's introduction; the Guide stays at hand with @mirror-guide.";
}

export function howDoIStartMessage(language: JourneyLanguage): string {
  if (appTextLanguage(language) === "pt-BR") {
    return [
      "Acabei de criar o meu Mirror e ainda não o conheço.",
      "Em poucas palavras, me explique o que é o Mirror e como ele pode me ajudar, e diga que você está aqui para tirar as minhas dúvidas e me guiar pelo que o app faz.",
      "Termine sugerindo o meu primeiro passo, que é criar a minha primeira Journey, e me pergunte o que da minha vida ou do meu trabalho eu gostaria que ela acompanhasse.",
    "Quando for a hora de criá-la, me guie pelo próprio app: a aba Journeys na barra lateral, o botão + New Journey e os campos que ele pede; não a crie você mesmo, para que o app a prepare e a mostre na minha lista.",
    "Quando eu concordar com o nome, o slug e a descrição, escreva também um link que abre o formulário já preenchido, assim: [Criar esta Journey](<nautilus:new-journey?name=NOME&slug=SLUG&description=DESCRIÇÃO>), com os textos combinados no lugar, escritos como estão, sem os caracteres & ou > dentro deles. Nada é criado até eu confirmar no formulário.",
    "Para qualquer dúvida sobre o app, leia antes o manual do Nautilus.",
      "Responda em português do Brasil.",
      "Daqui em diante, termine cada resposta sugerindo, em palavras simples, o que eu poderia escrever para você em seguida, nunca um comando de terminal.",
    ].join(" ");
  }
  return [
    "I have just created my Mirror and I do not know it yet.",
    "In a few words, tell me what the Mirror is and how it can help me, and say that you are here to answer my questions and to guide me through what the app does.",
    "End by suggesting my first step, which is to create my first Journey, and ask me what in my life or my work I would like it to accompany.",
    "When it is time to create it, guide me through the app itself: the Journeys tab in the sidebar, the + New Journey button and the fields it asks for; do not create it yourself, so that the app prepares it and shows it in my list.",
    "When I agree to the name, the slug and the description, also write a link that opens the form already filled in, like this: [Create this Journey](<nautilus:new-journey?name=NAME&slug=SLUG&description=DESCRIPTION>), with the agreed texts in their place, written as they are, without the characters & or > inside them. Nothing is created until I confirm in the form.",
    "For any question about the app, read the Nautilus manual first.",
    `Reply in ${language.name}.`,
    "From now on, end every answer by suggesting, in plain words, what I could write to you next, never a terminal command.",
  ].join(" ");
}
