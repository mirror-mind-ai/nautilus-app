import { CARRY_WORDS, type CarryDestination } from "../domain/personaCarry";

export type CarryJourneyOption = { id: string; name: string };

/**
 * CV-015.DS-005.US-2: Carry to a Journey (D5). The Journeys with the sidebar's search, then Into once one is
 * chosen, and the title only for a new conversation. It decides nothing itself: the app checks the source, makes
 * the conversation or writes the waiting message, and opens the Journey there.
 */
export function CarryToJourneyDialog({
  journeys, query, onQuery, selectedJourneyId, onSelectJourney, destinations, destinationsStatus, selectedDestination,
  onSelectDestination, title, onTitle, error, blocked = false, busy, onCarry, onCancel,
}: {
  journeys: readonly CarryJourneyOption[];
  query: string;
  onQuery: (query: string) => void;
  selectedJourneyId: string | undefined;
  onSelectJourney: (journeyId: string) => void;
  destinations: readonly CarryDestination[];
  destinationsStatus: "idle" | "loading" | "ready" | "failed";
  /** The index of the chosen destination in `destinations`. */
  selectedDestination: number;
  onSelectDestination: (index: number) => void;
  title: string;
  onTitle: (title: string) => void;
  error?: string;
  /** Nothing to carry yet: the dialog says so and carries nothing. */
  blocked?: boolean;
  busy: boolean;
  onCarry: () => void;
  onCancel: () => void;
}) {
  const needle = query.trim().toLocaleLowerCase();
  const shown = needle ? journeys.filter((journey) => journey.name.toLocaleLowerCase().includes(needle) || journey.id.includes(needle)) : journeys;
  const destination = destinations[selectedDestination];
  const ready = !blocked && Boolean(selectedJourneyId) && destinationsStatus === "ready" && destination !== undefined
    && (destination.into !== "new" || title.trim().length > 0);
  return (
    <div className="settings-backdrop" role="presentation">
      <form
        className="settings-window journey-admin-dialog carry-dialog"
        role="dialog"
        aria-modal="true"
        aria-label={CARRY_WORDS.title}
        onSubmit={(event) => { event.preventDefault(); if (ready && !busy) onCarry(); }}
      >
        <div className="settings-header">
          <div><h2>{CARRY_WORDS.title}</h2></div>
          <button type="button" onClick={onCancel} disabled={busy} aria-label="Close">×</button>
        </div>
        <p className="carry-dialog-lede">{CARRY_WORDS.lede}</p>
        <input
          className="carry-dialog-search"
          type="search"
          value={query}
          placeholder={CARRY_WORDS.search}
          aria-label={CARRY_WORDS.search}
          onChange={(event) => onQuery(event.target.value)}
        />
        <div className="carry-dialog-list" role="listbox" aria-label="Journeys">
          {shown.map((journey) => (
            <button
              key={journey.id}
              type="button"
              role="option"
              className={`carry-dialog-option${journey.id === selectedJourneyId ? " is-selected" : ""}`}
              aria-selected={journey.id === selectedJourneyId}
              onClick={() => onSelectJourney(journey.id)}
            >
              <span aria-hidden="true">◆</span>{journey.name}
            </button>
          ))}
          {shown.length === 0 ? <p className="carry-dialog-empty">No Journey matches “{query.trim()}”.</p> : null}
        </div>
        {selectedJourneyId ? (
          <>
            <p className="carry-dialog-label">{CARRY_WORDS.into}</p>
            {destinationsStatus === "loading" ? <p className="carry-dialog-empty" role="status">Reading the Journey's conversations…</p> : null}
            {destinationsStatus === "ready" ? (
              <div className="carry-dialog-list" role="listbox" aria-label={CARRY_WORDS.into}>
                {destinations.map((item, index) => (
                  <button
                    key={`${item.into}-${item.conversationId ?? "root"}`}
                    type="button"
                    role="option"
                    className={`carry-dialog-option${index === selectedDestination ? " is-selected" : ""}`}
                    aria-selected={index === selectedDestination}
                    onClick={() => onSelectDestination(index)}
                  >
                    {item.label}
                  </button>
                ))}
              </div>
            ) : null}
            {destination?.into === "new" ? (
              <label className="carry-dialog-label">
                {CARRY_WORDS.titleField}
                <input type="text" value={title} maxLength={160} onChange={(event) => onTitle(event.target.value)} />
              </label>
            ) : null}
          </>
        ) : null}
        {error ? <p className="settings-error" role="alert">{error}</p> : null}
        <div className="settings-actions">
          <button type="button" onClick={onCancel} disabled={busy}>Cancel</button>
          <button type="submit" disabled={!ready || busy}>{busy ? "Carrying…" : "Carry"}</button>
        </div>
      </form>
    </div>
  );
}
