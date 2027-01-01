import { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";
import {
  atEnd,
  attachmentLine,
  entryText,
  keepPlace,
  placeAfter,
  type ConversationEntry,
  type ConversationPage,
  type ConversationSubject,
} from "./conversation";
import { MESSAGE_TEXT_MAX_CHARS, pendingMessage, sentStateLine, type Composer } from "./sending";
import type { LiveTurn } from "./following";
import { STOPPED_LINE, withoutUnfinishedEnd, type StoppedTurn } from "./stopping";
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
  /** CV-021.DS-007: the running turn this device may stop; Stop takes the place of Send. */
  stoppable?: string | null;
  /** A stop was asked and its end has not arrived yet. */
  stopAsked?: boolean;
  /** What the last stop was answered, when it did not stop anything. */
  stopNote?: string | null;
  /** The text written until a turn was stopped. */
  stopped?: StoppedTurn | null;
  onStop?: () => void;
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

// One line of the page's text: how near the end a reader may be and still follow it.
function lineOf(page: Element): number {
  const line = parseFloat(getComputedStyle(page).lineHeight);
  return Number.isFinite(line) ? line : 22;
}

function placeOf(page: Element) {
  return { top: page.scrollTop, height: page.scrollHeight, viewport: page.clientHeight };
}

// The screen opens at the end, as a messaging app does, and keeps the reader's place when an earlier
// page arrives above. CV-021.DS-006: it follows the answer as it grows while the reader is at the end,
// and after a send; a reader who scrolled up stays where they are and is told there is new text below.
function usePlaceInPage(state: ConversationState, sentId: string | null) {
  const firstId = state.phase === "ready" ? state.page.entries[0]?.id : undefined;
  const opened = useRef(false);
  const following = useRef(true);
  const before = useRef<{ firstId?: string; height: number; top: number; sentId: string | null }>({ height: 0, top: 0, sentId: null });
  const [newBelow, setNewBelow] = useState(false);
  useEffect(() => {
    // Growing does not scroll, so the last scroll says whether the reader was at the end before it grew.
    const onScroll = () => {
      const page = document.scrollingElement;
      if (!page) return;
      following.current = atEnd(placeOf(page), lineOf(page));
      if (following.current) setNewBelow(false);
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);
  useLayoutEffect(() => {
    const page = document.scrollingElement;
    if (!page || state.phase !== "ready") return;
    const { move, newBelow: more } = placeAfter({
      opened: !opened.current,
      earlierAbove: opened.current && firstId !== before.current.firstId,
      sent: sentId !== null && sentId !== before.current.sentId,
      grewBelow: page.scrollHeight > before.current.height,
      atEnd: following.current,
    });
    opened.current = true;
    if (move === "end") {
      page.scrollTop = page.scrollHeight;
      following.current = true;
      setNewBelow(false);
    } else if (move === "keep") {
      page.scrollTop = keepPlace(before.current, page.scrollHeight);
    }
    if (more) setNewBelow(true);
    before.current = { firstId, height: page.scrollHeight, top: page.scrollTop, sentId };
  });
  const toEnd = useCallback(() => {
    const page = document.scrollingElement;
    if (!page) return;
    following.current = true;
    page.scrollTop = page.scrollHeight;
    setNewBelow(false);
  }, []);
  return { newBelow, toEnd };
}

/** CV-021.DS-006: text arrived below a reader who scrolled up; a tap goes to it and follows it again. */
export function NewTextBelow({ onShow }: { onShow: () => void }) {
  return (
    <button type="button" className="pocket-new-below" onClick={onShow}>
      New text below ↓
    </button>
  );
}

type ComposerProps = Pick<Props, "composer" | "onType" | "onSend" | "stoppable" | "stopAsked" | "stopNote" | "onStop"> & {
  newBelow: boolean;
  toEnd: () => void;
};

// CV-021.DS-005: what the phone sends. Enter makes a new line, as on a phone; Send sends.
// CV-021.DS-007: while a turn this device may stop runs, Stop takes the place of Send.
function ComposerForm({ composer, onType, onSend, newBelow, toEnd, stoppable, stopAsked, stopNote, onStop }: ComposerProps) {
  const canSend = composer.phase === "idle" && composer.text.trim().length > 0;
  return (
    <form className="pocket-composer" onSubmit={(event) => event.preventDefault()}>
      {newBelow ? <NewTextBelow onShow={toEnd} /> : null}
      {composer.error ? <p className="pocket-send-error" role="alert">{composer.error}</p> : null}
      {stopNote ? <p className="pocket-stop-note">{stopNote}</p> : null}
      <textarea
        aria-label="Message"
        className="pocket-message"
        rows={3}
        maxLength={MESSAGE_TEXT_MAX_CHARS}
        value={composer.text}
        readOnly={composer.phase !== "idle"}
        onChange={(event) => onType(event.target.value)}
      />
      {stoppable ? (
        <button type="button" className="pocket-stop" disabled={stopAsked} onClick={onStop}>
          {stopAsked ? "Stopping…" : "Stop"}
        </button>
      ) : (
        <button type="button" className="pocket-send" disabled={!canSend} onClick={onSend}>
          {composer.phase === "idle" ? "Send" : "Sending…"}
        </button>
      )}
    </form>
  );
}

export function ConversationScreen({
  subject, state, personaName, onBack, onLoadEarlier, onRetry, composer, onType, onSend, live = null,
  stoppable = null, stopAsked = false, stopNote = null, stopped = null, onStop = () => {},
}: Props) {
  // A message of this phone, from the press of Send: the screen goes to the end to follow its answer.
  const sentId = composer.phase === "idle" ? null : composer.clientMessageId;
  const { newBelow, toEnd } = usePlaceInPage(state, sentId);
  const pending = pendingMessage(composer);
  // Cleaned as the window and the Conversation clean an answer; nothing shows before the agent writes.
  // A stopped turn's text shows once, as stopped, and not also as the answer being written.
  const liveShown = live && live.runId !== stopped?.runId ? live : null;
  const liveText = liveShown?.text.trim() ? normalizePiResponse(liveShown.text).assistantMessage : "";
  const stoppedText = stopped?.text.trim() ? normalizePiResponse(stopped.text).assistantMessage : "";
  const entries = state.phase === "ready" ? withoutUnfinishedEnd(state.page.entries, stopped) : [];
  // The message's own state says a turn runs; the stream and the Conversation's mark say it for any other turn.
  const runningLine = composer.status?.state === "running"
    ? sentStateLine("running")
    : liveShown || (state.phase === "ready" && state.page.running) ? "A turn is running on the computer." : null;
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
          {entries.length === 0 && !pending && !liveText.trim() && !stopped ? (
            <p className="pocket-empty">No messages yet.</p>
          ) : (
            <ol className="pocket-entries">
              {entries.map((entry) => (
                <Entry key={entry.id} entry={entry} personaName={personaName} />
              ))}
              {pending ? (
                <li className="pocket-entry pocket-entry-user pocket-entry-pending">
                  <p className="pocket-entry-text">{pending.text}</p>
                  <p className="pocket-entry-note">{pending.line}</p>
                </li>
              ) : null}
              {stopped ? (
                <li className="pocket-entry pocket-entry-assistant pocket-entry-stopped">
                  {stoppedText.trim() ? <p className="pocket-entry-text">{stoppedText}</p> : null}
                  <p className="pocket-entry-note">{STOPPED_LINE}</p>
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
          <ComposerForm
            composer={composer}
            onType={onType}
            onSend={onSend}
            newBelow={newBelow}
            toEnd={toEnd}
            stoppable={stoppable}
            stopAsked={stopAsked}
            stopNote={stopNote}
            onStop={onStop}
          />
        </>
      ) : null}
    </section>
  );
}
