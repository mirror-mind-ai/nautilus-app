import type { ReactNode } from "react";

/** The words a conversation search found, marked in a text. */
export function highlightConversationText(text: string, query?: string): ReactNode {
  const normalizedQuery = query?.trim();
  if (!normalizedQuery) return text;
  const escapedQuery = normalizedQuery.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  const matcher = new RegExp(`(${escapedQuery})`, "gi");
  return text.split(matcher).map((part, index) => (
    part.toLocaleLowerCase() === normalizedQuery.toLocaleLowerCase()
      ? <mark className="conversation-search-highlight" key={index}>{part}</mark>
      : part
  ));
}
