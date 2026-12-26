import { withOwnedSections } from "./briefingSectionPlacement";
import { briefingSections } from "./journeyBriefing";
import { journeyLanguageByCode, type JourneyLanguage } from "./journeyLanguages";
import { appTextLanguage, LANGUAGE_HEADING, WORKING_AGREEMENT_HEADING } from "./journeyWorkingAgreement";

/**
 * CV-015.DS-002.TS-4: the two sections the app owns in a persona's briefing, the Core's `persona_briefing`
 * layer (C5), read only at the persona's desk. The headings are a Journey's, so the same tooling finds
 * them; the text is a desk's, in the words the Navigator approved with DS-002's plan on 2026-12-21 (its
 * appendix), held by the TS-4 test. English and Brazilian Portuguese are written by hand; another language
 * gets the English text, its Language section naming the language.
 *
 * RS045.CR418 (approved 2026-12-26): **This desk** and **Whose work it is** carry the Navigator's criterion of
 * 2026-12-24, whose subject it is and where the result stays, so the Role's own projects stay at the desk.
 *
 * The agent writes the other sections (Description, Desk, Trails) when the setup message is sent. A desk
 * itself has no arc, so its briefing has no Stage and no Current focus, and missing sections go at the end.
 */
export type DeskFacts = { id: string; name: string };

/** A persona's briefing as the Core answers it: empty, with no `updatedAt`, before anything is written. */
export type PersonaBriefing = { persona: string; content: string; updatedAt: string | null };

export function sanitizePersonaBriefing(value: unknown): PersonaBriefing | undefined {
  if (!value || typeof value !== "object" || Array.isArray(value)) return undefined;
  const raw = value as Record<string, unknown>;
  if (typeof raw.persona !== "string" || raw.persona.length === 0 || typeof raw.content !== "string") return undefined;
  if (raw.updatedAt !== null && typeof raw.updatedAt !== "string") return undefined;
  return { persona: raw.persona, content: raw.content, updatedAt: raw.updatedAt };
}

export function deskLanguageSection(language: JourneyLanguage): string {
  const sentence = appTextLanguage(language) === "pt-BR"
    ? "O idioma desta mesa é português do Brasil (`pt-BR`). Escreva nele: as respostas, as partes escritas deste briefing e os arquivos desta mesa. Os nomes de pastas e de arquivos e os títulos das seções deste briefing ficam como estão."
    : `This desk's language is ${language.name} (\`${language.code}\`). Write in it: replies, the written parts of this briefing, and the files at this desk. Folder names, file names and the headings of this briefing stay as they are.`;
  return [`## ${LANGUAGE_HEADING}`, "", sentence].join("\n");
}

export function deskWorkingAgreementSection(facts: DeskFacts, language: JourneyLanguage): string {
  return appTextLanguage(language) === "pt-BR" ? portugueseAgreement(facts) : englishAgreement(facts);
}

function englishAgreement({ id, name }: DeskFacts): string {
  return [
    `## ${WORKING_AGREEMENT_HEADING}`,
    "",
    "The app keeps this section as it is. How we work changes in `agreements.md`, not here.",
    "",
    `**This desk.** This folder is the desk of ${name}: the standing office of a Role the Mirror exercises for the person across their Journeys. A desk itself has no arc, no stages and no end, but it can hold the Role's own projects: work whose subject is this Role's craft. Everything you can see from it is your territory of work.`,
    "",
    "**Where things are kept.** This briefing is the index; the files are the content.",
    "",
    "- `agreements.md`: how the person and this Role work together, each agreement with its date and reason.",
    "- `journal.md`: this Role's own record, in its voice, dated; each passage says where it happened, at this desk or in a Journey, and where its trace went.",
    "- `dossier.md`: what this Role knows of the person's territory in its domain, kept current rather than dated, each item saying where it came from.",
    "- `work/`: what this Role produces.",
    "",
    "**Whose work it is.** What decides is whose subject it is and where the result stays. Work whose subject is this Role's own craft, and whose product is this Role's own documents (an inventory, a plan, a record of decisions), stays at this desk, in `work/`, even when it has an arc: it is a project of the desk. Reorganizing the personas, for the Role that looks after the person's Mirror, is one. Work whose subject is a territory of the person's life that more than one role enters belongs to a Journey, where a stage and a state that other roles read matter: when the conversation turns into that, say which Journey it belongs to and suggest continuing there. When a subject belongs to no Journey, propose creating one or ask where it belongs. What a desk project changes outside the desk (the Mirror's identity, a Journey's files) is done only with the person's word naming the target; the desk keeps the proposal and the record. Decisions belong to the project where they apply: they are recorded there, and the journal points to them.",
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
    `**This briefing.** Read it with \`mirror identity get persona_briefing ${id}\`. Write it whole with \`mirror identity set persona_briefing ${id} --file <file>\`, keeping the Language and Working Agreement sections exactly as they are. Never write to the Mirror database directly.`,
  ].join("\n");
}

function portugueseAgreement({ id, name }: DeskFacts): string {
  return [
    `## ${WORKING_AGREEMENT_HEADING}`,
    "",
    "O app mantém esta seção como está. O jeito de trabalhar muda em `agreements.md`, não aqui.",
    "",
    `**Esta mesa.** Esta pasta é a mesa de ${name}: o escritório permanente de um papel que o Mirror exerce para a pessoa através das suas Journeys. Uma mesa em si não tem arco, nem etapas, nem fim, mas pode guardar os projetos do próprio papel: o trabalho cujo assunto é o ofício deste papel. Tudo o que você enxerga a partir dela é o seu território de trabalho.`,
    "",
    "**Onde as coisas ficam.** Este briefing é o índice; os arquivos são o conteúdo.",
    "",
    "- `agreements.md`: como a pessoa e este papel trabalham juntos, cada acordo com a sua data e o seu motivo.",
    "- `journal.md`: o registro próprio deste papel, na sua voz, com data; cada passagem diz onde aconteceu, nesta mesa ou numa Journey, e para onde foi o seu rastro.",
    "- `dossier.md`: o que este papel sabe do território da pessoa no seu domínio, mantido atual em vez de datado, cada item dizendo de onde veio.",
    "- `work/`: o que este papel produz.",
    "",
    "**De quem é o trabalho.** O que decide é de quem é o assunto e onde o resultado fica. O trabalho cujo assunto é o ofício deste papel e cujo produto são documentos do próprio papel (um inventário, um plano, um registro de decisões) fica nesta mesa, em `work/`, mesmo quando tem arco: é um projeto da mesa. Reorganizar as personas, para o papel que cuida do Mirror da pessoa, é um deles. O trabalho cujo assunto é um território da vida da pessoa em que mais de um papel entra pertence a uma Journey, onde importam uma etapa e um estado que os outros papéis leem: quando a conversa virar isso, diga a que Journey ele pertence e sugira continuar lá. Quando um assunto não pertencer a nenhuma Journey, proponha criar uma ou pergunte onde ele cabe. O que um projeto da mesa muda fora da mesa (a identidade do Mirror, os arquivos de uma Journey) só se faz com a palavra da pessoa nomeando o alvo; a mesa guarda a proposta e o registro. Decisões pertencem ao projeto onde valem: são registradas lá, e o diário aponta para elas.",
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
    `**Este briefing.** Leia-o com \`mirror identity get persona_briefing ${id}\`. Escreva-o inteiro com \`mirror identity set persona_briefing ${id} --file <arquivo>\`, mantendo as seções Language e Working Agreement exatamente como estão. Nunca escreva diretamente no banco de dados do Mirror.`,
  ].join("\n");
}

/** Both sections, Language first, as the app writes them. */
export function fixedDeskSections(facts: DeskFacts, language: JourneyLanguage): string {
  return `${deskLanguageSection(language)}\n\n${deskWorkingAgreementSection(facts, language)}`;
}

/** `content` with the desk's two sections in it, every other line kept; a missing one goes at the end. */
export function withDeskSections(content: string, facts: DeskFacts, language: JourneyLanguage): string {
  return withOwnedSections(content, [
    [LANGUAGE_HEADING, deskLanguageSection(language)],
    [WORKING_AGREEMENT_HEADING, deskWorkingAgreementSection(facts, language)],
  ]);
}

const DESK_LANGUAGE_LINES = [
  /^This desk's language is (.+) \(`([^`]+)`\)\./,
  /^O idioma desta mesa é (.+) \(`([^`]+)`\)\./,
];

/**
 * The language a desk's own Language section names (DS-002, D7), so Set up again writes the app's sections
 * in it; `undefined` when the briefing has none the app wrote. Nothing is kept on the device.
 */
export function deskLanguageOf(content: string): JourneyLanguage | undefined {
  const text = content.replace(/\r\n?/g, "\n");
  const lines = text.split("\n");
  const section = briefingSections(text).find((each) => each.heading === LANGUAGE_HEADING);
  if (!section) return undefined;
  const first = lines.slice(section.start + 1, section.end).find((line) => line.trim() !== "");
  for (const pattern of DESK_LANGUAGE_LINES) {
    const parsed = first ? pattern.exec(first.trim()) : null;
    if (parsed) return journeyLanguageByCode(parsed[2]) ?? { code: parsed[2], name: parsed[1] };
  }
  return undefined;
}

/**
 * Put the desk's sections into a persona's briefing as Mirror holds it now: composed from a fresh read and
 * written with that read's `updatedAt` (none before the first write), so the native side refuses it when the
 * briefing changed in between. Nothing is sent when the sections are already there as they are.
 */
export async function writeDeskSectionsWith(
  io: {
    read: (persona: string) => Promise<PersonaBriefing>;
    write: (persona: string, content: string, expectedUpdatedAt: string | null) => Promise<unknown>;
  },
  facts: DeskFacts,
  language: JourneyLanguage,
): Promise<"written" | "unchanged"> {
  const briefing = await io.read(facts.id);
  const content = withDeskSections(briefing.content, facts, language);
  if (content === briefing.content) return "unchanged";
  await io.write(facts.id, content, briefing.updatedAt);
  return "written";
}

/**
 * CV-015.DS-002.US-2: Set up desk again. The app's sections are brought up to this version's text in the
 * language the briefing itself names (D7: nothing is kept on the device), or `fallback` when it names none;
 * every other line stays, and a briefing already as it should be is not written again.
 */
export async function bringDeskUpToDate(
  io: Parameters<typeof writeDeskSectionsWith>[0],
  facts: DeskFacts,
  fallback: JourneyLanguage,
): Promise<{ result: "written" | "unchanged"; language: JourneyLanguage }> {
  const language = deskLanguageOf((await io.read(facts.id)).content) ?? fallback;
  return { result: await writeDeskSectionsWith(io, facts, language), language };
}
