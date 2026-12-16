// How wide the conversation's column is (Settings › Appearance). On a wide window a readable line
// leaves the sides empty; how much of that to accept is the person's taste (CR374).

export const CONVERSATION_WIDTHS = [
  { id: "reading", label: "Reading", hint: "Lines short enough to read; even margins on a wide screen." },
  { id: "wide", label: "Wide", hint: "A wider column, with longer lines." },
  { id: "full", label: "Full", hint: "The whole width of the window, with a margin." },
] as const;

export type ConversationWidth = (typeof CONVERSATION_WIDTHS)[number]["id"];

export function parseConversationWidth(value: unknown): ConversationWidth {
  return CONVERSATION_WIDTHS.find((width) => width.id === value)?.id ?? "reading";
}
