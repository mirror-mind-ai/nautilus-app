import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";
import {
  DEFAULT_APP_CHAMBERS,
  JOURNEY_CHAMBER_VIEWS,
  isJourneyChamberViewShown,
  parseAppChambers,
  withChamberOn,
  type AppChambers,
} from "../domain/appChambers";
import { ChambersSettings } from "../app/ChambersSettings";
import { OperationalWorkspaceSwitcher } from "../app/OperationalWorkspaceSwitcher";
import { isOperationalSurfaceShown, normalizeJourneySurfaceSelection } from "../app/journeySurfaceAvailability";
import { settingsTabs } from "../app/SettingsTabList";
import {
  createPersistedJourneyPreferences,
  defaultJourneyPreferenceState,
  parsePersistedJourneyPreferences,
} from "../domain/journeyPreferencePersistence";
import appSource from "../app/App.tsx?raw";

// CR393 (RS040): Settings › Extensions becomes Settings › Chambers. The person turns a whole
// chamber on or off, today only the Journey Chamber; underneath, each view keeps a switch of its
// own, so showing or hiding a single view later is a new control, not a new model.

const off: AppChambers = DEFAULT_APP_CHAMBERS;
const withView = (view: (typeof JOURNEY_CHAMBER_VIEWS)[number], shown: boolean): AppChambers => ({
  journey: { on: true, views: { ...DEFAULT_APP_CHAMBERS.journey.views, [view]: shown } },
});

describe("CR393 the chamber model", () => {
  it("has the Journey Chamber off by default, so a person starting out meets only the Conversation, with its four views each on for when the chamber is turned on", () => {
    expect(JOURNEY_CHAMBER_VIEWS).toEqual(["artifacts", "canvas", "memory", "briefing"]);
    expect(DEFAULT_APP_CHAMBERS.journey.on).toBe(false);
    for (const view of JOURNEY_CHAMBER_VIEWS) expect(DEFAULT_APP_CHAMBERS.journey.views[view]).toBe(true);
  });

  it("shows a view only while its chamber and its own switch are both on", () => {
    expect(isJourneyChamberViewShown(DEFAULT_APP_CHAMBERS, "canvas")).toBe(false);
    expect(isJourneyChamberViewShown(withChamberOn(DEFAULT_APP_CHAMBERS, "journey", true), "canvas")).toBe(true);
    expect(isJourneyChamberViewShown(off, "canvas")).toBe(false);
    expect(isJourneyChamberViewShown(withView("canvas", false), "canvas")).toBe(false);
    expect(isJourneyChamberViewShown(withView("canvas", false), "memory")).toBe(true);
  });

  it("turns the chamber off and on without forgetting the views' own switches", () => {
    const hidden = withView("memory", false);
    const again = withChamberOn(withChamberOn(hidden, "journey", false), "journey", true);
    expect(again.journey.on).toBe(true);
    expect(again.journey.views.memory).toBe(false);
    expect(again.journey.views.canvas).toBe(true);
  });

  it("reads a broken or absent value back as the default, switch by switch", () => {
    expect(parseAppChambers(undefined)).toEqual(DEFAULT_APP_CHAMBERS);
    expect(parseAppChambers(7)).toEqual(DEFAULT_APP_CHAMBERS);
    expect(parseAppChambers({ journey: { on: false } })).toEqual(off);
    expect(parseAppChambers({ journey: { on: true, views: { canvas: false, memory: "no" } } })).toEqual(withView("canvas", false));
  });
});

describe("CR393 the views follow the chamber", () => {
  it("draws no tab row when the Journey Chamber is off, since only the Conversation is left", () => {
    expect(renderToStaticMarkup(<OperationalWorkspaceSwitcher value="chat" onChange={() => undefined} chambers={off} />)).toBe("");
    for (const view of JOURNEY_CHAMBER_VIEWS) expect(isOperationalSurfaceShown(view, off)).toBe(false);
    expect(isOperationalSurfaceShown("chat", off)).toBe(true);
    expect(normalizeJourneySurfaceSelection("operational", "memory", off).operationalSurface).toBe("chat");
  });

  it("leaves out a single view whose own switch is off", () => {
    const html = renderToStaticMarkup(<OperationalWorkspaceSwitcher value="chat" onChange={() => undefined} chambers={withView("canvas", false)} />);
    expect(html).toContain("<span>Field</span>");
    expect(html).not.toContain("<span>Canvas</span>");
  });

  it("no longer offers the Memory in the ⋯ menu: the view is reached by its tab alone", () => {
    const menu = appSource.slice(appSource.indexOf("CR190: Chapters moved here"), appSource.indexOf("Reset agent context…"));
    expect(menu).not.toContain("View Journey Memory");
    expect(menu).not.toContain("View Journey memory");
    expect(menu).not.toContain('setSelectedOperationalSurface("memory")');
  });

  it("opens a Journey document in the Field only while the Field is shown", () => {
    expect(appSource).toContain('disposition.kind === "journey_document" && isJourneyChamberViewShown(chambersRef.current, "artifacts")');
  });
});

describe("CR393 Settings › Chambers", () => {
  it("is a tab named Chambers in the place of Extensions", () => {
    expect(settingsTabs.map(({ id, label }) => [id, label])).toContainEqual(["chambers", "Chambers"]);
    expect(settingsTabs.map(({ id }) => id)).not.toContain("extensions");
    expect(appSource).toContain("<ChambersSettings value={chambers} onChange={setChambers} />");
  });

  // CV-015.DS-004.US-4: the chamber is named for what it holds in every place, the Field Chamber.
  it("offers one switch for the whole Field Chamber and names its views, with no switch per view", () => {
    const html = renderToStaticMarkup(<ChambersSettings value={withChamberOn(DEFAULT_APP_CHAMBERS, "journey", true)} onChange={() => undefined} />);
    expect(html).toContain("<h3>Field Chamber</h3>");
    expect(html).toMatch(/Field[\s\S]*Canvas[\s\S]*Memory[\s\S]*Briefing/);
    expect(html.match(/aria-pressed=/g)).toHaveLength(1);
    expect(html).toContain('aria-pressed="true"');
    expect(renderToStaticMarkup(<ChambersSettings value={DEFAULT_APP_CHAMBERS} onChange={() => undefined} />)).toContain('aria-pressed="false"');
    for (const gone of ["Agentic Field", "Agent Canvas", "Extensions are still being built"]) expect(html).not.toContain(gone);
  });

  it("turns the chamber off and keeps the views' own switches as they were", () => {
    const onChange = vi.fn();
    const element = ChambersSettings({ value: withView("memory", false), onChange }) as { props: { children: unknown[] } };
    const find = (node: unknown): { props: { onClick: () => void } } | undefined => {
      if (!node || typeof node !== "object") return undefined;
      const props = (node as { props?: Record<string, unknown> }).props;
      if (props && "aria-pressed" in props) return node as { props: { onClick: () => void } };
      const children = props?.children;
      for (const child of Array.isArray(children) ? children : [children]) {
        const found = find(child);
        if (found) return found;
      }
      return undefined;
    };
    find(element)!.props.onClick();
    expect(onChange).toHaveBeenCalledWith({ journey: { on: false, views: withView("memory", false).journey.views } });
  });
});

describe("CR393 the chambers are kept", () => {
  it("are saved under their own key, and the old extensions key is no longer written", () => {
    const saved = JSON.parse(JSON.stringify(createPersistedJourneyPreferences({ ...defaultJourneyPreferenceState, chambers: off })));
    expect(saved.preferences.chambers).toEqual(off);
    expect(saved.preferences).not.toHaveProperty("extensions");
    expect(parsePersistedJourneyPreferences(saved)?.preferences.chambers).toEqual(off);
  });

  const savedBeforeChambers = (extensions: unknown) => {
    const saved = JSON.parse(JSON.stringify(createPersistedJourneyPreferences(defaultJourneyPreferenceState)));
    delete saved.preferences.chambers;
    if (extensions !== undefined) saved.preferences.extensions = extensions;
    return saved;
  };

  it("reads preferences saved before chambers existed, with neither extension on, as the Journey Chamber off", () => {
    for (const extensions of [undefined, { agentField: false, agentCanvas: false }, 7]) {
      expect(parsePersistedJourneyPreferences(savedBeforeChambers(extensions))?.preferences.chambers).toEqual(DEFAULT_APP_CHAMBERS);
    }
  });

  it("keeps on, with every view, a person who had turned the Field or the Canvas on before chambers", () => {
    for (const extensions of [{ agentField: true, agentCanvas: false }, { agentField: false, agentCanvas: true }, { agentField: true, agentCanvas: true }]) {
      expect(parsePersistedJourneyPreferences(savedBeforeChambers(extensions))?.preferences.chambers)
        .toEqual(withChamberOn(DEFAULT_APP_CHAMBERS, "journey", true));
    }
  });

  it("lets the chambers key win over the old extensions key once it exists", () => {
    const saved = savedBeforeChambers({ agentField: true, agentCanvas: true });
    saved.preferences.chambers = off;
    expect(parsePersistedJourneyPreferences(saved)?.preferences.chambers).toEqual(off);
  });
});
