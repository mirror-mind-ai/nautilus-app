/**
 * CV-015.DS-004.US-2: a persona's Desk is the Field's own browser rooted at its desk; this is what the position
 * says instead while there is no desk, or the recorded one is gone. Both lead to the setup Conversation offers.
 */
export function PersonaDeskAbsent({
  personaName,
  desk,
  onSetUp,
  view = "Desk",
}: {
  personaName: string;
  /** CV-015.DS-004.US-3: the Briefing says the same while there is no desk to set it up from. */
  view?: "Desk" | "Briefing";
  desk: { state: "none" } | { state: "gone"; desk: string };
  onSetUp: () => void;
}) {
  return (
    <section id={view === "Desk" ? "operational-artifacts-panel" : "operational-briefing-panel"} className="persona-view-surface" role="tabpanel" aria-label={`${personaName} ${view}`}>
      <div className="persona-view-column">
        {desk.state === "none" ? (
          <div className="persona-view-empty">
            <h2>{personaName} has no desk yet</h2>
            <p>Its desk is a folder of its own, where it keeps its journal, its agreements and its work.</p>
            <button type="button" className="primary-button" onClick={onSetUp}>Start and set up</button>
          </div>
        ) : (
          <div className="persona-view-empty">
            <h2>{personaName}'s desk is gone</h2>
            <p>It was at {desk.desk}. Set the desk up again to work at it.</p>
            <button type="button" className="primary-button" onClick={onSetUp}>Set up desk again</button>
          </div>
        )}
      </div>
    </section>
  );
}
