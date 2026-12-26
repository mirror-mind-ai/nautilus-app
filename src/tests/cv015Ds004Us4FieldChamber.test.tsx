import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
// @ts-expect-error Vitest runs in Node; production code has no Node dependency.
import { readFileSync } from "node:fs";
import appSource from "../app/App.tsx?raw";
import { ChambersSettings } from "../app/ChambersSettings";
import { OperationalWorkspaceSwitcher } from "../app/OperationalWorkspaceSwitcher";
import { DEFAULT_APP_CHAMBERS, parseAppChambers, withChamberOn } from "../domain/appChambers";

// CV-015.DS-004.US-4: one Field Chamber for Journeys and personas. Journeys and personas are where you go; a
// chamber is what you see there. Its words say so, and its switch governs a persona's place as it does a Journey's.

const on = withChamberOn(DEFAULT_APP_CHAMBERS, "journey", true);
const tabs = (markup: string) => [...markup.matchAll(/role="tab"[^>]*>.*?<span>([^<]+)<\/span><\/button>/g)].map((match) => match[1]);
const manual = (path: string) => readFileSync(new URL(`../../docs/manual/${path}`, import.meta.url), "utf8") as string;

describe("Settings › Chambers names the Field Chamber", () => {
  const html = renderToStaticMarkup(<ChambersSettings value={on} onChange={() => undefined} />);

  it("says what a chamber is in words that hold for Journeys and personas", () => {
    expect(html).toContain("A chamber is a set of views the app has grown beside the conversation, in every Journey and every persona. Turn a chamber on to see its views in every place, or off to keep only the conversation.");
  });

  it("names the Field Chamber and the views it holds in both places", () => {
    expect(html).toContain("<h3>Field Chamber</h3>");
    expect(html).toContain("The views beside every conversation: in a Journey, Field, the files of its folder; Canvas, the drawing its agent keeps; Memory, what Mirror kept from it; and Briefing, the text the agent reads every turn. In a persona, Desk, the files of its desk; Journal, its own record of where it has been with you; Canvas, while its desk keeps one; Memory; and Briefing.");
    expect(html).toContain('title="Turn the Field Chamber off"');
    expect(html).not.toContain("Journey Chamber");
  });

  it("keeps the chamber's stored id, so no preference is migrated", () => {
    expect(Object.keys(DEFAULT_APP_CHAMBERS)).toEqual(["journey"]);
    expect(parseAppChambers({ journey: { on: true } }).journey.on).toBe(true);
  });
});

describe("its switch governs a persona's place", () => {
  it("draws a persona's views with the Journey's switcher, named for a Role, while the chamber is on", () => {
    const markup = renderToStaticMarkup(<OperationalWorkspaceSwitcher place="persona" value="chat" onChange={() => undefined} chambers={on} />);
    expect(tabs(markup)).toEqual(["Conversation", "Desk", "Journal", "Memory", "Briefing"]);
  });

  it("draws no row of views for a persona while the chamber is off, as for a Journey", () => {
    expect(renderToStaticMarkup(<OperationalWorkspaceSwitcher place="persona" value="canvas" onChange={() => undefined} chambers={DEFAULT_APP_CHAMBERS} />)).toBe("");
  });

  it("is drawn for the persona's place by the app, with the persona's view decided by the chamber", () => {
    expect(appSource).toMatch(/<OperationalWorkspaceSwitcher\s+place=\{selectedPersonaId \? "persona" : "journey"\}/);
    expect(appSource).toContain("personaSurfaceToPresent(personaPlaceMemory, selectedPersonaId, chambers, deskHasCanvas)");
    expect(appSource).not.toContain("<PersonaPlaceViews");
  });
});

describe("the manual says what a chamber is", () => {
  it("answers it in English and in its Portuguese pair", () => {
    expect(manual("guide/settings.md")).toContain("## What is a chamber?");
    expect(manual("guide/settings.md")).toContain("**Field Chamber**");
    expect(manual("pt-BR/guide/settings.md")).toContain("## O que é uma câmara?");
  });
});
