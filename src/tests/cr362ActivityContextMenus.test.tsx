import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { ActivityConversationContextMenu } from "../app/ActivityConversationContextMenu";
import { JourneyItemContextMenu } from "../app/JourneyItemContextMenu";
import appSource from "../app/App.tsx?raw";
import listSource from "../app/JourneyActivityList.tsx?raw";

// CR362: the conversation lines of the Activity view had no context menu, and the Journey row's did not
// begin with the plain act nor offer a new conversation. The Navigator accepted: Open, Rename, Delete on
// a line (Delete refused with its reason while the conversation is in motion), no Hide; Open Journey and
// New Conversation on a row.

const noop = () => undefined;
function lineMenu(overrides: Record<string, unknown> = {}) {
  return renderToStaticMarkup(
    <ActivityConversationContextMenu
      journeyId="a" threadId="t1" title="Linux" x={10} y={20} inMotion={false}
      renameDisabled={false} returnFocusTo={null}
      onOpen={noop} onRename={noop} onDelete={noop} onDismiss={noop}
      {...overrides}
    />,
  );
}

describe("the menu of a conversation line in the Activity view", () => {
  it("offers Open, Rename and Delete, and not Hide", () => {
    const html = lineMenu();
    expect(html).toContain('role="menu"');
    expect(html).toContain("Linux options");
    expect(html).toContain("Open Conversation");
    expect(html).toContain("Rename Conversation…");
    expect(html).toContain("Delete Conversation…");
    expect(html).toContain('role="separator"');
    expect(html).toContain("danger-menu-item");
    expect(html).not.toMatch(/Hide|Reveal/);
    expect(html.indexOf("Open Conversation")).toBeLessThan(html.indexOf("Rename Conversation…"));
    expect(html.indexOf("Rename Conversation…")).toBeLessThan(html.indexOf("Delete Conversation…"));
  });

  it("refuses Delete with its reason while the conversation is in motion, and keeps Open", () => {
    const html = lineMenu({ inMotion: true });
    expect(html).toMatch(/<button[^>]*disabled[^>]*>Delete Conversation…/);
    expect(html).toContain("in motion");
    expect(html).not.toMatch(/<button[^>]*disabled[^>]*>Open Conversation/);
  });

  it("refuses Rename and Delete with the reason when the conversation is not in the catalog", () => {
    const html = lineMenu({ renameDisabled: true, unavailableReason: "Its conversations are not loaded yet." });
    expect(html).toMatch(/<button[^>]*disabled[^>]*>Rename Conversation…/);
    expect(html).toMatch(/<button[^>]*disabled[^>]*>Delete Conversation…/);
    expect(html).toContain("Its conversations are not loaded yet.");
  });
});

describe("the menu of a Journey row", () => {
  const rowMenu = () => renderToStaticMarkup(
    <JourneyItemContextMenu
      journeyId="a" x={0} y={0} pinned={false} deleteDisabled={false} deleteTitle="" returnFocusTo={null}
      onTogglePin={noop} onEdit={noop} onCreate={noop} onMove={noop} onDelete={noop} onDismiss={noop}
      onOpen={noop} onNewConversation={noop}
    />,
  );

  it("begins with Open Journey and offers New Conversation", () => {
    const html = rowMenu();
    expect(html).toContain("Open Journey");
    expect(html).toContain("New Conversation…");
    expect(html.indexOf("Open Journey")).toBeLessThan(html.indexOf("Pin Journey"));
  });
});

describe("the wiring", () => {
  it("opens the line's menu by right-click and by the keyboard route", () => {
    const line = listSource.slice(listSource.indexOf("journey-activity-conversation is-"));
    expect(line).toContain("onContextMenu");
    expect(line).toContain('"ContextMenu"');
    expect(line).toContain("onOpenConversationMenu");
    expect(line).toContain('aria-haspopup="menu"');
  });

  it("acts on the Journey of the line, not the selected one", () => {
    const start = appSource.indexOf("async function confirmDesktopConversationDeletion");
    const body = appSource.slice(start, appSource.indexOf("function requestConversationRename"));
    expect(body).toContain("conversationDeleteTarget.journeyId");
    expect(body).not.toContain("journeyId: selectedJourney");
    const rename = appSource.slice(
      appSource.indexOf("async function confirmMirrorConversationRename"),
      appSource.indexOf("function selectJourney("),
    );
    expect(rename).toContain("journeyCatalogState(conversationCatalogs, target.journeyId)");
    expect(rename).toContain("updateConversationCatalogFor(target.journeyId");
  });

  it("serves New Conversation for the row's Journey", () => {
    expect(appSource).toContain("onNewConversation={(journeyId) => { setJourneyItemMenu(null); requestBlankDesktopConversation(journeyId); }}");
  });
});
