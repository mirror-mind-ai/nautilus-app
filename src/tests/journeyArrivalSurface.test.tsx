import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";
import { JourneyArrivalSurface } from "../app/JourneyArrivalSurface";
import { conversationStarters } from "../domain/journeyConversationStarters";
import { journeyLanguageByCode } from "../domain/journeyLanguages";

 describe("Journey arrival surface", () => {
  it("offers a model-free situated threshold outside the transcript", () => {
    const html = renderToStaticMarkup(createElement(JourneyArrivalSurface, {
      journeyName: "Livro Liderança Soberana",
      stage: "Manuscrito iniciado",
      onChoose: vi.fn(),
    }));
    expect(html).toContain("Journey context is active");
    expect(html).toContain("Where would you like to begin?");
    expect(html).toContain("Manuscrito iniciado");
    expect(html).toContain("Understand where we are");
    expect(html).not.toContain("message assistant");
    expect(html).not.toContain("textarea");
  });

  it("uses editable first-message suggestions without automatic submission", () => {
    const onChoose = vi.fn();
    const element = JourneyArrivalSurface({ journeyName: "Journey", onChoose });
    const buttons = Array.isArray(element.props.children) ? element.props.children : [];
    expect(JSON.stringify(buttons)).toContain("Explore the current tension");
    expect(conversationStarters(undefined)).toHaveLength(4);
    expect(conversationStarters(undefined)[0].message).toContain("current state of this Journey");
    expect(conversationStarters(undefined).some((suggestion) => /Onde|Qual tensão|Quero pensar/.test(suggestion.message))).toBe(false);
    expect(onChoose).not.toHaveBeenCalled();
  });

  // CR346: the messages the buttons place are in the Journey's language; the labels stay in English.
  it("places the message in the Journey's language when a button is pressed", () => {
    const onChoose = vi.fn();
    const element = JourneyArrivalSurface({ journeyName: "Journey", language: journeyLanguageByCode("pt-BR")!, onChoose });
    const buttons: Array<{ props: { onClick: () => void; children: unknown } }> = [];
    const walk = (node: unknown) => {
      if (Array.isArray(node)) return node.forEach(walk);
      if (!node || typeof node !== "object") return;
      const el = node as { type?: unknown; props?: { children?: unknown; onClick?: () => void } };
      if (el.type === "button") buttons.push(el as never);
      walk(el.props?.children);
    };
    walk(element);
    expect(buttons.map((button) => String(button.props.children).trim())).toContain("Understand where we are");
    buttons[0].props.onClick();
    expect(onChoose).toHaveBeenCalledWith("Resuma o estado atual desta Journey e aponte o próximo passo mais importante.");
  });
});
