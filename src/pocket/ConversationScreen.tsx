import { useLayoutEffect, useRef } from "react";
import {
  attachmentLine,
  entryText,
  keepPlace,
  type ConversationEntry,
  type ConversationPage,
  type ConversationSubject,
} from "./conversation";

export type ConversationState =
  | { phase: "loading" }
  | { phase: "ready"; page: ConversationPage; loadingEarlier: boolean }
  | { phase: "failed"; message: string };

type Props = {
  subject: ConversationSubject;
  state: ConversationState;
  personaName: (personaId: string) => string;
  onBack: () => void;
  onLoadEarlier: () => void;
  onRetry: () => void;
};

function Entry({ entry, personaName }: { entry: ConversationEntry; personaName: (personaId: string) => string }) {
  return (
    <>
      {entry.chapter ? <li className="pocket-chapter">A chapter closed here</li> : null}
      <li className={`pocket-entry pocket-entry-${entry.role}`}>
        {entry.unfinished ? (
          <p className="pocket-entry-note">This turn did not finish.</p>
        ) : (
          <>
            {entry.persona ? <p className="pocket-entry-persona">◇ {personaName(entry.persona)}</p> : null}
            {entry.text.trim() ? <p className="pocket-entry-text">{entryText(entry)}</p> : null}
            {entry.attachments ? <p className="pocket-entry-note">{attachmentLine(entry.attachments)}</p> : null}
          </>
        )}
      </li>
    </>
  );
}

// The screen opens at the end, as a messaging app does, and keeps the reader's place when an earlier
// page arrives above.
function usePlaceInPage(state: ConversationState) {
  const firstId = state.phase === "ready" ? state.page.entries[0]?.id : undefined;
  const opened = useRef(false);
  const before = useRef<{ firstId?: string; height: number; top: number }>({ height: 0, top: 0 });
  useLayoutEffect(() => {
    const page = document.scrollingElement;
    if (!page || state.phase !== "ready") return;
    if (!opened.current) {
      opened.current = true;
      page.scrollTop = page.scrollHeight;
    } else if (firstId !== before.current.firstId) {
      page.scrollTop = keepPlace(before.current, page.scrollHeight);
    }
    before.current = { firstId, height: page.scrollHeight, top: page.scrollTop };
  });
}

export function ConversationScreen({ subject, state, personaName, onBack, onLoadEarlier, onRetry }: Props) {
  usePlaceInPage(state);
  return (
    <section className="pocket-conversation">
      <header className="pocket-conversation-header">
        <button type="button" className="pocket-back" onClick={onBack}>Back</button>
        <h2>{subject.name}</h2>
      </header>
      {state.phase === "loading" ? <p className="pocket-status">Loading…</p> : null}
      {state.phase === "failed" ? (
        <div className="pocket-status" role="alert">
          <p>{state.message}</p>
          <button type="button" onClick={onRetry}>Try again</button>
        </div>
      ) : null}
      {state.phase === "ready" ? (
        <>
          {state.page.before ? (
            <button type="button" className="pocket-earlier" onClick={onLoadEarlier} disabled={state.loadingEarlier}>
              {state.loadingEarlier ? "Loading…" : "Load earlier messages"}
            </button>
          ) : null}
          {state.page.entries.length === 0 ? (
            <p className="pocket-empty">No messages yet.</p>
          ) : (
            <ol className="pocket-entries">
              {state.page.entries.map((entry) => (
                <Entry key={entry.id} entry={entry} personaName={personaName} />
              ))}
            </ol>
          )}
          {state.page.running ? <p className="pocket-running-note">A turn is running on the computer.</p> : null}
        </>
      ) : null}
    </section>
  );
}
