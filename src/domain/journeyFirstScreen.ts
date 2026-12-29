/**
 * CR440 (findings 4 and 5, CR438): the words of a Journey's first screens, approved by the Navigator on
 * 2026-12-29. The buttons keep their English labels with the rest of the interface; the sentences follow
 * the Journey's language, as the start texts of CR404 do: Brazilian Portuguese for a pt-BR Journey, English
 * for every other.
 */

import type { JourneyLanguage } from "./journeyLanguages";
import { appTextLanguage } from "./journeyWorkingAgreement";

export type FirstScreenLanguage = "en" | "pt-BR";

export function firstScreenLanguage(language: JourneyLanguage | undefined): FirstScreenLanguage {
  return language !== undefined && appTextLanguage(language) === "pt-BR" ? "pt-BR" : "en";
}

/** The not-started screen of a Journey offered Start and set up. */
export function journeySetupScreen(name: string, language: FirstScreenLanguage): { title: string; sentence: string } {
  return language === "pt-BR"
    ? {
      title: `Configure ${name}`,
      sentence: "Configurar escreve o briefing desta Journey e um mapa da pasta dela, para que o agente saiba para que ela serve e onde está o seu trabalho. É feito uma vez; Set up this Journey again atualiza depois.",
    }
    : {
      title: `Set up ${name}`,
      sentence: "Setting up writes this Journey's briefing and a map of its folder, so the agent knows what the Journey is for and where your work is. It is done once; Set up this Journey again brings it up to date.",
    };
}

/**
 * Over the Composer while it holds a Journey's setup message. Reworded on 2026-12-29 after the Navigator's
 * first walk: it says what the message builds, a memory structure, and recommends sending it as it is.
 */
export function journeySetupLine(language: FirstScreenLanguage): string {
  return language === "pt-BR"
    ? "Esta é a mensagem de configuração que o Nautilus escreveu para esta Journey. Leia, mude o que quiser e envie: o prompt instrui o agente a criar uma estrutura de memória, com o briefing e um mapa da pasta, que ajuda a manter a continuidade e a coerência das suas conversas. Nada é enviado até você enviar, mas recomendamos enviá-la como está."
    : "This is the setup message Nautilus wrote for this Journey. Read it, change what you like and send it: the prompt instructs the agent to build a memory structure, with the briefing and a map of the folder, that helps keep your conversations continuous and coherent. Nothing is sent until you send it, but we recommend sending it as it is.";
}

/** An empty conversation of a Journey whose briefing is incomplete, in place of the starters. */
export function journeySetupQuestion(name: string, language: FirstScreenLanguage): { title: string; sentence: string } {
  return language === "pt-BR"
    ? {
      title: `O que você quer fazer em ${name}?`,
      sentence: "Escreva abaixo, com suas palavras. Se quiser que o agente conheça esta Journey antes, configure-a.",
    }
    : {
      title: `What do you want to do in ${name}?`,
      sentence: "Write it below, in your own words. If you want the agent to know this Journey first, set it up.",
    };
}

/** The question an empty conversation asks, with no starters under it (the Navigator, 2026-12-29). */
export function conversationQuestion(language: FirstScreenLanguage): string {
  return language === "pt-BR" ? "O que você quer fazer nesta conversa?" : "What do you want to do in this conversation?";
}

/** What an empty conversation says about where it stands: inside a Journey, or with a persona. */
export function conversationScope(name: string, language: FirstScreenLanguage, subject: "journey" | "persona"): string {
  if (language === "pt-BR") {
    return subject === "persona"
      ? `Esta conversa é com a persona ${name} e herda a mesa dela.`
      : `Esta conversa está no âmbito da Journey ${name} e herda o briefing e o campo de arquivos dela.`;
  }
  return subject === "persona"
    ? `This conversation is with the persona ${name} and inherits its desk.`
    : `This conversation is within the Journey ${name} and inherits its briefing and its files.`;
}
