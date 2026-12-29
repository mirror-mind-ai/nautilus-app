import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { JourneyArrivalSurface } from "../app/JourneyArrivalSurface";
import { journeyLanguageByCode } from "../domain/journeyLanguages";

// The Navigator removed the four starters on 2026-12-29: an empty conversation asks one question and says
// where it stands, whatever the Journey's briefing.
describe("Journey arrival surface", () => {
  it("offers a model-free situated threshold outside the transcript", () => {
    const html = renderToStaticMarkup(createElement(JourneyArrivalSurface, {
      journeyName: "Livro Liderança Soberana",
      stage: "Manuscrito iniciado",
    }));
    expect(html).toContain("Journey context is active");
    expect(html).toContain("What do you want to do in this conversation?");
    expect(html).toContain("This conversation is within the Journey Livro Liderança Soberana");
    expect(html).toContain("Manuscrito iniciado");
    expect(html).not.toContain("message assistant");
    expect(html).not.toContain("textarea");
  });

  it("offers no first-message button, so nothing can be placed or sent from it", () => {
    const html = renderToStaticMarkup(createElement(JourneyArrivalSurface, { journeyName: "Journey" }));
    expect(html).not.toContain("<button");
    expect(html).not.toContain("Understand where we are");
  });

  it("speaks the Journey's language", () => {
    const html = renderToStaticMarkup(createElement(JourneyArrivalSurface, { journeyName: "Jardim", language: journeyLanguageByCode("pt-BR")! }));
    expect(html).toContain("O que você quer fazer nesta conversa?");
    expect(html).toContain("Esta conversa está no âmbito da Journey Jardim e herda o briefing e o campo de arquivos dela.");
  });
});
