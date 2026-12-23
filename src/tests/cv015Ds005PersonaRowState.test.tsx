// @ts-expect-error Vitest runs in Node; production code has no Node dependency.
import { readFileSync } from "node:fs";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { PersonaSidebarSection } from "../app/PersonaSidebarSection";

const css: string = readFileSync(new URL("../styles/app.css", import.meta.url), "utf8");

function render() {
  return renderToStaticMarkup(
    <PersonaSidebarSection
      reading={{ state: "ready", personas: [{ id: "coach", name: "Coach", description: "Activates for accountability" }] }}
      images={{}}
      query=""
      onOpenPersona={() => undefined}
      onRetry={() => undefined}
      onCreatePersona={() => undefined}
      onPersonaMenu={() => undefined}
      expandedPersonaIds={new Set()}
      onToggleConversations={() => undefined}
      renderConversations={() => null}
    />,
  );
}

/** The CSS block of the last rule whose selector is exactly `selector`. */
function rule(selector: string): string {
  const start = css.lastIndexOf(`\n${selector} {`);
  expect(start, `no rule for ${selector}`).toBeGreaterThan(-1);
  return css.slice(start, css.indexOf("}", start));
}

describe("CV-015.DS-005: a persona's row carries a state, as a Journey's does", () => {
  it("draws the Journey's own indicator, idle when nothing is known, between the row and its disclosure", () => {
    const html = render();
    expect(html).toContain('class="journey-agent-status idle placement-sidebar"');
    expect(html).toContain('aria-label="Coach agent is idle"');
    expect(html.indexOf("persona-sidebar-row")).toBeLessThan(html.indexOf("journey-agent-status"));
    expect(html.indexOf("journey-agent-status")).toBeLessThan(html.indexOf("persona-conversation-toggle"));
  });

  // CV-015.DS-006.US-2 replaced the fixed idle mark with the persona's derived state.
  it("follows the persona's turn instead of a fixed idle mark", () => {
    const source = readFileSync(new URL("../app/PersonaSidebarSection.tsx", import.meta.url), "utf8");
    expect(source).not.toMatch(/Idle is fixed/);
    expect(source).toContain('status={state?.status ?? "idle"}');
  });
});

describe("CV-015.DS-005: the persona's row lines up as a Journey's", () => {
  it("places the disclosure and the state on the row's one line, above the Journey toggle's own grid area", () => {
    // `.journey-conversation-toggle` comes later in the file with the same weight, so the persona's
    // placement must outweigh it or the toggle falls to an implicit second row.
    const placement = rule(".persona-sidebar-item .persona-conversation-toggle");
    expect(placement).toContain("grid-area: auto");
    expect(placement).toContain("grid-row: 1");
    expect(rule(".persona-sidebar-item.has-conversations")).toContain("grid-template-columns: minmax(0, 1fr) auto auto");
  });

  it("draws the description as a Journey's subtitle: regular weight and quiet", () => {
    const description = rule(".persona-sidebar-copy small");
    expect(description).toContain("font-weight: 400");
  });
});
