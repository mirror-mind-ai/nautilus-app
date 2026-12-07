import { describe, expect, it } from "vitest";
import { conversationStarters } from "../domain/journeyConversationStarters";
import { ENGLISH, journeyLanguageByCode } from "../domain/journeyLanguages";

// CR346: the four starting messages in the Journey's language. The labels stay in English, with the
// rest of the interface; the messages are what lands in the Composer. The Portuguese is the Navigator's,
// approved on 2026-12-07: a change to its words is a change to this test.
const PORTUGUESE = journeyLanguageByCode("pt-BR")!;
const SPANISH = journeyLanguageByCode("es")!;
const LABELS = ["Understand where we are", "Explore the current tension", "Recognize what wants continuity", "Think out loud"];

describe("CR346: the starting messages", () => {
  it("keep their four labels in English whatever the language", () => {
    for (const language of [undefined, ENGLISH, PORTUGUESE, SPANISH]) {
      expect(conversationStarters(language).map((starter) => starter.label)).toEqual(LABELS);
    }
  });

  it("are the approved Portuguese for a Brazilian Portuguese Journey, with nothing about the language", () => {
    expect(conversationStarters(PORTUGUESE).map((starter) => starter.message)).toEqual([
      "Resuma o estado atual desta Journey e aponte o próximo passo mais importante.",
      "Ajude-me a explorar a principal tensão desta Journey antes de eu decidir o que fazer.",
      "Revise o que já foi realizado e o que agora precisa de continuidade.",
      "Quero pensar em voz alta sobre esta Journey. Ajude-me a clarear o fio, sem correr para uma conclusão.",
    ]);
  });

  it("are today's English for English and for a Journey with no kept language", () => {
    const english = [
      "Summarize the current state of this Journey and identify the most important next step.",
      "Help me explore the main tension in this Journey before deciding what to do.",
      "Review what has already been accomplished and what now needs continuity.",
      "I want to think out loud about this Journey. Help me clarify the thread without rushing to a conclusion.",
    ];
    expect(conversationStarters(undefined).map((starter) => starter.message)).toEqual(english);
    expect(conversationStarters(ENGLISH).map((starter) => starter.message)).toEqual(english);
  });

  it("are the English with a sentence naming the language, for a language the app has no text for", () => {
    const messages = conversationStarters(SPANISH).map((starter) => starter.message);
    expect(messages).toHaveLength(4);
    for (const message of messages) expect(message.endsWith(" This Journey's language is Spanish (`es`): reply in it.")).toBe(true);
    expect(messages[0]).toBe("Summarize the current state of this Journey and identify the most important next step. This Journey's language is Spanish (`es`): reply in it.");
  });
});
