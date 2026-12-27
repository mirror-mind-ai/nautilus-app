import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { ComposerRuntimeFooter } from "../app/ComposerRuntimeFooter";
import { SendIntentList } from "../app/SendIntentList";
import {
  firstSendBindings,
  firstSendIntentIndex,
  movedSendBinding,
  movedSendIntentIndex,
  parseIntentChoiceForm,
  sendIntentChoices,
  sendIntentRoute,
} from "../domain/sendIntentChoice";
import type { ModelIntents } from "../domain/modelIntents";
import type { ModelCapabilityEntry } from "../domain/modelAvailability";
// @ts-expect-error Vitest runs in Node; production code has no Node dependency.
import { readFileSync } from "node:fs";

function read(path: string): string {
  return readFileSync(new URL(path, import.meta.url), "utf8");
}

const catalog = [
  { provider: "openrouter", model: "deep", available: true },
  { provider: "openrouter", model: "quick", available: true },
  { provider: "openrouter", model: "missing", available: false },
] as unknown as ModelCapabilityEntry[];

function intents(...ids: string[]): ModelIntents {
  return {
    schemaVersion: "2.1.0",
    providerOrder: ["openrouter"],
    intents: ids.map((id) => ({
      id,
      label: id[0].toUpperCase() + id.slice(1),
      whenToUse: `When ${id}`,
      bindings: [{ model: { provider: "openrouter", model: id === "gone" ? "missing" : id }, thinkingLevel: "medium" }],
    })),
  };
}

const ask = { form: "send" as const, steering: false, queued: false, empty: false };

describe("CR433: the setting is a choice between two forms", () => {
  it("reads the two forms and nothing else", () => {
    expect(parseIntentChoiceForm("composer")).toBe("composer");
    expect(parseIntentChoiceForm("send")).toBe("send");
    expect(parseIntentChoiceForm("on")).toBeUndefined();
    expect(parseIntentChoiceForm(null)).toBeUndefined();
  });

  it("is chosen below the composer by default and kept per machine", () => {
    const storage = read("../app/sidebarPresentationStorage.ts");
    expect(storage).toContain("mirror-desktop:intent-choice-form:v1");
    expect(storage).toMatch(/function loadIntentChoiceForm[\s\S]*?parseIntentChoiceForm\([\s\S]*?\?\? "composer"/);
    const app = read("../app/App.tsx");
    expect(app).toContain("Choose the intent");
  });
});

describe("CR433: which sends open the list", () => {
  it("leaves the send as it is when the intent is chosen below the composer", () => {
    expect(sendIntentRoute({ ...ask, form: "composer" }, intents("deep", "quick"), catalog)).toEqual({ kind: "as_today" });
  });

  it("opens the list when there are two intents or more", () => {
    expect(sendIntentRoute(ask, intents("deep", "quick"), catalog)).toEqual({ kind: "ask" });
  });

  it("sends straight with no intents, and straight with the only one", () => {
    expect(sendIntentRoute(ask, intents(), catalog)).toEqual({ kind: "as_today" });
    const one = intents("quick");
    expect(sendIntentRoute(ask, one, catalog)).toEqual({
      kind: "straight",
      intent: one.intents[0],
      binding: one.intents[0].bindings[0],
    });
  });

  it("lets a correction to a running turn, a queued message and an empty composer go as they go today", () => {
    const two = intents("deep", "quick");
    expect(sendIntentRoute({ ...ask, steering: true }, two, catalog)).toEqual({ kind: "as_today" });
    expect(sendIntentRoute({ ...ask, queued: true }, two, catalog)).toEqual({ kind: "as_today" });
    expect(sendIntentRoute({ ...ask, empty: true }, two, catalog)).toEqual({ kind: "as_today" });
  });
});

describe("CR433: moving through the list with the keyboard", () => {
  const store = intents("deep", "gone", "quick");
  const choices = sendIntentChoices(store, catalog);

  it("lists every intent with the binding that would run, and none for one that cannot", () => {
    expect(choices.map((choice) => choice.intent.id)).toEqual(["deep", "gone", "quick"]);
    expect(choices[1].binding).toBeUndefined();
    expect(choices[2].binding?.model.model).toBe("quick");
  });

  it("opens on the intent of the last turn, then on its model, then on the first that can run", () => {
    expect(firstSendIntentIndex(choices, { intentId: "quick" })).toBe(2);
    expect(firstSendIntentIndex(choices, { providerModel: "openrouter/quick" })).toBe(2);
    expect(firstSendIntentIndex(choices, { intentId: "gone" })).toBe(0);
    expect(firstSendIntentIndex(choices, undefined)).toBe(0);
  });

  it("steps over an intent that cannot run and wraps at the ends", () => {
    expect(movedSendIntentIndex(choices, 0, 1)).toBe(2);
    expect(movedSendIntentIndex(choices, 2, 1)).toBe(0);
    expect(movedSendIntentIndex(choices, 0, -1)).toBe(2);
  });
});

describe("CR433: an intent with more than one model (the Navigator, 2026-12-27)", () => {
  const catalogTwo = [
    { provider: "openrouter", model: "solid", available: true },
    { provider: "bridge", model: "solid-b", available: true },
    { provider: "other", model: "off", available: false },
    { provider: "openrouter", model: "quick", available: true },
  ] as unknown as ModelCapabilityEntry[];
  const store: ModelIntents = {
    schemaVersion: "2.1.0",
    providerOrder: ["openrouter", "bridge", "other"],
    intents: [
      {
        id: "solid",
        label: "Solid",
        bindings: [
          { model: { provider: "bridge", model: "solid-b" }, thinkingLevel: "high" },
          { model: { provider: "other", model: "off" }, thinkingLevel: "high" },
          { model: { provider: "openrouter", model: "solid" }, thinkingLevel: "high" },
        ],
      },
      { id: "quick", label: "Quick", bindings: [{ model: { provider: "openrouter", model: "quick" }, thinkingLevel: "low" }] },
    ],
  };
  const choices = sendIntentChoices(store, catalogTwo);

  it("offers the models that can run, in provider order, the first being the one the name chooses", () => {
    expect(choices[0].runnable.map((binding) => binding.model.model)).toEqual(["solid", "solid-b"]);
    expect(choices[0].binding?.model.model).toBe("solid");
  });

  it("opens the last turn's intent on the model that turn ran, and every other on its first", () => {
    const last = { intentId: "solid", providerModel: "bridge/solid-b" };
    expect(firstSendIntentIndex(choices, last)).toBe(0);
    expect(firstSendBindings(choices, last)).toEqual({ solid: 1, quick: 0 });
    expect(firstSendBindings(choices, { intentId: "solid", providerModel: "elsewhere/x" })).toEqual({ solid: 0, quick: 0 });
  });

  it("finds the last turn's intent by any of its models when only the model is known", () => {
    expect(firstSendIntentIndex(choices, { providerModel: "bridge/solid-b" })).toBe(0);
    expect(firstSendBindings(choices, { providerModel: "bridge/solid-b" })).toEqual({ solid: 1, quick: 0 });
  });

  it("changes the model on the side arrows, wrapping, and not at all for an intent with one", () => {
    expect(movedSendBinding(choices[0], 0, 1)).toBe(1);
    expect(movedSendBinding(choices[0], 1, 1)).toBe(0);
    expect(movedSendBinding(choices[0], 0, -1)).toBe(1);
    expect(movedSendBinding(choices[1], 0, 1)).toBe(0);
  });

  const html = renderToStaticMarkup(
    <SendIntentList
      choices={choices}
      initialIndex={0}
      initialBindings={{ solid: 1, quick: 0 }}
      modelNameOf={(providerModel) => providerModel.slice(providerModel.indexOf("/") + 1)}
      onChoose={() => undefined}
      onClose={() => undefined}
    />,
  );

  it("shows on the line the model in force and a mark of where it is among the others", () => {
    expect(html).toContain('<span class="send-intent-model">with solid-b</span>');
    expect(html).toContain('<span class="send-intent-models"');
    expect(html).toContain("‹ 2/2 ›");
  });

  it("marks nothing on an intent with one model", () => {
    const quick = html.slice(html.indexOf(">Quick<"));
    expect(quick).not.toContain("send-intent-models");
  });

  it("opens each line on its model from what the last turn ran", () => {
    expect(read("../app/App.tsx")).toContain("initialBindings={firstSendBindings(choices, lastTurn)}");
  });

  it("moves the model on ArrowLeft and ArrowRight, and a click on the mark changes it without sending", () => {
    const source = read("../app/SendIntentList.tsx");
    expect(source).toContain('event.key === "ArrowRight"');
    expect(source).toContain('event.key === "ArrowLeft"');
    const mark = source.slice(source.indexOf('className="send-intent-models"'));
    expect(mark.slice(0, 600)).toContain("event.stopPropagation()");
  });
});

describe("CR433: the list", () => {
  const store = intents("deep", "gone", "quick");
  const html = renderToStaticMarkup(
    <SendIntentList
      choices={sendIntentChoices(store, catalog)}
      initialIndex={2}
      modelNameOf={(providerModel) => providerModel.slice(providerModel.indexOf("/") + 1)}
      onChoose={() => undefined}
      onClose={() => undefined}
    />,
  );

  it("is compact: each intent on one line, its name with the model it runs (the Navigator, 2026-12-27)", () => {
    expect(html).toContain('<span class="send-intent-name">Quick</span> <span class="send-intent-model">with quick</span>');
    const visible = html.replace(/ title="[^"]*"/g, "");
    expect(visible).not.toContain("model-intent-use");
    expect(visible).not.toContain("When quick");
    expect(visible).not.toContain("thinking medium");
    expect(html).not.toContain("Send with</p>");
  });

  it("keeps when to use an intent and its exact binding for the pointer", () => {
    expect(html).toContain('title="When quick · openrouter/quick · thinking medium"');
  });

  it("says briefly that an intent cannot run", () => {
    expect(html).toContain('<span class="send-intent-model">unavailable</span>');
  });

  it("marks where the cursor opens", () => {
    expect(html).toMatch(/aria-current="true"[^>]*>(?:(?!<button).)*Quick/);
  });

  it("closes on Esc and moves on the arrows, and Enter on an item sends", () => {
    const source = read("../app/SendIntentList.tsx");
    expect(source).toContain('event.key === "Escape"');
    expect(source).toContain('event.key === "ArrowDown"');
    expect(source).toContain('event.key === "ArrowUp"');
  });

  it("opens from the send button, as an extension of it, aligned to its right edge", () => {
    const app = read("../app/App.tsx");
    const anchor = app.indexOf('<span className="send-intent-anchor">');
    expect(anchor).toBeGreaterThan(-1);
    const button = app.indexOf('aria-label={sendButtonLabel}', anchor);
    expect(app.slice(anchor, button)).toContain("<SendIntentList");
    const css = read("../styles/app.css");
    expect(css).toMatch(/\.send-intent-anchor \{[^}]*position: relative/);
    expect(css).toMatch(/\.send-intent-list \{[^}]*right: 0/);
    expect(css).toMatch(/\.send-intent-list \{[^}]*width: max-content/);
  });
});

describe("CR433: the list in the light themes (the Navigator, 2026-12-27)", () => {
  const css = read("../styles/app.css");
  const start = css.indexOf(":where(.model-intent-menu) {");

  it("takes the usage details panel's light surface for the intent menu and the list a send opens", () => {
    expect(start).toBeGreaterThan(-1);
    const rule = css.slice(start, css.indexOf("}", start));
    expect(rule).toContain("background: var(--light-surface");
    expect(rule).toContain("border-color: var(--p-line");
    expect(rule).toContain("color: var(--p-text");
  });

  it("states the colour of every name and the font of the whole menu, so no footer rule reaches in", () => {
    expect(css).toMatch(/:where\(\.model-intent-menu-label, \.send-intent-name, \.model-intent-menu-item\) \{\s*color: var\(--p-text/);
    expect(css).toMatch(/:where\(\.model-intent-menu, \.model-intent-menu \*\) \{\s*font-family: inherit/);
  });

  it("gives the provider pills, the separator and the current line light borders and text, not the dark menu's white ones", () => {
    for (const part of [".model-intent-menu-provider)", ".model-intent-menu-provider.selected)", ".model-intent-menu-separator)", ".model-intent-menu-current)"]) {
      expect(css, part).toContain(`:where(${part}`.replace("(.", "(.").replace("))", ")"));
    }
    expect(css).toMatch(/:where\(\.model-intent-menu-provider\) \{\s*border-color: var\(--light-border/);
  });

  it("lets the menu's transparent buttons out of the light themes' white ink, which painted the pill and the names white", () => {
    const start = css.indexOf(":where(button:not(.secondary-button");
    const list = css.slice(start, css.indexOf("{", start));
    expect(list).toContain(".model-intent-menu-item");
    expect(list).toContain(".model-intent-menu-provider");
  });

  it("mutes the model and keeps the selected and hovered rows readable on it", () => {
    const rest = css.slice(start, start + 2200);
    expect(rest).toContain(":where(.model-intent-menu-item:hover:not(:disabled))");
    expect(rest).toContain(":where(.model-intent-menu-item.selected)");
    expect(rest).toContain(".send-intent-model");
    expect(rest).toContain("color: var(--p-muted");
  });
});

describe("CR433: the label below the composer says what ran, not what will", () => {
  it("says the last turn's intent and model, with no button and no Next turn", () => {
    const html = renderToStaticMarkup(
      <ComposerRuntimeFooter
        providerModel="openrouter/deep"
        modelDisplayName="deep"
        onSelectProviderModel={() => undefined}
        intentChoiceForm="send"
        lastTurn={{ intentLabel: "Quick", modelName: "quick" }}
      />,
    );
    expect(html).toContain("Last turn:");
    expect(html).toContain("Quick");
    expect(html).toContain("with quick");
    expect(html).not.toContain("composer-provider-model\"");
    expect(html).not.toContain("Next turn:");
  });

  it("says the running turn while it runs, and nothing before the first turn", () => {
    const running = renderToStaticMarkup(
      <ComposerRuntimeFooter providerModel="openrouter/deep" intentChoiceForm="send" liveRunProviderModel="openrouter/quick" liveRunModelDisplayName="quick" />,
    );
    expect(running).toContain("Current turn:");
    expect(running).not.toContain("Last turn:");
    const fresh = renderToStaticMarkup(<ComposerRuntimeFooter providerModel="openrouter/deep" intentChoiceForm="send" />);
    expect(fresh).not.toContain("Last turn:");
    expect(fresh).not.toContain("openrouter/deep");
  });

  it("is unchanged when the intent is chosen below the composer", () => {
    const html = renderToStaticMarkup(
      <ComposerRuntimeFooter providerModel="openrouter/deep" modelDisplayName="deep" onSelectProviderModel={() => undefined} activeIntentLabel="Deep" />,
    );
    expect(html).toContain("composer-provider-model");
    expect(html).not.toContain("Last turn:");
  });
});

describe("CR433: a choice made in the list holds for that send only", () => {
  const app = read("../app/App.tsx");

  it("passes the chosen binding to the send instead of writing the conversation's choice", () => {
    const choose = app.slice(app.indexOf("function sendWithIntent("), app.indexOf("\n  }\n", app.indexOf("function sendWithIntent(")));
    expect(choose).toContain("generatePacket(\"live\", undefined, choice)");
    expect(choose).not.toContain("persistAgentSettings");
    expect(choose).not.toContain("setConversationAgentOverride");
  });

  it("runs the turn on the chosen binding wherever the send read the conversation's profile", () => {
    const start = app.slice(app.indexOf("async function startPacket("), app.indexOf("\n  async function ", app.indexOf("async function startPacket(") + 10));
    expect(start).toContain("turnAgentProfile");
    expect(start).not.toMatch(/livePiAgentStream\(packet, effectiveProviderConfig/);
    expect(start).not.toContain("unavailableModelReason(piModelCatalog, effectiveAgentProfile.model)");
  });

  it("returns the focus to the composer when the list closes", () => {
    const close = app.slice(app.indexOf("function closeSendIntentList("), app.indexOf("\n  }\n", app.indexOf("function closeSendIntentList(")));
    expect(close).toContain("composerInputRef.current?.focus()");
  });
});
