import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";
import { PersonaSidebarSection, type PersonaListReading } from "../app/PersonaSidebarSection";
import { defaultJourneyPreferenceState, sanitizeJourneyPreferenceState } from "../domain/journeyPreferencePersistence";
import { forgetGonePersonaActivity } from "../domain/workedConversations";
import { fixtureJourneyRegistry } from "../fixtures/journeyRegistry";
import appSource from "../app/App.tsx?raw";

// CV-015.DS-006.US-2: the Personas tab drew every persona's mark at rest, fixed until a persona's turn state
// reached the sidebar (DS-005), and what a persona's conversations did was dropped on the next launch because
// it was sanitized against the Journey registry. The row now reads the state Activity reads (D5), and a
// persona's last work and worked conversations are kept under its key until the persona is gone (D6).

const AT = "2026-12-23T10:00:00.000Z";
const reading: PersonaListReading = {
  state: "ready",
  personas: [
    { id: "strategist", name: "Strategist", description: "Positioning" },
    { id: "coach", name: "Coach", description: null },
  ],
};
const render = (stateOf?: (personaId: string) => { status: "idle" | "working" | "finished" | "failed"; inside?: boolean } | undefined) => renderToStaticMarkup(
  <PersonaSidebarSection
    reading={reading}
    images={{}}
    query=""
    onOpenPersona={vi.fn()}
    onRetry={vi.fn()}
    onCreatePersona={vi.fn()}
    onPersonaMenu={vi.fn()}
    {...(stateOf ? { stateOf } : {})}
  />,
);

describe("US-2: the Personas tab's row shows the state Activity shows", () => {
  it("draws a persona at work with the working mark and names it, and another at rest", () => {
    const markup = render((personaId) => (personaId === "strategist" ? { status: "working" } : undefined));
    expect(markup).toContain('class="journey-agent-status working placement-sidebar" role="status" aria-label="Strategist agent is working"');
    expect(markup).toContain('class="journey-agent-status idle placement-sidebar" role="status" aria-label="Coach agent is idle"');
  });

  it("draws Ready and a failure as a Journey's row does, and a turn that ended in another conversation as the quiet ring", () => {
    expect(render(() => ({ status: "finished" }))).toContain('class="journey-agent-status finished placement-sidebar"');
    expect(render(() => ({ status: "failed" }))).toContain('class="journey-agent-status failed placement-sidebar"');
    expect(render(() => ({ status: "finished", inside: true }))).toContain('class="journey-agent-status idle placement-sidebar" role="status" aria-label="Strategist agent finished in a conversation"');
    expect(render(() => ({ status: "working", inside: true }))).toContain('class="journey-agent-status working placement-sidebar locus-inside"');
  });

  it("is at rest when nothing is known of the persona", () => {
    expect(render()).toContain('class="journey-agent-status idle placement-sidebar" role="status" aria-label="Strategist agent is idle"');
  });

  it("is wired to the one derivation, through the same rows Activity reads", () => {
    const section = appSource.slice(appSource.indexOf("<PersonaSidebarSection"), appSource.indexOf("<PersonaSidebarSection") + 2400);
    expect(section).toContain("stateOf={personaStateOf}");
    expect(appSource).toContain("sidebarActivityInputs([], sidebarPersonas)");
    expect(appSource).not.toContain('status="idle" placement="sidebar" />');
  });
});

describe("US-2 (D6): what a persona did is kept across a relaunch", () => {
  it("keeps a persona's last work and its worked conversations through the sanitizer, and still drops an unknown Journey's", () => {
    const sanitized = sanitizeJourneyPreferenceState({
      ...defaultJourneyPreferenceState,
      lastWorkedAtByJourneyId: { "vida-criativa": AT, "persona--strategist": AT, gone: AT, "persona--": AT },
      workedConversations: [
        { journeyId: "persona--strategist", threadId: "c2", title: "Conversation 2", lastWorkedAt: AT },
        { journeyId: "gone", threadId: "t", lastWorkedAt: AT },
        { journeyId: "persona--Not A Persona", threadId: "t", lastWorkedAt: AT },
      ],
    }, fixtureJourneyRegistry);
    expect(sanitized.lastWorkedAtByJourneyId).toEqual({ "vida-criativa": AT, "persona--strategist": AT });
    expect(sanitized.workedConversations).toEqual([{ journeyId: "persona--strategist", threadId: "c2", title: "Conversation 2", lastWorkedAt: AT }]);
  });

  it("forgets a persona Mirror no longer keeps, and leaves the Journeys' entries and the kept personas' as they are", () => {
    const lastWorked = { "vida-criativa": AT, "persona--strategist": AT, "persona--gone": AT };
    const worked = [
      { journeyId: "persona--gone", threadId: "t1", lastWorkedAt: AT },
      { journeyId: "persona--strategist", threadId: "t2", lastWorkedAt: AT },
      { journeyId: "vida-criativa", threadId: "t3", lastWorkedAt: AT },
    ];
    const kept = forgetGonePersonaActivity({ lastWorked, worked }, new Set(["strategist"]));
    expect(kept.lastWorked).toEqual({ "vida-criativa": AT, "persona--strategist": AT });
    expect(kept.worked.map((entry) => entry.threadId)).toEqual(["t2", "t3"]);
    // Nothing to forget returns what it was given, so the app sets no state.
    const same = forgetGonePersonaActivity(kept, new Set(["strategist"]));
    expect(same.lastWorked).toBe(kept.lastWorked);
    expect(same.worked).toBe(kept.worked);
  });

  it("records a persona's last work under its key, never in a Journey's recency, and forgets a gone persona once Mirror's list is read", () => {
    const record = appSource.slice(appSource.indexOf("function recordAdmittedJourneyActivity"), appSource.indexOf("async function generatePacket"));
    expect(record).toMatch(/\{\s+setLastWorkedAtByJourneyId\(\(current\) => recordJourneyLastWorked\(current, ownerJourneyId, admittedAt\)\);\s+\/\/[^\n]*\n\s+if \(personaOfSubject\(ownerJourneyId\)\) return;/);
    expect(record.indexOf("if (personaOfSubject(ownerJourneyId)) return;")).toBeLessThan(record.indexOf("markJourneyRecent"));
    expect(appSource).toContain('if (personaListReading.state !== "ready") return;');
    expect(appSource).toContain("forgetGonePersonaActivity(");
  });
});
