import { useLayoutEffect, useRef } from "react";
import {
  attachmentLine,
  entryText,
  keepPlace,
  type ConversationEntry,
  type ConversationPage,
  type ConversationSubject,
} from "./conversation";
import { MESSAGE_TEXT_MAX_CHARS, pendingMessage, sentStateLine, type Composer } from "./sending";
import type { LiveTurn } from "./following";
import { normalizePiResponse } from "../agent/piResponseNormalizer";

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
  composer: Composer;
  onType: (text: string) => void;
  onSend: () => void;
  /** CV-021.DS-006: the answer being written, while a turn runs. */
  live?: LiveTurn | null;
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

// CV-021.DS-005: what the phone sends. Enter makes a new line, as on a phone; Send sends.
function ComposerForm({ composer, onType, onSend }: Pick<Props, "composer" | "onType" | "onSend">) {
  const canSend = composer.phase === "idle" && composer.text.trim().length > 0;
  return (
    <form className="pocket-composer" onSubmit={(event) => event.preventDefault()}>
      {composer.error ? <p className="pocket-send-error" role="alert">{composer.error}</p> : null}
      <textarea
        aria-label="Message"
        className="pocket-message"
        rows={3}
        maxLength={MESSAGE_TEXT_MAX_CHARS}
        value={composer.text}
        readOnly={composer.phase !== "idle"}
        onChange={(event) => onType(event.target.value)}
      />
      <button type="button" className="pocket-send" disabled={!canSend} onClick={onSend}>
        {composer.phase === "idle" ? "Send" : "Sending…"}
      </button>
    </form>
  );
}

export function ConversationScreen({ subject, state, personaName, onBack, onLoadEarlier, onRetry, composer, onType, onSend, live = null }: Props) {
  usePlaceInPage(state);
  const pending = pendingMessage(composer);
  // Cleaned as the window and the Conversation clean an answer; nothing shows before the agent writes.
  const liveText = live?.text.trim() ? normalizePiResponse(live.text).assistantMessage : "";
  // The message's own state says a turn runs; the stream and the Conversation's mark say it for any other turn.
  const runningLine = composer.status?.state === "running"
    ? sentStateLine("running")
    : live || (state.phase === "ready" && state.page.running) ? "A turn is running on the computer." : null;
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
          {state.page.entries.length === 0 && !pending && !liveText.trim() ? (
            <p className="pocket-empty">No messages yet.</p>
          ) : (
            <ol className="pocket-entries">
              {state.page.entries.map((entry) => (
                <Entry key={entry.id} entry={entry} personaName={personaName} />
              ))}
              {pending ? (
                <li className="pocket-entry pocket-entry-user pocket-entry-pending">
                  <p className="pocket-entry-text">{pending.text}</p>
                  <p className="pocket-entry-note">{pending.line}</p>
                </li>
              ) : null}
              {liveText.trim() ? (
                <li className="pocket-entry pocket-entry-assistant pocket-entry-live" aria-live="polite">
                  <p className="pocket-entry-text">{liveText}</p>
                </li>
              ) : null}
            </ol>
          )}
          {runningLine ? <p className="pocket-running-note">{runningLine}</p> : null}
          <ComposerForm composer={composer} onType={onType} onSend={onSend} />
        </>
      ) : null}
    </section>
  );
}
