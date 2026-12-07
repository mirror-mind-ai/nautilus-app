import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
// @ts-expect-error Vitest runs in Node; production code has no Node dependency.
import { readFileSync } from "node:fs";
import { ActiveJourneyHeading } from "../app/ActiveJourneyHeading";
import appSource from "../app/App.tsx?raw";

const css: string = readFileSync(new URL("../styles/app.css", import.meta.url), "utf8");

const status = <i data-status="idle" />;
const folder = <p className="active-journey-folder registered"><span className="active-journey-folder-prefix">Working in</span> <button type="button">~/work/app</button></p>;

function render(conversation?: { kind: "desktop_conversation" | "mirror_history"; title: string }): string {
  return renderToStaticMarkup(<ActiveJourneyHeading journeyName="Nautilus App" conversation={conversation} status={status} folder={folder} />);
}

describe("CR342: with a conversation open, its title is the headline of the active Journey", () => {
  const html = render({ kind: "desktop_conversation", title: "Melhorias Pontuais" });

  it("makes the conversation's title the h1, and nothing else a headline", () => {
    expect(html.match(/<h1/g)).toHaveLength(1);
    expect(html).toMatch(/<h1[^>]*>Melhorias Pontuais<\/h1>/);
  });

  it("shows neither the label Desktop Conversation nor the eyebrow Active journey", () => {
    expect(html).not.toContain("Desktop Conversation</");
    expect(html).not.toContain(">Desktop Conversation");
    expect(html).not.toContain("Active journey");
  });

  it("keeps the accessible name that says what the headline is", () => {
    expect(html).toMatch(/<h1[^>]*aria-label="Active Desktop Conversation: Melhorias Pontuais"/);
    expect(render({ kind: "mirror_history", title: "Old talk" })).toMatch(/<h1[^>]*aria-label="Active Mirror Conversation: Old talk"/);
  });

  it("carries the full title as a tooltip, for when it is cut", () => {
    expect(html).toMatch(/<h1[^>]*title="Melhorias Pontuais"/);
  });

  it("puts the Journey's name, then its folder, on one line above the headline", () => {
    const place = html.slice(html.indexOf("active-journey-place"), html.indexOf("<h1"));
    expect(place).toContain("Nautilus App");
    expect(place).toContain("~/work/app");
    expect(place.indexOf("Nautilus App")).toBeLessThan(place.indexOf("~/work/app"));
    expect(html.indexOf("active-journey-place")).toBeLessThan(html.indexOf("<h1"));
  });

  it("puts the status beside the headline, in the row of the h1", () => {
    const row = html.slice(html.indexOf("active-journey-name-row"));
    expect(row.indexOf("<h1")).toBeLessThan(row.indexOf('data-status="idle"'));
  });
});

describe("CR342: with no conversation open, the header is what it was", () => {
  const html = render();
  it("has the eyebrow, the Journey's name as the h1 with the status, and the folder under them", () => {
    expect(html).toContain('<p class="eyebrow">Active journey</p>');
    expect(html).toMatch(/<h1[^>]*>Nautilus App<\/h1>/);
    expect(html.indexOf("<h1")).toBeLessThan(html.indexOf('data-status="idle"'));
    expect(html.indexOf('data-status="idle"')).toBeLessThan(html.indexOf("active-journey-folder"));
    expect(html).not.toContain("active-journey-place");
  });
});

describe("CR342: the header is wired and styled", () => {
  it("is drawn from the heading component, with the open conversation of either kind", () => {
    expect(appSource).toContain("<ActiveJourneyHeading");
    expect(appSource).not.toContain('className="active-conversation-context"');
    expect(appSource).not.toContain("<span>Desktop Conversation</span>");
    expect(appSource).toContain("operationalChatSelected && messages.length > 0 && selectedConversationEntry");
  });

  it("sets the Journey's name in the secondary colour, in every theme, and the headline larger than a Journey's name was", () => {
    expect(css).toMatch(/\.active-journey-place-name \{[^}]*color: var\(--accent\)/);
    expect(css).toMatch(/\.app-shell:is\(\s*\[data-application-theme="daylight"\],\s*\[data-application-theme="mist"\],\s*\[data-application-theme="parchment"\]\s*\) :where\(\.eyebrow, \.active-journey-place-name,/);
    const size = (rule: string) => Number(new RegExp(`${rule} \\{[^}]*font-size: ([0-9.]+)rem`).exec(css)?.[1]);
    expect(size("\\.active-journey-heading\\.has-conversation \\.active-journey-name-row h1")).toBeGreaterThan(1.55);
  });

  it("hides the words Working in when the folder sits on the Journey's line", () => {
    expect(css).toMatch(/\.active-journey-place \.active-journey-folder-prefix \{\s*display: none;/);
  });
});
