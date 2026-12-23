import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { JourneyThreadState } from "../app/JourneyThreadState";
import appSource from "../app/App.tsx?raw";

// CV-015.DS-006: the Strategist, with a desk and no continuous conversation yet, offered "Start this Journey" under
// "This Journey has not started in Nautilus" (the Navigator, 2026-12-23). A persona is not a Journey.

const render = (props: object) => renderToStaticMarkup(createElement(JourneyThreadState, { journeyName: "Strategist", subject: "persona", state: { kind: "absent" }, ...props } as never));

describe("a persona that has not started its conversation is told so in its own words", () => {
  it("names the persona's conversation and offers Start conversation", () => {
    const html = render({ onStart: () => undefined });
    expect(html).toContain("Strategist has not started its conversation");
    expect(html).toContain("Strategist does not yet have a continuous conversation.");
    expect(html).toContain("Start conversation");
    expect(html).not.toMatch(/Journey/);
  });

  it("says Retry starting the conversation after a failure, and prepares a conversation while it starts", () => {
    expect(render({ error: "native_pair_failed", onStart: () => undefined })).toContain("Retry starting the conversation");
    const starting = render({ starting: true, startingPhase: "verifying_authority" });
    expect(starting).toMatch(/Preparing one dedicated native pair for this persona(&#x27;|')s conversation\./);
    expect(starting).not.toMatch(/Journey/);
  });

  it("speaks of the persona, not a Journey, when the conversation needs recovery or cannot be read", () => {
    expect(render({ state: { kind: "inconsistent", reasonCodes: ["invalid_record"] } })).not.toMatch(/This Journey conversation/);
    expect(render({ state: { kind: "unavailable", reason: "runtime_read_failed" } })).not.toMatch(/This Journey conversation/);
  });

  it("leaves a Journey's surface as it was", () => {
    const html = renderToStaticMarkup(createElement(JourneyThreadState, { journeyName: "Atelier", state: { kind: "absent" }, onStart: () => undefined }));
    expect(html).toContain("This Journey has not started in Nautilus");
    expect(html).toContain("Start this Journey");
  });

  it("is told by the app that the place is a persona's", () => {
    expect(appSource).toContain('subject={selectedPersonaId ? "persona" : "journey"}');
  });
});
