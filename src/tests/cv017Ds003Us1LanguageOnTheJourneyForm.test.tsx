// @ts-expect-error Vitest runs in Node; production code has no Node dependency.
import { readFileSync } from "node:fs";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";
import { createJourneyWithGround, groundRequestFor, type CreateWithGroundDeps, type SettledGround } from "../domain/journeyGround";
import { changedJourneyLanguage, changeJourneyLanguage, type LanguageChangeDeps } from "../domain/journeyLanguageChange";
import { rewriteFixedSectionsWith, withFixedSections } from "../domain/journeyWorkingAgreement";
import { ENGLISH, journeyLanguageByCode, type JourneyLanguage } from "../domain/journeyLanguages";
import type { JourneyBriefing } from "../domain/journeyBriefing";
import { JourneyLanguageField } from "../app/JourneyLanguageField";
import appSource from "../app/App.tsx?raw";
import newJourneyFieldsSource from "../app/NewJourneyFields.tsx?raw";
import storageSource from "../app/journeyBriefingStorage.ts?raw";
import groundStorageSource from "../app/journeyGroundStorage.ts?raw";

const css: string = readFileSync(new URL("../styles/app.css", import.meta.url), "utf8");

// CV-017.DS-003.US-1: the Journey form carries the language. The create form starts from the default of
// US-2; the create path writes the starting files and the briefing's sections in it and keeps it for the
// Journey (TS-2) once the Core accepts it. The edit form shows the kept language; a change rewrites only
// the app's two sections, after the Core's edit, and the new language is kept only once they are written.

const PORTUGUESE = journeyLanguageByCode("pt-BR")!;
const SPANISH = journeyLanguageByCode("es")!;
const FOLDER = "/home/me/Mirror Journeys/diario";
const CORE_NEW = "# Diário\n**Status:** active\n**Stage:** Starting\n\n## Description\n\nLivros.\n\n## Current focus\n\nClarify the next concrete movement.";
const form = { slug: "diario", name: "Diário", description: "Livros.", parentId: null as string | null, projectPath: "" };

function createHarness(options: { accept?: boolean; registeredAfterwards?: boolean } = {}) {
  const calls: string[] = [];
  const settled: SettledGround = { folder: FOLDER, foldersCreated: [], created: [], leftAlone: [], kept: [] };
  const deps: CreateWithGroundDeps = {
    prepare: async () => { calls.push("prepare"); return { folder: FOLDER, foldersCreated: [FOLDER] }; },
    register: async () => { calls.push("register"); return options.accept !== false; },
    isRegistered: async () => { calls.push("isRegistered"); return options.registeredAfterwards ?? false; },
    settle: async (input) => { calls.push(`settle:${input.outcome}:${input.language}`); return settled; },
    writeAgreement: async (slug, language) => { calls.push(`writeAgreement:${slug}:${language.code}`); },
    keepLanguage: (slug, language) => { calls.push(`keep:${slug}:${language.code}`); },
    progress: () => undefined,
    fail: () => undefined,
    note: () => undefined,
    report: () => undefined,
  };
  return { deps, calls };
}

describe("CV-017.DS-003.US-1 the create path carries the language", () => {
  it("keeps it once the Core accepts the Journey, then writes the files and the sections in it", async () => {
    const { deps, calls } = createHarness();
    await createJourneyWithGround(deps, { request: groundRequestFor(form), payload: { slug: "diario" }, language: PORTUGUESE });
    expect(calls).toEqual(["prepare", "register", "keep:diario:pt-BR", "settle:registered:pt-BR", "writeAgreement:diario:pt-BR"]);
  });

  it("keeps it too when Mirror created the Journey after all", async () => {
    const { deps, calls } = createHarness({ accept: false, registeredAfterwards: true });
    await createJourneyWithGround(deps, { request: groundRequestFor(form), payload: { slug: "diario" }, language: SPANISH });
    expect(calls).toEqual(["prepare", "register", "isRegistered", "keep:diario:es", "settle:registered:es", "writeAgreement:diario:es"]);
  });

  it("keeps nothing for a Journey the Core refused", async () => {
    const { deps, calls } = createHarness({ accept: false });
    await createJourneyWithGround(deps, { request: groundRequestFor(form), payload: { slug: "diario" }, language: PORTUGUESE });
    expect(calls.some((call) => call.startsWith("keep:"))).toBe(false);
    expect(calls).toContain("settle:refused:pt-BR");
  });

  it("is English when the caller gives none", async () => {
    const { deps, calls } = createHarness();
    await createJourneyWithGround(deps, { request: groundRequestFor(form), payload: { slug: "diario" } });
    expect(calls).toContain("settle:registered:en");
    expect(calls).toContain("writeAgreement:diario:en");
  });

  it("sends the language to the settle command and to the briefing write", () => {
    expect(groundStorageSource).toContain("outcome: GroundOutcome; language: string }");
    expect(storageSource).toContain("export async function rewriteWorkingAgreement(journeyId: string, language: JourneyLanguage)");
  });
});

describe("CV-017.DS-003.US-1 a change of language in the edit form", () => {
  it("is a change only for a Journey with a kept language and another language chosen", () => {
    expect(changedJourneyLanguage({ diario: "pt-BR" }, "diario", "en")).toEqual(ENGLISH);
    expect(changedJourneyLanguage({ diario: "pt-BR" }, "diario", "pt-BR")).toBeUndefined();
    expect(changedJourneyLanguage({}, "diario", "en")).toBeUndefined();
    expect(changedJourneyLanguage({ diario: "pt-BR" }, "diario", "")).toBeUndefined();
    expect(changedJourneyLanguage({ diario: "pt-BR" }, "diario", "eo")).toBeUndefined();
  });

  function changeHarness(rewrite: LanguageChangeDeps["rewrite"]) {
    const said: string[] = [];
    const kept: string[] = [];
    const deps: LanguageChangeDeps = {
      rewrite,
      keep: (journeyId, language) => kept.push(`${journeyId}:${language.code}`),
      progress: (message) => said.push(`progress: ${message}`),
      fail: (message) => said.push(`fail: ${message}`),
      done: (message) => said.push(`done: ${message}`),
    };
    const run = (to: JourneyLanguage) => changeJourneyLanguage(deps, { journeyId: "diario", name: "Diário", from: PORTUGUESE, to });
    return { run, said, kept };
  }

  it("rewrites the app's sections, then keeps the language and says so", async () => {
    const { run, said, kept } = changeHarness(async () => "written");
    expect(await run(ENGLISH)).toBe(true);
    expect(kept).toEqual(["diario:en"]);
    expect(said).toEqual([
      "progress: Rewriting the Language and Working Agreement sections of Diário…",
      "done: The Language and Working Agreement sections of Diário were rewritten in English. Nothing else in its briefing or its folder changed.",
    ]);
  });

  it("says a language with no texts of its own is written in English and named", async () => {
    const { run, said } = changeHarness(async () => "written");
    await run(SPANISH);
    expect(said[1]).toBe("done: The Language and Working Agreement sections of Diário were rewritten in English, naming Spanish. Nothing else in its briefing or its folder changed.");
  });

  it("keeps the language when the sections already were its text", async () => {
    const { run, kept } = changeHarness(async () => "unchanged");
    expect(await run(ENGLISH)).toBe(true);
    expect(kept).toEqual(["diario:en"]);
  });

  it("writes nothing and keeps the old language when the briefing has neither section from the app", async () => {
    const { run, said, kept } = changeHarness(async () => "no_sections");
    expect(await run(ENGLISH)).toBe(false);
    expect(kept).toEqual([]);
    expect(said[1]).toBe("fail: The briefing of Diário has neither the Language nor the Working Agreement section from the app, so nothing was rewritten. Its language stays Brazilian Portuguese.");
  });

  it("keeps the old language when the write is refused, and says why", async () => {
    const { run, said, kept } = changeHarness(async () => { throw new Error("The briefing changed since it was read."); });
    expect(await run(ENGLISH)).toBe(false);
    expect(kept).toEqual([]);
    expect(said[1]).toBe("fail: The language of Diário stays Brazilian Portuguese: The briefing changed since it was read.");
  });
});

describe("CV-017.DS-003.US-1 rewriting the app's sections of a briefing", () => {
  const io = (content: string) => {
    const writes: Array<{ content: string; expectedUpdatedAt: string }> = [];
    return {
      writes,
      read: async (journeyId: string): Promise<JourneyBriefing> => ({ id: journeyId, name: "Diário", content, updatedAt: "t1" }),
      write: async (_journeyId: string, written: string, expectedUpdatedAt: string) => { writes.push({ content: written, expectedUpdatedAt }); },
    };
  };

  it("replaces them in the new language, with the read's updatedAt", async () => {
    const briefing = withFixedSections(CORE_NEW, "diario", PORTUGUESE);
    const target = io(briefing);
    expect(await rewriteFixedSectionsWith(target, "diario", ENGLISH)).toBe("written");
    expect(target.writes).toEqual([{ content: withFixedSections(briefing, "diario", ENGLISH), expectedUpdatedAt: "t1" }]);
  });

  it("restores both when only one of them is there", async () => {
    const onlyAgreement = withFixedSections(CORE_NEW, "diario", PORTUGUESE).replace(/## Language\n\n[^\n]+\n\n/, "");
    const target = io(onlyAgreement);
    expect(await rewriteFixedSectionsWith(target, "diario", ENGLISH)).toBe("written");
    expect(target.writes[0].content).toContain("## Language\n\nThis Journey's language is English (`en`).");
  });

  it("touches a briefing with neither of them not at all", async () => {
    const target = io(CORE_NEW);
    expect(await rewriteFixedSectionsWith(target, "diario", ENGLISH)).toBe("no_sections");
    expect(target.writes).toEqual([]);
    const crlf = io(CORE_NEW.replace(/\n/g, "\r\n"));
    expect(await rewriteFixedSectionsWith(crlf, "diario", ENGLISH)).toBe("no_sections");
  });

  it("sends nothing when they already are the new language's text", async () => {
    const target = io(withFixedSections(CORE_NEW, "diario", ENGLISH));
    expect(await rewriteFixedSectionsWith(target, "diario", ENGLISH)).toBe("unchanged");
    expect(target.writes).toEqual([]);
  });
});

describe("CV-017.DS-003.US-1 the field", () => {
  const render = (props: Partial<Parameters<typeof JourneyLanguageField>[0]>) =>
    renderToStaticMarkup(<JourneyLanguageField mode="create" code="pt-BR" onChange={vi.fn()} {...props} />).replace(/&#x27;/g, "'");

  it("offers the eleven languages on the create form, with the default chosen", () => {
    const html = render({});
    expect(html).toContain('aria-label="Language"');
    expect(html).toMatch(/<option value="pt-BR" selected="">Brazilian Portuguese<\/option>/);
    expect((html.match(/<option /g) ?? []).length).toBe(11);
    expect(html).toContain("Its starting files and the app's sections of its briefing are written in this language, and the agent is told to work in it.");
  });

  it("says when the chosen language gets the English texts", () => {
    expect(render({ code: "ja" })).toContain("Nautilus writes its texts in English and Brazilian Portuguese. A Journey in Japanese gets them in English, with Japanese named for the agent.");
    expect(render({ code: "en" })).not.toContain("gets them in English");
  });

  it("says on the edit form what a change rewrites and what it leaves", () => {
    const html = render({ mode: "edit", code: "pt-BR" });
    expect(html).toContain("Changing it rewrites the Language and Working Agreement sections of its briefing. Its starting files and what the agent wrote stay as they are.");
  });

  it("is not available on the edit form of a Journey with no kept language", () => {
    const html = render({ mode: "edit", code: undefined });
    expect(html).not.toContain("<select");
    expect(html).toContain("Nautilus keeps no language for this Journey: it was created before this version, or on another device. Its briefing is left as it is.");
  });
});

describe("CV-017.DS-003.US-1 where the field is wired", () => {
  const dialog = appSource.slice(appSource.indexOf('aria-label="Journey administration"'), appSource.indexOf('{journeyAdminDialog.mode === "edit" && journeyAdminDialog.journeyId ? ('));
  const create = appSource.slice(appSource.indexOf("async function submitJourneyAdministration"), appSource.indexOf('} else if (journeyAdminDialog.mode === "edit")'));
  const edit = appSource.slice(appSource.indexOf('} else if (journeyAdminDialog.mode === "edit")'), appSource.indexOf('} else if (journeyAdminDialog.mode === "move")'));

  it("shows the field on the create and the edit forms", () => {
    // CR440: the create form's fields moved to NewJourneyFields, the language under More options.
    expect(dialog).toContain("<JourneyLanguageField");
    expect(dialog).toContain('mode="edit"');
    expect(dialog).toContain("code={journeyAdminLanguage || undefined}");
    expect(dialog).toContain("language={journeyAdminLanguage || undefined}");
    expect(newJourneyFieldsSource).toContain('<JourneyLanguageField mode="create" code={props.language}');
  });

  it("opens the create form on the default and the edit form on the kept language", () => {
    const open = appSource.slice(appSource.indexOf("function openCreateJourney"), appSource.indexOf("async function applyJourneySystemAppearance"));
    expect(open).toContain("setJourneyAdminLanguage(newJourneyDefault.code);");
    expect(open).toContain("setJourneyAdminLanguage(keptJourneyLanguage(journeyLanguageById, journeyId)?.code ?? \"\");");
  });

  it("creates with the form's language and keeps it for the Journey", () => {
    expect(create).toContain("writeAgreement: async (slug, language) => {");
    expect(create).toContain("await writeWorkingAgreement(slug, language)");
    expect(create).toContain("keepLanguage: (slug, language) => setJourneyLanguageById((current) => ({ ...current, [slug]: language.code })),");
    expect(create).toContain("language: journeyLanguageByCode(journeyAdminLanguage) ?? newJourneyDefault,");
  });

  it("changes the language after the Core's edit and the path, and closes only when it is done", () => {
    expect(edit).toContain("const language = changedJourneyLanguage(journeyLanguageById, journeyId, journeyAdminLanguage);");
    expect(edit.indexOf("changeJourneyLanguage(")).toBeGreaterThan(edit.indexOf('"set_project_path"'));
    expect(edit).toContain('executeJourneyMutation("update_journey", identity.payload, intent.kind === "unchanged" && !language)');
    expect(edit).toContain("rewrite: rewriteWorkingAgreement,");
  });
});

describe("CV-017.DS-003.US-1 the field in the light themes", () => {
  it("colours its label and notes through the light themes' muted colour, like the dialog's other labels", () => {
    const end = css.indexOf(".journey-ground-notes\n) {\n  color: var(--light-muted);");
    const block = css.slice(css.lastIndexOf(":where(", end), end);
    for (const selector of [".journey-language-field label", ".journey-language-field-label", ".journey-language-field small"]) {
      expect(block, selector).toContain(selector);
    }
  });
});
