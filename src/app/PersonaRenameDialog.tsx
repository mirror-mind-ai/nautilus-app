import { useEffect, useState, type FormEvent } from "react";
import type { Persona } from "../domain/personaEditing";
import {
  PERSONA_RENAME_CHANGED,
  personaRenameDeskLine,
  personaRenameDraftProblem,
  personaRenameRefusal,
  personaRenameRequest,
  personaRenameSummary,
  type PersonaRenameDraft,
  type PersonaRenamePreview,
  type PersonaRenameRequest,
} from "../domain/personaRename";
import { finishPersonaRename, previewPersonaRename, readPersona, renamePersona } from "./personaStorage";

/** RS045 CR423: the new id and the name, prefilled from the persona. */
export function PersonaRenameFields({ draft, disabled, onDraft }: { draft: PersonaRenameDraft; disabled: boolean; onDraft: (draft: PersonaRenameDraft) => void }) {
  return (
    <>
      <label>New id<input
        value={draft.id}
        onChange={(event) => onDraft({ ...draft, id: event.target.value })}
        maxLength={80}
        spellCheck={false}
        disabled={disabled}
        autoFocus
      /></label>
      <label>Name<input value={draft.name} onChange={(event) => onDraft({ ...draft, name: event.target.value })} maxLength={160} disabled={disabled} /></label>
    </>
  );
}

type PersonaRenameListProps = {
  preview: PersonaRenamePreview;
  renameDesk: boolean;
  onRenameDesk: (rename: boolean) => void;
  nameOfJourney: (journeyId: string) => string;
  nameOfPersona: (personaId: string) => string;
};

/** RS045 CR423: what moves in Mirror, what follows it there, what moves here, the desk, and what stays. */
export function PersonaRenameList({ preview, renameDesk, onRenameDesk, nameOfJourney, nameOfPersona }: PersonaRenameListProps) {
  const refusal = personaRenameRefusal(preview);
  if (refusal) return <p className="settings-error" role="alert">{refusal}</p>;
  const summary = personaRenameSummary(preview, nameOfJourney, nameOfPersona);
  const deskLine = personaRenameDeskLine(preview.desk);
  return (
    <div className="journey-deletion-list">
      <p>Will move in Mirror. Mirror takes a backup first.</p>
      <ul aria-label="Will move in Mirror">
        {summary.mirror.map((line) => <li key={line}>{line}</li>)}
      </ul>
      {summary.follows.length > 0 ? (
        <>
          <p>Will name the new id:</p>
          <ul aria-label="Will name the new id">
            {summary.follows.map((line) => <li key={line}>{line}</li>)}
          </ul>
        </>
      ) : null}
      {summary.here.length > 0 ? (
        <>
          <p>Will move on this device:</p>
          <ul aria-label="Will move on this device">
            {summary.here.map((line) => <li key={line}>{line}</li>)}
          </ul>
        </>
      ) : null}
      {preview.desk.state === "rename" ? (
        <label className="journey-deletion-folder">
          <input type="checkbox" checked={renameDesk} onChange={(event) => onRenameDesk(event.target.checked)} />
          <span>Rename the desk folder to {preview.desk.to}</span>
        </label>
      ) : null}
      {deskLine ? <p>{deskLine}</p> : null}
      <p>Stays as it is:</p>
      <ul aria-label="Stays as it is">
        {summary.stays.map((line) => <li key={line}>{line}</li>)}
      </ul>
    </div>
  );
}

/**
 * RS045 CR423: the persona's form's Change id…. It reviews with the Core what the new id would move, changes it
 * behind the Core's backup, and reviews again when the persona changed in between. Once Mirror has changed the
 * id the window reads everything again; what Nautilus could not move is said, and tried again.
 */
export function PersonaRenameDialog({
  personaId,
  label,
  nameOfJourney,
  nameOfPersona,
  beforeRename,
  onClose,
  onRenamed,
}: {
  personaId: string;
  label: string;
  nameOfJourney: (journeyId: string) => string;
  nameOfPersona: (personaId: string) => string;
  /** What must be kept before the act: the drafts waiting to be written. */
  beforeRename?: () => Promise<void>;
  onClose: () => void;
  /** After Mirror changed the id; the window reads everything again. */
  onRenamed: () => void;
}) {
  const [persona, setPersona] = useState<Persona>();
  const [draft, setDraft] = useState<PersonaRenameDraft>({ id: personaId, name: "" });
  const [reviewed, setReviewed] = useState<PersonaRenameRequest>();
  const [preview, setPreview] = useState<PersonaRenamePreview>();
  const [renameDesk, setRenameDesk] = useState(true);
  const [busy, setBusy] = useState<"reviewing" | "renaming" | "finishing">();
  const [message, setMessage] = useState<string>();
  // Once Mirror has changed the id: what Nautilus has not moved yet. Undefined before.
  const [problems, setProblems] = useState<string[]>();

  useEffect(() => {
    let cancelled = false;
    readPersona(personaId).then(
      (read) => {
        if (cancelled) return;
        setPersona(read);
        setDraft({ id: read.id, name: read.name ?? "" });
      },
      (error: unknown) => { if (!cancelled) setMessage(error instanceof Error ? error.message : String(error)); },
    );
    return () => { cancelled = true; };
  }, [personaId]);

  const review = (request: PersonaRenameRequest) => {
    setBusy("reviewing");
    setMessage(undefined);
    setPreview(undefined);
    previewPersonaRename(request).then(
      (read) => {
        setReviewed(request);
        setPreview(read);
        setRenameDesk(read.desk.state === "rename");
      },
      (error: unknown) => setMessage(error instanceof Error ? error.message : String(error)),
    ).finally(() => setBusy(undefined));
  };

  const confirm = async () => {
    if (!reviewed || !preview) return;
    setBusy("renaming");
    setMessage(undefined);
    await beforeRename?.().catch(() => undefined);
    renamePersona(reviewed, preview.mirror.digest, renameDesk && preview.desk.state === "rename").then(
      (receipt) => {
        if (receipt.problems.length === 0) {
          onRenamed();
          return;
        }
        setProblems(receipt.problems);
        setBusy(undefined);
      },
      (error: unknown) => {
        const text = error instanceof Error ? error.message : String(error);
        setBusy(undefined);
        setMessage(text);
        if (text === PERSONA_RENAME_CHANGED) review(reviewed);
      },
    );
  };

  const tryAgain = () => {
    setBusy("finishing");
    finishPersonaRename().then(
      (finish) => {
        if (!finish.pending) {
          onRenamed();
          return;
        }
        setProblems(finish.problems ?? []);
        setBusy(undefined);
      },
      (error: unknown) => {
        setBusy(undefined);
        setMessage(error instanceof Error ? error.message : String(error));
      },
    );
  };

  const problem = persona ? personaRenameDraftProblem(persona.id, draft) : undefined;
  const refused = preview ? Boolean(personaRenameRefusal(preview)) : false;
  const submit = (event: FormEvent) => {
    event.preventDefault();
    if (busy || problems || !persona) return;
    if (preview && !refused) void confirm();
    else if (!problem) review(personaRenameRequest(persona, draft));
  };
  const working = Boolean(busy);

  return (
    <div className="settings-backdrop" role="presentation">
      <form
        className="settings-window journey-admin-dialog persona-rename-dialog"
        role="dialog"
        aria-modal="true"
        aria-label="Change persona id"
        onSubmit={submit}
        onKeyDown={(event) => {
          if (event.key === "Escape" && !working && !problems) onClose();
        }}
      >
        <div className="settings-header">
          <div>
            <p className="eyebrow">Change id</p>
            <h2>{label}</h2>
          </div>
          <button type="button" aria-label="Close" onClick={problems ? onRenamed : onClose} disabled={working}>×</button>
        </div>
        {problems ? (
          <>
            <p className="settings-error" role="alert">Mirror changed the id. Nautilus has not finished moving what it keeps under the old one:</p>
            <ul aria-label="Not moved yet">
              {problems.map((line) => <li key={line}>{line}</li>)}
            </ul>
            <p className="journey-admin-immutable-note">Nautilus tries again each time the app opens. Closing reads everything again.</p>
            {message ? <p className="settings-error" role="alert">{message}</p> : null}
            <div className="settings-actions">
              <button type="button" onClick={onRenamed} disabled={working}>Close</button>
              <button type="button" onClick={tryAgain} disabled={working}>{busy === "finishing" ? "Trying…" : "Try again"}</button>
            </div>
          </>
        ) : (
          <>
            <div className="journey-admin-summary">
              Change the id {label} has in Mirror. Its conversations, memories, briefing and desk move with it, and the window reads
              everything again afterwards.
            </div>
            {persona ? (
              <PersonaRenameFields
                draft={draft}
                disabled={working}
                onDraft={(next) => {
                  setDraft(next);
                  setPreview(undefined);
                  setReviewed(undefined);
                  setMessage(undefined);
                }}
              />
            ) : message ? null : <p role="status">Reading the persona from Mirror…</p>}
            {persona && problem && draft.id !== persona.id ? <p className="settings-error">{problem}</p> : null}
            {busy === "reviewing" ? <p className="journey-deletion-loading" role="status">Asking Mirror what this id carries…</p> : null}
            {preview ? (
              <PersonaRenameList preview={preview} renameDesk={renameDesk} onRenameDesk={setRenameDesk} nameOfJourney={nameOfJourney} nameOfPersona={nameOfPersona} />
            ) : null}
            {message ? <p className="settings-error" role="alert">{message}</p> : null}
            <div className="settings-actions">
              <button type="button" onClick={onClose} disabled={working}>Cancel</button>
              <button type="submit" disabled={!persona || working || Boolean(problem) || refused}>
                {busy === "renaming" ? "Changing…" : preview ? "Change id" : busy === "reviewing" ? "Reviewing…" : "Review"}
              </button>
            </div>
          </>
        )}
      </form>
    </div>
  );
}
