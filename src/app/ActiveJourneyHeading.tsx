import type { ReactNode } from "react";

type OpenConversation = {
  kind: "desktop_conversation" | "mirror_history";
  title: string;
};

type ActiveJourneyHeadingProps = {
  journeyName: string;
  /** CV-015.DS-006: what the place is. A persona's place is not a Journey, and its label says so. */
  place?: "journey" | "persona";
  /** The conversation open in the Journey, when there is one with messages: its title is the headline. */
  conversation?: OpenConversation | undefined;
  /** The agent's status glyph, beside the headline. */
  status: ReactNode;
  /** The working folder line, when the folder is known. */
  folder?: ReactNode;
};

/**
 * CR342: the headline of the active Journey. While a conversation is open its title is the strongest
 * line, the person's place in the work; the Journey's name and folder step down to one line above it,
 * which says where that conversation lives. With no conversation open (the Journey's own conversation,
 * or one with no messages yet) the Journey's name is the headline, as it was.
 */
export function ActiveJourneyHeading({ journeyName, place = "journey", conversation, status, folder }: ActiveJourneyHeadingProps) {
  if (!conversation) {
    return (
      <div className="active-journey-heading">
        <p className="eyebrow">{place === "persona" ? "Active Persona" : "Active journey"}</p>
        <div className="active-journey-name-row">
          <h1>{journeyName}</h1>
          {status}
        </div>
        {folder}
      </div>
    );
  }
  const kindName = conversation.kind === "desktop_conversation" ? "Desktop" : "Mirror";
  return (
    <div className="active-journey-heading has-conversation">
      <div className="active-journey-place">
        <span className="active-journey-place-name">{journeyName}</span>
        {folder ? <span className="active-journey-place-separator" aria-hidden="true">·</span> : null}
        {folder}
      </div>
      <div className="active-journey-name-row">
        <h1 title={conversation.title} aria-label={`Active ${kindName} Conversation: ${conversation.title}`}>{conversation.title}</h1>
        {status}
      </div>
    </div>
  );
}
