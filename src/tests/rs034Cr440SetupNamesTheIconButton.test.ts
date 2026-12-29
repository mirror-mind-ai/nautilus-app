import { describe, expect, it } from "vitest";
import { openingMessage } from "../domain/journeyOpeningMessage";
import { deskOpeningMessage } from "../domain/personaDeskOpeningMessage";
import { journeyLanguageByCode, type JourneyLanguage } from "../domain/journeyLanguages";

// CR440 (finding 7): the setup message of a Journey and of a persona's desk asks the agent to tell the person
// where the icon it drew becomes the image: Use the Journey's icon in Edit Journey (CR429), Use the desk's icon in
// the persona's Edit… (CR425). Nothing takes the icon alone.

const PT = journeyLanguageByCode("pt-BR") as JourneyLanguage;
const EN = journeyLanguageByCode("en") as JourneyLanguage;
const journey = { id: "garden", name: "The Garden", chain: [], description: "Vegetables.", folder: "~/Mirror Journeys/ana/garden" };
const desk = { id: "writer", name: "Writer", desk: "~/Mirror Personas/ana/writer", hasImage: false };

describe("a Journey's setup message", () => {
  it("tells the agent to say where the icon becomes the Journey's image", () => {
    expect(openingMessage(journey, EN)).toContain("With `icon.png` ready, tell me Use the Journey's icon in Edit Journey makes it the Journey's image.");
    expect(openingMessage(journey, PT)).toContain("Com o `icon.png` pronto, diga que ele vira a imagem da Journey por Use the Journey's icon, em Edit Journey.");
  });

  it("says it after asking for the icon", () => {
    const message = openingMessage(journey, EN);
    expect(message.indexOf("Draw an icon for this Journey")).toBeLessThan(message.indexOf("Use the Journey's icon"));
  });
});

describe("a persona's desk setup message", () => {
  it("tells the agent to say where the icon becomes the persona's image, only when one is drawn", () => {
    expect(deskOpeningMessage(desk, EN)).toContain("With `icon.png` ready, tell me Use the desk's icon in its Edit… makes it the persona's image.");
    expect(deskOpeningMessage(desk, PT)).toContain("Com o `icon.png` pronto, diga que ele vira a imagem da persona por Use the desk's icon, no Edit… dela.");
    expect(deskOpeningMessage({ ...desk, hasImage: true }, EN)).not.toContain("Use the desk's icon");
  });
});
