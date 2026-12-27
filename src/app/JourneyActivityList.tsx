import { Fragment, memo, useEffect, useRef, useState, type CSSProperties, type PointerEvent, type ReactNode } from "react";
import {
  activityAgoLabel,
  activityGroupLabel,
  ACTIVITY_HOLD_MS,
  activityElapsedLabel,
  activityGroupOf,
  activityLine,
  conversationActivityGroupOf,
  conversationActivityLine,
  groupJourneyActivity,
  holdActivityLayout,
  listJourneyActivity,
  layoutOfActivity,
  type ActivityLayout,
  type JourneyActivityConversationLine,
  type JourneyActivityInput,
  type JourneyListSort,
} from "../domain/journeyActivity";

type SelectionIntent = "pointer" | "keyboard-enter" | "keyboard-space";

type JourneyActivityListProps = {
  journeys: readonly JourneyActivityInput[];
  /** CR366: the person's pin order; these rows hold the top of the list. */
  pinnedJourneyIds?: readonly string[];
  /** CR368: the Journeys tab's list: one block in this order, instead of Activity's groups. */
  listSort?: JourneyListSort;
  selectedJourneyId: string;
  /** The thread of the conversation the person is in, so its line is marked. */
  selectedThreadId?: string;
  /** The clock the rest of the sidebar reads its relative times from. */
  relativeTimeNow: number;
  renderVisual: (journeyId: string) => ReactNode;
  /** The Journey's accent name, as the sidebar's `accent-*` classes know it. */
  accentOf: (journeyId: string) => string;
  /** The status glyph the rest of the sidebar uses, so a state reads by its shape here too. */
  renderStatus: (journey: JourneyActivityInput) => ReactNode;
  /** CR430: the hue of a persona's row, for its glyph and its edge; none for a Journey's. */
  personaHueOf?: (journeyId: string) => number | undefined;
  /** The same glyph for a conversation's line (CR301). */
  renderConversationStatus: (line: JourneyActivityConversationLine) => ReactNode;
  /** A row leads to its Journey's own conversation. */
  onSelect: (journey: JourneyActivityInput, intent: SelectionIntent) => void;
  /** A conversation's line leads to that conversation (CR301). */
  onSelectConversation: (line: JourneyActivityConversationLine, intent: SelectionIntent) => void;
  onOpenMenu: (journeyId: string, trigger: HTMLElement, x: number, y: number) => void;
  /** CR362: the menu of a conversation line. */
  onOpenConversationMenu: (line: JourneyActivityConversationLine, trigger: HTMLElement, x: number, y: number) => void;
  menuThreadId?: string;
  menuJourneyId?: string;
  /** CR365: the Journeys whose conversations are open, the same set the Journeys view keeps. */
  expandedConversationJourneyIds: ReadonlySet<string>;
  onToggleConversations: (journeyId: string) => void;
  /** CR365: every conversation of an open row, drawn as the Journeys view draws it. */
  renderConversations: (journeyId: string) => ReactNode;
  /**
   * CV-015.DS-006: why a row has no conversations to open, which shuts its disclosure with that hint (a persona whose
   * desk is not set up, as in the Personas tab); undefined when it has.
   */
  conversationsUnavailableTitle?: (journey: JourneyActivityInput) => string | undefined;
  /** CR366: a pinned row can be dragged within the pin order, as the Pinned view's cards were. */
  onPinnedPointerDown?: (event: PointerEvent<HTMLElement>, journeyId: string) => void;
  onPinnedPointerMove?: (event: PointerEvent<HTMLElement>) => void;
  onPinnedPointerUp?: (event: PointerEvent<HTMLElement>) => void;
  onPinnedPointerCancel?: (event: PointerEvent<HTMLElement>) => void;
  onPinnedLostPointerCapture?: (event: PointerEvent<HTMLElement>) => void;
  /** The class a pinned row paints while a drag aims at it. */
  pinnedDropClassOf?: (journeyId: string) => string;
  draggedJourneyId?: string;
  emptyTitle: string;
  emptyHint: string;
};

/** A clock for the Working rows only: it ticks while something is at work and stops otherwise. */
function useSecondsClock(running: boolean): number {
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => {
    if (!running) return undefined;
    setNow(Date.now());
    const timer = window.setInterval(() => setNow(Date.now()), 1000);
    return () => window.clearInterval(timer);
  }, [running]);
  return now;
}

const selectionIntentOf = (key: string): SelectionIntent | undefined => (
  key === "Enter" ? "keyboard-enter" : key === " " ? "keyboard-space" : undefined
);

/**
 * The Activity view of the Journey sidebar: Need you, Working, Idle. A row selects its Journey and
 * opens the same menu a Journey row does; under it, each conversation CR301's rule chooses has its
 * own line, which leads there. Everything it shows is state the sidebar already had.
 */
export const JourneyActivityList = memo(function JourneyActivityList({
  journeys, pinnedJourneyIds = [], listSort, personaHueOf, selectedJourneyId, selectedThreadId, relativeTimeNow, renderVisual, accentOf, renderStatus, renderConversationStatus,
  onSelect, onSelectConversation, onOpenMenu, onOpenConversationMenu, menuThreadId, menuJourneyId,
  expandedConversationJourneyIds, onToggleConversations, renderConversations, conversationsUnavailableTitle,
  onPinnedPointerDown, onPinnedPointerMove, onPinnedPointerUp, onPinnedPointerCancel, onPinnedLostPointerCapture,
  pinnedDropClassOf, draggedJourneyId, emptyTitle, emptyHint,
}: JourneyActivityListProps) {
  const current = listSort ? listJourneyActivity(journeys, listSort) : groupJourneyActivity(journeys, pinnedJourneyIds);
  // A pinned row at work ticks too: its state is its own, not its group's (CR366).
  const now = useSecondsClock(current.some((group) => group.rows.some((row) => activityGroupOf(row) === "working"
    || row.conversations?.some((line) => conversationActivityGroupOf(line) === "working"))));
  // CR289: choosing a row changes its state, and the list used to follow at once, so the row left the
  // click. The order the person saw is kept for a few seconds, renewed by every choice.
  const [heldLayout, setHeldLayout] = useState<ActivityLayout>();
  const releaseTimer = useRef<number | undefined>(undefined);
  useEffect(() => () => window.clearTimeout(releaseTimer.current), []);
  const groups = heldLayout ? holdActivityLayout(current, heldLayout) : current;
  const hold = () => {
    setHeldLayout((held) => held ?? layoutOfActivity(groups));
    window.clearTimeout(releaseTimer.current);
    releaseTimer.current = window.setTimeout(() => setHeldLayout(undefined), ACTIVITY_HOLD_MS);
  };
  if (groups.length === 0) {
    return (
      <div className="journey-activity" aria-label="Journey activity">
        <div className="journey-empty-state"><strong>{emptyTitle}</strong><small>{emptyHint}</small></div>
      </div>
    );
  }
  return (
    <div className="journey-activity" aria-label="Journey activity">
      {groups.map((group) => (
        <section key={group.id} className={`journey-activity-group is-${group.id}`} aria-label={`${group.label}, ${group.rows.length}`}>
          {/* CR366: the pinned block has no heading; each of its rows carries the mark. CR368: nor has the list. */}
          {group.id === "pinned" || group.id === "list" ? null : (
            <h3 className="journey-activity-heading"><span>{group.label}</span><span className="journey-activity-count">{group.rows.length}</span></h3>
          )}
          {group.rows.map((journey) => {
            const line = activityLine(journey);
            // A pinned row is drawn by its own state, as it would be in that state's group.
            const state = activityGroupOf(journey);
            const pinnedRow = group.id === "pinned";
            // The clock of work in a conversation is on that conversation's line.
            const when = state === "working"
              ? journey.inside ? undefined : activityElapsedLabel(journey.startedAt, now)
              : activityAgoLabel(journey.lastWorkedAt, relativeTimeNow);
            const selected = journey.id === selectedJourneyId;
            const conversationsUnavailable = conversationsUnavailableTitle?.(journey);
            const conversationsExpanded = !conversationsUnavailable && expandedConversationJourneyIds.has(journey.id);
            const hue = journey.persona ? personaHueOf?.(journey.id) : undefined;
            return (
              <Fragment key={journey.id}>
                <div
                  className={`journey-activity-row is-${state} accent-${accentOf(journey.id)} ${selected ? "selected" : ""} ${journey.pinned ? "is-pinned" : ""}${journey.inside ? " has-conversation-state" : ""}${conversationsExpanded ? " conversations-expanded" : ""}${pinnedRow ? ` ${pinnedDropClassOf?.(journey.id) ?? ""}${draggedJourneyId === journey.id ? " is-dragging" : ""}` : ""}${journey.persona ? " is-persona" : ""}`}
                  role="button"
                  tabIndex={0}
                  data-journey-id={journey.id}
                  style={hue === undefined ? undefined : { "--persona-hue": hue } as CSSProperties}
                  data-pinned-journey-id={pinnedRow ? journey.id : undefined}
                  data-activity-group={group.id}
                  aria-current={selected ? "true" : undefined}
                  aria-haspopup="menu"
                  aria-expanded={menuJourneyId === journey.id}
                  aria-label={[journey.name, pinnedRow ? group.label : undefined, activityGroupLabel(state), line, when].filter(Boolean).join(", ")}
                  title={[journey.name, line].filter(Boolean).join(" — ")}
                  {...(pinnedRow ? {
                    onPointerDown: (event: PointerEvent<HTMLElement>) => onPinnedPointerDown?.(event, journey.id),
                    onPointerMove: onPinnedPointerMove,
                    onPointerUp: onPinnedPointerUp,
                    onPointerCancel: onPinnedPointerCancel,
                    onLostPointerCapture: onPinnedLostPointerCapture,
                  } : {})}
                  onClick={() => { hold(); onSelect(journey, "pointer"); }}
                  onContextMenu={(event) => {
                    event.preventDefault(); event.stopPropagation();
                    onOpenMenu(journey.id, event.currentTarget, event.clientX, event.clientY);
                  }}
                  onKeyDown={(event) => {
                    if (event.key === "ContextMenu" || (event.shiftKey && event.key === "F10")) {
                      event.preventDefault(); event.stopPropagation();
                      const rect = event.currentTarget.getBoundingClientRect();
                      onOpenMenu(journey.id, event.currentTarget, rect.left + 24, rect.top + 24);
                    } else {
                      const intent = selectionIntentOf(event.key);
                      if (!intent) return;
                      event.preventDefault();
                      hold();
                      onSelect(journey, intent);
                    }
                  }}
                >
                  <span className="journey-activity-visual" aria-hidden="true">{renderVisual(journey.id)}</span>
                  <span className="journey-activity-name">
                    {journey.name}
                    {pinnedRow || (group.id === "list" && journey.pinned) ? <span className="journey-pinned-marker" aria-hidden="true">◆</span> : null}
                  </span>
                  {journey.waitingCount > 0 ? (
                    <span className="journey-activity-waiting" aria-hidden="true">{journey.waitingCount}</span>
                  ) : null}
                  {when ? <span className="journey-activity-when">{when}</span> : null}
                  <span className="journey-activity-status">{renderStatus(journey)}</span>
                  <button
                    className="journey-conversation-toggle"
                    type="button"
                    disabled={conversationsUnavailable !== undefined}
                    onClick={(event) => {
                      event.stopPropagation();
                      onToggleConversations(journey.id);
                    }}
                    onKeyDown={(event) => {
                      // The row handles Enter and Space itself; the disclosure must not also choose the Journey.
                      if (event.key === "Enter" || event.key === " ") event.stopPropagation();
                    }}
                    aria-label={`${conversationsExpanded ? "Collapse" : "Expand"} conversations for ${journey.name}`}
                    aria-expanded={conversationsExpanded}
                    title={conversationsUnavailable ?? `${conversationsExpanded ? "Collapse" : "Expand"} conversations`}
                  >
                    <span aria-hidden="true">{conversationsExpanded ? "⌃" : "⌄"}</span>
                  </button>
                  {line ? <span className="journey-activity-line">{line}</span> : null}
                  {/* CR341: the motion is where the work is: the bar is the Journey's only for its own work. */}
                  {state === "working" && !journey.inside ? <span className="journey-activity-progress" aria-hidden="true" /> : null}
                </div>
                {/* CR365: an open row lists every conversation, those in motion marked there, in place of CR301's lines. */}
                {conversationsExpanded ? renderConversations(journey.id) : journey.conversations?.map((conversation) => {
                  const lineGroup = conversationActivityGroupOf(conversation);
                  const said = conversationActivityLine(conversation);
                  const title = conversation.title ?? "A conversation";
                  const lineWhen = lineGroup === "working"
                    ? activityElapsedLabel(conversation.startedAt, now)
                    : activityAgoLabel(conversation.lastWorkedAt, relativeTimeNow);
                  const lineSelected = selected && conversation.threadId === selectedThreadId;
                  const choose = (intent: SelectionIntent) => { hold(); onSelectConversation(conversation, intent); };
                  return (
                    <div
                      key={conversation.threadId}
                      className={`journey-activity-conversation is-${lineGroup}${lineSelected ? " selected" : ""}`}
                      role="button"
                      tabIndex={0}
                      data-journey-id={journey.id}
                      data-thread-id={conversation.threadId}
                      aria-current={lineSelected ? "true" : undefined}
                      aria-label={[title, `in ${journey.name}`, said, lineWhen].filter(Boolean).join(", ")}
                      title={[title, said].filter(Boolean).join(": ")}
                      aria-haspopup="menu"
                      aria-expanded={menuThreadId === conversation.threadId}
                      onClick={() => choose("pointer")}
                      onContextMenu={(event) => {
                        event.preventDefault(); event.stopPropagation();
                        onOpenConversationMenu(conversation, event.currentTarget, event.clientX, event.clientY);
                      }}
                      onKeyDown={(event) => {
                        if (event.key === "ContextMenu" || (event.shiftKey && event.key === "F10")) {
                          event.preventDefault(); event.stopPropagation();
                          const rect = event.currentTarget.getBoundingClientRect();
                          onOpenConversationMenu(conversation, event.currentTarget, rect.left + 24, rect.top + 24);
                          return;
                        }
                        const intent = selectionIntentOf(event.key);
                        if (!intent) return;
                        event.preventDefault();
                        choose(intent);
                      }}
                    >
                      <span className="journey-activity-conversation-status">{renderConversationStatus(conversation)}</span>
                      <span className="journey-activity-conversation-title">{title}</span>
                      {lineWhen ? <span className="journey-activity-when">{lineWhen}</span> : null}
                      {said ? <span className="journey-activity-conversation-line">{said}</span> : null}
                      {lineGroup === "working" ? <span className="journey-activity-conversation-progress" aria-hidden="true" /> : null}
                    </div>
                  );
                })}
              </Fragment>
            );
          })}
        </section>
      ))}
    </div>
  );
});
