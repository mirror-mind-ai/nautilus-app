import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { ModelIntentsImportPreview } from "../app/ModelIntentsPanel";
import panelSource from "../app/ModelIntentsPanel.tsx?raw";
import appSource from "../app/App.tsx?raw";
import storageSource from "../app/modelIntentsStorage.ts?raw";
import rustSource from "../../src-tauri/src/model_intents.rs?raw";
import mainSource from "../../src-tauri/src/main.rs?raw";
import {
  addModelIntent,
  createEmptyModelIntents,
  modelIntentProviderOrder,
  serializeModelIntents,
  type ModelIntent,
  type ModelIntents,
} from "../domain/modelIntents";
import { applyModelIntentsImport, planModelIntentsImport } from "../domain/modelIntentsTransfer";

// RS034 CR427: Model Intents go out to a file and come back in. The Navigator's rules (2026-12-29):
// an import shows what it would change and the person chooses to replace their intents or to add the
// file's; nothing merges silently. A model this machine lacks stays in its intent, marked unavailable
// with the reason the app already gives.

const writing: ModelIntent = {
  id: "writing",
  label: "Writing",
  whenToUse: "Long texts in my own voice",
  bindings: [{ model: { provider: "openai-codex", model: "gpt-5.5" }, thinkingLevel: "medium" }],
};
const hardest: ModelIntent = {
  id: "hardest",
  label: "Hardest work",
  bindings: [
    { model: { provider: "anthropic", model: "claude-fable-5-1" }, thinkingLevel: "high" },
    { model: { provider: "openai-codex", model: "gpt-5.5" }, thinkingLevel: "high" },
  ],
};
const quick: ModelIntent = {
  id: "quick",
  label: "Quick answers",
  bindings: [{ model: { provider: "openrouter", model: "some/cheap-model" }, thinkingLevel: "off" }],
};

const catalog = [
  { provider: "openai-codex", model: "gpt-5.5", available: true, thinking: true },
  { provider: "anthropic", model: "claude-fable-5-1", available: true, thinking: true },
];

function store(...intents: ModelIntent[]): ModelIntents {
  return intents.reduce((acc, intent) => addModelIntent(acc, intent), createEmptyModelIntents());
}

describe("an export comes back as it went out", () => {
  it("is the store's own text, and imported on an empty store it replaces nothing and adds the same intents", () => {
    const mine = store(writing, hardest);
    const text = serializeModelIntents(mine);
    const plan = planModelIntentsImport(createEmptyModelIntents(), text, catalog);
    if (!plan.ok) throw new Error(plan.reason);
    expect(plan.added.map((intent) => intent.label)).toEqual(["Writing", "Hardest work"]);
    expect(plan.clashing).toEqual([]);
    expect(applyModelIntentsImport(createEmptyModelIntents(), plan, "replace")).toEqual(mine);
    expect(applyModelIntentsImport(createEmptyModelIntents(), plan, "add")).toEqual(mine);
  });

  it("carries no key: only the store's fields leave the machine", () => {
    const text = serializeModelIntents(store(writing, hardest));
    expect(Object.keys(JSON.parse(text)).sort()).toEqual(["intents", "providerOrder", "schemaVersion"]);
    expect(text).not.toMatch(/key|token|secret|password/iu);
  });
});

describe("a bad file is refused with a sentence and changes nothing", () => {
  const mine = store(writing);
  const refusals: Array<[string, string]> = [
    ["not JSON", "{ intents: "],
    ["an unknown key", JSON.stringify({ ...JSON.parse(serializeModelIntents(mine)), apiKey: "sk-1" })],
    ["a control character in a label", serializeModelIntents(mine).replace("\"Writing\"", "\"Wri\\u0007ting\"")],
    ["a thirteenth intent", JSON.stringify({
      schemaVersion: "2.0.0",
      providerOrder: [],
      intents: Array.from({ length: 13 }, (_, at) => ({ id: `i-${at}0`, label: `I ${at}`, bindings: writing.bindings })),
    })],
    ["a fifth binding", JSON.stringify({
      schemaVersion: "2.0.0",
      providerOrder: [],
      intents: [{ id: "many", label: "Many", bindings: ["a1", "b1", "c1", "d1", "e1"].map((provider) => ({ model: { provider, model: "m" }, thinkingLevel: "off" })) }],
    })],
  ];
  for (const [what, text] of refusals) {
    it(`refuses ${what}`, () => {
      const plan = planModelIntentsImport(mine, text, catalog);
      expect(plan.ok).toBe(false);
      if (plan.ok) return;
      expect(plan.reason).toMatch(/^This file is not a set of Model Intents/u);
    });
  }
});

describe("what an import would change is shown before anything changes", () => {
  it("tells the new intents from those with a name already used, and names the models this machine lacks", () => {
    const mine = store(writing);
    const theirs = store({ ...writing, id: "writing-2", label: "  writing " }, quick);
    const plan = planModelIntentsImport(mine, serializeModelIntents(theirs), catalog);
    if (!plan.ok) throw new Error(plan.reason);
    expect(plan.added.map((intent) => intent.label)).toEqual(["Quick answers"]);
    expect(plan.clashing.map((intent) => intent.label)).toEqual(["writing"]);
    expect(plan.unavailable).toEqual([
      { label: "Quick answers", model: "openrouter/some/cheap-model", reason: expect.any(String) },
    ]);
  });

  it("replacing makes the file's set the person's; adding keeps theirs where a name is used and adds the rest", () => {
    const mine = store(writing, hardest);
    const theirs = store({ ...writing, whenToUse: "Their reason" }, quick);
    const plan = planModelIntentsImport(mine, serializeModelIntents(theirs), catalog);
    if (!plan.ok) throw new Error(plan.reason);
    expect(applyModelIntentsImport(mine, plan, "replace")).toEqual(theirs);
    const added = applyModelIntentsImport(mine, plan, "add");
    expect(added.intents.map((intent) => intent.label)).toEqual(["Writing", "Hardest work", "Quick answers"]);
    expect(added.intents[0].whenToUse).toBe("Long texts in my own voice");
    expect(modelIntentProviderOrder(added)).toEqual(["openai-codex", "anthropic", "openrouter"]);
  });

  it("an intent whose model is missing is kept, not left out", () => {
    const plan = planModelIntentsImport(createEmptyModelIntents(), serializeModelIntents(store(quick)), catalog);
    if (!plan.ok) throw new Error(plan.reason);
    expect(applyModelIntentsImport(createEmptyModelIntents(), plan, "add").intents).toEqual([quick]);
  });

  it("an id already used is renamed on adding, so two intents never share one", () => {
    const mine = store(writing);
    const theirs = store({ ...quick, id: "writing" });
    const plan = planModelIntentsImport(mine, serializeModelIntents(theirs), catalog);
    if (!plan.ok) throw new Error(plan.reason);
    const ids = applyModelIntentsImport(mine, plan, "add").intents.map((intent) => intent.id);
    expect(new Set(ids).size).toBe(2);
  });

  it("adding past twelve is refused as a save would be; replacing still can", () => {
    const mine = store(...Array.from({ length: 11 }, (_, at) => ({ ...writing, id: `mine-${at}0`, label: `Mine ${at}` })));
    const plan = planModelIntentsImport(mine, serializeModelIntents(store(quick, hardest)), catalog);
    if (!plan.ok) throw new Error(plan.reason);
    expect(plan.addRefusal).toMatch(/twelve/u);
    expect(() => applyModelIntentsImport(mine, plan, "add")).toThrow();
    expect(applyModelIntentsImport(mine, plan, "replace").intents).toHaveLength(2);
  });

  it("reads the older shape a store reads", () => {
    const legacy = JSON.stringify({
      schemaVersion: "1.0.0",
      intents: [{ id: "old", label: "Old", model: { provider: "openai-codex", model: "gpt-5.5" }, thinkingLevel: "low" }],
    });
    const plan = planModelIntentsImport(createEmptyModelIntents(), legacy, catalog);
    expect(plan.ok).toBe(true);
  });
});

describe("the preview in Settings", () => {
  it("says what would change and offers replace, add and cancel", () => {
    const mine = store(writing);
    const plan = planModelIntentsImport(mine, serializeModelIntents(store(writing, quick)), catalog);
    if (!plan.ok) throw new Error(plan.reason);
    const html = renderToStaticMarkup(
      <ModelIntentsImportPreview plan={plan} current={mine} onApply={() => undefined} onCancel={() => undefined} />,
    );
    expect(html).toContain("Nothing changes until you choose.");
    expect(html).toContain("Quick answers");
    expect(html).toContain("You already have an intent named");
    expect(html).toContain("openrouter/some/cheap-model");
    expect(html).toContain("Replace my intents");
    expect(html).toContain("Add the new ones");
    expect(html).toContain("Cancel");
  });

  it("offers no adding when there is nothing new", () => {
    const mine = store(writing);
    const plan = planModelIntentsImport(mine, serializeModelIntents(store(writing)), catalog);
    if (!plan.ok) throw new Error(plan.reason);
    const html = renderToStaticMarkup(
      <ModelIntentsImportPreview plan={plan} current={mine} onApply={() => undefined} onCancel={() => undefined} />,
    );
    expect(html).toMatch(/<button[^>]*disabled=""[^>]*>Add the new ones<\/button>/u);
  });
});

describe("the wiring: a file the person chooses, both ways", () => {
  it("the panel offers export and import, and the app hands it the native file calls", () => {
    expect(panelSource).toContain("Export…");
    expect(panelSource).toContain("Import…");
    expect(storageSource).toContain("invoke<string | null>(\"export_model_intents\", { payload: serializeModelIntents(intents) })");
    expect(storageSource).toContain("invoke<string | null>(\"read_model_intents_file\")");
    expect(appSource).toMatch(/<ModelIntentsPanel[\s\S]*onExport=\{[\s\S]*onReadImport=\{/u);
  });

  it("the native side writes only where the person chose, and reads a bounded file", () => {
    expect(rustSource).toContain("pub fn export_model_intents(");
    expect(rustSource).toContain(".save_file()");
    expect(rustSource).toContain("pub fn read_model_intents_file(");
    expect(rustSource).toContain(".pick_file()");
    expect(mainSource).toContain("model_intents::export_model_intents");
    expect(mainSource).toContain("model_intents::read_model_intents_file");
  });
});
