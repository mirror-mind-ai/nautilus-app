import type { Subject, SubjectList } from "./subjectList";

export type SubjectListState =
  | { phase: "loading" }
  | { phase: "ready"; list: SubjectList }
  | { phase: "failed"; message: string };

function SubjectSection({ title, subjects, empty }: { title: string; subjects: Subject[]; empty: string }) {
  return (
    <section className="pocket-section">
      <h2>{title}</h2>
      {subjects.length === 0 ? (
        <p className="pocket-empty">{empty}</p>
      ) : (
        <ul className="pocket-subjects">
          {subjects.map((subject) => (
            <li key={subject.id} className="pocket-subject">
              <span className="pocket-subject-name">{subject.name}</span>
              {subject.running ? <span className="pocket-running">Running</span> : null}
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}

export function SubjectListScreen({ state, onRetry }: { state: SubjectListState; onRetry?: () => void }) {
  if (state.phase === "loading") {
    return <p className="pocket-status">Loading…</p>;
  }
  if (state.phase === "failed") {
    return (
      <div className="pocket-status" role="alert">
        <p>{state.message}</p>
        <button type="button" onClick={onRetry}>Try again</button>
      </div>
    );
  }
  return (
    <>
      <SubjectSection title="Journeys" subjects={state.list.journeys} empty="No Journeys in this Mirror." />
      <SubjectSection title="Personas" subjects={state.list.personas} empty="No personas in this Mirror." />
    </>
  );
}
