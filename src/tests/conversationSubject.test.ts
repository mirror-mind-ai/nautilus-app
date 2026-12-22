// @ts-expect-error Vitest runs in Node; production frontend has no Node dependency.
import { readdirSync, readFileSync, statSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { PERSONA_SUBJECT_PREFIX, personaSubjectKey, readSubject } from "../domain/conversationSubject";
import cases from "../domain/conversationSubject.cases.json";
import agentProfileSource from "../domain/agentProfile.ts?raw";
import journeyLanguagesSource from "../domain/journeyLanguages.ts?raw";

type MakeCase = { personaId: string; key?: string; refused?: true };
type ReadCase = { key: string; journey?: string; persona?: string; refused?: true };

const makeCases = cases.make as MakeCase[];
const readCases = cases.read as ReadCase[];

function journeyIdPattern(source: string): RegExp {
  const literal = source.match(/const JOURNEY_ID = \/(.+)\/(u?);/);
  if (!literal) throw new Error("JOURNEY_ID pattern not found");
  return new RegExp(literal[1], literal[2]);
}

describe("CV-015.DS-001.TS-1: a persona's key, made and read from the table both sides share", () => {
  it.each(makeCases)("makes the key of persona $personaId", ({ personaId, key, refused }) => {
    expect(personaSubjectKey(personaId)).toBe(refused ? null : key);
  });

  it.each(readCases)("reads $key", ({ key, journey, persona, refused }) => {
    const expected = refused ? null : journey !== undefined ? { kind: "journey", journeyId: journey } : { kind: "persona", personaId: persona };
    expect(readSubject(key)).toEqual(expected);
  });

  it("reads every key it makes back as the same persona", () => {
    for (const { personaId, key } of makeCases.filter((entry) => !entry.refused)) {
      expect(readSubject(key as string)).toEqual({ kind: "persona", personaId });
    }
  });

  it("covers both answers and refusals on both sides of the table", () => {
    expect(makeCases.some((entry) => entry.refused)).toBe(true);
    expect(readCases.filter((entry) => entry.journey !== undefined).length).toBeGreaterThan(2);
    expect(readCases.filter((entry) => entry.persona !== undefined).length).toBeGreaterThan(2);
    expect(readCases.filter((entry) => entry.refused).length).toBeGreaterThan(2);
  });
});

describe("CV-015.DS-001.TS-1: a persona's key fits where a Journey id goes in the frontend", () => {
  const patterns = [journeyIdPattern(agentProfileSource), journeyIdPattern(journeyLanguagesSource)];

  it("passes every Journey id pattern, up to the longest persona id the table accepts", () => {
    const keys = makeCases.filter((entry) => !entry.refused).map((entry) => entry.key as string);
    expect(Math.max(...keys.map((key) => key.length))).toBe(80);
    for (const pattern of patterns) for (const key of keys) expect(pattern.test(key)).toBe(true);
  });
});

describe("CV-015.DS-001.TS-1: only the two subject modules know the prefix", () => {
  const repository = new URL("../../", import.meta.url);
  const owners = ["src/domain/conversationSubject.ts", "src-tauri/src/conversation_subject.rs"];

  // Files are kept as file URLs: a URL's pathname is not a path on Windows.
  function sources(directory: URL, relative: string): Array<{ path: string; url: URL }> {
    return readdirSync(directory).flatMap((name: string) => {
      const url = new URL(name, directory);
      const path = `${relative}${name}`;
      if (statSync(url).isDirectory()) {
        return name === "tests" || name === "node_modules" ? [] : sources(new URL(`${name}/`, directory), `${path}/`);
      }
      return /\.(tsx?|rs|mjs)$/.test(name) ? [{ path, url }] : [];
    });
  }

  const files = ["src/", "src-tauri/src/", "mirror-host/"].flatMap((root) => sources(new URL(root, repository), root));

  it("reads the frontend, the Rust shell and the host, including both owners", () => {
    expect(files.length).toBeGreaterThan(100);
    for (const owner of owners) expect(files.some((file) => file.path === owner)).toBe(true);
  });

  it("finds the prefix nowhere else", () => {
    const offenders = files
      .filter((file) => !owners.includes(file.path))
      .filter((file) => readFileSync(file.url, "utf8").includes(PERSONA_SUBJECT_PREFIX))
      .map((file) => file.path);
    expect(offenders).toEqual([]);
  });

  it("declares the prefix once in each owner", () => {
    expect(PERSONA_SUBJECT_PREFIX).toBe("persona" + "--");
    const rust = readFileSync(new URL(owners[1], repository), "utf8");
    expect(rust).toContain(`pub(crate) const PERSONA_SUBJECT_PREFIX: &str = "${PERSONA_SUBJECT_PREFIX}";`);
  });
});
