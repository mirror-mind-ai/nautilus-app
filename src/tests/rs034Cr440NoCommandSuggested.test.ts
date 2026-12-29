// @ts-expect-error Vitest runs in Node; production code has no Node dependency.
import { readdirSync, readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";

// CR440, the Navigator's second walk (2026-12-29): an agent told to end a turn by "recommending the next
// command" suggested a slash command of Pi's skills (`/mm-journey ...`) to a person who has none to type.
// Every text the app writes for an agent asks for plain words about what the person could write next.
describe("the texts the app gives an agent", () => {
  const dir = new URL("../domain/", import.meta.url);
  const sources: string[] = readdirSync(dir).filter((name: string) => name.endsWith(".ts"));

  it("never ask it to recommend or suggest a command for the person", () => {
    const offenders = sources.filter((name: string) => {
      const text: string = readFileSync(new URL(name, dir), "utf8");
      return /(recommend\w* |recomend\w* |suggest\w* |sugir\w* |sugest\w* )[^"`\n]{0,40}(next command|próximo comando)/i.test(text);
    });
    expect(offenders).toEqual([]);
  });

  it("ask, in the Working Agreement and in both setup messages, for plain words and never a command", () => {
    for (const name of ["journeyWorkingAgreement.ts", "personaDeskAgreement.ts", "journeyOpeningMessage.ts", "personaDeskOpeningMessage.ts"]) {
      const text: string = readFileSync(new URL(name, dir), "utf8");
      expect(text, name).toContain("never a command");
      expect(text, name).toContain("nunca um comando");
    }
  });
});
