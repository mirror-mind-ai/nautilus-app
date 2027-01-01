import { StrictMode, useCallback, useEffect, useMemo, useRef, useState } from "react";
import { createRoot } from "react-dom/client";
import { ConversationScreen, type ConversationState } from "./ConversationScreen";
import { PairingScreen, type PairingForm } from "./PairingScreen";
import { SubjectListScreen, type SubjectListState } from "./SubjectListScreen";
import { submitPairing, suggestDeviceName } from "./pairing";
import { openingScreen, screenAfterLoadFailure, type PocketScreen } from "./pocketSession";
import { browserStorage, createTokenStore } from "./pocketToken";
import { StaleCursorError, loadConversationPage, withEarlierPage, type ConversationSubject } from "./conversation";
import { UnpairedError, loadSubjects, type SubjectList } from "./subjectList";
import { endsTurn, followSubject, liveTurnAfter, type FollowEvent, type LiveTurn } from "./following";
import {
  FOLLOW_INTERVAL_MS,
  composerAfterAnswer,
  composerAfterFailure,
  composerSending,
  composerTyped,
  emptyComposer,
  newClientMessageId,
  readMessageStatus,
  sendMessage,
  type Composer,
  type MessageStatus,
  type SentState,
} from "./sending";
import { TURN_ENDED_LINE, stopOffer, stopTurn, stoppedAfter, type StoppedTurn } from "./stopping";
import type { Section } from "./home";
import { createPictureStore, picturePath, picturesOf, type PictureOwner } from "./pictures";
import "./pocket.css";

const tokens = createTokenStore(browserStorage());
// CV-021.DS-008: the pictures fetched while the page lives, each kept by the tag the list carries.
const pictures = createPictureStore();

type PictureOf = (owner: PictureOwner) => string | undefined;

/** The list's pictures: those already fetched at once, the others as they arrive. */
function usePictures(token: string, list: SubjectList | null): PictureOf {
  const [, setArrived] = useState(0);
  const tags = useMemo(() => new Map(list ? picturesOf(list).map(({ owner, tag }) => [picturePath(owner), tag]) : []), [list]);
  useEffect(() => {
    if (!list) return;
    let shown = true;
    for (const { owner, tag } of picturesOf(list)) {
      if (pictures.shown(owner, tag)) continue;
      void pictures.load(token, owner, tag).then((url) => {
        if (shown && url) setArrived((count) => count + 1);
      });
    }
    return () => {
      shown = false;
    };
  }, [token, list]);
  return (owner) => {
    const tag = tags.get(picturePath(owner));
    return tag ? pictures.shown(owner, tag) : undefined;
  };
}

function Pairing({ notice, onPaired }: { notice: string | null; onPaired: (token: string) => void }) {
  const [form, setForm] = useState<PairingForm>(() => ({
    code: "",
    deviceName: suggestDeviceName(navigator.userAgent),
    busy: false,
    error: null,
    notice,
  }));
  const submit = () => {
    if (form.busy) return;
    setForm((current) => ({ ...current, busy: true, error: null }));
    void submitPairing(form).then((result) => {
      if (result.ok) onPaired(result.token);
      else setForm((current) => ({ ...current, busy: false, error: result.message }));
    });
  };
  return <PairingScreen form={form} onChange={(change) => setForm((current) => ({ ...current, ...change }))} onSubmit={submit} />;
}

type PersonaNames = Record<string, string>;

function personaNamesOf(list: SubjectList | null): PersonaNames {
  return Object.fromEntries((list?.personas ?? []).map((persona) => [persona.id, persona.name]));
}

type Home = { section: Section; query: string; onSection: (section: Section) => void; onQuery: (query: string) => void };

function Subjects({ token, home, onUnpaired, onOpen }: {
  token: string;
  home: Home;
  onUnpaired: (screen: PocketScreen) => void;
  onOpen: (subject: ConversationSubject, list: SubjectList | null) => void;
}) {
  const [state, setState] = useState<SubjectListState>({ phase: "loading" });
  const refresh = useCallback(() => {
    loadSubjects(token)
      .then((list) => setState({ phase: "ready", list }))
      .catch((error: unknown) => {
        const next = screenAfterLoadFailure(error);
        if (next.screen === "pairing") onUnpaired(next);
        else setState({ phase: "failed", message: error instanceof Error ? error.message : String(error) });
      });
  }, [token, onUnpaired]);
  useEffect(() => {
    refresh();
    // A phone brought back to the page shows the list as it is now, running marks included.
    const onVisible = () => document.visibilityState === "visible" && refresh();
    document.addEventListener("visibilitychange", onVisible);
    return () => document.removeEventListener("visibilitychange", onVisible);
  }, [refresh]);
  const list = state.phase === "ready" ? state.list : null;
  const picture = usePictures(token, list);
  return (
    <SubjectListScreen
      state={state}
      section={home.section}
      query={home.query}
      now={new Date()}
      picture={picture}
      onSection={home.onSection}
      onQuery={home.onQuery}
      onRetry={refresh}
      onOpen={(subject) => onOpen(subject, list)}
    />
  );
}

function Conversation({ token, subject, list, onBack, onUnpaired }: {
  token: string;
  subject: ConversationSubject;
  list: SubjectList | null;
  onBack: () => void;
  onUnpaired: (screen: PocketScreen) => void;
}) {
  const personaNames = useMemo(() => personaNamesOf(list), [list]);
  // CV-021.DS-008: the chat's pictures, from the list it was opened from.
  const picture = usePictures(token, list);
  const own = (subject.kind === "journey" ? list?.journeys : list?.personas)?.find((candidate) => candidate.id === subject.id);
  const [state, setState] = useState<ConversationState>({ phase: "loading" });
  // Each reading from the end opens the screen anew, at the end.
  const [reading, setReading] = useState(0);
  const failed = useCallback((error: unknown) => {
    const next = screenAfterLoadFailure(error);
    if (next.screen === "pairing") onUnpaired(next);
    else setState({ phase: "failed", message: error instanceof Error ? error.message : String(error) });
  }, [onUnpaired]);
  const readEnd = useCallback(() => loadConversationPage(token, subject, null)
    .then((page) => {
      setState({ phase: "ready", page, loadingEarlier: false });
      setReading((count) => count + 1);
    })
    .catch(failed), [token, subject, failed]);
  const loadEarlier = () => {
    if (state.phase !== "ready" || !state.page.before || state.loadingEarlier) return;
    const shown = state.page;
    setState({ phase: "ready", page: shown, loadingEarlier: true });
    loadConversationPage(token, subject, shown.before)
      .then((earlier) => setState({ phase: "ready", page: withEarlierPage(shown, earlier), loadingEarlier: false }))
      .catch((error: unknown) => (error instanceof StaleCursorError ? readEnd() : failed(error)));
  };
  useEffect(() => {
    readEnd();
    // A phone brought back to the page reads the end again, so a turn that settled meanwhile is there.
    const onVisible = () => document.visibilityState === "visible" && readEnd();
    document.addEventListener("visibilitychange", onVisible);
    return () => document.removeEventListener("visibilitychange", onVisible);
  }, [readEnd]);

  // CV-021.DS-006: the subject's turns as they happen, sent from this phone or started in the window.
  // What the stream says now; the screen may still show an ended turn's text until the answer is read.
  const [live, setLive] = useState<LiveTurn | null>(null);
  const liveNow = useRef<LiveTurn | null>(null);
  const readForRun = useRef<string | null>(null);
  // CV-021.DS-007: the turn running now, at once (the live text may outlast it), and a stopped turn's text.
  const [running, setRunning] = useState<string | null>(null);
  const [stopped, setStopped] = useState<StoppedTurn | null>(null);
  useEffect(() => {
    const follower = followSubject(token, subject, {
      onEvent: (event: FollowEvent) => {
        const before = liveNow.current;
        setStopped((current) => stoppedAfter(current, before, event));
        liveNow.current = liveTurnAfter(liveNow.current, event);
        setRunning(liveNow.current?.runId ?? null);
        if (endsTurn(event)) {
          // The live text stays until the Conversation holds the answer, so nothing blinks out.
          void readEnd().then(() => setLive(liveNow.current));
          return;
        }
        const next = liveNow.current;
        setLive(next);
        // Once the agent writes, the request is in the Conversation: read once, for a turn started in the window.
        if (next?.text && readForRun.current !== next.runId) {
          readForRun.current = next.runId;
          void readEnd();
        }
      },
      onUnpaired: () => failed(new UnpairedError()),
    });
    // iOS stops a fetch in the background; a phone brought back connects again from its last event.
    const onVisible = () => document.visibilityState === "visible" && follower.reconnect();
    document.addEventListener("visibilitychange", onVisible);
    return () => {
      follower.stop();
      document.removeEventListener("visibilitychange", onVisible);
    };
  }, [token, subject, readEnd, failed]);

  // CV-021.DS-005: what the phone sends, and what became of it.
  const [composer, setComposer] = useState<Composer>(emptyComposer);
  const lastState = useRef<SentState | null>(null);
  const answer = useCallback((status: MessageStatus) => {
    const previous = lastState.current;
    lastState.current = status.state === "settled" || status.state === "refused" ? null : status.state;
    setComposer((current) => composerAfterAnswer(current, status));
    // Once the turn starts the Conversation holds the message, and once it settles, the answer.
    if ((status.state === "running" && previous !== "running") || status.state === "settled") readEnd();
  }, [readEnd]);
  const send = () => {
    if (composer.phase !== "idle" || !composer.text.trim()) return;
    setStopped(null);
    setStop({ asked: null, note: null });
    const sending = composerSending(composer, newClientMessageId());
    setComposer(sending);
    sendMessage(token, subject, sending.clientMessageId ?? "", sending.text)
      .then(answer)
      .catch((error: unknown) => {
        if (error instanceof UnpairedError) failed(error);
        else setComposer((current) => composerAfterFailure(current, error instanceof Error ? error.message : String(error)));
      });
  };
  const followed = composer.phase === "following" ? composer.status?.messageId : undefined;
  useEffect(() => {
    if (!followed) return;
    const look = () => {
      readMessageStatus(token, subject, followed)
        .then(answer)
        // Anything else is asked again at the next look; the phone keeps saying what it last knew.
        .catch((error: unknown) => error instanceof UnpairedError && failed(error));
    };
    const timer = window.setInterval(look, FOLLOW_INTERVAL_MS);
    const onVisible = () => document.visibilityState === "visible" && look();
    document.addEventListener("visibilitychange", onVisible);
    return () => {
      window.clearInterval(timer);
      document.removeEventListener("visibilitychange", onVisible);
    };
  }, [followed, token, subject, answer, failed]);
  // CV-021.DS-007: Stop, for a device allowed to write, while a turn runs. The end comes on the stream.
  const [stop, setStop] = useState<{ asked: string | null; note: string | null }>({ asked: null, note: null });
  const stoppable = stopOffer(running, state.phase === "ready" ? state.page.permission : undefined);
  const stopRun = () => {
    if (!stoppable || stop.asked === stoppable) return;
    const runId = stoppable;
    setStop({ asked: runId, note: null });
    stopTurn(token, subject, runId)
      .then((answer) => {
        if (answer === "ended") {
          setStop({ asked: null, note: TURN_ENDED_LINE });
          void readEnd();
        }
      })
      .catch((error: unknown) => {
        if (error instanceof UnpairedError) failed(error);
        else setStop({ asked: null, note: error instanceof Error ? error.message : String(error) });
      });
  };
  return (
    <ConversationScreen
      key={reading}
      subject={subject}
      state={state}
      personaName={(id) => personaNames[id] ?? id}
      onBack={onBack}
      onLoadEarlier={loadEarlier}
      onRetry={() => {
        setState({ phase: "loading" });
        readEnd();
      }}
      composer={composer}
      onType={(text) => setComposer((current) => composerTyped(current, text))}
      onSend={send}
      live={live}
      stoppable={stoppable}
      stopAsked={stoppable !== null && stop.asked === stoppable}
      stopNote={stop.note}
      stopped={stopped}
      onStop={stopRun}
      looks={{
        now: new Date(),
        me: picture({ kind: "me" }),
        subjectPicture: picture({ kind: subject.kind, id: subject.id }),
        subjectIcon: own?.icon,
        personaPicture: (id) => picture({ kind: "persona", id }),
      }}
    />
  );
}

type Open = { subject: ConversationSubject; list: SubjectList | null } | null;

function Pocket() {
  const [token, setToken] = useState(() => tokens.read());
  const [screen, setScreen] = useState<PocketScreen>(() => openingScreen(token));
  const [open, setOpen] = useState<Open>(null);
  // CV-021.DS-008: the section and the search stay as they were when a Conversation is closed.
  const [section, setSection] = useState<Section>("activity");
  const [query, setQuery] = useState("");
  const paired = useCallback((next: string) => {
    tokens.save(next);
    setToken(next);
    setScreen({ screen: "list" });
  }, []);
  const unpaired = useCallback((next: PocketScreen) => {
    tokens.forget();
    setToken(null);
    setOpen(null);
    setScreen(next);
  }, []);
  return (
    <main className="pocket">
      {screen.screen === "list" && token && open ? (
        <Conversation
          key={`${open.subject.kind}/${open.subject.id}`}
          token={token}
          subject={open.subject}
          list={open.list}
          onBack={() => setOpen(null)}
          onUnpaired={unpaired}
        />
      ) : screen.screen === "list" && token ? (
        <Subjects
          token={token}
          home={{ section, query, onSection: setSection, onQuery: setQuery }}
          onUnpaired={unpaired}
          onOpen={(subject, list) => setOpen({ subject, list })}
        />
      ) : (
        <>
          <h1>Mirror Pocket</h1>
          <Pairing notice={screen.screen === "pairing" ? screen.notice : null} onPaired={paired} />
        </>
      )}
    </main>
  );
}

createRoot(document.getElementById("pocket")!).render(
  <StrictMode>
    <Pocket />
  </StrictMode>,
);
