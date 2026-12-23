// @ts-expect-error Vitest runs in Node; production code has no Node dependency.
import { readFileSync } from "node:fs";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { PersonaSidebarSection } from "../app/PersonaSidebarSection";
import { personaHasDesk } from "../domain/personaDeskSetup";

const app: string = readFileSync(new URL("../app/App.tsx", import.meta.url), "utf8");

const coach = { id: "coach", name: "Coach", description: null };
const writer = { id: "writer", name: "Writer", description: null };

function render(canHaveConversations: (personaId: string) => boolean, expanded: string[] = []) {
  return renderToStaticMarkup(
    <PersonaSidebarSection
      reading={{ state: "ready", personas: [coach, writer] }}
      images={{}}
      query=""
      onOpenPersona={() => undefined}
      onRetry={() => undefined}
      onCreatePersona={() => undefined}
      onPersonaMenu={() => undefined}
      expandedPersonaIds={new Set(expanded)}
      onToggleConversations={() => undefined}
      renderConversations={(personaId) => <p className="rendered-conversations">{personaId}'s conversations</p>}
      canHaveConversations={canHaveConversations}
    />,
  );
}

describe("CV-015.DS-005: a persona has conversations beside its own only once its desk is set up", () => {
  it("counts a desk as set up only when it was read and is ready", () => {
    expect(personaHasDesk({ status: "read", state: { state: "ready", desk: "/d" } })).toBe(true);
    expect(personaHasDesk({ status: "read", state: { state: "none" } })).toBe(false);
    expect(personaHasDesk({ status: "read", state: { state: "gone", desk: "/d" } })).toBe(false);
    expect(personaHasDesk({ status: "loading" })).toBe(false);
    expect(personaHasDesk({ status: "failed", reason: "x" })).toBe(false);
    expect(personaHasDesk(undefined)).toBe(false);
  });

  it("disables the disclosure of a persona without a desk, and says why", () => {
    const html = render((personaId) => personaId === "coach");
    const coachRow = html.slice(html.indexOf("Coach"), html.indexOf("Writer"));
    const writerRow = html.slice(html.indexOf("Writer"));
    expect(coachRow).not.toContain("disabled");
    expect(writerRow).toMatch(/persona-conversation-toggle[^>]*disabled/);
    expect(writerRow).toContain("Set up Writer&#x27;s desk to give it more conversations.");
  });

  it("shows no conversations, and so no New conversation, for a persona without a desk even when it was open", () => {
    const html = render((personaId) => personaId === "coach", ["coach", "writer"]);
    expect(html).toContain("coach&#x27;s conversations");
    expect(html).not.toContain("writer&#x27;s conversations");
  });

  it("reads every listed persona's desk, and holds the disclosure shut until it is ready", () => {
    expect(app).toMatch(/personaListReading\.personas[\s\S]{0,900}personaDeskState\(/);
    expect(app).toContain("canHaveConversations={(personaId) => personaHasDesk(personaDesks[personaId])}");
    expect(app).toMatch(/const expandedPersonaIds = useMemo\([\s\S]{0,400}personaHasDesk\(personaDesks\[personaId\]\)/);
  });
});
