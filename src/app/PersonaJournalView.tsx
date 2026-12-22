import type { ReactNode } from "react";
import { journalChangedLabel, type PersonaJournal } from "../domain/personaJournal";
import { ArtifactMarkdown } from "./ArtifactMarkdown";

/** What the place has read of the persona's journal. */
export type PersonaJournalReading =
  | { status: "loading" }
  | { status: "read"; journal: PersonaJournal }
  | { status: "failed"; message: string };

function withoutEndStop(text: string): string {
  return text.replace(/[.!?\s]+$/, "");
}

/**
 * CV-015.DS-004.US-1: the persona's own record, the `journal.md` of the desk the Core recorded, drawn as
 * written and read only: the journal is the persona's voice, and the person changes it by asking the persona.
 */
export function PersonaJournalView({
  personaName,
  reading,
  now,
  folderMessage,
  onReload,
  onOpenFolder,
  onSetUp,
}: {
  personaName: string;
  reading: PersonaJournalReading;
  now: Date;
  /** Why Open desk folder opened nothing, when it did not. */
  folderMessage?: string;
  onReload: () => void;
  onOpenFolder: () => void;
  /** To the setup the Conversation view offers. */
  onSetUp: () => void;
}) {
  const bar = (
    <div className="persona-view-bar">
      <div>
        <h2>Journal</h2>
        <p>{personaName}'s own record of where it has been with you, kept at its desk.</p>
      </div>
      <div className="persona-view-actions">
        <button type="button" className="secondary-button" onClick={onReload}>Reload</button>
        <button type="button" className="secondary-button" onClick={onOpenFolder}>Open desk folder</button>
      </div>
    </div>
  );
  const unreadable = (reason: string) => (
    <div className="persona-view-empty" role="alert">
      <p>Nautilus could not read {personaName}'s journal: {withoutEndStop(reason)}.</p>
      <button type="button" className="secondary-button" onClick={onReload}>Try again</button>
    </div>
  );

  let body: ReactNode;
  if (reading.status === "loading") {
    body = <p className="persona-view-note">Reading {personaName}'s journal…</p>;
  } else if (reading.status === "failed") {
    body = unreadable(reading.message);
  } else {
    const { journal } = reading;
    if (journal.state === "none") {
      body = (
        <div className="persona-view-empty">
          <h2>{personaName} has no desk yet</h2>
          <p>Its journal is kept at its desk, and begins on the day the desk is set up.</p>
          <button type="button" className="primary-button" onClick={onSetUp}>Start and set up</button>
        </div>
      );
    } else if (journal.state === "gone") {
      body = (
        <div className="persona-view-empty">
          <h2>{personaName}'s desk is gone</h2>
          <p>It was at {journal.desk}. Set the desk up again to keep a journal.</p>
          <button type="button" className="primary-button" onClick={onSetUp}>Set up desk again</button>
        </div>
      );
    } else if (journal.state === "missing") {
      body = (
        <>
          {bar}
          <div className="persona-view-empty">
            <p>{personaName}'s desk has no journal.md yet.</p>
            <p className="persona-view-note">It is written at the end of a turn when something worth telling happened.</p>
          </div>
        </>
      );
    } else if (journal.state === "unreadable") {
      body = <>{bar}{unreadable(journal.reason)}</>;
    } else {
      body = (
        <>
          {bar}
          <article className="journey-documentation-content persona-journal-document">
            <div className="journey-documentation-body content-markdown">
              <ArtifactMarkdown content={journal.text} />
            </div>
          </article>
          {journal.modifiedAt !== undefined ? (
            <p className="persona-view-note">journal.md · changed {journalChangedLabel(journal.modifiedAt, now)}</p>
          ) : null}
        </>
      );
    }
  }

  return (
    <section className="persona-view-surface" role="tabpanel" aria-label={`${personaName} Journal`}>
      <div className="persona-view-column">
        {body}
        {folderMessage ? <p className="settings-error" role="alert">{folderMessage}</p> : null}
      </div>
    </section>
  );
}
