import { renderToStaticMarkup } from "react-dom/server";
import { afterEach, describe, expect, it, vi } from "vitest";
import { JourneyActivityList } from "../app/JourneyActivityList";
import { JourneyItemContextMenu } from "../app/JourneyItemContextMenu";
import { JOURNEY_TOOL_LABELS, JourneyToolIcon } from "../app/JourneyToolIcon";
import { loadJourneyListSort, loadJourneysLayout } from "../app/sidebarPresentationStorage";
import { parseJourneyListSort, parseJourneysLayout } from "../app/sidebarView";
import { listJourneyActivity, type JourneyActivityInput } from "../domain/journeyActivity";
import appSource from "../app/App.tsx?raw";
// @ts-expect-error Vitest runs in Node; production code has no Node dependency.
import { readFileSync } from "node:fs";

const appCss = readFileSync(new URL("../styles/app.css", import.meta.url), "utf8");
const presentationCss = readFileSync(new URL("../styles/presentation.css", import.meta.url), "utf8");

const journey = (id: string, patch: Partial<JourneyActivityInput> = {}): JourneyActivityInput => ({
  id, name: id, status: "idle", waitingCount: 0, pinned: false, ...patch,
});
const order = (groups: ReturnType<typeof listJourneyActivity>) => groups.flatMap((group) => group.rows.map((row) => row.id));

describe("CR368: the Journeys as a list", () => {
  const rows = [
    journey("Writing", { lastWorkedAt: "2026-12-09T10:00:00Z" }),
    journey("alpha", { lastWorkedAt: "2026-12-10T10:00:00Z" }),
    journey("Never", {}),
    journey("busy", { status: "working", startedAt: "2026-12-10T11:00:00Z", lastWorkedAt: "2026-12-08T10:00:00Z", pinned: true }),
    journey("Asked", {}),
  ];

  it("is one ungrouped list, whatever the states and the pins", () => {
    const groups = listJourneyActivity(rows, "name");
    expect(groups).toHaveLength(1);
    expect(groups[0]!.id).toBe("list");
  });

  it("orders A–Z by name, ignoring case", () => {
    expect(order(listJourneyActivity(rows, "name"))).toEqual(["alpha", "Asked", "busy", "Never", "Writing"]);
  });

  it("orders Recent by the last worked time, the never worked last by name", () => {
    expect(order(listJourneyActivity(rows, "recent"))).toEqual(["alpha", "Writing", "busy", "Asked", "Never"]);
  });

  it("is nothing when there is nothing", () => {
    expect(listJourneyActivity([], "recent")).toEqual([]);
  });
});

function render(journeys: JourneyActivityInput[], listSort?: "recent" | "name"): string {
  return renderToStaticMarkup(
    <JourneyActivityList
      journeys={journeys}
      pinnedJourneyIds={["busy"]}
      {...(listSort ? { listSort } : {})}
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
      expandedConversationJourneyIds={new Set()}
      onToggleConversations={vi.fn()}
      renderConversations={() => null}
      emptyTitle=""
      emptyHint=""
    />,
  );
}

describe("CR368: the list drawn with the Activity card", () => {
  const rows = [
    journey("busy", { status: "working", startedAt: "2026-12-10T11:00:00Z", pinned: true }),
    journey("quiet", { lastWorkedAt: "2026-12-10T10:00:00Z" }),
  ];

  it("has no heading and no pinned block, but keeps each row's state and the pin mark", () => {
    const html = render(rows, "name");
    expect(html).not.toContain("journey-activity-heading");
    expect(html).not.toContain("data-pinned-journey-id");
    expect(html).toMatch(/class="journey-activity-row is-working/);
    expect(html.match(/journey-pinned-marker/g)).toHaveLength(1);
    expect(html).toContain('aria-label="Journeys, 2"');
  });

  it("leaves Activity grouped when no order is given", () => {
    expect(render(rows)).toContain('aria-label="Pinned, 1"');
  });
});

describe("CR368: List or Tree, and the list's order, remembered", () => {
  afterEach(() => vi.unstubAllGlobals());

  it("reads only the values it knows", () => {
    expect(parseJourneysLayout("list")).toBe("list");
    expect(parseJourneysLayout("cards")).toBeUndefined();
    expect(parseJourneyListSort("name")).toBe("name");
    expect(parseJourneyListSort("size")).toBeUndefined();
  });

  it("opens on the Tree, ordered by Recent, until another is chosen", () => {
    vi.stubGlobal("window", { localStorage: { getItem: () => null, setItem: () => undefined } });
    expect(loadJourneysLayout("user")).toBe("tree");
    expect(loadJourneyListSort("user")).toBe("recent");
  });
});

describe("CR368: the Journeys tab's tools", () => {
  const tools = appSource.slice(appSource.indexOf('aria-label="Journey tree tools"'), appSource.indexOf("journey-tree-inactive-toggle"));

  it("offer New Journey, the List or Tree switch, and the order only in List", () => {
    expect(tools).toContain("New Journey");
    expect(tools).toContain('aria-label="Show the Journeys as"');
    expect(tools).toMatch(/journeysLayout === "list" \? \(\s+<div className="journey-tool-switch" role="group" aria-label="Order the list by"/);
  });

  it("draw each choice as a small icon, its word only in the hint and the accessible name", () => {
    expect(tools).toContain("<JourneyToolIcon name={layout} />");
    expect(tools).toContain("<JourneyToolIcon name={sort} />");
    expect(tools).toContain("title={JOURNEY_TOOL_LABELS[layout]}");
    expect(tools).toContain("aria-label={JOURNEY_TOOL_LABELS[sort]}");
    expect(tools).not.toMatch(/<>(List|Tree|Recent|A–Z)<\/>/);
    expect(JOURNEY_TOOL_LABELS).toEqual({ list: "List", tree: "Tree", recent: "Recent", name: "A–Z" });
    for (const name of ["list", "tree", "recent", "name"] as const) {
      const icon = renderToStaticMarkup(<JourneyToolIcon name={name} />);
      expect(icon).toMatch(/^<svg[^>]*aria-hidden="true"/);
      expect(icon).toContain('stroke="currentColor"');
    }
  });

  it("no longer carry Collapse and Expand: the tab's menu does, for all", () => {
    expect(tools).not.toContain("collapseAllJourneys");
    const menu = appSource.slice(appSource.indexOf('aria-label="Journey tree options"'));
    expect(menu.slice(0, menu.indexOf("</div>"))).toMatch(/Collapse all[\s\S]*Expand all/);
  });

  it("align the tab menu's items to the left: the tabs' own rules reach only the tabs", () => {
    // The menu lives inside the tabs' control; a rule for its descendant buttons centred the items.
    for (const css of [appCss, presentationCss]) expect(css).not.toMatch(/\.journey-order-control(\.has-activity)? button/);
    expect(appCss).toMatch(/\.journey-tree-context-menu button \{[^}]*justify-content: flex-start;/);
    // ...and then the menu owns its own look: no fill and no border until hovered, in every theme.
    expect(appCss).toMatch(/\.journey-tree-context-menu button \{[^}]*background: transparent;[^}]*border: 0;/);
    expect(appCss).toMatch(/\.journey-tree-context-menu button > span\[aria-hidden="true"\] \{[^}]*flex: 0 0 16px;[^}]*text-align: center;/);
  });

  it("keeps the hovered item readable in the light themes, and only the hovered one lit", () => {
    // The dark hover rule is more specific than the themes' `:where`, so its pale ink stayed on the light fill.
    expect(appCss).toMatch(/\) \.journey-tree-context-menu button:is\(:hover, :focus-visible\):not\(:disabled\) \{[^}]*color: var\(--light-text\);/);
    // The first item is focused when the menu opens, for the keyboard; while the pointer is in the
    // menu, that focus must not keep it lit beside the item the pointer is on.
    expect(appCss).toMatch(/\.journey-tree-context-menu:hover button:focus-visible:not\(:hover\) \{[^}]*background: transparent;/);
  });

  it("draw the list with the Activity list, and keep the tree mounted under it", () => {
    expect(appSource).toContain("const journeyCardsShown = journeysShown && journeysLayout === \"list\";");
    expect(appSource).toContain("{...(journeyCardsShown ? { listSort: journeyListSort } : {})}");
    expect(appSource).toContain('${journeyCardsShown ? "is-replaced-by-list" : ""}');
  });
});

describe("CR368: Collapse and Expand in a Journey's menu", () => {
  const menu = (treeDisclosure?: "collapse" | "expand") => renderToStaticMarkup(
    <JourneyItemContextMenu
      journeyId="parent"
      x={0}
      y={0}
      pinned={false}
      {...(treeDisclosure ? { treeDisclosure, onToggleTreeDisclosure: vi.fn() } : {})}
      deleteDisabled
      deleteTitle=""
      returnFocusTo={null}
      onTogglePin={vi.fn()}
      onEdit={vi.fn()}
      onCreate={vi.fn()}
      onMove={vi.fn()}
      onDelete={vi.fn()}
      onDismiss={vi.fn()}
    />,
  );

  it("says what the click will do, by the branch's state", () => {
    expect(menu("collapse")).toContain(">Collapse<");
    expect(menu("expand")).toContain(">Expand<");
  });

  it("is absent for a Journey with nothing to fold, or outside the tree", () => {
    expect(menu()).not.toMatch(/>(Collapse|Expand)</);
    expect(appSource).toContain("treeDisclosure={treeDisclosureOf(journeyItemMenu.journeyId)}");
  });
});
