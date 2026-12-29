import { describe, expect, it } from "vitest";
import { openingMessage } from "../domain/journeyOpeningMessage";
import { ENGLISH, journeyLanguageByCode } from "../domain/journeyLanguages";

const PORTUGUESE = journeyLanguageByCode("pt-BR")!;

const FACTS = {
  id: "caderno-de-estudos",
  name: "Caderno de estudos",
  chain: ["Vida pessoal"],
  description: "Anotações das minhas leituras do ano.",
  folder: "~/Mirror Journeys/caderno-de-estudos",
};

// CR375, slice 2: one setup message for a new Journey, for an existing one and for a Journey set up again
// after the app changed. It describes the end state and how to reach it from wherever the Journey is, so
// sending it twice changes nothing the second time.
describe("the setup message, written to be sent more than once", () => {
  it("says it can be sent again and that the agent reads and compares before changing anything", () => {
    const english = openingMessage(FACTS, ENGLISH);
    expect(english).toContain("This message can be sent more than once: before changing anything, read the briefing with `mirror identity get journey caderno-de-estudos`, list the folder two levels deep");
    expect(english).toContain("leave what already meets it, add what is missing, and change only what differs, keeping my own words.");
    expect(english).toContain("Move, rename and delete nothing.");
    expect(english).toContain("If everything already meets it, change nothing and say so.");
    const portuguese = openingMessage(FACTS, PORTUGUESE);
    expect(portuguese).toContain("Esta mensagem pode ser enviada mais de uma vez: antes de mudar qualquer coisa, leia o briefing com `mirror identity get journey caderno-de-estudos`, liste a pasta até dois níveis");
    expect(portuguese).toContain("deixe o que já o atende, acrescente o que falta e mude só o que difere, mantendo as minhas palavras.");
    expect(portuguese).toContain("Não mova, renomeie nem apague nada.");
    expect(portuguese).toContain("Se tudo já atender, não mude nada e diga isso.");
  });

  it("describes the briefing as an end state, not as a first writing", () => {
    expect(openingMessage(FACTS, ENGLISH)).toContain("The briefing is written whole, as its Working Agreement says, keeping its title, its Status and every section you did not write:");
    expect(openingMessage(FACTS, PORTUGUESE)).toContain("O briefing está escrito inteiro, como diz o Working Agreement dele, mantendo o título, o Status e toda seção que você não escreveu:");
  });

  it("maps a Journey's own files instead of adding the ones the agreement names", () => {
    expect(openingMessage(FACTS, ENGLISH)).toContain("Where the folder already keeps what the Working Agreement lists in files of its own, create none of the files it names: say in the Agentic Field which of its files holds each.");
    expect(openingMessage(FACTS, PORTUGUESE)).toContain("Onde a pasta já guarda em arquivos próprios o que o Working Agreement lista, não crie os arquivos que ele nomeia: diga no Agentic Field qual arquivo dela guarda cada coisa.");
  });

  it("no longer claims the app has just written the starting files, which is true only of a new Journey", () => {
    for (const language of [ENGLISH, PORTUGUESE, undefined]) {
      const message = openingMessage(FACTS, language);
      expect(message).not.toContain("starting files");
      expect(message).not.toContain("arquivos iniciais");
    }
    expect(openingMessage(FACTS, ENGLISH)).toContain("Its folder is `~/Mirror Journeys/caderno-de-estudos`.");
    expect(openingMessage(FACTS, PORTUGUESE)).toContain("A pasta dela é `~/Mirror Journeys/caderno-de-estudos`.");
  });

  it("asks the turn to end saying what changed and what was already in place", () => {
    expect(openingMessage(FACTS, ENGLISH)).toContain("End this turn as the Working Agreement says: tell me what changed and what was already in place, and suggest, in plain words, what I could write to you next, never a command.");
    expect(openingMessage(FACTS, PORTUGUESE)).toContain("Termine este turno como diz o Working Agreement: diga o que mudou e o que já estava no lugar, e sugira, em palavras simples, o que eu poderia escrever para você em seguida, nunca um comando.");
  });
});
