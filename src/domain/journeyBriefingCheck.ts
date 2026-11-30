import { briefingSections } from "./journeyBriefing";
import {
  CURRENT_FOCUS_HEADING,
  LANGUAGE_HEADING,
  WORKING_AGREEMENT_HEADING,
  languageSection,
  workingAgreementSection,
  type JourneyLanguage,
} from "./journeyWorkingAgreement";

/**
 * CV-017.DS-002.TS-3: what a Journey's briefing holds, read from the text the panel already shows
 * (CR263). The six sections under their fixed names (and the names the person's briefings already use),
 * whether the app's two are the text the app writes for this Journey, the language the Language section
 * names, and the size. Findings only: nothing here asks for approval or offers to change the briefing.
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
  /** The language the Language section names, when it can be read. */
  language: JourneyLanguage | undefined;
  characters: number;
  long: boolean;
};

const LANGUAGE_LINE = /^This Journey's language is (.+) \(`([^`]+)`\)\./;

// Line endings and spaces at the ends of lines are not the text; everything else is.
function normalized(text: string): string {
  return text.replace(/\r\n?/g, "\n").split("\n").map((line) => line.replace(/\s+$/, "")).join("\n");
}

export function checkBriefing(content: string, slug: string): BriefingCheck {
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
  const parsed = firstLine ? LANGUAGE_LINE.exec(firstLine) : null;
  const language = parsed ? { code: parsed[2], name: parsed[1] } : undefined;
  const agreementText = sectionText(WORKING_AGREEMENT_HEADING);
  const characters = Array.from(content).length;

  return {
    sections,
    missing: sections.filter((section) => !section.present).map((section) => section.name),
    fixed: {
      language: languageText === undefined ? "missing" : language && languageText === languageSection(language) ? "as_written" : "changed",
      workingAgreement: agreementText === undefined ? "missing" : agreementText === workingAgreementSection(slug) ? "as_written" : "changed",
    },
    language,
    characters,
    long: characters > BRIEFING_LONG_AT,
  };
}
