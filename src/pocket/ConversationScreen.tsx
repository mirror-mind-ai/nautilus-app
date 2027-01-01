import { useCallback, useEffect, useLayoutEffect, useRef, useState, type CSSProperties, type ReactNode } from "react";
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
import { Avatar } from "./Avatar";
import { answerOwner, bubbleTime, withDays } from "./chat";
import { WORKING, avatarMark, type AvatarOwner } from "./home";

/** CV-021.DS-008: the pictures the chat draws, fetched by the list it was opened from. */
export type ChatLooks = {
  /** The subject's own picture, and a Journey's system icon for when it has none. */
  subjectPicture?: string;
  subjectIcon?: string;
  /** The person's photo. */
  me?: string;
  personaPicture?: (personaId: string) => string | undefined;
  /** The phone's clock, for the days between messages. */
  now?: Date;
};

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
  looks?: ChatLooks;
};

/** The picture beside a message: the person's photo, or the picture of who answered. */
type Pictures = { me: () => ReactNode; agent: (persona?: string) => ReactNode };

function picturesFor(subject: ConversationSubject, personaName: (personaId: string) => string, looks: ChatLooks): Pictures {
  const pictureOf = (owner: AvatarOwner) => {
    if (owner.kind === "me") return looks.me;
    if (owner.kind === subject.kind && owner.id === subject.id) return looks.subjectPicture;
    return owner.kind === "persona" ? looks.personaPicture?.(owner.id) : undefined;
  };
  const avatar = (owner: AvatarOwner) => <Avatar owner={owner} src={pictureOf(owner)} className="pocket-entry-avatar" />;
  return {
    me: () => avatar({ kind: "me" }),
    agent: (persona) => avatar(answerOwner({ persona }, subject, personaName, looks.subjectIcon)),
  };
}

/** A message: its bubble, beside the picture of who wrote it. */
function Bubble({ role, picture, extra = "", live, children }: {
  role: "user" | "assistant";
  picture: ReactNode;
  extra?: string;
  live?: boolean;
  children: ReactNode;
}) {
  return (
    <li className={`pocket-entry pocket-entry-${role}${extra}`} aria-live={live ? "polite" : undefined}>
      {picture}
      <div className="pocket-bubble">{children}</div>
    </li>
  );
}

function Entry({ entry, personaName, pictures }: { entry: ConversationEntry; personaName: (personaId: string) => string; pictures: Pictures }) {
  const signature = entry.persona ? { "--avatar-hue": avatarMark({ kind: "persona", id: entry.persona, name: "" }).hue } as CSSProperties : undefined;
  return (
    <>
      {entry.chapter ? <li className="pocket-pill pocket-chapter">A chapter closed here</li> : null}
      {entry.unfinished ? (
        <li className="pocket-pill pocket-unfinished">This turn did not finish.</li>
      ) : (
        <Bubble role={entry.role} picture={entry.role === "user" ? pictures.me() : pictures.agent(entry.persona)}>
          {entry.persona ? <p className="pocket-entry-persona" style={signature}>◇ {personaName(entry.persona)}</p> : null}
          {entry.text.trim() ? <p className="pocket-entry-text">{entryText(entry)}</p> : null}
          {entry.attachments ? <p className="pocket-entry-note">{attachmentLine(entry.attachments)}</p> : null}
          <span className="pocket-bubble-time">{bubbleTime(entry.createdAt)}</span>
        </Bubble>
      )}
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
      <div className="pocket-composer-row">
        <textarea
          aria-label="Message"
          placeholder="Message"
          className="pocket-message"
          rows={1}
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
      </div>
    </form>
  );
}

export function ConversationScreen({
  subject, state, personaName, onBack, onLoadEarlier, onRetry, composer, onType, onSend, live = null,
  stoppable = null, stopAsked = false, stopNote = null, stopped = null, onStop = () => {}, looks = {},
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
  const pictures = picturesFor(subject, personaName, looks);
  const subjectOwner: AvatarOwner = subject.kind === "journey"
    ? { kind: "journey", id: subject.id, name: subject.name, icon: looks.subjectIcon }
    : { kind: "persona", id: subject.id, name: subject.name };
  return (
    <section className="pocket-conversation">
      <header className="pocket-conversation-header">
        <button type="button" className="pocket-back" onClick={onBack}>
          <span aria-hidden="true">‹</span>
          <span className="pocket-hidden">Back</span>
        </button>
        <Avatar owner={subjectOwner} src={looks.subjectPicture} className="pocket-header-avatar" />
        <div className="pocket-header-title">
          <h2>{subject.name}</h2>
          <p className={`pocket-header-status${runningLine ? " pocket-row-working" : ""}`}>
            {runningLine ? WORKING : subject.kind === "journey" ? "Journey" : "Persona"}
          </p>
        </div>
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
              {withDays(entries, looks.now ?? new Date()).map((item) => item.kind === "day" ? (
                <li key={item.key} className="pocket-pill pocket-day">{item.label}</li>
              ) : (
                <Entry key={item.entry.id} entry={item.entry} personaName={personaName} pictures={pictures} />
              ))}
              {pending ? (
                <Bubble role="user" picture={pictures.me()} extra=" pocket-entry-pending">
                  <p className="pocket-entry-text">{pending.text}</p>
                  <p className="pocket-entry-note">{pending.line}</p>
                </Bubble>
              ) : null}
              {stopped ? (
                <Bubble role="assistant" picture={pictures.agent()} extra=" pocket-entry-stopped">
                  {stoppedText.trim() ? <p className="pocket-entry-text">{stoppedText}</p> : null}
                  <p className="pocket-entry-note">{STOPPED_LINE}</p>
                </Bubble>
              ) : null}
              {liveText.trim() ? (
                <Bubble role="assistant" picture={pictures.agent()} extra=" pocket-entry-live" live>
                  <p className="pocket-entry-text">{liveText}</p>
                </Bubble>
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
