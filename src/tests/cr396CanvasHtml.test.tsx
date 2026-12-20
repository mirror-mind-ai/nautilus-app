import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";

import { JourneyCanvasSurface } from "../app/JourneyCanvasSurface";
import appSource from "../app/App.tsx?raw";
import frameSource from "../app/JourneyCanvasHtmlFrame.tsx?raw";
import storageSource from "../app/journeyCanvasStorage.ts?raw";
import { applicationThemes } from "../domain/applicationTheme";
import {
  CANVAS_FILE_NAME,
  CANVAS_HTML_FILE_NAME,
  CANVAS_INSTRUCTIONS_FILE_NAME,
  deriveJourneyCanvasView,
  normalizeJourneyCanvas,
  type JourneyCanvasViewState,
} from "../domain/journeyCanvas";
import {
  CANVAS_HTML_POLICY,
  CANVAS_THEME_VARIABLES,
  canvasLinkIndexOf,
  canvasThemeFor,
  composeCanvasDocument,
  rewriteCanvasLinks,
} from "../domain/journeyCanvasHtml";
import { composeCanvasRedrawPrompt, composeCanvasTeachingPrompt } from "../domain/journeyCanvasPrompts";
// @ts-expect-error Vitest runs in Node; production code has no Node dependency.
import { readFileSync } from "node:fs";

const stylesheet: string = readFileSync(new URL("../styles/app.css", import.meta.url), "utf8");

const PORTUGUESE = { code: "pt-BR", name: "Português (Brasil)" } as const;

const htmlPayload = {
  status: "drawn",
  relativePath: CANVAS_HTML_FILE_NAME,
  instructionsRelativePath: CANVAS_INSTRUCTIONS_FILE_NAME,
  instructionsPresent: true,
  content: "<h1>Painel</h1>",
  modifiedAt: 1790905146571,
};

const htmlView: JourneyCanvasViewState = deriveJourneyCanvasView(normalizeJourneyCanvas(htmlPayload));

function render(canvas: JourneyCanvasViewState) {
  return renderToStaticMarkup(
    <JourneyCanvasSurface
      journeyName="reading-list"
      canvas={canvas}
      applicationTheme="channel"
      onCompose={() => undefined}
      onReload={() => undefined}
      onOpenInBrowser={() => undefined}
      onOpenLink={() => undefined}
      reloading={false}
    />,
  );
}

describe("CR396 the canvas file", () => {
  it("names canvas.html beside canvas.md, and tells the format by the file drawn", () => {
    expect(CANVAS_HTML_FILE_NAME).toBe("canvas.html");
    expect(htmlView.status === "drawn" && htmlView.format).toBe("html");
    const markdown = deriveJourneyCanvasView(normalizeJourneyCanvas({ ...htmlPayload, relativePath: CANVAS_FILE_NAME, content: "# Painel" }));
    expect(markdown.status === "drawn" && markdown.format).toBe("markdown");
  });
});

describe("CR396 the document drawn in the frame", () => {
  const theme = canvasThemeFor("channel");

  it("allows only inline styles and images from https or data, and nothing else", () => {
    expect(CANVAS_HTML_POLICY).toBe(
      "default-src 'none'; img-src https: data:; style-src 'unsafe-inline'; base-uri 'none'; form-action 'none'",
    );
  });

  it("puts the policy and the referrer rule before anything the agent wrote", () => {
    const doc = composeCanvasDocument("<html><head><title>T</title></head><body><p>Olá</p></body></html>", theme);
    const policyAt = doc.indexOf(`<meta http-equiv="Content-Security-Policy" content="${CANVAS_HTML_POLICY}">`);
    expect(policyAt).toBeGreaterThan(-1);
    expect(policyAt).toBeLessThan(doc.indexOf("<title>T</title>"));
    expect(doc).toContain('<meta name="referrer" content="no-referrer">');
    expect(doc).toContain("<p>Olá</p>");
  });

  it("removes what could redirect the frame or move its base, wherever the agent put it", () => {
    const doc = composeCanvasDocument(
      '<meta http-equiv="refresh" content="0;url=https://example.com"><META HTTP-EQUIV=Content-Security-Policy content="x"><base href="https://example.com/"><p>ok</p>',
      theme,
    );
    expect(doc.toLowerCase()).not.toContain("refresh");
    expect(doc).not.toContain("<base");
    expect(doc).not.toContain('content="x"');
    expect(doc.match(/http-equiv/gi)).toHaveLength(1);
  });

  it("injects the theme as variables, its family on the document, and a transparent page", () => {
    const doc = composeCanvasDocument("<p>x</p>", theme);
    expect(doc).toContain('data-theme-family="dark"');
    for (const name of CANVAS_THEME_VARIABLES) expect(doc).toContain(`${name}:`);
    expect(doc).toContain("color-scheme: dark");
    expect(doc).toContain("background: transparent");
    expect(composeCanvasDocument("<p>x</p>", canvasThemeFor("parchment"))).toContain('data-theme-family="light"');
  });

  it("gives every theme of the app the six variables, from its own colours", () => {
    expect(CANVAS_THEME_VARIABLES).toEqual([
      "--mirror-background",
      "--mirror-surface",
      "--mirror-text",
      "--mirror-muted",
      "--mirror-accent",
      "--mirror-border",
    ]);
    for (const descriptor of applicationThemes) {
      const values = canvasThemeFor(descriptor.id);
      expect(values.family).toBe(descriptor.family);
      expect(values.label).toBe(descriptor.label);
      expect(Object.keys(values.variables)).toEqual([...CANVAS_THEME_VARIABLES]);
      expect(Object.values(values.variables).every((value) => value.length > 0)).toBe(true);
    }
    expect(canvasThemeFor("channel").variables["--mirror-accent"]).toBe("#85dfd2");
    expect(canvasThemeFor("daylight").variables["--mirror-text"]).toBe("#1f2937");
  });

  it("turns every link into a numbered anchor, so the frame never navigates and only http and https reach the browser", () => {
    const { html, links } = rewriteCanvasLinks(
      '<a href="https://a.example/x?y=1&amp;z=2">A</a> <a class="k" href=\'http://b.example\'>B</a> <a href="#secao">C</a> <a href="docs/x.md">D</a> <a href="javascript:alert(1)">E</a>',
    );
    expect(links).toEqual(["https://a.example/x?y=1&z=2", "http://b.example", null, null]);
    // Absolute to the document itself: a bare "#x" resolves against the app's address inside a
    // srcdoc frame, and WebKit then navigates the frame to the app instead of moving the fragment.
    expect(html).toContain('<a href="about:srcdoc#canvas-link-0" title="https://a.example/x?y=1&amp;z=2">A</a>');
    expect(html).toContain('<a class="k" href="about:srcdoc#canvas-link-1" title="http://b.example">B</a>');
    expect(html).toContain('<a href="about:srcdoc#secao">C</a>');
    expect(html).toContain('href="about:srcdoc#canvas-link-2"');
    expect(html).not.toMatch(/href="#/);
    expect(html).not.toContain("javascript:");
    expect(canvasLinkIndexOf("#canvas-link-1")).toBe(1);
    expect(canvasLinkIndexOf("about:srcdoc#canvas-link-1")).toBe(1);
    expect(canvasLinkIndexOf("#secao")).toBeUndefined();
  });

  it("keeps a title the agent gave a link", () => {
    const { html } = rewriteCanvasLinks('<a title="Fonte" href="https://a.example">A</a>');
    expect(html).toBe('<a title="Fonte" href="about:srcdoc#canvas-link-0">A</a>');
  });
});

describe("CR396 the HTML canvas in the view", () => {
  it("draws canvas.html in a frame where no script runs, and offers View in Browser", () => {
    const html = render(htmlView);
    expect(html).toMatch(/<iframe[^>]*sandbox="allow-same-origin"/);
    expect(html).not.toContain("allow-scripts");
    expect(html).toContain('title="Canvas"');
    expect(html).toContain("View in Browser");
    expect(html).toContain("&lt;h1&gt;Painel&lt;/h1&gt;");
  });

  it("keeps the Markdown canvas as it was, without the frame or View in Browser", () => {
    const markdown = deriveJourneyCanvasView(normalizeJourneyCanvas({ ...htmlPayload, relativePath: CANVAS_FILE_NAME, content: "# Painel" }));
    const html = render(markdown);
    expect(html).not.toContain("<iframe");
    expect(html).not.toContain("View in Browser");
    expect(html).toContain("Painel");
  });

  it("never grants the frame scripts, and opens links and the file through the app", () => {
    expect(frameSource).not.toContain("allow-scripts");
    expect(frameSource).toContain('sandbox="allow-same-origin"');
    expect(storageSource).toContain('invoke("open_journey_document", { journeyId, relativePath: CANVAS_HTML_FILE_NAME })');
    expect(storageSource).toContain('invoke("open_external_url", { url })');
    expect(appSource).toContain("onOpenInBrowser={() => void openJourneyCanvasInBrowser(selectedJourney)");
    expect(appSource).toContain("onOpenLink={(url) => void openCanvasLink(url)");
    expect(appSource).toContain("applicationTheme={applicationTheme}");
  });

  it("draws the frame borderless, full width and transparent, so the view keeps one scrolling surface", () => {
    const rule = stylesheet.slice(stylesheet.indexOf(".journey-canvas-frame {"));
    const body = rule.slice(0, rule.indexOf("}"));
    expect(body).toContain("border: 0");
    expect(body).toContain("width: 100%");
    expect(body).toContain("background: transparent");
    expect(frameSource).toContain("scrollHeight");
  });
});

describe("CR396 the agent knows the theme", () => {
  const theme = { family: "light", label: "Parchment" } as const;

  it("names the theme and the variables in the teaching and redraw prompts, in English and Portuguese", () => {
    for (const prompt of [
      composeCanvasTeachingPrompt("Reading List", undefined, undefined, { theme }),
      composeCanvasRedrawPrompt("Reading List", undefined, undefined, { theme }),
    ]) {
      expect(prompt).toContain("Parchment");
      expect(prompt).toContain("light");
      expect(prompt).toContain("canvas.html");
      for (const name of CANVAS_THEME_VARIABLES) expect(prompt).toContain(name);
    }
    for (const prompt of [
      composeCanvasTeachingPrompt("Diário", undefined, PORTUGUESE, { theme }),
      composeCanvasRedrawPrompt("Diário", undefined, PORTUGUESE, { theme }),
    ]) {
      expect(prompt).toContain("Parchment");
      expect(prompt).toContain("claro");
      expect(prompt).toContain("--mirror-accent");
    }
  });

  it("redraws canvas.html, not canvas.md, when that is the file drawn, without the Markdown-only rules", () => {
    const prompt = composeCanvasRedrawPrompt("Reading List", undefined, undefined, { theme, drawnFile: CANVAS_HTML_FILE_NAME });
    expect(prompt).toContain("rewrite\ncanvas.html entirely");
    expect(prompt).not.toContain("rewrite\ncanvas.md");
    expect(prompt).not.toContain("they will render as\nliteral text");
    const pt = composeCanvasRedrawPrompt("Diário", undefined, PORTUGUESE, { theme, drawnFile: CANVAS_HTML_FILE_NAME });
    expect(pt).toContain("reescreva o `canvas.html` inteiro");
    expect(pt).not.toContain("Imagens, SVG, HTML e links não aparecem");
  });

  it("leaves the prompts as they were when no theme is given", () => {
    expect(composeCanvasRedrawPrompt("Reading List")).not.toContain("--mirror-");
  });
});
