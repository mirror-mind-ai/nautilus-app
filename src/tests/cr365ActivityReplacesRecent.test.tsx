import { renderToStaticMarkup } from "react-dom/server";
import { afterEach, describe, expect, it, vi } from "vitest";
import { JourneyActivityList } from "../app/JourneyActivityList";
import { loadSidebarView, saveSidebarView } from "../app/sidebarPresentationStorage";
import { SIDEBAR_VIEWS } from "../app/sidebarView";
import type { JourneyActivityInput } from "../domain/journeyActivity";
import appSource from "../app/App.tsx?raw";
import listSource from "../app/JourneyActivityList.tsx?raw";

const row = (id: string, patch: Partial<JourneyActivityInput> = {}): JourneyActivityInput => ({
  id, name: id, status: "idle", waitingCount: 0, pinned: false, lastWorkedAt: "2026-12-10T10:00:00Z", ...patch,
});
const recentLine = (journeyId: string) => ({
  journeyId, threadId: `${journeyId}-thread`, title: `Recent in ${journeyId}`, status: "idle" as const, lastWorkedAt: "2026-12-10T09:00:00Z",
});

function render(journeys: JourneyActivityInput[], expanded: string[] = []): string {
  return renderToStaticMarkup(
    <JourneyActivityList
      journeys={journeys}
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
      emptyTitle="No Journeys yet"
      emptyHint="Create a Journey from the Journeys view."
    />,
  );
}

describe("CR365: Activity takes the place of Recent", () => {
  it("offers no Recent view", () => {
    expect(SIDEBAR_VIEWS).not.toContain("recent");
    expect(appSource).not.toContain('aria-label="Show Recent Journeys"');
    expect(appSource).not.toContain('<span className="journey-order-label">Recent</span>');
  });

  it("keeps the recent order only for the compact sidebar, which is icons", () => {
    expect(appSource).toContain('const journeyListOrder: JourneyListOrder = !sidebarCompact && sidebarView === "journeys" ? "tree" : "recent";');
    expect(appSource).not.toContain("setJourneyListOrder(");
  });
});

describe("CR365: the view the sidebar shows is remembered per channel, outside the preferences file", () => {
  const store = new Map<string, string>();
  afterEach(() => { store.clear(); vi.unstubAllGlobals(); });
  const stub = () => vi.stubGlobal("window", {
    localStorage: {
      getItem: (key: string) => store.get(key) ?? null,
      setItem: (key: string, value: string) => { store.set(key, value); },
    },
  });

  it("opens Activity when nothing was chosen yet, including a person who used Recent or Pinned", () => {
    stub();
    expect(loadSidebarView("user")).toBe("activity");
    store.set("mirror-desktop:journey-activity-view:v1:user", "off");
    expect(loadSidebarView("user")).toBe("activity");
    store.set("mirror-desktop:sidebar-view:v1:user", "recent");
    expect(loadSidebarView("user")).toBe("activity");
  });

  it("keeps a chosen view, per channel", () => {
    stub();
    saveSidebarView("development", "journeys");
    expect(loadSidebarView("development")).toBe("journeys");
    expect(loadSidebarView("user")).toBe("activity");
    expect([...store.keys()]).toEqual(["mirror-desktop:sidebar-view:v1:development"]);
  });

  it("stays usable when the storage is not there", () => {
    vi.stubGlobal("window", { get localStorage(): never { throw new Error("denied"); } });
    expect(loadSidebarView("user")).toBe("activity");
    expect(() => saveSidebarView("user", "journeys")).not.toThrow();
  });
});

describe("CR365: a Journey in Activity opens to its conversations", () => {
  it("gives every row the disclosure the other views have, closed by default", () => {
    const html = render([row("a"), row("b", { status: "working" })]);
    expect(html).toContain('aria-label="Expand conversations for a"');
    expect(html).toContain('aria-label="Expand conversations for b"');
    expect(html.match(/class="journey-conversation-toggle"[^>]*aria-expanded="false"/g)).toHaveLength(2);
  });

  it("keeps the last hours' conversations under a closed row", () => {
    const html = render([row("a", { conversations: [recentLine("a")] })]);
    expect(html).toContain("Recent in a");
    expect(html).not.toContain("data-conversation-list");
  });

  it("lists every conversation of an open row instead, and the list takes the place of the recent lines", () => {
    const html = render([row("a", { conversations: [recentLine("a")] }), row("b", { conversations: [recentLine("b")] })], ["a"]);
    expect(html).toContain('aria-label="Collapse conversations for a"');
    expect(html).toContain('data-conversation-list="a"');
    expect(html).not.toContain("Recent in a");
    // The other row stays as it was.
    expect(html).not.toContain('data-conversation-list="b"');
    expect(html).toContain("Recent in b");
  });

  it("opens the disclosure without choosing the Journey", () => {
    const toggle = listSource.slice(listSource.indexOf('className="journey-conversation-toggle"'));
    expect(toggle.slice(0, toggle.indexOf("</button>"))).toMatch(/onClick=\{\(event\) => \{\s*event\.stopPropagation\(\);/);
    expect(toggle.slice(0, toggle.indexOf("</button>"))).toContain('if (event.key === "Enter" || event.key === " ") event.stopPropagation();');
  });

  it("is the same disclosure, kept in the same remembered set, as the Journeys view's", () => {
    expect(appSource).toContain("expandedConversationJourneyIds={expandedConversationJourneyIds}");
    expect(appSource).toContain("onToggleConversations={toggleJourneyConversations}");
    expect(appSource).toContain("renderConversations={(journeyId) => renderJourneyConversations(");
  });
});
