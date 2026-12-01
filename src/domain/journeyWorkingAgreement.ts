import { briefingSections, type JourneyBriefing } from "./journeyBriefing";
import { ENGLISH, type JourneyLanguage } from "./journeyLanguages";

/**
 * CV-017.DS-002.TS-1: the two sections the app owns in a Journey's briefing. The Language section
 * says which language the Journey works in; the Working Agreement says where things are kept, the
 * working terms, the end-of-turn review, how corrections are learned and what comes first. The slug
 * and the language are the only facts put in. The words are the plan's appendix as the Navigator
 * approved it on 2026-11-30, and the TS-1 test holds them: a change here is a change there.
 *
 * CV-017.DS-003.TS-3: the same two sections written by hand in Brazilian Portuguese, held by DS-003's
 * TS-3 test. A Journey in any other language gets the English text, its Language section naming the
 * language. The headings stay in English in every language, because the app and the agent find the
 * sections by name.
 *
 * The agent writes the other sections (Description, Agentic Field, Trails); the app writes these two
 * when a Journey is created, and the briefing check (TS-3) compares them with what this module composes.
 */
export type { JourneyLanguage };

/** A Journey the form gave no language works in English. */
export const DEFAULT_JOURNEY_LANGUAGE: JourneyLanguage = ENGLISH;

export const LANGUAGE_HEADING = "Language";
export const WORKING_AGREEMENT_HEADING = "Working Agreement";
export const CURRENT_FOCUS_HEADING = "Current focus";

/** The languages the app has its own texts in; every other language gets the English ones. */
export type AppTextLanguage = "en" | "pt-BR";

export function appTextLanguage(language: JourneyLanguage): AppTextLanguage {
  return language.code === "pt-BR" ? "pt-BR" : "en";
}

export function languageSection(language: JourneyLanguage): string {
  const sentence = appTextLanguage(language) === "pt-BR"
    ? "O idioma desta Journey é português do Brasil (`pt-BR`). Escreva nele: as respostas, as partes escritas deste briefing e os arquivos em `project/`, `process/` e `product/`. Os nomes de pastas e de arquivos e os títulos das seções deste briefing ficam como estão."
    : `This Journey's language is ${language.name} (\`${language.code}\`). Write in it: replies, the written parts of this briefing, and the files under \`project/\`, \`process/\` and \`product/\`. Folder names, file names and the headings of this briefing stay as they are.`;
  return [`## ${LANGUAGE_HEADING}`, "", sentence].join("\n");
}

export function workingAgreementSection(slug: string, language: JourneyLanguage = DEFAULT_JOURNEY_LANGUAGE): string {
  return appTextLanguage(language) === "pt-BR" ? portugueseWorkingAgreement(slug) : englishWorkingAgreement(slug);
}

function englishWorkingAgreement(slug: string): string {
  return [
    `## ${WORKING_AGREEMENT_HEADING}`,
    "",
    "The app keeps this section as it is. How we work changes in `process/agreements.md`, not here.",
    "",
    "**Where things are kept.** This briefing is the index; the files are the content.",
    "",
    "- `project/readme.md`: what this Journey is and why. `project/history.md`: what happened, dated.",
    "- `process/agreements.md`: how we work here, each agreement with its date and reason.",
    "- `product/readme.md`: what the work produces. `product/decisions.md`: each decision with its date and reason.",
    "",
    "**The Agentic Field.** The Agentic Field is this Journey's folder: everything you can see from it is your territory of work and your documentary memory. When the person asks you to bring something into the field, put it in the folder where it fits, tell them where, and add it to the `## Agentic Field` section of this briefing if it is a main path. Copy rather than move the original unless they say to move it.",
    "",
    "**Working terms.** Defaults the person can change:",
    "",
    "- After changing files, say what changed.",
    "- Ask before deleting or moving anything.",
    "- Say when unsure.",
    "- Follow this Journey's language.",
    "- End a turn by recommending the next command the person can give.",
    "",
    "**End-of-turn review.** Before ending a turn, ask whether something durable happened: a decision, an agreement, a fact about the work, a change of direction, a new document or folder. If so, update the file it belongs to, or put the new material where it fits and point to it from the readme of its folder, and say so in one line. If not, touch nothing. When the work has a shape of its own and there is no `canvas-instructions.md`, write it and a first `canvas.md`, and say so in one line; after that, redraw `canvas.md` only when what it shows has changed.",
    "",
    "**Learning.** When the person corrects how you work, record it in `process/agreements.md` with the date and the reason, and follow it from then on.",
    "",
    "**Precedence.** Inside this Journey, this section and `process/agreements.md` come before the general guidance of the person's Mirror identity. Safety and runtime constraints come before both.",
    "",
    `**This briefing.** Read it with \`mirror identity get journey ${slug}\`. Write it whole with \`mirror identity set journey ${slug} --file <file>\`, keeping the Language and Working Agreement sections exactly as they are. Do not use \`mirror journey update\` for the briefing, and never write to the Mirror database directly.`,
  ].join("\n");
}

function portugueseWorkingAgreement(slug: string): string {
  return [
    `## ${WORKING_AGREEMENT_HEADING}`,
    "",
    "O app mantém esta seção como está. O jeito de trabalhar muda em `process/agreements.md`, não aqui.",
    "",
    "**Onde as coisas ficam.** Este briefing é o índice; os arquivos são o conteúdo.",
    "",
    "- `project/readme.md`: o que é esta Journey e por quê. `project/history.md`: o que aconteceu, com data.",
    "- `process/agreements.md`: como trabalhamos aqui, cada acordo com a sua data e o seu motivo.",
    "- `product/readme.md`: o que o trabalho produz. `product/decisions.md`: cada decisão com a sua data e o seu motivo.",
    "",
    "**O Campo Agêntico.** O Campo Agêntico é a pasta desta Journey: tudo o que você enxerga a partir dela é o seu território de trabalho e a sua memória documental. Quando a pessoa pedir para trazer algo para o campo, ponha-o na pasta onde cabe, diga onde ficou e acrescente-o à seção `## Agentic Field` deste briefing se for um caminho principal. Copie em vez de mover o original, a menos que a pessoa peça para mover.",
    "",
    "**Termos de trabalho.** Padrões que a pessoa pode mudar:",
    "",
    "- Depois de mudar arquivos, diga o que mudou.",
    "- Pergunte antes de apagar ou mover qualquer coisa.",
    "- Diga quando não tiver certeza.",
    "- Siga o idioma desta Journey.",
    "- Termine o turno recomendando o próximo comando que a pessoa pode dar.",
    "",
    "**Revisão de fim de turno.** Antes de terminar um turno, veja se algo durável aconteceu: uma decisão, um acordo, um fato sobre o trabalho, uma mudança de direção, um documento ou uma pasta novos. Se aconteceu, atualize o arquivo a que isso pertence, ou ponha o material novo onde ele cabe e aponte para ele a partir do readme da pasta, e diga isso numa linha. Se não, não toque em nada. Quando o trabalho tiver uma forma própria e não houver `canvas-instructions.md`, escreva esse arquivo e um primeiro `canvas.md`, e diga isso numa linha; depois disso, redesenhe `canvas.md` só quando o que ele mostra tiver mudado.",
    "",
    "**Aprendizado.** Quando a pessoa corrigir o seu jeito de trabalhar, registre a correção em `process/agreements.md` com a data e o motivo, e siga-a dali em diante.",
    "",
    "**Precedência.** Dentro desta Journey, esta seção e `process/agreements.md` vêm antes das orientações gerais da identidade Mirror da pessoa. As restrições de segurança e de execução vêm antes de ambas.",
    "",
    `**Este briefing.** Leia-o com \`mirror identity get journey ${slug}\`. Escreva-o inteiro com \`mirror identity set journey ${slug} --file <arquivo>\`, mantendo as seções Language e Working Agreement exatamente como estão. Não use \`mirror journey update\` para o briefing e nunca escreva diretamente no banco de dados do Mirror.`,
  ].join("\n");
}

/** Both sections, Language first, as the app writes them. */
export function fixedBriefingSections(slug: string, language: JourneyLanguage = DEFAULT_JOURNEY_LANGUAGE): string {
  return `${languageSection(language)}\n\n${workingAgreementSection(slug, language)}`;
}

const blank = (line: string) => line.trim() === "";

/**
 * `content` with the app's two sections in it. A section with the same name is replaced where it is;
 * a missing one goes before `## Current focus`, or at the end when there is none. Every other line
 * stays as it was, and so do the line endings.
 */
export function withFixedSections(content: string, slug: string, language: JourneyLanguage = DEFAULT_JOURNEY_LANGUAGE): string {
  const windows = content.includes("\r\n");
  const placed = placeFixedSections(windows ? content.replace(/\r\n/g, "\n") : content, slug, language);
  return windows ? placed.replace(/\n/g, "\r\n") : placed;
}

function placeFixedSections(content: string, slug: string, language: JourneyLanguage): string {
  if (blank(content)) return fixedBriefingSections(slug, language);
  const owned: Array<[string, string]> = [
    [LANGUAGE_HEADING, languageSection(language)],
    [WORKING_AGREEMENT_HEADING, workingAgreementSection(slug, language)],
  ];
  let lines = content.split("\n");
  const missing: string[] = [];
  for (const [heading, text] of owned) {
    const section = briefingSections(lines.join("\n")).find((each) => each.heading === heading);
    if (!section) {
      missing.push(text);
      continue;
    }
    // The blank lines before the next heading are the separation, not the section.
    let end = section.end;
    while (end > section.start + 1 && blank(lines[end - 1])) end -= 1;
    lines = [...lines.slice(0, section.start), ...text.split("\n"), ...lines.slice(end)];
  }
  if (missing.length === 0) return lines.join("\n");

  const block = missing.join("\n\n").split("\n");
  const focus = briefingSections(lines.join("\n")).find((each) => each.heading === CURRENT_FOCUS_HEADING);
  if (focus) {
    const before = lines.slice(0, focus.start);
    const gap = before.length > 0 && !blank(before[before.length - 1]) ? [""] : [];
    return [...before, ...gap, ...block, "", ...lines.slice(focus.start)].join("\n");
  }
  const endsWithNewline = content.endsWith("\n");
  if (endsWithNewline) lines = lines.slice(0, -1);
  const gap = lines.length > 0 && !blank(lines[lines.length - 1]) ? [""] : [];
  return [...lines, ...gap, ...block, ...(endsWithNewline ? [""] : [])].join("\n");
}

/**
 * CV-017.DS-002.TS-2: put the app's sections into a Journey's briefing as Mirror holds it now. The text is
 * composed from a fresh read and written with that read's `updatedAt`, so the native side refuses it when
 * the briefing changed in between. Nothing is sent when the sections are already there as they are.
 */
export async function writeFixedSectionsWith(
  io: {
    read: (journeyId: string) => Promise<JourneyBriefing>;
    write: (journeyId: string, content: string, expectedUpdatedAt: string) => Promise<unknown>;
  },
  journeyId: string,
  language: JourneyLanguage = DEFAULT_JOURNEY_LANGUAGE,
): Promise<"written" | "unchanged"> {
  const briefing = await io.read(journeyId);
  const content = withFixedSections(briefing.content, journeyId, language);
  if (content === briefing.content) return "unchanged";
  await io.write(journeyId, content, briefing.updatedAt);
  return "written";
}

/**
 * CV-017.DS-003.US-1: the app's sections rewritten in another language, when a Journey's language changes
 * in the edit form. Like the create's write it composes from a fresh read and writes with that read's
 * `updatedAt`. A briefing with neither section from the app is not touched: the app only rewrites what it
 * wrote, and bringing older Journeys in is DS-006's.
 */
export async function rewriteFixedSectionsWith(
  io: {
    read: (journeyId: string) => Promise<JourneyBriefing>;
    write: (journeyId: string, content: string, expectedUpdatedAt: string) => Promise<unknown>;
  },
  journeyId: string,
  language: JourneyLanguage,
): Promise<"written" | "unchanged" | "no_sections"> {
  const briefing = await io.read(journeyId);
  const headings = briefingSections(briefing.content.replace(/\r\n/g, "\n")).map((section) => section.heading);
  if (!headings.includes(LANGUAGE_HEADING) && !headings.includes(WORKING_AGREEMENT_HEADING)) return "no_sections";
  const content = withFixedSections(briefing.content, journeyId, language);
  if (content === briefing.content) return "unchanged";
  await io.write(journeyId, content, briefing.updatedAt);
  return "written";
}
