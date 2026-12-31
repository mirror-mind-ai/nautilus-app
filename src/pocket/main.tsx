import { StrictMode, useCallback, useEffect, useState } from "react";
import { createRoot } from "react-dom/client";
import { SubjectListScreen, type SubjectListState } from "./SubjectListScreen";
import { loadSubjects } from "./subjectList";
import "./pocket.css";

function Pocket() {
  const [state, setState] = useState<SubjectListState>({ phase: "loading" });
  const refresh = useCallback(() => {
    loadSubjects()
      .then((list) => setState({ phase: "ready", list }))
      .catch((error: unknown) =>
        setState({ phase: "failed", message: error instanceof Error ? error.message : String(error) }),
      );
  }, []);
  useEffect(() => {
    refresh();
    // A phone brought back to the page shows the list as it is now, running marks included.
    const onVisible = () => document.visibilityState === "visible" && refresh();
    document.addEventListener("visibilitychange", onVisible);
    return () => document.removeEventListener("visibilitychange", onVisible);
  }, [refresh]);
  return (
    <main className="pocket">
      <h1>Mirror Pocket</h1>
      <SubjectListScreen state={state} onRetry={refresh} />
    </main>
  );
}

createRoot(document.getElementById("pocket")!).render(
  <StrictMode>
    <Pocket />
  </StrictMode>,
);
