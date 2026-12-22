/**
 * CV-015.DS-004, D10 as the Navigator corrected it: a persona's Memory stands where a Journey's does, ready for what
 * Mirror learns with the persona in any Journey, and says it is coming soon until that is read.
 */
export function PersonaMemoryView({ personaName }: { personaName: string }) {
  return (
    <section id="operational-memory-panel" className="persona-view-surface" role="tabpanel" aria-label={`${personaName} Memory`}>
      <div className="persona-view-column">
        <div className="persona-view-empty">
          <h2>Coming soon</h2>
          <p>What Mirror learns with {personaName}, in any Journey, will be here.</p>
        </div>
      </div>
    </section>
  );
}
