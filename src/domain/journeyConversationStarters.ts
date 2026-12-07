/**
 * CR346: the four messages the starting buttons place in the Composer, in the Journey's language.
 * The labels stay in English with the rest of the interface; only what lands in the Composer, which
 * the person reads and the agent answers, follows the Journey. A Journey whose language the app has
 * no text for gets the English message and a sentence that names the language, as "Start and set up"
 * does. Nothing here sends anything: the Composer receives the text and the person decides.
 */

import type { JourneyLanguage } from "./journeyLanguages";
import { appTextLanguage } from "./journeyWorkingAgreement";

export type ConversationStarter = { label: string; message: string };

const ENGLISH_MESSAGES = [
  "Summarize the current state of this Journey and identify the most important next step.",
  "Help me explore the main tension in this Journey before deciding what to do.",
  "Review what has already been accomplished and what now needs continuity.",
  "I want to think out loud about this Journey. Help me clarify the thread without rushing to a conclusion.",
];

const PORTUGUESE_MESSAGES = [
  "Resuma o estado atual desta Journey e aponte o próximo passo mais importante.",
  "Ajude-me a explorar a principal tensão desta Journey antes de eu decidir o que fazer.",
  "Revise o que já foi realizado e o que agora precisa de continuidade.",
  "Quero pensar em voz alta sobre esta Journey. Ajude-me a clarear o fio, sem correr para uma conclusão.",
];

const LABELS = ["Understand where we are", "Explore the current tension", "Recognize what wants continuity", "Think out loud"];

export function conversationStarters(language: JourneyLanguage | undefined): ConversationStarter[] {
  const portuguese = language !== undefined && appTextLanguage(language) === "pt-BR";
  const naming = language !== undefined && !portuguese && language.code !== "en"
    ? ` This Journey's language is ${language.name} (\`${language.code}\`): reply in it.`
    : "";
  const messages = portuguese ? PORTUGUESE_MESSAGES : ENGLISH_MESSAGES;
  return LABELS.map((label, index) => ({ label, message: `${messages[index]}${naming}` }));
}
