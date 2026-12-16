// @ts-expect-error Vitest runs in Node; production code has no Node dependency.
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { CONVERSATION_WIDTHS, parseConversationWidth } from "../domain/conversationWidth";
import appSource from "../app/App.tsx?raw";
import storageSource from "../app/sidebarPresentationStorage.ts?raw";

const appCss: string = readFileSync(new URL("../styles/app.css", import.meta.url), "utf8");

function rule(selector: string): string {
  const escaped = selector.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  return appCss.match(new RegExp(`(?:^|\\n)${escaped}\\s*\\{([\\s\\S]*?)\\}`, "m"))?.[1] ?? "";
}

// CR374, slice 3: on a wide window the reading column leaves the sides empty, and how much of
// that to accept for a readable line is the person's taste. They choose the column's width.
describe("the choice of the conversation's width", () => {
  it("is Reading, Wide or Full, and Reading unless the person chose another", () => {
    expect(CONVERSATION_WIDTHS.map((width) => width.id)).toEqual(["reading", "wide", "full"]);
    expect(parseConversationWidth("wide")).toBe("wide");
    expect(parseConversationWidth("full")).toBe("full");
    expect(parseConversationWidth(null)).toBe("reading");
    expect(parseConversationWidth("panoramic")).toBe("reading");
  });

  it("is kept per runtime channel beside the layout", () => {
    expect(storageSource).toContain('const CONVERSATION_WIDTH_KEY = "mirror-desktop:conversation-width:v1";');
    expect(storageSource).toContain("export function loadConversationWidth(channel: string): ConversationWidth");
    expect(storageSource).toContain("export function saveConversationWidth(channel: string, width: ConversationWidth): void");
    expect(appSource).toContain("setConversationWidth(loadConversationWidth(presentationChannel));");
  });

  it("is chosen in Settings › Appearance, under the layout, as the same kind of radio group", () => {
    const appearance = appSource.slice(appSource.indexOf('aria-label="Application appearance"'), appSource.indexOf('aria-label="Application color theme"'));
    expect(appearance.indexOf('aria-label="Conversation width"')).toBeGreaterThan(appearance.indexOf('aria-label="Application layout"'));
    expect(appearance).toContain("CONVERSATION_WIDTHS.map((width) =>");
    expect(appearance).toContain("aria-checked={conversationWidth === width.id}");
    expect(appearance).toContain("onClick={() => chooseConversationWidth(width.id)}");
  });

  it("is carried by the shell and only changes the column's measure", () => {
    expect(appSource).toContain("data-conversation-width={conversationWidth}");
    expect(rule(".app-shell")).toContain("--conversation-column: 1000px;");
    expect(rule('.app-shell[data-conversation-width="wide"]')).toContain("--conversation-column: 1400px;");
    expect(rule('.app-shell[data-conversation-width="full"]')).toContain("--conversation-column: 100%;");
  });
});
