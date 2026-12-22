import { useEffect, useState, type FormEvent, type ReactNode } from "react";
import { draftFromPersona, personaDraftProblem, type Persona } from "../domain/personaEditing";
import { deskReadFailure } from "../domain/personaDeskSetup";
import {
  isStalePersonaRefusal,
  promptChanges,
  settingsChanges,
  settingsDraftOf,
  unsavedViews,
  withoutDraft,
  withPromptDraft,
  withSettingsDraft,
  type DeskSection,
  type PersonaPlaceDrafts,
  type PersonaSettingsDraft,
} from "../domain/personaPlace";
import { ArtifactMarkdown } from "./ArtifactMarkdown";
import { readPersonaBriefing } from "./personaDeskStorage";
import {
  PersonaDescriptionField,
  PersonaImageControl,
  PersonaKeywordsField,
  PersonaPromptField,
  usePersonaImageChange,
} from "./PersonaScreen";
import { readPersona, updatePersona } from "./personaStorage";

/**
 * CV-015.DS-004.US-2: a persona shaped in its own place. Prompt holds the prompt alone (D4); Settings holds
 * the rest of the persona, its desk and its briefing (D5). Both are drawn from the fields CR217's dialog
 * uses, which keeps its doors (D6); an unsaved change survives a switch of view (D7).
 */
type SaveState = "idle" | "saving" | "saved" | "error";

const ID_PREFIX = "persona-place";

function staleWords(personaName: string): string {
  return `${personaName} was changed elsewhere since it was read. Read it again to see the change before saving yours.`;
}

function SaveRow({
  personaName,
  unsaved,
  state,
  message,
  stale,
  problem,
  onDiscard,
  onReadAgain,
}: {
  personaName: string;
  unsaved: boolean;
  state: SaveState;
  message?: string;
  stale: boolean;
  problem?: string;
  onDiscard: () => void;
  onReadAgain: () => void;
}) {
  const saving = state === "saving";
  return (
    <>
      {problem ? <p className="settings-error">{problem}</p> : null}
      {state === "error" && stale ? (
        <p className="settings-error" role="alert">
          {staleWords(personaName)} <button type="button" className="secondary-button" onClick={onReadAgain}>Read again</button>
        </p>
      ) : null}
      {state === "error" && !stale && message ? <p className="settings-error" role="alert">{message}</p> : null}
      {state === "saved" && !unsaved ? <p className="persona-view-note" role="status">Saved.</p> : null}
      <div className="persona-view-save">
        <span className="persona-view-note">{unsaved ? "Changed, not saved." : ""}</span>
        <div className="persona-view-actions">
          <button type="button" className="secondary-button" onClick={onDiscard} disabled={!unsaved || saving}>Discard</button>
          <button type="submit" disabled={!unsaved || Boolean(problem) || saving}>{saving ? "Saving…" : "Save"}</button>
        </div>
      </div>
    </>
  );
}

export function PersonaPromptView({
  personaName,
  prompt,
  unsaved,
  state,
  message,
  stale,
  problem,
  onPrompt,
  onSave,
  onDiscard,
  onReadAgain,
}: {
  personaName: string;
  prompt: string;
  unsaved: boolean;
  state: SaveState;
  message?: string;
  stale: boolean;
  problem?: string;
  onPrompt: (prompt: string) => void;
  onSave: () => void;
  onDiscard: () => void;
  onReadAgain: () => void;
}) {
  const submit = (event: FormEvent) => {
    event.preventDefault();
    if (unsaved && !problem && state !== "saving") onSave();
  };
  return (
    <section className="persona-view-surface" role="tabpanel" aria-label={`${personaName} Prompt`}>
      <form className="persona-view-column persona-prompt-view" onSubmit={submit}>
        <div className="persona-view-bar">
          <div>
            <h2>Prompt</h2>
            <p>Who {personaName} is. Mirror loads it on every turn {personaName} answers.</p>
          </div>
        </div>
        <PersonaPromptField value={prompt} onChange={onPrompt} idPrefix={ID_PREFIX} label="" />
        <SaveRow
          personaName={personaName}
          unsaved={unsaved}
          state={state}
          stale={stale}
          onDiscard={onDiscard}
          onReadAgain={onReadAgain}
          {...(message ? { message } : {})}
          {...(problem ? { problem } : {})}
        />
      </form>
    </section>
  );
}

export type PersonaBriefingReading = { status: "loading" } | { status: "read"; content: string } | { status: "failed"; message: string };

export type PersonaSettingsViewProps = {
  persona: Persona;
  personaName: string;
  settings: PersonaSettingsDraft;
  unsaved: boolean;
  state: SaveState;
  message?: string;
  stale: boolean;
  problem?: string;
  image: { image?: string; busy: boolean; message?: string; saved: boolean; onChoose: () => void; onChooseMedal: (medal: string) => void; onRemove: () => void };
  desk: DeskSection;
  folderMessage?: string;
  briefing: PersonaBriefingReading;
  onSettings: (settings: PersonaSettingsDraft) => void;
  onSave: () => void;
  onDiscard: () => void;
  onReadAgain: () => void;
  onOpenFolder: () => void;
  onSetUpAgain: () => void;
  onStartSetup: () => void;
  onDelete: () => void;
};

function Section({ title, children }: { title?: string; children: ReactNode }) {
  return (
    <div className="persona-view-section">
      {title ? <h3>{title}</h3> : null}
      {children}
    </div>
  );
}

function DeskPart({ desk, onOpenFolder, onSetUpAgain, onStartSetup }: Pick<PersonaSettingsViewProps, "desk" | "onOpenFolder" | "onSetUpAgain" | "onStartSetup">) {
  switch (desk.kind) {
    case "loading":
      return <p className="persona-view-note">Reading the desk…</p>;
    case "failed":
      return <p className="settings-error" role="alert">{deskReadFailure(desk.reason)}</p>;
    case "none":
      return (
        <>
          <p className="persona-view-note">No desk yet.</p>
          <div className="persona-view-actions"><button type="button" onClick={onStartSetup}>Start and set up</button></div>
        </>
      );
    case "gone":
      return (
        <>
          <p className="persona-view-note">The desk was at {desk.desk} and is gone.</p>
          <div className="persona-view-actions"><button type="button" className="secondary-button" onClick={onStartSetup}>Set up desk again</button></div>
        </>
      );
    case "ready":
      return (
        <>
          <p className="persona-view-path">{desk.folder}</p>
          <div className="persona-view-actions">
            <button type="button" className="secondary-button" onClick={onOpenFolder}>Open desk folder</button>
            <button type="button" className="secondary-button" onClick={onSetUpAgain}>Set up desk again</button>
          </div>
        </>
      );
  }
}

function BriefingPart({ briefing }: { briefing: PersonaBriefingReading }) {
  if (briefing.status === "loading") return <p className="persona-view-note">Reading the briefing from Mirror…</p>;
  if (briefing.status === "failed") return <p className="settings-error" role="alert">{briefing.message}</p>;
  if (!briefing.content.trim()) return <p className="persona-view-note">No briefing yet: it is written when the desk is set up.</p>;
  return (
    <>
      <article className="journey-documentation-content persona-briefing-document">
        <div className="journey-documentation-body content-markdown">
          <ArtifactMarkdown content={briefing.content} />
        </div>
      </article>
      <p className="persona-view-note">Written by the agent at the desk's setup and as it works. Set up desk again brings it up to date.</p>
    </>
  );
}

export function PersonaSettingsView(props: PersonaSettingsViewProps) {
  const { persona, personaName, settings, unsaved, state, message, stale, problem, image, desk, folderMessage, briefing } = props;
  const submit = (event: FormEvent) => {
    event.preventDefault();
    if (unsaved && !problem && state !== "saving") props.onSave();
  };
  return (
    <section className="persona-view-surface" role="tabpanel" aria-label={`${personaName} Settings`}>
      <div className="persona-view-column persona-settings-view">
        <form className="persona-view-form" onSubmit={submit}>
          <Section title="Persona">
            <PersonaImageControl
              personaId={persona.id}
              label={personaName}
              {...(image.image ? { image: image.image } : {})}
              busy={image.busy}
              {...(image.message ? { message: image.message } : {})}
              saved={image.saved}
              note="The image is kept on this device, never in Mirror."
              onChooseImage={image.onChoose}
              onChooseMedal={image.onChooseMedal}
              onRemoveImage={image.onRemove}
            />
            <label>Name<input value={settings.name} onChange={(event) => props.onSettings({ ...settings, name: event.target.value })} maxLength={160} placeholder={persona.id} /></label>
          </Section>
          <Section title="How Mirror chooses it">
            <PersonaDescriptionField value={settings.description} onChange={(description) => props.onSettings({ ...settings, description })} idPrefix={ID_PREFIX} />
            <PersonaKeywordsField value={settings.routingKeywords} onChange={(routingKeywords) => props.onSettings({ ...settings, routingKeywords })} idPrefix={ID_PREFIX} />
            <SaveRow
              personaName={personaName}
              unsaved={unsaved}
              state={state}
              stale={stale}
              onDiscard={props.onDiscard}
              onReadAgain={props.onReadAgain}
              {...(message ? { message } : {})}
              {...(problem ? { problem } : {})}
            />
          </Section>
        </form>
        <Section title="Desk">
          <DeskPart desk={desk} onOpenFolder={props.onOpenFolder} onSetUpAgain={props.onSetUpAgain} onStartSetup={props.onStartSetup} />
          {folderMessage ? <p className="settings-error" role="alert">{folderMessage}</p> : null}
        </Section>
        <Section title="Briefing">
          <BriefingPart briefing={briefing} />
        </Section>
        <Section>
          <div className="persona-view-actions"><button type="button" className="persona-screen-delete" onClick={props.onDelete}>Delete persona…</button></div>
          <p className="persona-view-note">The desk folder is kept.</p>
        </Section>
      </div>
    </section>
  );
}

/** Reads the persona from the Core, keeps the drafts in the app's hands, and saves only what a view holds. */
export function PersonaPlaceEditor({
  personaId,
  personaName,
  view,
  drafts,
  onDrafts,
  image,
  onImageChanged,
  onSaved,
  desk,
  folderMessage,
  onOpenFolder,
  onSetUpAgain,
  onStartSetup,
  onDelete,
}: {
  personaId: string;
  personaName: string;
  view: "prompt" | "settings";
  drafts: PersonaPlaceDrafts;
  onDrafts: (update: (drafts: PersonaPlaceDrafts) => PersonaPlaceDrafts) => void;
  image?: string;
  onImageChanged: (personaId: string, image: string | undefined) => void;
  onSaved: (persona: Persona) => void;
  desk: DeskSection;
  folderMessage?: string;
  onOpenFolder: () => void;
  onSetUpAgain: () => void;
  onStartSetup: () => void;
  onDelete: () => void;
}) {
  const [reading, setReading] = useState<{ status: "loading" } | { status: "read"; persona: Persona } | { status: "failed"; message: string }>({ status: "loading" });
  const [readNonce, setReadNonce] = useState(0);
  const [save, setSave] = useState<{ view: "prompt" | "settings"; state: SaveState; message?: string }>({ view, state: "idle" });
  const [briefing, setBriefing] = useState<PersonaBriefingReading>({ status: "loading" });
  const imageChange = usePersonaImageChange(personaId, onImageChanged);

  useEffect(() => {
    let cancelled = false;
    readPersona(personaId).then(
      (persona) => { if (!cancelled) setReading({ status: "read", persona }); },
      (error: unknown) => { if (!cancelled) setReading({ status: "failed", message: error instanceof Error ? error.message : String(error) }); },
    );
    return () => {
      cancelled = true;
    };
  }, [personaId, readNonce]);

  useEffect(() => {
    if (view !== "settings") return;
    let cancelled = false;
    readPersonaBriefing(personaId).then(
      (read) => { if (!cancelled) setBriefing({ status: "read", content: read.content }); },
      (error: unknown) => { if (!cancelled) setBriefing({ status: "failed", message: error instanceof Error ? error.message : String(error) }); },
    );
    return () => {
      cancelled = true;
    };
  }, [personaId, view, readNonce]);

  if (reading.status !== "read") {
    return (
      <section className="persona-view-surface" role="tabpanel" aria-label={`${personaName} ${view === "prompt" ? "Prompt" : "Settings"}`}>
        <div className="persona-view-column">
          {reading.status === "loading"
            ? <p className="persona-view-note">Reading the persona from Mirror…</p>
            : (
              <div className="persona-view-empty" role="alert">
                <p>{reading.message}</p>
                <button type="button" className="secondary-button" onClick={() => setReadNonce((nonce) => nonce + 1)}>Try again</button>
              </div>
            )}
        </div>
      </section>
    );
  }

  const persona = reading.persona;
  const unsaved = unsavedViews(drafts, personaId);
  const shownSave = save.view === view ? save : { view, state: "idle" as SaveState };
  const stale = shownSave.state === "error" && isStalePersonaRefusal(shownSave.message);
  const readAgain = () => {
    setSave({ view, state: "idle" });
    setReadNonce((nonce) => nonce + 1);
  };
  const saved = (next: Persona, which: "prompt" | "settings") => {
    setReading({ status: "read", persona: next });
    onDrafts((current) => withoutDraft(current, personaId, which));
    setSave({ view: which, state: "saved" });
    onSaved(next);
  };
  const failed = (which: "prompt" | "settings") => (error: unknown) => {
    setSave({ view: which, state: "error", message: error instanceof Error ? error.message : String(error) });
  };

  if (view === "prompt") {
    const prompt = drafts[personaId]?.prompt ?? persona.prompt;
    const problem = personaDraftProblem({ ...draftFromPersona(persona), prompt });
    return (
      <PersonaPromptView
        personaName={personaName}
        prompt={prompt}
        unsaved={unsaved.prompt}
        state={shownSave.state}
        stale={stale}
        {...(shownSave.message ? { message: shownSave.message } : {})}
        {...(unsaved.prompt && problem ? { problem } : {})}
        onPrompt={(next) => {
          if (shownSave.state !== "saving") setSave({ view, state: "idle" });
          onDrafts((current) => withPromptDraft(current, persona, next));
        }}
        onSave={() => {
          setSave({ view: "prompt", state: "saving" });
          updatePersona(persona.id, persona.updatedAt, promptChanges(persona, prompt)).then((next) => saved(next, "prompt"), failed("prompt"));
        }}
        onDiscard={() => onDrafts((current) => withoutDraft(current, personaId, "prompt"))}
        onReadAgain={readAgain}
      />
    );
  }

  const draft = drafts[personaId]?.settings ?? settingsDraftOf(persona);
  const problem = personaDraftProblem({ ...draftFromPersona(persona), ...draft });
  return (
    <PersonaSettingsView
      persona={persona}
      personaName={personaName}
      settings={draft}
      unsaved={unsaved.settings}
      state={shownSave.state}
      stale={stale}
      {...(shownSave.message ? { message: shownSave.message } : {})}
      {...(unsaved.settings && problem ? { problem } : {})}
      image={{
        ...(image ? { image } : {}),
        busy: imageChange.busy,
        ...(imageChange.message ? { message: imageChange.message } : {}),
        saved: imageChange.saved,
        onChoose: imageChange.choose,
        onChooseMedal: imageChange.chooseMedal,
        onRemove: imageChange.remove,
      }}
      desk={desk}
      {...(folderMessage ? { folderMessage } : {})}
      briefing={briefing}
      onSettings={(next) => {
        imageChange.clearSaved();
        if (shownSave.state !== "saving") setSave({ view, state: "idle" });
        onDrafts((current) => withSettingsDraft(current, persona, next));
      }}
      onSave={() => {
        setSave({ view: "settings", state: "saving" });
        updatePersona(persona.id, persona.updatedAt, settingsChanges(persona, draft)).then((next) => saved(next, "settings"), failed("settings"));
      }}
      onDiscard={() => onDrafts((current) => withoutDraft(current, personaId, "settings"))}
      onReadAgain={readAgain}
      onOpenFolder={onOpenFolder}
      onSetUpAgain={onSetUpAgain}
      onStartSetup={onStartSetup}
      onDelete={onDelete}
    />
  );
}
