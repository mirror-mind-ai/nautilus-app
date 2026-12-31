import { StrictMode, useCallback, useEffect, useState } from "react";
import { createRoot } from "react-dom/client";
import { PairingScreen, type PairingForm } from "./PairingScreen";
import { SubjectListScreen, type SubjectListState } from "./SubjectListScreen";
import { submitPairing, suggestDeviceName } from "./pairing";
import { openingScreen, screenAfterLoadFailure, type PocketScreen } from "./pocketSession";
import { browserStorage, createTokenStore } from "./pocketToken";
import { loadSubjects } from "./subjectList";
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

function Subjects({ token, onUnpaired }: { token: string; onUnpaired: (screen: PocketScreen) => void }) {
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
  return <SubjectListScreen state={state} onRetry={refresh} />;
}

function Pocket() {
  const [token, setToken] = useState(() => tokens.read());
  const [screen, setScreen] = useState<PocketScreen>(() => openingScreen(token));
  const paired = useCallback((next: string) => {
    tokens.save(next);
    setToken(next);
    setScreen({ screen: "list" });
  }, []);
  const unpaired = useCallback((next: PocketScreen) => {
    tokens.forget();
    setToken(null);
    setScreen(next);
  }, []);
  return (
    <main className="pocket">
      <h1>Mirror Pocket</h1>
      {screen.screen === "list" && token ? (
        <Subjects token={token} onUnpaired={unpaired} />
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
