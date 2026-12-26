import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
// @ts-expect-error Vitest runs in Node; production code has no Node dependency.
import { readFileSync } from "node:fs";
import appSource from "../app/App.tsx?raw";
import storageSource from "../app/personaDeskCanvasStorage.ts?raw";
import { JourneyCanvasSurface } from "../app/JourneyCanvasSurface";
import { OperationalWorkspaceSwitcher } from "../app/OperationalWorkspaceSwitcher";
import { normalizeJourneySurfaceSelection } from "../app/journeySurfaceAvailability";
import { DEFAULT_APP_CHAMBERS, withChamberOn } from "../domain/appChambers";
import { normalizePersonaDeskCanvas, personaDeskCanvasShown } from "../domain/personaDeskCanvas";
import {
  EMPTY_PERSONA_PLACE_MEMORY,
  personaSurfaceLabel,
  personaSurfacesShown,
  personaSurfaceToPresent,
  rememberPersonaSurface,
} from "../domain/personaPlace";

// RS045.CR419 (decisions of 2026-12-26): a persona's place shows Canvas when its desk keeps a canvas, one per desk,
// after Journal; a desk without one shows the views it showed before. The canvas is read as a Journey's is.

const on = withChamberOn(DEFAULT_APP_CHAMBERS, "journey", true);
const tabs = (markup: string) => [...markup.matchAll(/role="tab"[^>]*>.*?<span>([^<]+)<\/span><\/button>/g)].map((match) => match[1]);
const manual = (path: string) => readFileSync(new URL(`../../docs/manual/${path}`, import.meta.url), "utf8") as string;
const drawn = { relativePath: "canvas.html", instructionsRelativePath: "canvas-instructions.md", instructionsPresent: false, status: "drawn" as const, content: "<h1>Projects</h1>", modifiedAt: 1 };
const undrawn = { relativePath: "canvas.md", instructionsRelativePath: "canvas-instructions.md", instructionsPresent: false, status: "undrawn" };

describe("the desk's canvas as the native side answers it", () => {
  it("is shown only when the desk is read and its canvas is there, readable or not", () => {
    expect(personaDeskCanvasShown(normalizePersonaDeskCanvas({ state: "none" }))).toBe(false);
    expect(personaDeskCanvasShown(normalizePersonaDeskCanvas({ state: "gone", desk: "/x" }))).toBe(false);
    expect(personaDeskCanvasShown(normalizePersonaDeskCanvas({ state: "read", canvas: undrawn }))).toBe(false);
    expect(personaDeskCanvasShown(normalizePersonaDeskCanvas({ state: "read", canvas: drawn }))).toBe(true);
    expect(personaDeskCanvasShown(normalizePersonaDeskCanvas({ state: "read", canvas: { ...undrawn, status: "unavailable", reason: "symlink" } }))).toBe(true);
    expect(personaDeskCanvasShown(undefined)).toBe(false);
  });

  it("refuses an answer it cannot read", () => {
    expect(() => normalizePersonaDeskCanvas({ state: "read" })).toThrow();
    expect(() => normalizePersonaDeskCanvas("canvas")).toThrow();
  });

  it("is asked of the native side by the persona's id alone", () => {
    expect(storageSource).toContain('invoke<unknown>("read_persona_desk_canvas", { persona })');
  });
});

describe("a persona's place shows Canvas only while its desk keeps one", () => {
  it("after Journal, named Canvas", () => {
    expect(personaSurfaceLabel("deskCanvas")).toBe("Canvas");
    expect(personaSurfacesShown(on, true)).toEqual(["chat", "artifacts", "canvas", "deskCanvas", "memory", "briefing"]);
    expect(personaSurfacesShown(on, false)).toEqual(["chat", "artifacts", "canvas", "memory", "briefing"]);
    expect(personaSurfacesShown(DEFAULT_APP_CHAMBERS, true)).toEqual(["chat"]);
  });

  it("draws the tab in the row when the desk keeps a canvas, and no tab otherwise", () => {
    const withCanvas = renderToStaticMarkup(<OperationalWorkspaceSwitcher place="persona" value="chat" onChange={() => undefined} chambers={on} deskCanvas />);
    expect(tabs(withCanvas)).toEqual(["Conversation", "Desk", "Journal", "Canvas", "Memory", "Briefing"]);
    expect(withCanvas).toContain('aria-controls="operational-deskCanvas-panel"');
    const without = renderToStaticMarkup(<OperationalWorkspaceSwitcher place="persona" value="chat" onChange={() => undefined} chambers={on} />);
    expect(tabs(without)).toEqual(["Conversation", "Desk", "Journal", "Memory", "Briefing"]);
  });

  it("goes back to the Conversation when the canvas it was left on is gone", () => {
    const memory = rememberPersonaSurface(EMPTY_PERSONA_PLACE_MEMORY, "coach", "deskCanvas");
    expect(personaSurfaceToPresent(memory, "coach", on, true)).toBe("deskCanvas");
    expect(personaSurfaceToPresent(memory, "coach", on, false)).toBe("chat");
  });

  it("is never a view of a Journey", () => {
    const journey = renderToStaticMarkup(<OperationalWorkspaceSwitcher place="journey" value="chat" onChange={() => undefined} chambers={on} deskCanvas />);
    expect(tabs(journey)).toEqual(["Conversation", "Field", "Canvas", "Memory", "Briefing"]);
    expect(journey).not.toContain("operational-deskCanvas-panel");
    expect(normalizeJourneySurfaceSelection("operational", "deskCanvas", on).operationalSurface).toBe("chat");
  });
});

describe("the desk's Canvas draws the drawing and nothing that teaches a Journey's agent", () => {
  const canvas = { ...drawn, format: "markdown" as const, relativePath: "canvas.md", content: "# Projects", drawnAt: 1 };
  const markup = renderToStaticMarkup(
    <JourneyCanvasSurface place="persona" journeyName="Coach" canvas={canvas} onCompose={() => undefined} onReload={() => undefined} reloading={false} />,
  );

  it("is the desk's panel, with the drawing, when it was drawn, and its reload", () => {
    expect(markup).toContain('id="operational-deskCanvas-panel"');
    expect(markup).toContain("Projects");
    expect(markup).toContain("Reload the canvas");
  });

  it("offers no teaching, no redraw and no word on standing instructions: the desk's agreement says when to redraw", () => {
    expect(markup).not.toContain("Teach the agent");
    expect(markup).not.toContain("Ask the agent to redraw");
    expect(markup).not.toContain("standing instructions");
    expect(markup).not.toContain("composer");
  });

  it("leaves a Journey's Canvas as it was", () => {
    const journey = renderToStaticMarkup(
      <JourneyCanvasSurface journeyName="Nautilus" canvas={canvas} onCompose={() => undefined} onReload={() => undefined} reloading={false} />,
    );
    expect(journey).toContain('id="operational-canvas-panel"');
    expect(journey).toContain("Ask the agent to redraw the canvas");
  });
});

describe("the app reads the desk's canvas and draws it in the persona's place", () => {
  it("reads it for the selected persona, again when a turn ends, and decides the tab by it", () => {
    expect(appSource).toContain("readPersonaDeskCanvas(personaId)");
    expect(appSource).toContain("personaSurfaceToPresent(personaPlaceMemory, selectedPersonaId, chambers, deskHasCanvas)");
    expect(appSource).toMatch(/deskCanvas=\{deskHasCanvas\}/);
    expect(appSource).toMatch(/selectedPersonaId && personaSurface === "deskCanvas"[\s\S]{0,400}<JourneyCanvasSurface\s+place="persona"/);
  });

  it("opens the desk's canvas.html in the browser through the desk the native side resolves", () => {
    expect(appSource).toContain("openJourneyCanvasInBrowser(personaKey)");
  });
});

describe("the manual tells a project at a desk and its Canvas", () => {
  it("in English and in its Portuguese pair", () => {
    expect(manual("guide/personas.md")).toContain("## A project at a desk, and its Canvas");
    expect(manual("guide/personas.md")).toContain("`work/<project>/project.md`");
    expect(manual("pt-BR/guide/personas.md")).toContain("## Um projeto na mesa, e o seu Canvas");
  });
});
