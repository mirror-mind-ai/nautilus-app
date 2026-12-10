import { renderToStaticMarkup } from "react-dom/server";
import { afterEach, describe, expect, it, vi } from "vitest";
import { JourneyActivityList } from "../app/JourneyActivityList";
import { loadSidebarView } from "../app/sidebarPresentationStorage";
import { SIDEBAR_VIEWS } from "../app/sidebarView";
import {
  groupJourneyActivity,
  holdActivityLayout,
  layoutOfActivity,
  type JourneyActivityInput,
} from "../domain/journeyActivity";
import appSource from "../app/App.tsx?raw";

const journey = (id: string, patch: Partial<JourneyActivityInput> = {}): JourneyActivityInput => ({
  id, name: id, status: "idle", waitingCount: 0, pinned: false, ...patch,
});
const ids = (groups: ReturnType<typeof groupJourneyActivity>) => groups.map((group) => `${group.id}:${group.rows.map((row) => row.id).join(",")}`);

describe("CR366: pinned Journeys hold the top of Activity", () => {
  const rows = [
    journey("quiet", { lastWorkedAt: "2026-12-10T10:00:00Z" }),
    journey("busy", { status: "working", startedAt: "2026-12-10T11:00:00Z", pinned: true }),
    journey("waiting", { status: "failed" }),
    journey("old", { lastWorkedAt: "2026-12-01T10:00:00Z", pinned: true }),
  ];

  it("puts them first, in the person's order, and nowhere else", () => {
    expect(ids(groupJourneyActivity(rows, ["old", "busy"]))).toEqual(["pinned:old,busy", "needs_you:waiting", "idle:quiet"]);
  });

  it("keeps them where they are when their state changes; the rest follows its own rules", () => {
    const later = rows.map((row) => (row.id === "busy" ? { ...row, status: "failed" as const } : row.id === "quiet" ? { ...row, status: "working" as const } : row));
    expect(ids(groupJourneyActivity(later, ["old", "busy"]))).toEqual(["pinned:old,busy", "needs_you:waiting", "working:quiet"]);
  });

  it("leaves Activity as it was when nothing is pinned", () => {
    expect(ids(groupJourneyActivity(rows))).toEqual(["needs_you:waiting", "working:busy", "idle:quiet,old"]);
  });

  it("holds the pinned block like any other group while a choice settles", () => {
    const groups = groupJourneyActivity(rows, ["old", "busy"]);
    expect(holdActivityLayout(groups, layoutOfActivity(groups))).toEqual(groups);
  });
});

function render(journeys: JourneyActivityInput[], pinnedJourneyIds: string[], expanded: string[] = []): string {
  return renderToStaticMarkup(
    <JourneyActivityList
      journeys={journeys}
      pinnedJourneyIds={pinnedJourneyIds}
      selectedJourneyId=""
      relativeTimeNow={Date.parse("2026-12-10T12:00:00Z")}
      renderVisual={() => null}
      accentOf={() => "teal"}
      renderStatus={() => null}
      renderConversationStatus={() => null}
      onSelect={vi.fn()}
      onSelectConversation={vi.fn()}
      onOpenMenu={vi.fn()}
      onOpenConversationMenu={vi.fn()}
      expandedConversationJourneyIds={new Set(expanded)}
      onToggleConversations={vi.fn()}
      renderConversations={(journeyId) => <div data-conversation-list={journeyId} />}
      emptyTitle=""
      emptyHint=""
    />,
  );
}

describe("CR366: the pinned block, drawn", () => {
  const recent = { journeyId: "busy", threadId: "t1", title: "Release notes", status: "idle" as const, lastWorkedAt: "2026-12-10T11:30:00Z" };
  const rows = [
    journey("busy", { status: "working", startedAt: "2026-12-10T11:00:00Z", pinned: true, conversations: [recent] }),
    journey("quiet", { lastWorkedAt: "2026-12-10T10:00:00Z" }),
  ];

  it("has no heading, only a mark on each of its rows", () => {
    const html = render(rows, ["busy"]);
    expect(html).toContain('aria-label="Pinned, 1"');
    expect(html).not.toContain("<span>Pinned</span>");
    expect(html.match(/journey-pinned-marker/g)).toHaveLength(1);
  });

  it("still says the state of a pinned row by its own colour, line and progress", () => {
    const html = render(rows, ["busy"]);
    expect(html).toMatch(/class="journey-activity-row is-working[^"]*is-pinned/);
    expect(html).toContain('class="journey-activity-progress"');
  });

  it("keeps the last hours' conversations under a pinned row, and its disclosure", () => {
    expect(render(rows, ["busy"])).toContain("Release notes");
    const open = render(rows, ["busy"], ["busy"]);
    expect(open).toContain('aria-label="Collapse conversations for busy"');
    expect(open).toContain('data-conversation-list="busy"');
  });

  it("marks the rows the pin order can be dragged in, and no other", () => {
    const html = render(rows, ["busy"]);
    expect(html).toContain('data-pinned-journey-id="busy"');
    expect(html).not.toContain('data-pinned-journey-id="quiet"');
  });
});

describe("CR366: the Pinned view is gone", () => {
  afterEach(() => vi.unstubAllGlobals());

  it("is not offered, and a saved choice of it opens Activity", () => {
    expect(SIDEBAR_VIEWS).not.toContain("pinned");
    expect(appSource).not.toContain('aria-label="Show Pinned Journeys"');
    vi.stubGlobal("window", { localStorage: { getItem: () => "pinned", setItem: () => undefined } });
    expect(loadSidebarView("user")).toBe("activity");
  });

  it("keeps pinning, unpinning and the moves in the Journey's menu", () => {
    expect(appSource).toContain("onTogglePin={togglePinnedJourney}");
    expect(appSource).toContain("onMovePinned={movePinnedJourneyInOrder}");
  });

  it("drags the pin order in Activity's pinned block, only when the list is unfiltered", () => {
    expect(appSource).toContain("const pinnedView = pinnedRow && !journeySearch.trim();");
    // CR368: the Journeys tab's list has no pinned block.
    expect(appSource).toContain("pinnedJourneyIds={journeyCardsShown ? [] : journeyPreferences.pinnedJourneyIds}");
    expect(appSource).toContain("onPinnedPointerDown={(event, journeyId) => beginJourneyDrag(event, journeyId, true)}");
    expect(appSource).toContain('querySelectorAll<HTMLElement>(".journey-activity [data-pinned-journey-id]")');
    // The click that ends a drag does not also choose the Journey.
    const onSelect = appSource.slice(appSource.indexOf("onSelect={(journey, intent) => {"));
    expect(onSelect.slice(0, 200)).toContain("if (consumeJourneyDragClick()) return;");
  });
});
