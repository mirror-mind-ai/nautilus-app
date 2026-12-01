// @ts-expect-error Vitest runs in Node; production code has no Node dependency.
import { readFileSync } from "node:fs";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";
import { NewJourneyLanguageSettings, newJourneyLanguageChoice } from "../app/NewJourneyLanguageSettings";
import { ENGLISH, journeyLanguageByCode } from "../domain/journeyLanguages";
import appSource from "../app/App.tsx?raw";

const css: string = readFileSync(new URL("../styles/app.css", import.meta.url), "utf8");

// CV-017.DS-003.US-2: Settings, You, offers the language new Journeys start in. "Follow the system" comes
// first and names the language read from the system now; nothing is stored until the person chooses one.
// It is the language of the Journeys, not of the app's screens, and it says so.

const PORTUGUESE = journeyLanguageByCode("pt-BR")!;

function render(chosen: string | undefined, system = PORTUGUESE): string {
  // The markup escapes the apostrophe; the sentences are compared as the person reads them.
  return renderToStaticMarkup(<NewJourneyLanguageSettings chosen={chosen} system={system} onChange={vi.fn()} />).replace(/&#x27;/g, "'");
}

describe("CV-017.DS-003.US-2 the setting", () => {
  it("offers Follow the system first, naming the system's language, then the eleven languages", () => {
    const html = render(undefined);
    expect(html).toContain('aria-label="Language for new Journeys"');
    expect(html).toContain("<h3>Language for new Journeys</h3>");
    const options = [...html.matchAll(/<option value="([^"]+)"[^>]*>([^<]+)<\/option>/g)].map((match) => `${match[1]}:${match[2]}`);
    expect(options).toEqual([
      "system:Follow the system (Brazilian Portuguese)",
      "en:English", "pt-BR:Brazilian Portuguese", "es:Spanish", "fr:French", "de:German", "it:Italian",
      "nl:Dutch", "ru:Russian", "ja:Japanese", "ko:Korean", "zh:Chinese",
    ]);
    expect(html).toMatch(/<option value="system" selected="">/);
  });

  it("says the app's own screens stay in English", () => {
    expect(render(undefined)).toContain("The app's own screens stay in English.");
  });

  it("shows the person's choice as chosen", () => {
    expect(render("de")).toMatch(/<option value="de" selected="">German<\/option>/);
    expect(render("de", ENGLISH)).toContain("Follow the system (English)");
  });

  it("says when the chosen language gets the English texts", () => {
    expect(render("es")).toContain("Nautilus writes its texts in English and Brazilian Portuguese. A Journey in Spanish gets them in English, with Spanish named for the agent.");
    expect(render(undefined, journeyLanguageByCode("fr")!)).toContain("A Journey in French gets them in English, with French named for the agent.");
    expect(render("pt-BR")).not.toContain("gets them in English");
    expect(render("en")).not.toContain("gets them in English");
  });

  it("stores nothing for Follow the system, and only a language the app carries", () => {
    expect(newJourneyLanguageChoice("system")).toBeUndefined();
    expect(newJourneyLanguageChoice("ja")).toBe("ja");
    expect(newJourneyLanguageChoice("eo")).toBeUndefined();
  });
});

describe("CV-017.DS-003.US-2 where the setting lives", () => {
  it("sits in Settings, You, after the person and before the appearance", () => {
    const you = appSource.slice(appSource.indexOf('id="settings-panel-you"'), appSource.indexOf('aria-label="Application appearance"'));
    expect(you.indexOf("<NewJourneyLanguageSettings")).toBeGreaterThan(you.indexOf("<UserAvatarSettings"));
    expect(you).toContain("chosen={newJourneyLanguage}");
    expect(you).toContain("system={systemLanguage}");
    expect(you).toContain("onChange={setNewJourneyLanguage}");
  });

  it("is read from the preferences, saved only when chosen, and the system is read each time", () => {
    expect(appSource).toContain("const [newJourneyLanguage, setNewJourneyLanguage] = useState<string | undefined>();");
    expect(appSource).toContain("setNewJourneyLanguage(sanitizedPreferences.newJourneyLanguage);");
    const save = appSource.slice(appSource.indexOf("void saveJourneyPreferences({"), appSource.indexOf("void saveJourneyPreferences({") + 1600);
    expect(save).toContain("...(newJourneyLanguage ? { newJourneyLanguage } : {}),");
    expect(appSource).toContain("const systemLanguageTags = webviewLanguageTags(typeof navigator === \"undefined\" ? undefined : navigator);");
    expect(appSource).toContain("const systemLanguage = systemJourneyLanguage(systemLanguageTags);");
    expect(appSource).toContain("const newJourneyDefault = defaultNewJourneyLanguage(newJourneyLanguage, systemLanguageTags);");
  });

  it("lays its select out like the name beside it", () => {
    expect(css).toMatch(/\.new-journey-language-card select \{[^}]*max-width: 360px;/);
  });
});
