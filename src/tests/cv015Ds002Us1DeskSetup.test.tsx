import { renderToStaticMarkup } from "react-dom/server";
// @ts-expect-error Vitest runs in Node; production code has no Node dependency.
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import {
  deskPlanSentences,
  deskReadFailure,
  personaDeskGate,
  deskRuleLine,
  deskSetupHeading,
  parseDeskPlan,
  parseDeskState,
  runDeskSetup,
  type DeskSetupDeps,
} from "../domain/personaDeskSetup";
import { PersonaDeskSetupView } from "../app/PersonaDeskSetupView";
import { ENGLISH, journeyLanguageByCode } from "../domain/journeyLanguages";

/** CV-015.DS-002.US-1: the setup surface of a persona's desk, in the words approved with the plan on 2026-12-21. */
const plan = (over: Record<string, unknown> = {}) => ({ path: "/Users/ana/Mirror Personas/coach", rule: "default_root", existing: "nothing", ...over });

describe("the plan and the state the native side answers", () => {
  it("reads a plan and refuses what is not one", () => {
    expect(parseDeskPlan(plan())).toEqual({ path: "/Users/ana/Mirror Personas/coach", rule: "default_root", existing: "nothing" });
    for (const bad of [null, {}, plan({ rule: "elsewhere" }), plan({ existing: 3 }), plan({ path: "" })]) expect(parseDeskPlan(bad)).toBeUndefined();
  });

  it("reads a desk state: none, ready or gone with where it was", () => {
    expect(parseDeskState({ state: "none" })).toEqual({ state: "none" });
    expect(parseDeskState({ state: "ready", desk: "/d" })).toEqual({ state: "ready", desk: "/d" });
    expect(parseDeskState({ state: "gone", desk: "/d" })).toEqual({ state: "gone", desk: "/d" });
    for (const bad of [null, { state: "ready" }, { state: "lost", desk: "/d" }, { state: "gone", desk: 1 }]) expect(parseDeskState(bad)).toBeUndefined();
  });
});

describe("the words of the surface", () => {
  it("says which rule chose the folder", () => {
    expect(deskRuleLine("shared_root")).toBe("Beside the other desks of this Mirror.");
    expect(deskRuleLine("default_root")).toBe("In ~/Mirror Personas, in a folder named after this Mirror home, where its desks go when it has none yet.");
    expect(deskRuleLine("chosen")).toBe("The folder you chose.");
    expect(deskRuleLine("recorded")).toBe("The desk this Mirror already records for it.");
  });

  it("says what is at the folder now and that nothing there is overwritten", () => {
    expect(deskPlanSentences("nothing")).toEqual(["A new folder, with its starting files."]);
    expect(deskPlanSentences("empty_folder")).toEqual(["The folder exists and is empty. It gets its starting files."]);
    expect(deskPlanSentences("folder_with_files")).toEqual(["The folder exists and holds files. They stay as they are; only what is missing is added."]);
    expect(deskPlanSentences("link")[0]).toMatch(/link/);
    expect(deskPlanSentences("not_a_folder")[0]).toMatch(/file/);
  });

  it("heads the surface with the persona's name", () => {
    expect(deskSetupHeading("Coach")).toBe("Set up Coach's desk");
  });
});

const props = (over: Record<string, unknown> = {}) => ({
  persona: { id: "coach", name: "Coach" },
  plan: parseDeskPlan(plan()),
  planError: undefined as string | undefined,
  choice: "make" as const,
  path: "",
  languageCode: "en",
  step: undefined as string | undefined,
  error: undefined as string | undefined,
  briefingError: undefined as string | undefined,
  gone: undefined as string | undefined,
  onChoiceChange: () => {},
  onPathChange: () => {},
  onChoosePath: () => {},
  onLanguageChange: () => {},
  onStart: () => {},
  ...over,
});

describe("the setup surface", () => {
  it("shows the heading, the planned folder, its rule, what is there, the language and the button", () => {
    const html = renderToStaticMarkup(<PersonaDeskSetupView {...props()} />);
    expect(html).toContain("Set up Coach&#x27;s desk");
    expect(html).toContain("/Users/ana/Mirror Personas/coach");
    expect(html).toContain("In ~/Mirror Personas, in a folder named after this Mirror home, where its desks go when it has none yet.");
    expect(html).toContain("A new folder, with its starting files.");
    expect(html).toContain("Language");
    expect(html).toContain("Start and set up");
    expect(html).not.toContain("composer");
  });

  it("offers an existing folder and shows what it holds", () => {
    const html = renderToStaticMarkup(<PersonaDeskSetupView {...props({
      choice: "existing", path: "/Users/ana/Office", plan: parseDeskPlan(plan({ path: "/Users/ana/Office", rule: "chosen", existing: "folder_with_files" })),
    })} />);
    expect(html).toContain("Use an existing folder");
    expect(html).toContain("The folder you chose.");
    expect(html).toContain("They stay as they are");
  });

  it("holds the button while it works, names the step, and shows a failure in its own words", () => {
    const working = renderToStaticMarkup(<PersonaDeskSetupView {...props({ step: "Setting up the desk…" })} />);
    expect(working).toContain("Setting up the desk…");
    expect(working).toMatch(/<button[^>]*disabled=""[^>]*>Start and set up/);
    const failed = renderToStaticMarkup(<PersonaDeskSetupView {...props({ error: "Mirror refused the desk." })} />);
    expect(failed).toContain("Mirror refused the desk.");
    const half = renderToStaticMarkup(<PersonaDeskSetupView {...props({ briefingError: "The briefing changed." })} />);
    expect(half).toContain("The desk was made, but its briefing could not be written: The briefing changed. Set up again finishes it.");
  });

  it("says where a recorded desk that is gone was, and proposes it again", () => {
    const html = renderToStaticMarkup(<PersonaDeskSetupView {...props({ gone: "/Users/ana/Mirror Personas/coach" })} />);
    expect(html).toContain("The desk at /Users/ana/Mirror Personas/coach is not there.");
  });

  it("uses the theme's own colours: no colour of its own", () => {
    const html = renderToStaticMarkup(<PersonaDeskSetupView {...props()} />);
    expect(html).not.toMatch(/style="[^"]*color/);
  });
});

describe("running the setup", () => {
  const facts = { id: "coach", name: "Coach" };
  function deps(over: Partial<DeskSetupDeps> = {}): { deps: DeskSetupDeps; log: string[] } {
    const log: string[] = [];
    return {
      log,
      deps: {
        setUp: async (folder, language) => { log.push(`setUp ${folder} ${language}`); return { folder }; },
        writeBriefing: async (given, language) => { log.push(`briefing ${given.id} ${language.code}`); },
        step: (label) => log.push(`step ${label}`),
        ...over,
      },
    };
  }

  it("makes the desk, then writes the briefing, saying the step first", async () => {
    const { deps: d, log } = deps();
    const done = await runDeskSetup(d, facts, "/Users/ana/Mirror Personas/coach", journeyLanguageByCode("pt-BR")!);
    expect(done).toEqual({ outcome: "done", desk: "/Users/ana/Mirror Personas/coach" });
    expect(log).toEqual(["step Setting up the desk…", "setUp /Users/ana/Mirror Personas/coach pt-BR", "briefing coach pt-BR"]);
  });

  it("stops where the Core refused the desk, writing no briefing", async () => {
    const { deps: d, log } = deps({ setUp: async () => { throw new Error("Mirror refused the desk."); } });
    const done = await runDeskSetup(d, facts, "/x", ENGLISH);
    expect(done).toEqual({ outcome: "not_made", reason: "Mirror refused the desk." });
    expect(log.some((line) => line.startsWith("briefing"))).toBe(false);
  });

  it("keeps the desk when only the briefing fails, and says why", async () => {
    const { deps: d } = deps({ writeBriefing: async () => { throw new Error("The briefing changed."); } });
    expect(await runDeskSetup(d, facts, "/x", ENGLISH)).toEqual({ outcome: "briefing_failed", desk: "/x", reason: "The briefing changed." });
  });
});

describe("what the place holds back", () => {
  it("opens the conversation only for a desk the disk has", () => {
    expect(personaDeskGate({ status: "read", state: { state: "ready", desk: "/d" } })).toBe("open");
    expect(personaDeskGate({ status: "read", state: { state: "none" } })).toBe("setup");
    expect(personaDeskGate({ status: "read", state: { state: "gone", desk: "/d" } })).toBe("setup");
  });

  it("waits while the desk is read, and says when it could not be", () => {
    expect(personaDeskGate({ status: "loading" })).toBe("wait");
    expect(personaDeskGate({ status: "failed", reason: "x" })).toBe("failed");
    expect(deskReadFailure("Mirror is busy.")).toBe("Nautilus could not read this persona's desk: Mirror is busy.");
  });
});

const appCss: string = readFileSync(new URL("../styles/app.css", import.meta.url), "utf8");

describe("the surface breathes", () => {
  it("separates the Folder box, the language field and the button by a vertical space", () => {
    const rule = (selector: string) => new RegExp(`${selector.replace(/[.]/g, "\\.")}[^{]*\\{[^}]*margin-top:\\s*1(\\.\\d+)?rem`);
    expect(appCss).toMatch(rule(".persona-desk-setup .journey-ground-field"));
    expect(appCss).toMatch(rule(".persona-desk-setup .journey-language-field"));
    expect(appCss).toMatch(rule(".persona-desk-setup .journey-thread-actions"));
  });
});
