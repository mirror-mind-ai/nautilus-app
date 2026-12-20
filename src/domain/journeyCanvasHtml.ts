/**
 * CR396: the HTML canvas, drawn as the Navigator decided it on 2026-12-20. The frame runs no script
 * and reaches no network except for images; links and images are allowed, trusting the person's
 * own agent; the drawing follows the app's theme.
 *
 * Everything here is a pure function of the agent's text and the theme, so what the frame is
 * allowed to do is tested without a browser.
 */

import { applicationThemes, type ApplicationTheme, type ApplicationThemeFamily } from "./applicationTheme";

/**
 * Written into the document before anything the agent wrote. Images are the one thing that may
 * come from the network; styles only from a `<style>` element or `style` attributes; no script,
 * fetch, font, frame, object, media, form or base.
 */
export const CANVAS_HTML_POLICY =
  "default-src 'none'; img-src https: data:; style-src 'unsafe-inline'; base-uri 'none'; form-action 'none'";

/** The names the prompts teach. A contract with the agent, not a detail. */
export const CANVAS_THEME_VARIABLES = [
  "--mirror-background",
  "--mirror-surface",
  "--mirror-text",
  "--mirror-muted",
  "--mirror-accent",
  "--mirror-border",
] as const;

export type CanvasThemeVariable = (typeof CANVAS_THEME_VARIABLES)[number];

export type CanvasTheme = {
  family: ApplicationThemeFamily;
  label: string;
  variables: Record<CanvasThemeVariable, string>;
};

function rgba(hex: string, alpha: number): string {
  const value = hex.replace("#", "");
  const [r, g, b] = [0, 2, 4].map((at) => parseInt(value.slice(at, at + 2), 16));
  return `rgba(${r}, ${g}, ${b}, ${alpha})`;
}

/**
 * From the theme's own colours in `applicationTheme.ts`. The dark families share the text, muted
 * and border tokens `app.css` declares on the shell and differ in accent and depth; the light
 * families carry their tokens, and their border is their text at low alpha.
 */
export function canvasThemeFor(themeId: ApplicationTheme): CanvasTheme {
  const descriptor = applicationThemes.find((theme) => theme.id === themeId) ?? applicationThemes[0];
  if ("tokens" in descriptor) {
    const { tokens } = descriptor;
    return {
      family: descriptor.family,
      label: descriptor.label,
      variables: {
        "--mirror-background": tokens.canvas,
        "--mirror-surface": tokens.surface,
        "--mirror-text": tokens.primaryText,
        "--mirror-muted": tokens.mutedText,
        "--mirror-accent": tokens.accentText,
        "--mirror-border": rgba(tokens.primaryText, 0.16),
      },
    };
  }
  return {
    family: descriptor.family,
    label: descriptor.label,
    variables: {
      "--mirror-background": descriptor.colors[2],
      "--mirror-surface": "rgba(255, 255, 255, 0.05)",
      "--mirror-text": "#e6edf0",
      "--mirror-muted": "#9aa8ad",
      "--mirror-accent": descriptor.colors[0],
      "--mirror-border": "rgba(255, 255, 255, 0.12)",
    },
  };
}

function decodeAttribute(value: string): string {
  return value
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&amp;/g, "&");
}

function escapeAttribute(value: string): string {
  return value.replace(/&/g, "&amp;").replace(/"/g, "&quot;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
}

/**
 * A bare `#x` resolves against the address of the page that holds the frame, so in WebKit a click
 * navigates the frame to the app itself. The document's own address makes it a fragment move.
 */
const DOCUMENT_ADDRESS = "about:srcdoc";
const LINK_PREFIX = `${DOCUMENT_ADDRESS}#canvas-link-`;

/**
 * Every link that would leave the document becomes a numbered anchor inside it, so the frame never
 * navigates: a click only changes its fragment, which the app reads and answers by opening the
 * address in the browser. Only http and https reach the browser; any other address stays inert.
 * An anchor inside the document (`#section`) is kept, pointed at the document's own address.
 */
export function rewriteCanvasLinks(html: string): { html: string; links: Array<string | null> } {
  const links: Array<string | null> = [];
  const rewritten = html.replace(/<(a|area)\b[^>]*>/gi, (tag) => {
    const href = /\shref\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s"'>]+))/i.exec(tag);
    if (!href) return tag;
    const address = decodeAttribute(href[1] ?? href[2] ?? href[3] ?? "").trim();
    if (address.startsWith("#")) return tag.replace(href[0], ` href="${DOCUMENT_ADDRESS}${escapeAttribute(address)}"`);
    const url = /^https?:\/\//i.test(address) ? address : null;
    const index = links.push(url) - 1;
    const titled = url !== null && !/\stitle\s*=/i.test(tag);
    return tag.replace(href[0], ` href="${LINK_PREFIX}${index}"${titled ? ` title="${escapeAttribute(url)}"` : ""}`);
  });
  return { html: rewritten, links };
}

export function canvasLinkIndexOf(hash: string): number | undefined {
  const match = /^(?:about:srcdoc)?#canvas-link-(\d+)$/.exec(hash);
  return match ? Number(match[1]) : undefined;
}

/** A refresh would navigate the frame, a second policy is not the app's, and a base would move every address. */
function withoutRedirects(html: string): string {
  return html.replace(/<meta\b[^>]*\bhttp-equiv\b[^>]*>/gi, "").replace(/<base\b[^>]*>/gi, "");
}

/**
 * The app's head comes first, so the policy governs everything after it. The agent's own document
 * follows: the parser folds its `<html>` attributes into ours, keeps its head elements and opens
 * its body, so a whole page and a fragment are drawn alike.
 */
export function prepareCanvasDocument(source: string, theme: CanvasTheme): { document: string; links: Array<string | null> } {
  const { html, links } = rewriteCanvasLinks(withoutRedirects(source));
  const variables = CANVAS_THEME_VARIABLES.map((name) => `${name}: ${theme.variables[name]};`).join(" ");
  const head = [
    "<!doctype html>",
    `<html data-theme-family="${theme.family}">`,
    "<head>",
    '<meta charset="utf-8">',
    `<meta http-equiv="Content-Security-Policy" content="${CANVAS_HTML_POLICY}">`,
    '<meta name="referrer" content="no-referrer">',
    "<style>",
    `:root { ${variables} color-scheme: ${theme.family}; }`,
    "html, body { margin: 0; background: transparent; }",
    'body { color: var(--mirror-text); font: 15px/1.5 -apple-system, BlinkMacSystemFont, "Segoe UI", system-ui, sans-serif; }',
    "a { color: var(--mirror-accent); }",
    "img { max-width: 100%; }",
    "</style>",
    "</head>",
  ].join("");
  return { document: `${head}${html}`, links };
}

export function composeCanvasDocument(source: string, theme: CanvasTheme): string {
  return prepareCanvasDocument(source, theme).document;
}
