import { StrictMode, useCallback, useEffect, useState } from "react";
import { createRoot } from "react-dom/client";
import { ConversationScreen, type ConversationState } from "./ConversationScreen";
import { PairingScreen, type PairingForm } from "./PairingScreen";
import { SubjectListScreen, type SubjectListState } from "./SubjectListScreen";
import { submitPairing, suggestDeviceName } from "./pairing";
import { openingScreen, screenAfterLoadFailure, type PocketScreen } from "./pocketSession";
import { browserStorage, createTokenStore } from "./pocketToken";
import { StaleCursorError, loadConversationPage, withEarlierPage, type ConversationSubject } from "./conversation";
import { loadSubjects, type SubjectList } from "./subjectList";
import "./pocket.css";

const tokens = createTokenStore(browserStorage());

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

function personaNamesOf(list: SubjectList): PersonaNames {
  return Object.fromEntries(list.personas.map((persona) => [persona.id, persona.name]));
}

function Subjects({ token, onUnpaired, onOpen }: {
  token: string;
  onUnpaired: (screen: PocketScreen) => void;
  onOpen: (subject: ConversationSubject, personaNames: PersonaNames) => void;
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
  const open = (subject: ConversationSubject) => onOpen(subject, state.phase === "ready" ? personaNamesOf(state.list) : {});
  return <SubjectListScreen state={state} onRetry={refresh} onOpen={open} />;
}

function Conversation({ token, subject, personaNames, onBack, onUnpaired }: {
  token: string;
  subject: ConversationSubject;
  personaNames: PersonaNames;
  onBack: () => void;
  onUnpaired: (screen: PocketScreen) => void;
}) {
  const [state, setState] = useState<ConversationState>({ phase: "loading" });
  // Each reading from the end opens the screen anew, at the end.
  const [reading, setReading] = useState(0);
  const failed = useCallback((error: unknown) => {
    const next = screenAfterLoadFailure(error);
    if (next.screen === "pairing") onUnpaired(next);
    else setState({ phase: "failed", message: error instanceof Error ? error.message : String(error) });
  }, [onUnpaired]);
  const readEnd = useCallback(() => {
    loadConversationPage(token, subject, null)
      .then((page) => {
        setState({ phase: "ready", page, loadingEarlier: false });
        setReading((count) => count + 1);
      })
      .catch(failed);
  }, [token, subject, failed]);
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
    />
  );
}

type Open = { subject: ConversationSubject; personaNames: PersonaNames } | null;

function Pocket() {
  const [token, setToken] = useState(() => tokens.read());
  const [screen, setScreen] = useState<PocketScreen>(() => openingScreen(token));
  const [open, setOpen] = useState<Open>(null);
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
      <h1>Mirror Pocket</h1>
      {screen.screen === "list" && token && open ? (
        <Conversation
          key={`${open.subject.kind}/${open.subject.id}`}
          token={token}
          subject={open.subject}
          personaNames={open.personaNames}
          onBack={() => setOpen(null)}
          onUnpaired={unpaired}
        />
      ) : screen.screen === "list" && token ? (
        <Subjects token={token} onUnpaired={unpaired} onOpen={(subject, personaNames) => setOpen({ subject, personaNames })} />
      ) : (
        <Pairing notice={screen.screen === "pairing" ? screen.notice : null} onPaired={paired} />
      )}
    </main>
  );
}

createRoot(document.getElementById("pocket")!).render(
  <StrictMode>
    <Pocket />
  </StrictMode>,
);
