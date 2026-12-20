import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";

import { JourneyCanvasSurface } from "../app/JourneyCanvasSurface";
import { CANVAS_FILE_NAME, CANVAS_HTML_FILE_NAME, CANVAS_INSTRUCTIONS_FILE_NAME, type JourneyCanvasViewState } from "../domain/journeyCanvas";
import { CANVAS_THEME_VARIABLES } from "../domain/journeyCanvasHtml";
import { composeCanvasTeachingPrompt } from "../domain/journeyCanvasPrompts";
import { ENGLISH, journeyLanguageByCode } from "../domain/journeyLanguages";

// CR397: the teaching message is safe to send again, on the model of the Journey setup message (CR375):
// it reads what exists, changes only the difference, keeps the person's words, moves and deletes
// nothing, and changes nothing when nothing is missing.

const PORTUGUESE = journeyLanguageByCode("pt-BR")!;
const theme = { family: "dark", label: "Default" } as const;
const flat = (text: string) => text.replace(/\s+/g, " ");

const english = composeCanvasTeachingPrompt("Reading List", undefined, ENGLISH, { theme });
const portuguese = composeCanvasTeachingPrompt("Diário de leitura", undefined, PORTUGUESE, { theme });

describe("CR397 the teaching message reads before it writes", () => {
  it("names the three files to read first, in English and Portuguese", () => {
    for (const prompt of [english, portuguese]) {
      for (const file of [CANVAS_FILE_NAME, CANVAS_HTML_FILE_NAME, CANVAS_INSTRUCTIONS_FILE_NAME]) expect(prompt).toContain(file);
    }
    expect(flat(english)).toMatch(/safe to send again/i);
    expect(flat(english)).toMatch(/first read what exists/i);
    expect(flat(portuguese)).toMatch(/pode ser enviada de novo/i);
    expect(flat(portuguese)).toMatch(/primeiro, leia o que já existe/i);
  });

  it("changes only the difference, keeps the person's words, moves and deletes nothing, and says when nothing changed", () => {
    expect(flat(english)).toMatch(/change only the difference/i);
    expect(flat(english)).toMatch(/keep every word that is mine/i);
    expect(flat(english)).toMatch(/move and delete nothing/i);
    expect(flat(english)).toMatch(/if nothing is missing, change nothing and tell me so/i);
    expect(flat(portuguese)).toMatch(/mude só a diferença/i);
    expect(flat(portuguese)).toMatch(/mantenha cada palavra minha/i);
    expect(flat(portuguese)).toMatch(/não mova nem apague nada/i);
    expect(flat(portuguese)).toMatch(/se nada faltar, não mude nada e diga-me isso/i);
  });

  it("does not redraw an existing drawing and does not turn canvas.md into canvas.html on its own", () => {
    expect(flat(english)).toMatch(/if a drawing already exists, do not redraw it from this message/i);
    expect(flat(english)).toMatch(/do not convert canvas\.md into canvas\.html/i);
    expect(flat(english)).toMatch(/say so and ask me/i);
    expect(flat(portuguese)).toMatch(/se já existe um desenho, não o redesenhe a partir desta mensagem/i);
    expect(flat(portuguese)).toMatch(/não converta o `canvas\.md` em `canvas\.html`/i);
    expect(flat(portuguese)).toMatch(/diga isso e pergunte-me/i);
  });

  it("keeps the instructions that exist and adds only what they lack", () => {
    expect(flat(english)).toMatch(/if it exists, keep its text and add only what it lacks/i);
    expect(flat(portuguese)).toMatch(/se ele já existe, mantenha o texto dele e acrescente só o que lhe falta/i);
  });
});

describe("CR397 the teaching message teaches HTML and the theme, and has them recorded", () => {
  it("names canvas.html, the variables and the frame, and asks for the convention in the instructions", () => {
    for (const prompt of [english, portuguese]) {
      expect(prompt).toContain(CANVAS_HTML_FILE_NAME);
      for (const name of CANVAS_THEME_VARIABLES) expect(prompt).toContain(name);
    }
    expect(flat(english)).toMatch(/record this convention in canvas-instructions\.md too/i);
    expect(flat(portuguese)).toMatch(/registre essa convenção também no `canvas-instructions\.md`/i);
  });

  it("teaches the convention even when no theme is known, and names the theme when it is", () => {
    const withoutTheme = composeCanvasTeachingPrompt("Reading List", undefined, ENGLISH);
    expect(withoutTheme).toContain("--mirror-text");
    expect(withoutTheme).not.toContain("Theme. The app shows");
    expect(english).toContain("Theme. The app shows the canvas in its Default theme");
  });

  it("makes HTML the format proposed for a new canvas and Markdown the simple one, in both languages", () => {
    expect(flat(english)).toMatch(/HTML is the richer format.*Markdown is the simple one/i);
    expect(flat(english)).toMatch(/propose canvas\.html as its format, and canvas\.md only if a simple drawing suits it better/i);
    expect(flat(english)).toMatch(/draw the first version in the format we agree on/i);
    expect(flat(portuguese)).toMatch(/o html é o formato mais rico.*o markdown é o formato simples/i);
    expect(flat(portuguese)).toMatch(/proponha o `canvas\.html` como formato, e o `canvas\.md` só se um desenho simples servir melhor/i);
    expect(flat(portuguese)).toMatch(/desenhe a primeira versão no formato que combinarmos/i);
  });

  it("does not open on canvas.md alone: the first paragraph names both files", () => {
    expect(flat(english)).toMatch(/in a file named exactly canvas\.html or canvas\.md/i);
    expect(flat(portuguese)).toMatch(/num arquivo chamado exatamente `canvas\.html` ou `canvas\.md`/i);
  });

  it("gives each format its own rules, so the Markdown-only ones do not bind canvas.html", () => {
    const html = english.indexOf("If you draw canvas.html:");
    const markdown = english.indexOf("If you draw canvas.md:");
    expect(html).toBeGreaterThan(-1);
    expect(markdown).toBeGreaterThan(html);
    const htmlSection = english.slice(html, markdown);
    const markdownSection = english.slice(markdown);
    expect(htmlSection).not.toContain("The tab shows only");
    expect(htmlSection).not.toContain("Do not use links");
    expect(htmlSection).toContain("Replace canvas.html entirely");
    expect(markdownSection).toContain("The tab shows only");
    expect(markdownSection).toContain("Replace canvas.md entirely");
    expect(portuguese).toContain("Se você desenhar o `canvas.html`:");
    expect(portuguese.indexOf("Se você desenhar o `canvas.md`:")).toBeGreaterThan(portuguese.indexOf("Se você desenhar o `canvas.html`:"));
  });

  it("asks that the instructions name which file is the canvas, so a plain-conversation redraw knows which one", () => {
    expect(flat(english)).toMatch(/redraw the canvas file instead of answering only in the conversation/i);
    expect(flat(portuguese)).toMatch(/redesenhe o arquivo do canvas em vez de responder só na conversa/i);
    expect(flat(english)).toMatch(/what to draw and when to redraw, and which of the two files is the canvas/i);
    expect(flat(portuguese)).toMatch(/o que desenhar e quando redesenhar, e qual dos dois arquivos é o canvas/i);
  });
});

describe("CR397 the gesture is offered again once the canvas is taught", () => {
  const view = (instructionsPresent: boolean): JourneyCanvasViewState => ({
    relativePath: CANVAS_FILE_NAME,
    instructionsRelativePath: CANVAS_INSTRUCTIONS_FILE_NAME,
    instructionsPresent,
    status: "drawn",
    format: "markdown",
    content: "# Painel",
    drawnAt: 1790905146571,
  });
  const render = (canvas: JourneyCanvasViewState) =>
    renderToStaticMarkup(
      <JourneyCanvasSurface journeyName="reading-list" canvas={canvas} onCompose={() => undefined} onReload={() => undefined} reloading={false} />,
    );

  it("says 'Teach the agent to draw on the canvas' while there are no instructions, and 'Teach the agent again…' once there are", () => {
    expect(render(view(false))).toContain("Teach the agent to draw on the canvas");
    const taught = render(view(true));
    expect(taught).toContain("Teach the agent again…");
    expect(taught).not.toContain("Teach the agent to draw on the canvas");
  });

  it("offers it with no drawing yet, as before", () => {
    const html = render({ relativePath: CANVAS_FILE_NAME, instructionsRelativePath: CANVAS_INSTRUCTIONS_FILE_NAME, instructionsPresent: false, status: "undrawn" });
    expect(html).toContain("Teach the agent to draw on the canvas");
  });
});
