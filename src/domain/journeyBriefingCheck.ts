import { briefingSections } from "./journeyBriefing";
import {
  CURRENT_FOCUS_HEADING,
  LANGUAGE_HEADING,
  WORKING_AGREEMENT_HEADING,
  languageSection,
  workingAgreementSection,
  type JourneyLanguage,
} from "./journeyWorkingAgreement";
import { ENGLISH, journeyLanguageByCode } from "./journeyLanguages";

/**
 * CV-017.DS-002.TS-3: what a Journey's briefing holds, read from the text the panel already shows
 * (CR263). The six sections under their fixed names (and the names the person's briefings already use),
 * whether the app's two are the text the app writes for this Journey, the language the Language section
 * names, and the size. Findings only: nothing here asks for approval or offers to change the briefing.
 *
 * CV-017.DS-003.TS-3: "the text the app writes for this Journey" is the text of the language the app keeps
 * for it (TS-2). When it keeps none, the language the Language sentence names, in English or in Brazilian
 * Portuguese, stands in; and when no language can be known, a Working Agreement is compared with every
 * text the app carries.
 */
export type BriefingSectionName = "Description" | "Language" | "Working Agreement" | "Agentic Field" | "Trails" | "Current focus";

const SECTIONS: ReadonlyArray<{ name: BriefingSectionName; accepted: readonly string[] }> = [
  { name: "Description", accepted: ["Description", "Descrição"] },
  { name: "Language", accepted: [LANGUAGE_HEADING] },
  { name: "Working Agreement", accepted: [WORKING_AGREEMENT_HEADING] },
  { name: "Agentic Field", accepted: ["Agentic Field", "Campo Agêntico"] },
  { name: "Trails", accepted: ["Trails", "Trilhas"] },
  { name: "Current focus", accepted: [CURRENT_FOCUS_HEADING] },
];

/** Above this many characters the panel says, once and quietly, that the briefing is long. */
export const BRIEFING_LONG_AT = 12_000;

/** Whether one of the app's sections is its text for this Journey, another text, or not there. */
export type FixedSectionState = "as_written" | "changed" | "missing";

export type BriefingCheck = {
  sections: Array<{ name: BriefingSectionName; present: boolean; heading?: string }>;
  missing: BriefingSectionName[];
  fixed: { language: FixedSectionState; workingAgreement: FixedSectionState };
  /** The language the app keeps for the Journey, or else the one its Language section names, when it can be read. */
  language: JourneyLanguage | undefined;
  characters: number;
  long: boolean;
};

const LANGUAGE_LINES = [
  /^This Journey's language is (.+) \(`([^`]+)`\)\./,
  /^O idioma desta Journey é (.+) \(`([^`]+)`\)\./,
];

// The language a Language sentence names, by its code when the app carries it, so the Portuguese
// sentence's "português do Brasil" and the English one's name agree.
function namedLanguage(line: string | undefined): JourneyLanguage | undefined {
  for (const pattern of LANGUAGE_LINES) {
    const parsed = line ? pattern.exec(line) : null;
    if (parsed) return journeyLanguageByCode(parsed[2]) ?? { code: parsed[2], name: parsed[1] };
  }
  return undefined;
}

const CARRIED_TEXTS: readonly JourneyLanguage[] = [ENGLISH, journeyLanguageByCode("pt-BR") as JourneyLanguage];

// Line endings and spaces at the ends of lines are not the text; everything else is.
function normalized(text: string): string {
  return text.replace(/\r\n?/g, "\n").split("\n").map((line) => line.replace(/\s+$/, "")).join("\n");
}

export function checkBriefing(content: string, slug: string, kept?: JourneyLanguage): BriefingCheck {
  const text = normalized(content);
  const lines = text.split("\n");
  const found = briefingSections(text);
  const sectionText = (heading: string) => {
    const section = found.find((each) => each.heading === heading);
    return section ? lines.slice(section.start, section.end).join("\n").trim() : undefined;
  };
  const sections = SECTIONS.map(({ name, accepted }) => {
    const match = found.find((section) => accepted.some((each) => each.toLowerCase() === section.heading.toLowerCase()));
    return match ? { name, present: true, heading: match.heading } : { name, present: false };
  });

  const languageText = sectionText(LANGUAGE_HEADING);
  const firstLine = languageText?.split("\n").slice(1).find((line) => line.trim() !== "");
  const language = kept ?? namedLanguage(firstLine);
  const agreementText = sectionText(WORKING_AGREEMENT_HEADING);
  const agreements = (language ? [language] : CARRIED_TEXTS).map((each) => workingAgreementSection(slug, each));
  const characters = Array.from(content).length;

  return {
    sections,
    missing: sections.filter((section) => !section.present).map((section) => section.name),
    fixed: {
      language: languageText === undefined ? "missing" : language && languageText === languageSection(language) ? "as_written" : "changed",
      workingAgreement: agreementText === undefined ? "missing" : agreements.includes(agreementText) ? "as_written" : "changed",
    },
    language,
    characters,
    long: characters > BRIEFING_LONG_AT,
  };
}

const APP_SECTIONS: ReadonlyArray<{ name: BriefingSectionName; state: (check: BriefingCheck) => FixedSectionState }> = [
  { name: "Language", state: (check) => check.fixed.language },
  { name: "Working Agreement", state: (check) => check.fixed.workingAgreement },
];

/** CV-017.DS-002.US-1: what the panel says of a check, one sentence a line, none of them a request. */
export function briefingCheckLines(check: BriefingCheck): string[] {
  const present = check.sections.filter((section) => section.present).map((section) => section.name);
  const lines = [present.length > 0 ? `Sections: ${present.join(", ")}.` : "No sections yet."];
  const appNames: readonly string[] = APP_SECTIONS.map((section) => section.name);
  const notYet = check.missing.filter((name) => !appNames.includes(name));
  if (notYet.length > 0) lines.push(`Not written yet: ${notYet.join(", ")}.`);
  const states = APP_SECTIONS.map((section) => ({ name: section.name, state: section.state(check) }));
  if (states.every((each) => each.state === "as_written")) {
    lines.push("The Language and Working Agreement sections are as the app writes them.");
  } else if (states.every((each) => each.state === "missing")) {
    lines.push("No Language or Working Agreement section from the app.");
  } else {
    for (const { name, state } of states) {
      if (state === "changed") lines.push(`The ${name} section is not the text the app writes for this Journey.`);
      if (state === "missing") lines.push(`No ${name} section from the app.`);
    }
  }
  if (check.language) lines.push(`Language: ${check.language.name} (${check.language.code}).`);
  if (check.long) lines.push(`This briefing is long: ${check.characters.toLocaleString("en-US")} characters, and every turn receives all of it.`);
  return lines;
}
