import { useState } from "react";
import {
  describeJourneyMemoryCounts,
  formatMemoryDate,
  memoryKindInfo,
  memoryKindOf,
  type JourneyMemory,
  type JourneyMemoryKind,
  type MemoryConversationTarget,
} from "../domain/journeyMemory";
import { boardColumns, groupByMonth, memoriesNewSince, memoryOverview, weeklyRhythm } from "../domain/journeyMemoryOverview";

export type JourneyMemoryPanelStatus = "loading" | "ready" | "failed";

type JourneyMemoryPanelProps = {
  journeyName: string;
  status: JourneyMemoryPanelStatus;
  memories: readonly JourneyMemory[];
  truncated?: boolean;
  error?: string;
  /** Where a memory's conversation can be opened, when the app knows the conversation. */
  conversationTargetOf: (memory: JourneyMemory) => MemoryConversationTarget | undefined;
  /** A persona's name for its id (CV-015.DS-003); the id itself when this is not given or the persona is unknown. */
  personaLabelOf?: (personaId: string) => string;
  onOpenConversation: (memory: JourneyMemory, target: MemoryConversationTarget) => void;
  onReload: () => void;
  /** CR402: when the person last had this view open for the Journey; what came after is marked. */
  previousVisitAt?: string;
  /** CV-015.DS-005.US-3: a persona's Memory names its subject and its empty state in its own words. */
  lede?: string;
  emptyText?: string;
  /** CV-015.DS-005.US-3: tags a memory carries beside its date (its Journey, where it was learned). */
  tagsOf?: (memory: JourneyMemory) => readonly string[];
  /** Explicit only in tests, where nothing can be clicked: the state a person would have reached. */
  initial?: { focusKind?: JourneyMemoryKind; selectedId?: string; onlyNew?: boolean };
  /** Explicit only in tests; production follows the reader's own locale. */
  locale?: string;
};

/**
 * What Mirror kept from this Journey, seen as a whole before it is read one by one (CR402): a band
 * of what is kept, by kind and by week, a board of titles by kind, and the text of one memory
 * beside it. Mirror already extracts these from the Journey's Conversations and hands them to the
 * agent; this is the place the person sees them. It reads and leads to the conversation of origin;
 * it changes nothing (a memory that no longer holds is a matter for Mirror, not for this view).
 */
export function JourneyMemoryPanel({
  journeyName, status, memories, truncated = false, error, conversationTargetOf, personaLabelOf, onOpenConversation, onReload, previousVisitAt, initial, locale,
  lede, emptyText, tagsOf,
}: JourneyMemoryPanelProps) {
  const [focusKind, setFocusKind] = useState<JourneyMemoryKind | undefined>(initial?.focusKind);
  const [selectedId, setSelectedId] = useState<string | undefined>(initial?.selectedId);
  const [onlyNew, setOnlyNew] = useState(initial?.onlyNew === true);
  const overview = memoryOverview(memories);
  const rhythm = weeklyRhythm(memories);
  const fresh = memoriesNewSince(memories, previousVisitAt);
  const shown = onlyNew && fresh.size > 0 ? memories.filter((memory) => fresh.has(memory.id)) : memories;
  const columns = boardColumns(shown);
  const focused = focusKind ? columns.find((column) => column.kind === focusKind) : undefined;
  const selected = selectedId ? memories.find((memory) => memory.id === selectedId) : undefined;
  const select = (memory: JourneyMemory) => setSelectedId((current) => (current === memory.id ? undefined : memory.id));
  return (
    // CR394: a view beside the Field and the Canvas, drawn as they are: no card, no title of its own
    // (the tab says where the person is), the facts of the moment in a quiet line with the reload.
    <div className="journey-memory" aria-label={`Memory of ${journeyName}`}>
      {lede ? <p className="journey-memory-lede">{lede}</p> : null}
      <header className="journey-memory-header">
        <p className="journey-memory-subject">
          {status === "loading" ? "Reading what Mirror kept…" : status === "failed" ? "Could not be read" : subjectLine(overview.total, overview.since, locale)}
        </p>
        <button
          type="button"
          className="journey-memory-reload"
          onClick={onReload}
          disabled={status === "loading"}
          aria-label="Reload the memory"
          title="Reload the memory"
        >
          <span aria-hidden="true">↻</span>
        </button>
      </header>
      {truncated ? <p className="journey-memory-note">The newest are shown; the counts above include the rest.</p> : null}
      {status === "failed" ? (
        <div className="journey-memory-notice" role="alert">
          <p>{error ?? "Mirror did not answer."}</p>
          <button type="button" className="secondary-button" onClick={onReload}>Try again</button>
        </div>
      ) : null}
      {status === "ready" && overview.total === 0 ? (
        <p className="journey-memory-empty">
          {emptyText ?? (
            <>
              Mirror has kept nothing from this Journey yet. It learns from Conversations after they rest.
              {" "}These are the memories Mirror hands to the agent when a turn in this Journey calls for them.
            </>
          )}
        </p>
      ) : null}
      {overview.total > 0 ? (
        <section className="journey-memory-band" aria-label={describeJourneyMemoryCounts(memories)}>
          <div className="journey-memory-bar" role="group" aria-label="Kinds kept; choose one to see it in full">
            {overview.kinds.map((kind) => (
              <button
                key={kind.kind}
                type="button"
                className={`journey-memory-segment is-${kind.kind}${focusKind === kind.kind ? " is-focused" : ""}`}
                style={{ flexGrow: kind.count }}
                aria-pressed={focusKind === kind.kind}
                onClick={() => setFocusKind((current) => (current === kind.kind ? undefined : kind.kind))}
              >
                <span>{kind.label}</span>
                <strong>{kind.count}</strong>
              </button>
            ))}
          </div>
          {rhythm.length > 0 ? (
            <ol className="journey-memory-rhythm" aria-label="Memories by week">
              {rhythm.map((week) => {
                const peak = Math.max(...rhythm.map((item) => item.total));
                return (
                  <li key={week.start} className={`journey-memory-week${week.latest ? " is-latest" : ""}`} title={`Week of ${week.start}: ${week.total}`}>
                    {overview.kinds.map((kind) => (week.counts[kind.kind]
                      ? <span key={kind.kind} className={`is-${kind.kind}`} style={{ height: `${(week.counts[kind.kind]! / peak) * 100}%` }} />
                      : null))}
                  </li>
                );
              })}
            </ol>
          ) : null}
          {fresh.size > 0 ? (
            <p className="journey-memory-news">
              {fresh.size} new since your last visit
              <button type="button" className="journey-memory-link" aria-pressed={onlyNew} onClick={() => setOnlyNew((current) => !current)}>
                {onlyNew ? "Show all" : "Only the new"}
              </button>
            </p>
          ) : null}
        </section>
      ) : null}
      {overview.total > 0 ? (
        <div className={`journey-memory-layout${selected ? " has-detail" : ""}`}>
          <div className="journey-memory-board">
            {focused ? (
              <section className={`journey-memory-column is-${focused.kind} is-focused`} aria-label={`${focused.label}, ${focused.total}`}>
                <button type="button" className="journey-memory-link" onClick={() => setFocusKind(undefined)}>← Back to all kinds</button>
                <h3 className="journey-memory-colhead"><span>{focused.label}</span><small>{focused.hint}</small></h3>
                {groupByMonth(shown.filter((memory) => memoryKindOf(memory.memoryType) === focused.kind), locale).map((month) => (
                  <div key={month.key} className="journey-memory-month">
                    <h4>{month.label}</h4>
                    <ul>
                      {month.memories.map((memory) => (
                        <TitleRow key={memory.id} memory={memory} fresh={fresh.has(memory.id)} selected={memory.id === selectedId} onSelect={select} />
                      ))}
                    </ul>
                  </div>
                ))}
              </section>
            ) : columns.map((column) => (
              <section key={column.kind} className={`journey-memory-column is-${column.kind}`} aria-label={`${column.label}, ${column.total}`}>
                <h3 className="journey-memory-colhead"><span>{column.label}</span><small>{column.hint}</small></h3>
                <ul>
                  {column.shown.map((memory) => (
                    <TitleRow key={memory.id} memory={memory} fresh={fresh.has(memory.id)} selected={memory.id === selectedId} onSelect={select} />
                  ))}
                </ul>
                {column.more > 0 ? (
                  <button type="button" className="journey-memory-link" onClick={() => setFocusKind(column.kind)}>+{column.more} more</button>
                ) : null}
              </section>
            ))}
          </div>
          {selected ? (
            <MemoryDetail
              memory={selected}
              target={conversationTargetOf(selected)}
              personaLabel={selected.persona && !tagsOf ? (personaLabelOf?.(selected.persona) ?? selected.persona) : undefined}
              tags={tagsOf?.(selected) ?? []}
              onOpenConversation={onOpenConversation}
              onClose={() => setSelectedId(undefined)}
              locale={locale}
            />
          ) : null}
        </div>
      ) : null}
    </div>
  );
}

function subjectLine(total: number, since: string | undefined, locale?: string): string {
  if (total === 0) return "Nothing kept yet";
  return since ? `${total} kept · since ${formatMemoryDate(since, locale)}` : `${total} kept`;
}

function TitleRow({ memory, fresh, selected, onSelect }: {
  memory: JourneyMemory;
  fresh: boolean;
  selected: boolean;
  onSelect: (memory: JourneyMemory) => void;
}) {
  return (
    <li>
      <button
        type="button"
        className={`journey-memory-title${fresh ? " is-new" : ""}`}
        aria-pressed={selected}
        data-memory-id={memory.id}
        onClick={() => onSelect(memory)}
      >
        {memory.title}
      </button>
    </li>
  );
}

function MemoryDetail({ memory, target, personaLabel, tags, onOpenConversation, onClose, locale }: {
  memory: JourneyMemory;
  personaLabel?: string;
  tags: readonly string[];
  target: MemoryConversationTarget | undefined;
  onOpenConversation: (memory: JourneyMemory, target: MemoryConversationTarget) => void;
  onClose: () => void;
  locale?: string;
}) {
  const kind = memoryKindOf(memory.memoryType);
  return (
    <aside className="journey-memory-detail" aria-label={`Memory: ${memory.title}`}>
      <button type="button" className="journey-memory-detail-close" onClick={onClose} aria-label="Close the detail" title="Close the detail">×</button>
      <p className="journey-memory-detail-kind">{kind === "other" ? memory.memoryType : memoryKindInfo(kind).label}</p>
      <h4>{memory.title}</h4>
      <p className="journey-memory-content">{memory.content}</p>
      <div className="journey-memory-meta">
        <span>{formatMemoryDate(memory.createdAt, locale)}</span>
        {memory.persona && personaLabel ? <span className="journey-memory-tag">{personaLabel}</span> : null}
        {tags.map((tag) => <span key={tag} className="journey-memory-tag">{tag}</span>)}
        {target ? (
          <button type="button" className="journey-memory-link" onClick={() => onOpenConversation(memory, target)}>Open the conversation</button>
        ) : null}
      </div>
    </aside>
  );
}
