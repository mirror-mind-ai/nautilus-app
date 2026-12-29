import { describe, expect, it } from "vitest";
import {
  fixedBriefingSections,
  languageSection,
  withFixedSections,
  workingAgreementSection,
} from "../domain/journeyWorkingAgreement";
import { checkBriefing } from "../domain/journeyBriefingCheck";
import { briefingSections } from "../domain/journeyBriefing";
import { composeCanvasRedrawPrompt, composeCanvasTeachingPrompt } from "../domain/journeyCanvasPrompts";
import { ENGLISH, journeyLanguageByCode } from "../domain/journeyLanguages";

// CV-017.DS-003.TS-3: the app's texts in the Journey's language, written by hand, with no model call. The
// Brazilian Portuguese text below is the plan's appendix as the Navigator approved it on 2026-11-30: a
// change to its words is a change to this test. The English text stays as DS-002 approved it.

const PORTUGUESE = journeyLanguageByCode("pt-BR")!;
const SPANISH = journeyLanguageByCode("es")!;

const PT_EXPECTED = `## Language

O idioma desta Journey é português do Brasil (\`pt-BR\`). Escreva nele: as respostas, as partes escritas deste briefing e os arquivos em \`project/\`, \`process/\` e \`product/\`. Os nomes de pastas e de arquivos e os títulos das seções deste briefing ficam como estão.

## Working Agreement

O app mantém esta seção como está. O jeito de trabalhar muda em \`process/agreements.md\`, não aqui.

**Onde as coisas ficam.** Este briefing é o índice; os arquivos são o conteúdo.

- \`project/readme.md\`: o que é esta Journey e por quê. \`project/history.md\`: o que aconteceu, com data.
- \`process/agreements.md\`: como trabalhamos aqui, cada acordo com a sua data e o seu motivo.
- \`product/readme.md\`: o que o trabalho produz. \`product/decisions.md\`: cada decisão com a sua data e o seu motivo.

**O Campo Agêntico.** O Campo Agêntico é a pasta desta Journey: tudo o que você enxerga a partir dela é o seu território de trabalho e a sua memória documental. Quando a pessoa pedir para trazer algo para o campo, ponha-o na pasta onde cabe, diga onde ficou e acrescente-o à seção \`## Agentic Field\` deste briefing se for um caminho principal. Copie em vez de mover o original, a menos que a pessoa peça para mover.

**Termos de trabalho.** Padrões que a pessoa pode mudar:

- Depois de mudar arquivos, diga o que mudou.
- Pergunte antes de apagar ou mover qualquer coisa.
- Diga quando não tiver certeza.
- Siga o idioma desta Journey.
- Termine o turno sugerindo, em palavras simples, o que a pessoa poderia escrever em seguida, nunca um comando.

**Revisão de fim de turno.** Antes de terminar um turno, veja se algo durável aconteceu: uma decisão, um acordo, um fato sobre o trabalho, uma mudança de direção, um documento ou uma pasta novos. Se aconteceu, atualize o arquivo a que isso pertence, ou ponha o material novo onde ele cabe e aponte para ele a partir do readme da pasta, e diga isso numa linha. Se não, não toque em nada. Quando o trabalho tiver uma forma própria e não houver \`canvas-instructions.md\`, escreva esse arquivo e um primeiro \`canvas.md\`, e diga isso numa linha; depois disso, redesenhe \`canvas.md\` só quando o que ele mostra tiver mudado.

**Aprendizado.** Quando a pessoa corrigir o seu jeito de trabalhar, registre a correção em \`process/agreements.md\` com a data e o motivo, e siga-a dali em diante.

**Precedência.** Dentro desta Journey, esta seção e \`process/agreements.md\` vêm antes das orientações gerais da identidade Mirror da pessoa. As restrições de segurança e de execução vêm antes de ambas.

**Este briefing.** Leia-o com \`mirror identity get journey diario-de-leitura\`. Escreva-o inteiro com \`mirror identity set journey diario-de-leitura --file <arquivo>\`, mantendo as seções Language e Working Agreement exatamente como estão. Não use \`mirror journey update\` para o briefing e nunca escreva diretamente no banco de dados do Mirror.`;

const CORE_NEW = "# Diário de leitura\n**Status:** active\n**Stage:** Starting\n\n## Description\n\nLivros do curso.\n\n## Current focus\n\nClarify the next concrete movement.";

function codeSpans(text: string): string[] {
  return (text.match(/`[^`]+`/g) ?? []).map((span) => span.replace("<arquivo>", "<file>"));
}

function sectionText(content: string, heading: string): string {
  const section = briefingSections(content).find((each) => each.heading === heading)!;
  return content.split("\n").slice(section.start, section.end).join("\n").trimEnd();
}

describe("CV-017.DS-003.TS-3 the briefing's two sections in the Journey's language", () => {
  it("are the approved Brazilian Portuguese text for a Journey in Brazilian Portuguese", () => {
    expect(fixedBriefingSections("diario-de-leitura", PORTUGUESE)).toBe(PT_EXPECTED);
    expect(languageSection(PORTUGUESE) + "\n\n" + workingAgreementSection("diario-de-leitura", PORTUGUESE)).toBe(PT_EXPECTED);
  });

  it("stay the English text for English, which does not change", () => {
    expect(workingAgreementSection("reading-list", ENGLISH)).toBe(workingAgreementSection("reading-list"));
    expect(fixedBriefingSections("reading-list", ENGLISH)).toBe(fixedBriefingSections("reading-list"));
  });

  it("are the English text naming the language for a language the app has no text for", () => {
    expect(languageSection(SPANISH).split("\n")[2]).toBe(
      "This Journey's language is Spanish (`es`). Write in it: replies, the written parts of this briefing, and the files under `project/`, `process/` and `product/`. Folder names, file names and the headings of this briefing stay as they are.",
    );
    expect(workingAgreementSection("reading-list", SPANISH)).toBe(workingAgreementSection("reading-list"));
  });

  it("hold the same paths and commands, the same terms and the same parts in both languages", () => {
    const english = workingAgreementSection("reading-list", ENGLISH);
    const portuguese = workingAgreementSection("reading-list", PORTUGUESE);
    expect(codeSpans(portuguese)).toEqual(codeSpans(english));
    const bullets = (text: string) => text.split("\n").filter((line) => line.startsWith("- ")).length;
    expect(bullets(portuguese)).toBe(bullets(english));
    const parts = (text: string) => (text.match(/^\*\*[^*]+\*\*/gm) ?? []).length;
    expect(parts(portuguese)).toBe(parts(english));
    expect(portuguese.split("\n").length).toBe(english.split("\n").length);
  });

  it("stay within 3,000 characters in each language, even for a long slug", () => {
    const longSlug = "a".repeat(64);
    for (const language of [ENGLISH, PORTUGUESE, SPANISH]) {
      expect(fixedBriefingSections(longSlug, language).length, language.code).toBeLessThanOrEqual(3000);
    }
  });

  it("carry no long dash and no placeholder but the file", () => {
    expect(PT_EXPECTED).not.toMatch(/[\u2013\u2014]/);
    expect(fixedBriefingSections("diario-de-leitura", PORTUGUESE).match(/<[^>]+>/g)).toEqual(["<arquivo>"]);
  });

  it("keep their English headings, so the app and the agent find them by name", () => {
    const placed = withFixedSections(CORE_NEW, "diario-de-leitura", PORTUGUESE);
    expect(briefingSections(placed).map((section) => section.heading)).toEqual(["Description", "Language", "Working Agreement", "Current focus"]);
  });

  it("replace the other language's sections where they are, and nothing else, when the language changes", () => {
    const english = withFixedSections(CORE_NEW, "diario-de-leitura", ENGLISH)
      .replace("## Current focus", "## Agentic Field\n\n- `project/`: por quê.\n\n## Current focus");
    const portuguese = withFixedSections(english, "diario-de-leitura", PORTUGUESE);
    expect(sectionText(portuguese, "Language")).toBe(languageSection(PORTUGUESE));
    expect(sectionText(portuguese, "Working Agreement")).toBe(workingAgreementSection("diario-de-leitura", PORTUGUESE));
    expect(sectionText(portuguese, "Agentic Field")).toBe("## Agentic Field\n\n- `project/`: por quê.");
    expect(sectionText(portuguese, "Description")).toBe("## Description\n\nLivros do curso.");
    expect(withFixedSections(portuguese, "diario-de-leitura", ENGLISH)).toBe(english);
  });
});

describe("CV-017.DS-003.TS-3 the briefing check in either language", () => {
  const PT_BRIEFING = withFixedSections(CORE_NEW, "diario-de-leitura", PORTUGUESE);
  const EN_BRIEFING = withFixedSections(CORE_NEW, "diario-de-leitura", ENGLISH);

  it("finds the Brazilian Portuguese sections as written for the language the app keeps", () => {
    const check = checkBriefing(PT_BRIEFING, "diario-de-leitura", PORTUGUESE);
    expect(check.fixed).toEqual({ language: "as_written", workingAgreement: "as_written" });
    expect(check.language).toEqual(PORTUGUESE);
  });

  it("reads the language from the Portuguese sentence when the app keeps none", () => {
    const check = checkBriefing(PT_BRIEFING, "diario-de-leitura");
    expect(check.fixed).toEqual({ language: "as_written", workingAgreement: "as_written" });
    expect(check.language).toEqual(PORTUGUESE);
  });

  it("says the sections are not the app's text when they are in another language than the one kept", () => {
    const check = checkBriefing(EN_BRIEFING, "diario-de-leitura", PORTUGUESE);
    expect(check.fixed).toEqual({ language: "changed", workingAgreement: "changed" });
    expect(check.language).toEqual(PORTUGUESE);
  });

  it("compares a Working Agreement with every text the app carries when no language can be known", () => {
    const withoutLanguage = PT_BRIEFING.replace(languageSection(PORTUGUESE), "## Language\n\nEm português.");
    expect(checkBriefing(withoutLanguage, "diario-de-leitura").fixed).toEqual({ language: "changed", workingAgreement: "as_written" });
    expect(checkBriefing(withoutLanguage, "diario-de-leitura").language).toBeUndefined();
  });

  it("reads a language the app has no text for from the English sentence", () => {
    const spanish = withFixedSections(CORE_NEW, "diario-de-leitura", SPANISH);
    expect(checkBriefing(spanish, "diario-de-leitura").fixed).toEqual({ language: "as_written", workingAgreement: "as_written" });
    expect(checkBriefing(spanish, "diario-de-leitura").language).toEqual(SPANISH);
    expect(checkBriefing(spanish, "diario-de-leitura", SPANISH).fixed).toEqual({ language: "as_written", workingAgreement: "as_written" });
  });
});

describe("CV-017.DS-003.TS-3 the canvas prompts name the Journey's language", () => {
  // CR343: a Brazilian Portuguese Journey no longer gets the rule: its prompts are written in Portuguese.
  const ES_RULE = "Language. This Journey's language is Spanish (`es`). Write everything in it,\n`canvas.md` and `canvas-instructions.md` included, whatever the language of this message. Do not\ntranslate anything into English.";

  it("end with the rule naming the language the app keeps, when the app has no text in it", () => {
    expect(composeCanvasTeachingPrompt("Diario", undefined, SPANISH).endsWith(`\n\n${ES_RULE}`)).toBe(true);
    expect(composeCanvasRedrawPrompt("Diario", undefined, SPANISH).endsWith(`\n\n${ES_RULE}`)).toBe(true);
  });

  it("take the kept language over the description's excerpt", () => {
    const prompt = composeCanvasTeachingPrompt("Diario", "Libros del curso.", SPANISH);
    expect(prompt).not.toContain("Libros del curso.");
    expect(prompt.endsWith(ES_RULE)).toBe(true);
  });

  it("leave out the sentence about English for an English Journey", () => {
    const prompt = composeCanvasRedrawPrompt("Reading List", undefined, ENGLISH);
    expect(prompt.endsWith("Language. This Journey's language is English (`en`). Write everything in it,\n`canvas.md` and `canvas-instructions.md` included, whatever the language of this message.")).toBe(true);
  });

  it("keep today's rule for a Journey whose language the app does not keep", () => {
    expect(composeCanvasTeachingPrompt("Reading List")).toContain("Write everything in the language this Journey's own documents are written");
    expect(composeCanvasRedrawPrompt("Reading List", "Books for the course.")).toContain("> Books for the course.");
  });
});
