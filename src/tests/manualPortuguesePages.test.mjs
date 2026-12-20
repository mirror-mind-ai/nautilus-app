import { describe, expect, it } from "vitest";
import { existsSync, readFileSync } from "node:fs";
import { dirname, join, normalize } from "node:path";
import { readEnglishPages, readTranslations, translationState } from "../../scripts/manual_translations.mjs";

// CV-019.DS-007: what every Portuguese page owes its English original, by structure and not by reading. What the app shows, the commands,
// the paths and the addresses stay as they are; the prose between them is the translator's. Only the pages that exist are checked.
const manual = join("docs", "manual");
const english = readEnglishPages(manual);
const translations = readTranslations(manual);
const body = (text) => text.replace(/^---\n[\s\S]*?\n---\n/, "").replace(/<!--[\s\S]*?-->/g, "");
const unique = (items) => [...new Set(items)];
const urls = (text) => unique([...text.matchAll(/https?:\/\/[^\s)>]+/g)].map(([url]) => url.replace(/[.,;]+$/, "")));
const tokens = (text) => unique([...text.matchAll(/`([^`\n]+)`/g)].map(([, token]) => token));
const fenced = (text) => [...text.matchAll(/```[a-z]*\n([\s\S]*?)```/g)].map(([, code]) => code.trim());
const quoted = (text) => unique([...body(text).matchAll(/"([A-Z][^"\n]{3,})"/g)].map(([, quote]) => quote.replace(/\s+/g, " ")));

describe("every Portuguese page that exists", () => {
  const pairs = english.filter((page) => translations[page.path] !== undefined);

  it("is not empty yet: the index and the first batch are there", () => {
    expect(pairs.map((pair) => pair.path)).toEqual(expect.arrayContaining(["index.md", "guide/install-and-update.md", "guide/what-stays-on-my-machine.md"]));
  });

  for (const { path, text } of pairs) {
    const pt = translations[path];

    it(`${path}: is current, links back to its English original and names no brand`, () => {
      expect(translationState(text, pt)).toBe("current");
      const back = path === "index.md" ? "../index.md" : `../../${path}`;
      expect(pt).toContain(`[English](${back}) · Português`);
      expect(existsSync(normalize(join(manual, "pt-BR", dirname(path), back)))).toBe(true);
      expect(pt).not.toContain("Software Zen");
    });

    it(`${path}: keeps the addresses, the code and what is in backticks as the English has them`, () => {
      const ptBody = body(pt).replace(/\s+/g, " ");
      for (const url of urls(body(text))) expect(ptBody, url).toContain(url);
      for (const token of tokens(body(text))) expect(ptBody, token).toContain(`\`${token}\``);
      for (const code of fenced(body(text))) expect(body(pt), code.slice(0, 40)).toContain(code);
    });

    it(`${path}: keeps in English what the app shows between quotation marks`, () => {
      const ptBody = body(pt).replace(/\s+/g, " ");
      for (const phrase of quoted(text).filter((quote) => !/^(Chip|Processor)\b/.test(quote))) {
        // A quotation that is the app's own words stays as written; one that is prose of the page may be translated.
        if (/^[A-Z][a-z]+(?: [A-Za-z']+)+[.?]?$/.test(phrase) && /\b(Your|Nautilus|Windows|What|Create|An )/.test(phrase)) expect(ptBody, phrase).toContain(phrase);
      }
    });

    it(`${path}: every relative link resolves`, () => {
      for (const [, target] of pt.matchAll(/\]\(([^)\s]+)\)/g)) {
        if (/^[a-z][a-z0-9+.-]*:/i.test(target) || target.startsWith("#")) continue;
        expect(existsSync(normalize(join(manual, "pt-BR", dirname(path), target.split("#")[0]))), target).toBe(true);
      }
    });
  }
});
