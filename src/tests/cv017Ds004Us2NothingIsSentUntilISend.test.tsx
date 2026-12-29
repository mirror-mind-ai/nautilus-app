// @ts-expect-error Vitest runs in Node; production code has no Node dependency.
import { readFileSync } from "node:fs";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { OpeningMessageLine } from "../app/OpeningMessageLine";
import { openingLineVisible } from "../app/journeySetupOffer";

// CV-017.DS-004.US-2: the line over the composer says the message was written for the person and that
// nothing is sent until they send it.

describe("CV-017.DS-004.US-2 the line over the composer", () => {
  it("says the message was written for the person and is not sent until they send it", () => {
    const html = renderToStaticMarkup(createElement(OpeningMessageLine));
    expect(html).toContain("Nautilus wrote this message for you. Change it as you like: nothing is sent until you send it.");
    expect(html).toContain('role="status"');
  });

  const placed = { journeyId: "caderno" };
  const base = { placement: placed, selectedJourney: "caderno", draftBlank: false, messageCount: 0 };

  it("shows while the conversation is empty and the composer holds the message, changed or not", () => {
    expect(openingLineVisible(base)).toBe(true);
  });

  it("goes when the message is sent, when the composer is emptied, or when another Journey is selected", () => {
    expect(openingLineVisible({ ...base, messageCount: 1 })).toBe(false);
    expect(openingLineVisible({ ...base, draftBlank: true })).toBe(false);
    expect(openingLineVisible({ ...base, selectedJourney: "livro" })).toBe(false);
  });

  it("is not there when the app placed nothing", () => {
    expect(openingLineVisible({ ...base, placement: undefined })).toBe(false);
  });
});

describe("CV-017.DS-004.US-2 the line in App.tsx", () => {
  const source = readFileSync(new URL("../app/App.tsx", import.meta.url), "utf8") as string;

  it("is marked when the app places a message, over the composer, and cleared with the draft", () => {
    expect(source).toContain("setOpeningPlacement({ journeyId: ownerJourneyId })");
    expect(source).toContain("<OpeningMessageLine subject=");
    expect(source.indexOf("<OpeningMessageLine subject=")).toBeLessThan(source.indexOf("<div className={`composer-input-wrap"));
    expect(source).toContain("openingLineVisible({");
  });

  it("is cleared when a starter replaces the text, and is not kept across a restart", () => {
    expect(source).toContain("onChoose={(text) => { setOpeningPlacement(undefined); setJourneyComposerDraft(selectedJourney, text); }}");
    expect(source).not.toMatch(/openingPlacement[^\n]*(localStorage|save_journey_preferences|preferences)/);
  });
});
