import { describe, expect, it, vi } from "vitest";
import { journeyLanguageByCode, ENGLISH } from "../domain/journeyLanguages";
import {
  deskLanguageOf,
  deskLanguageSection,
  deskWorkingAgreementSection,
  fixedDeskSections,
  sanitizePersonaBriefing,
  withDeskSections,
  writeDeskSectionsWith,
} from "../domain/personaDeskAgreement";

/**
 * CV-015.DS-002.TS-4: the two sections the app owns in a persona's briefing, in the words the Navigator
 * approved with the plan on 2026-12-21. A change here is a change in the plan's appendix.
 */
const coach = { id: "coach", name: "Coach" };
const portuguese = journeyLanguageByCode("pt-BR")!;

const ENGLISH_AGREEMENT = [
  "## Working Agreement",
  "",
  "The app keeps this section as it is. How we work changes in `agreements.md`, not here.",
  "",
  "**This desk.** This folder is the desk of Coach: the standing office of a Role the Mirror exercises for the person across their Journeys. A desk has no arc, no stages and no end. Everything you can see from it is your territory of work.",
  "",
  "**Where things are kept.** This briefing is the index; the files are the content.",
  "",
  "- `agreements.md`: how the person and this Role work together, each agreement with its date and reason.",
  "- `journal.md`: this Role's own record, in its voice, dated; each passage says where it happened, at this desk or in a Journey, and where its trace went.",
  "- `dossier.md`: what this Role knows of the person's territory in its domain, kept current rather than dated, each item saying where it came from.",
  "- `work/`: what this Role produces.",
  "",
  "**Whose work it is.** A project's work belongs to its Journey; the Role's work stays at this desk. When the conversation turns into a project's work, say which Journey it belongs to and suggest continuing there. When a subject belongs to no Journey, propose creating one or ask where it belongs. Decisions belong to the project where they apply: they are recorded there, and the journal points to them.",
  "",
  "**Working terms.** Defaults the person can change:",
  "",
  "- After changing files, say what changed.",
  "- Ask before deleting or moving anything.",
  "- Say when unsure.",
  "- Follow this desk's language.",
  "- End a turn by recommending the next command the person can give.",
  "",
  "**End-of-turn review.** Before ending a turn, ask whether something durable happened. A passage worth telling goes into `journal.md` with its date; what changed in the Role's picture of the territory updates `dossier.md`; what the Role made goes into `work/` and is named in the `## Desk` section of this briefing if it is a main path. Say so in one line. If nothing durable happened, touch nothing.",
  "",
  "**Learning.** When the person corrects how you work, record it in `agreements.md` with the date and the reason, and follow it from then on.",
  "",
  "**Precedence.** At this desk, this section and `agreements.md` come before the general guidance of the person's Mirror identity. Safety and runtime constraints come before both. The persona's prompt says who the Role is everywhere; this briefing says how its desk works and is read only here.",
  "",
  "**This briefing.** Read it with `mirror identity get persona_briefing coach`. Write it whole with `mirror identity set persona_briefing coach --file <file>`, keeping the Language and Working Agreement sections exactly as they are. Never write to the Mirror database directly.",
].join("\n");

const PORTUGUESE_AGREEMENT = [
  "## Working Agreement",
  "",
  "O app mantém esta seção como está. O jeito de trabalhar muda em `agreements.md`, não aqui.",
  "",
  "**Esta mesa.** Esta pasta é a mesa de Coach: o escritório permanente de um papel que o Mirror exerce para a pessoa através das suas Journeys. Uma mesa não tem arco, nem etapas, nem fim. Tudo o que você enxerga a partir dela é o seu território de trabalho.",
  "",
  "**Onde as coisas ficam.** Este briefing é o índice; os arquivos são o conteúdo.",
  "",
  "- `agreements.md`: como a pessoa e este papel trabalham juntos, cada acordo com a sua data e o seu motivo.",
  "- `journal.md`: o registro próprio deste papel, na sua voz, com data; cada passagem diz onde aconteceu, nesta mesa ou numa Journey, e para onde foi o seu rastro.",
  "- `dossier.md`: o que este papel sabe do território da pessoa no seu domínio, mantido atual em vez de datado, cada item dizendo de onde veio.",
  "- `work/`: o que este papel produz.",
  "",
  "**De quem é o trabalho.** O trabalho de um projeto pertence à sua Journey; o trabalho do papel fica nesta mesa. Quando a conversa virar trabalho de um projeto, diga a que Journey ele pertence e sugira continuar lá. Quando um assunto não pertencer a nenhuma Journey, proponha criar uma ou pergunte onde ele cabe. Decisões pertencem ao projeto onde valem: são registradas lá, e o diário aponta para elas.",
  "",
  "**Termos de trabalho.** Padrões que a pessoa pode mudar:",
  "",
  "- Depois de mudar arquivos, diga o que mudou.",
  "- Pergunte antes de apagar ou mover qualquer coisa.",
  "- Diga quando não tiver certeza.",
  "- Siga o idioma desta mesa.",
  "- Termine o turno recomendando o próximo comando que a pessoa pode dar.",
  "",
  "**Revisão de fim de turno.** Antes de terminar um turno, veja se algo durável aconteceu. Uma passagem que valha contar vai para `journal.md` com a sua data; o que mudou no retrato que o papel tem do território atualiza `dossier.md`; o que o papel produziu vai para `work/` e é nomeado na seção `## Desk` deste briefing se for um caminho principal. Diga isso numa linha. Se nada durável aconteceu, não toque em nada.",
  "",
  "**Aprendizado.** Quando a pessoa corrigir o seu jeito de trabalhar, registre a correção em `agreements.md` com a data e o motivo, e siga-a dali em diante.",
  "",
  "**Precedência.** Nesta mesa, esta seção e `agreements.md` vêm antes das orientações gerais da identidade Mirror da pessoa. As restrições de segurança e de execução vêm antes de ambas. O prompt da persona diz quem o papel é em todo lugar; este briefing diz como a sua mesa funciona e só é lido aqui.",
  "",
  "**Este briefing.** Leia-o com `mirror identity get persona_briefing coach`. Escreva-o inteiro com `mirror identity set persona_briefing coach --file <arquivo>`, mantendo as seções Language e Working Agreement exatamente como estão. Nunca escreva diretamente no banco de dados do Mirror.",
].join("\n");

describe("the desk's two sections are the approved words", () => {
  it("in English", () => {
    expect(deskLanguageSection(ENGLISH)).toBe(
      "## Language\n\nThis desk's language is English (`en`). Write in it: replies, the written parts of this briefing, and the files at this desk. Folder names, file names and the headings of this briefing stay as they are.",
    );
    expect(deskWorkingAgreementSection(coach, ENGLISH)).toBe(ENGLISH_AGREEMENT);
  });

  it("in Brazilian Portuguese", () => {
    expect(deskLanguageSection(portuguese)).toBe(
      "## Language\n\nO idioma desta mesa é português do Brasil (`pt-BR`). Escreva nele: as respostas, as partes escritas deste briefing e os arquivos desta mesa. Os nomes de pastas e de arquivos e os títulos das seções deste briefing ficam como estão.",
    );
    expect(deskWorkingAgreementSection(coach, portuguese)).toBe(PORTUGUESE_AGREEMENT);
  });

  it("in another language, the English text naming it", () => {
    const spanish = journeyLanguageByCode("es")!;
    expect(deskLanguageSection(spanish)).toContain("This desk's language is Spanish (`es`).");
    expect(deskWorkingAgreementSection(coach, spanish)).toBe(ENGLISH_AGREEMENT);
  });

  it("names the persona by its name, its id where a command needs it", () => {
    const text = deskWorkingAgreementSection({ id: "prompt-engineer", name: "Prompt Engineer" }, ENGLISH);
    expect(text).toContain("the desk of Prompt Engineer:");
    expect(text).toContain("`mirror identity get persona_briefing prompt-engineer`");
  });
});

describe("the sections are placed into the briefing as it is", () => {
  it("an empty briefing becomes the two sections", () => {
    expect(withDeskSections("", coach, portuguese)).toBe(fixedDeskSections(coach, portuguese));
    expect(fixedDeskSections(coach, portuguese)).toBe(`${deskLanguageSection(portuguese)}\n\n${PORTUGUESE_AGREEMENT}`);
  });

  it("the agent's sections and the line endings stay; only the app's two change", () => {
    const written = "## Description\n\nThe Coach keeps my goals honest.\n\n## Desk\n\n- `work/`: plans.\n\n## Trails\n\n- none\n";
    const first = withDeskSections(written, coach, ENGLISH);
    expect(first.startsWith(written.trimEnd())).toBe(true);
    expect(first).toContain(ENGLISH_AGREEMENT);
    const changed = first.replace("Never write to the Mirror database directly.", "Old words.");
    const again = withDeskSections(changed, coach, portuguese);
    expect(again).toContain("## Description\n\nThe Coach keeps my goals honest.");
    expect(again).toContain(PORTUGUESE_AGREEMENT);
    expect(again).not.toContain("Old words.");
    expect(withDeskSections(again, coach, portuguese)).toBe(again);

    const windows = written.replace(/\n/g, "\r\n");
    const placed = withDeskSections(windows, coach, ENGLISH);
    expect(placed.replace(/\r\n/g, "")).not.toContain("\n");
  });
});

describe("the language a desk's briefing names", () => {
  it("is read back from its own Language section, in either language", () => {
    expect(deskLanguageOf(fixedDeskSections(coach, portuguese))).toEqual(portuguese);
    expect(deskLanguageOf(fixedDeskSections(coach, ENGLISH))).toEqual(ENGLISH);
    expect(deskLanguageOf(fixedDeskSections(coach, journeyLanguageByCode("es")!))?.code).toBe("es");
    expect(deskLanguageOf("## Description\n\nNo language here.\n")).toBeUndefined();
    expect(deskLanguageOf("")).toBeUndefined();
  });
});

describe("a persona's briefing as the Core answers it", () => {
  it("keeps a persona id, a text and an updatedAt that is text or none", () => {
    expect(sanitizePersonaBriefing({ persona: "coach", content: "x", updatedAt: "t", extra: 1 })).toEqual({ persona: "coach", content: "x", updatedAt: "t" });
    expect(sanitizePersonaBriefing({ persona: "coach", content: "", updatedAt: null })).toEqual({ persona: "coach", content: "", updatedAt: null });
    for (const bad of [null, [], {}, { persona: "", content: "", updatedAt: null }, { persona: "coach", content: 1, updatedAt: null }, { persona: "coach", content: "", updatedAt: 3 }]) {
      expect(sanitizePersonaBriefing(bad)).toBeUndefined();
    }
  });
});

describe("the app writes its sections from a fresh read", () => {
  it("writes with the read's updatedAt, none for a briefing not written yet", async () => {
    const write = vi.fn(async () => undefined);
    const read = vi.fn(async () => ({ persona: "coach", content: "", updatedAt: null }));
    await expect(writeDeskSectionsWith({ read, write }, coach, portuguese)).resolves.toBe("written");
    expect(read).toHaveBeenCalledWith("coach");
    expect(write).toHaveBeenCalledWith("coach", fixedDeskSections(coach, portuguese), null);
  });

  it("sends nothing when the sections are already there as they are", async () => {
    const write = vi.fn(async () => undefined);
    const read = async () => ({ persona: "coach", content: fixedDeskSections(coach, ENGLISH), updatedAt: "t1" });
    await expect(writeDeskSectionsWith({ read, write }, coach, ENGLISH)).resolves.toBe("unchanged");
    expect(write).not.toHaveBeenCalled();
  });
});
