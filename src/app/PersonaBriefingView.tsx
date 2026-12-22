import type { BriefingReadStatus } from "../domain/journeyBriefing";
import { BriefingDocument, type BriefingSetUpAgain } from "./JourneyBriefingPanel";

/**
 * CV-015.DS-004.US-3: a persona's briefing as a view of its own, drawn by the Journey's briefing document, read only.
 * The agent writes it at the desk; the Journey's checks (Status, Stage, language) are a Journey's and are not drawn.
 */
export function PersonaBriefingView({
  personaName,
  briefing,
  status,
  error,
  setUpAgain,
  onReload,
}: {
  personaName: string;
  briefing: string;
  status: BriefingReadStatus;
  error?: string;
  setUpAgain: BriefingSetUpAgain;
  onReload: () => void;
}) {
  return (
    <section id="operational-briefing-panel" className="journey-briefing-surface" role="tabpanel" aria-label={`${personaName} Briefing`}>
      <div className="journey-briefing-view">
        <header className="journey-briefing-header">
          <p className="journey-briefing-subject">Kept by Mirror for {personaName}, written by the agent at its desk</p>
          <button
            type="button"
            className="journey-memory-reload"
            onClick={onReload}
            disabled={status === "loading"}
            aria-label="Reload the briefing"
            title="Reload the briefing"
          >
            <span aria-hidden="true">↻</span>
          </button>
        </header>
        <BriefingDocument
          briefing={briefing}
          status={status}
          {...(error ? { error } : {})}
          setUpAgain={{ ...setUpAgain, subject: "desk" }}
          emptyText={`${personaName} records no briefing text yet. It is written when the desk is set up.`}
        />
      </div>
    </section>
  );
}
