// @ts-expect-error Vitest runs in Node; production code has no Node dependency.
import { readFileSync } from "node:fs";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { newJourneyLinkPrefill, newJourneyLink } from "../domain/appActionLink";
import { markdownLinkTarget, MarkdownLink } from "../app/LinkifiedText";
import { AppActionsContext } from "../app/appActionsContext";
import { parseInlineTokens } from "../app/MessageContent";
import { howDoIStartMessage } from "../domain/myMirrorStart";
import { journeyLanguageByCode, type JourneyLanguage } from "../domain/journeyLanguages";

// RS034 CR404, found in the Navigator's validation on 2026-12-29: the Create Journey form covers the chat, so
// what the agent suggested could not be copied into it. The agent writes a link, the app opens the form filled
// in; nothing is made until the person confirms.

describe("RS034 CR404 the link that opens Create Journey filled in", () => {
  it("is read from what the agent writes, spaces and accents as they are", () => {
    const href = "nautilus:new-journey?name=App para Estudantes&slug=app-estudantes&description=Acompanhar o app: decisões, progresso e próximos passos.";
    expect(newJourneyLinkPrefill(href)).toEqual({
      name: "App para Estudantes",
      slug: "app-estudantes",
      description: "Acompanhar o app: decisões, progresso e próximos passos.",
    });
  });

  it("is read when it is percent-encoded, and a link the app makes reads back", () => {
    const prefill = { name: "Casa & Jardim", slug: "casa-jardim", description: "Cuidar da casa (e do jardim)." };
    expect(newJourneyLinkPrefill(newJourneyLink(prefill))).toEqual(prefill);
    expect(newJourneyLinkPrefill("nautilus:new-journey?name=Caf%C3%A9&slug=cafe")).toEqual({ name: "Café", slug: "cafe", description: "" });
  });

  it("is refused when it is anything else, and a field too long is cut off from the form", () => {
    for (const href of ["nautilus:other?name=x", "nautilus:new-journey", "nautilus:new-journey?foo=bar", "javascript:alert(1)", "https://example.com"]) {
      expect(newJourneyLinkPrefill(href), href).toBeUndefined();
    }
    const long = newJourneyLinkPrefill(`nautilus:new-journey?name=${"a".repeat(500)}&description=${"b".repeat(9000)}`)!;
    expect(long.name.length).toBe(160);
    expect(long.description.length).toBe(4000);
  });

  it("is a target of its own, and no other scheme is", () => {
    expect(markdownLinkTarget("nautilus:new-journey?name=A&slug=aa")).toEqual({ kind: "app" });
    expect(markdownLinkTarget("nautilus:format-disk")).toEqual({ kind: "none" });
    expect(markdownLinkTarget("file:///etc/passwd")).toEqual({ kind: "none" });
  });

  it("is a link in a message when the destination is in angle brackets, which is how spaces are written", () => {
    const tokens = parseInlineTokens("[Create this Journey](<nautilus:new-journey?name=App para Estudantes&slug=app-estudantes>)");
    expect(tokens).toEqual([{ type: "link", text: "Create this Journey", href: "nautilus:new-journey?name=App para Estudantes&slug=app-estudantes" }]);
  });

  it("is drawn as a link only where the app can open the form, and as plain text elsewhere", () => {
    const href = "nautilus:new-journey?name=App&slug=app-x";
    const withApp = renderToStaticMarkup(createElement(AppActionsContext.Provider, { value: { openNewJourney: () => undefined } }, createElement(MarkdownLink, { label: "Create this Journey", href })));
    expect(withApp).toContain('class="inline-link');
    expect(withApp).toContain(">Create this Journey<");
    const without = renderToStaticMarkup(createElement(MarkdownLink, { label: "Create this Journey", href }));
    expect(without).not.toContain("<a ");
  });

  it("is asked of the agent by the first message, in both languages, with nothing made until Confirm", () => {
    for (const code of ["en", "pt-BR"]) {
      const message = howDoIStartMessage(journeyLanguageByCode(code) as JourneyLanguage);
      expect(message).toContain("nautilus:new-journey?name=");
      expect(message).toContain("&slug=");
      expect(message).toContain("&description=");
    }
  });

  it("opens the form in App.tsx with the fields filled in and no parent", () => {
    const app = readFileSync(new URL("../app/App.tsx", import.meta.url), "utf8");
    expect(app).toContain("<AppActionsContext.Provider");
    expect(app).toContain("openCreateJourney(\"\", prefill)");
    const open = app.slice(app.indexOf("  function openCreateJourney("));
    const body = open.slice(0, open.indexOf("\n  }\n"));
    expect(body).toContain("setJourneyAdminName(prefill?.name ?? \"\")");
    expect(body).toContain("setJourneyAdminSlug(prefill?.slug ?? \"\")");
    expect(body).toContain("setJourneyAdminDescription(prefill?.description ?? \"\")");
    expect(body).not.toContain("executeJourneyMutation");
  });
});
