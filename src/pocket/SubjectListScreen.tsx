import type { ConversationSubject } from "./conversation";
import type { Subject, SubjectList } from "./subjectList";

export type SubjectListState =
  | { phase: "loading" }
  | { phase: "ready"; list: SubjectList }
  | { phase: "failed"; message: string };

type Open = (subject: ConversationSubject) => void;

function SubjectSection({ title, kind, subjects, empty, onOpen }: {
  title: string;
  kind: ConversationSubject["kind"];
  subjects: Subject[];
  empty: string;
  onOpen?: Open;
}) {
  return (
    <section className="pocket-section">
      <h2>{title}</h2>
      {subjects.length === 0 ? (
        <p className="pocket-empty">{empty}</p>
      ) : (
        <ul className="pocket-subjects">
          {subjects.map((subject) => (
            <li key={subject.id} className="pocket-subject">
              <button type="button" className="pocket-subject-open" onClick={() => onOpen?.({ kind, id: subject.id, name: subject.name })}>
                <span className="pocket-subject-name">{subject.name}</span>
                {subject.running ? <span className="pocket-running">Running</span> : null}
              </button>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}

export function SubjectListScreen({ state, onRetry, onOpen }: { state: SubjectListState; onRetry?: () => void; onOpen?: Open }) {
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
      <SubjectSection title="Journeys" kind="journey" subjects={state.list.journeys} empty="No Journeys in this Mirror." onOpen={onOpen} />
      <SubjectSection title="Personas" kind="persona" subjects={state.list.personas} empty="No personas in this Mirror." onOpen={onOpen} />
    </>
  );
}
