import { briefingSections, type JourneyBriefing } from "./journeyBriefing";

/**
 * CV-017.DS-002.TS-1: the two sections the app owns in a Journey's briefing. The Language section
 * says which language the Journey works in; the Working Agreement says where things are kept, the
 * working terms, the end-of-turn review, how corrections are learned and what comes first. The slug
 * and the language are the only facts put in. The words are the plan's appendix as the Navigator
 * approved it on 2026-11-30, and the TS-1 test holds them: a change here is a change there.
 *
 * The agent writes the other sections (Description, Agentic Field, Trails); the app writes these two
 * when a Journey is created, and the briefing check (TS-3) compares them with what this module composes.
 */
export type JourneyLanguage = { code: string; name: string };

/** Until the form gives a language (DS-003), a Journey works in English. */
export const DEFAULT_JOURNEY_LANGUAGE: JourneyLanguage = { code: "en", name: "English" };

export const LANGUAGE_HEADING = "Language";
export const WORKING_AGREEMENT_HEADING = "Working Agreement";
export const CURRENT_FOCUS_HEADING = "Current focus";

export function languageSection(language: JourneyLanguage): string {
  return [
    `## ${LANGUAGE_HEADING}`,
    "",
    `This Journey's language is ${language.name} (\`${language.code}\`). Write in it: replies, the written parts of this briefing, and the files under \`project/\`, \`process/\` and \`product/\`. Folder names, file names and the headings of this briefing stay as they are.`,
  ].join("\n");
}

export function workingAgreementSection(slug: string): string {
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
    "**Working terms.** Defaults the person can change:",
    "",
    "- After changing files, say what changed.",
    "- Ask before deleting or moving anything.",
    "- Say when unsure.",
    "- Follow this Journey's language.",
    "- End a turn by recommending the next command the person can give.",
    "",
    "**End-of-turn review.** Before ending a turn, ask whether something durable happened: a decision, an agreement, a fact about the work, a change of direction. If so, update the file it belongs to and say so in one line. If not, touch nothing. When the work has a shape of its own and there is no `canvas-instructions.md`, write it and a first `canvas.md`, and say so in one line; after that, redraw `canvas.md` only when what it shows has changed.",
    "",
    "**Learning.** When the person corrects how you work, record it in `process/agreements.md` with the date and the reason, and follow it from then on.",
    "",
    "**Precedence.** Inside this Journey, this section and `process/agreements.md` come before the general guidance of the person's Mirror identity. Safety and runtime constraints come before both.",
    "",
    `**This briefing.** Read it with \`mirror identity get journey ${slug}\`. Write it whole with \`mirror identity set journey ${slug} --file <file>\`, keeping the Language and Working Agreement sections exactly as they are. Do not use \`mirror journey update\` for the briefing, and never write to the Mirror database directly.`,
  ].join("\n");
}

/** Both sections, Language first, as the app writes them. */
export function fixedBriefingSections(slug: string, language: JourneyLanguage = DEFAULT_JOURNEY_LANGUAGE): string {
  return `${languageSection(language)}\n\n${workingAgreementSection(slug)}`;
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
    [WORKING_AGREEMENT_HEADING, workingAgreementSection(slug)],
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
