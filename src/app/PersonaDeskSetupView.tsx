import { JourneyLanguageField } from "./JourneyLanguageField";
import type { JourneyGroundChoice } from "../domain/journeyGround";
import {
  deskBriefingFailure,
  deskGoneLine,
  deskPlanSentences,
  deskRuleLine,
  deskSetupHeading,
  deskSetupIntro,
  type DeskPlanAnswer,
} from "../domain/personaDeskSetup";

/**
 * CV-015.DS-002.US-1: what a persona's place shows until it has a desk, in the place of the conversation and
 * its composer (a desk is where the turn runs, so there is no turn to start without one). The folder, the
 * rule that chose it and what is there now are said before anything is made, as a new Journey's form says
 * them; the language is the Journey form's field. Colours come from the theme's own classes.
 */
export type PersonaDeskSetupViewProps = {
  persona: { id: string; name: string };
  plan: DeskPlanAnswer | undefined;
  planError: string | undefined;
  choice: JourneyGroundChoice;
  path: string;
  languageCode: string;
  /** The step while the desk is being set up; the surface is held while there is one. */
  step: string | undefined;
  error: string | undefined;
  briefingError: string | undefined;
  /** Where a recorded desk was, when it is gone. */
  gone: string | undefined;
  onChoiceChange: (choice: JourneyGroundChoice) => void;
  onPathChange: (path: string) => void;
  onChoosePath: () => void;
  onLanguageChange: (code: string) => void;
  onStart: () => void;
};

export function PersonaDeskSetupView(props: PersonaDeskSetupViewProps) {
  const { persona, plan, planError, choice, path, step, error, briefingError, gone } = props;
  const working = step !== undefined;
  const canStart = !working && plan !== undefined && plan.existing !== "link" && plan.existing !== "not_a_folder";
  return (
    <section className="journey-thread-state persona-desk-setup" role="region" aria-label={deskSetupHeading(persona.name)} aria-busy={working}>
      <p className="eyebrow">Nautilus conversation</p>
      <h2>{deskSetupHeading(persona.name)}</h2>
      <p>{deskSetupIntro(persona.name)}</p>
      {gone ? <p className="journey-thread-error" role="status">{deskGoneLine(gone)}</p> : null}
      <fieldset className="journey-ground-field" disabled={working}>
        <legend>Folder</legend>
        <label className="journey-ground-choice">
          <input type="radio" name="persona-desk-choice" checked={choice === "make"} onChange={() => props.onChoiceChange("make")} />
          <span>Create a folder for me</span>
        </label>
        <label className="journey-ground-choice">
          <input type="radio" name="persona-desk-choice" checked={choice === "existing"} onChange={() => props.onChoiceChange("existing")} />
          <span>Use an existing folder</span>
        </label>
        {choice === "existing" ? (
          <span className="journey-path-picker">
            <input value={path} onChange={(event) => props.onPathChange(event.target.value)} placeholder="Full path to the desk's folder" />
            <button type="button" onClick={props.onChoosePath}>Choose…</button>
          </span>
        ) : null}
        <div className="journey-ground-notes" role="status">
          {planError ? <p>{planError}</p> : plan ? (
            <>
              <p><code>{plan.path}</code></p>
              <p>{deskRuleLine(plan.rule)}</p>
              {deskPlanSentences(plan.existing).map((line) => <p key={line}>{line}</p>)}
            </>
          ) : choice === "existing" ? <p>Choose a folder, or type its full path.</p> : null}
        </div>
      </fieldset>
      <JourneyLanguageField mode="create" code={props.languageCode} onChange={props.onLanguageChange} disabled={working} />
      {working ? <p role="status" aria-live="polite">{step}</p> : null}
      {error ? <p className="journey-thread-error" role="alert">{error}</p> : null}
      {briefingError ? <p className="journey-thread-error" role="alert">{deskBriefingFailure(briefingError)}</p> : null}
      <div className="journey-thread-actions">
        <button type="button" className="journey-thread-start" disabled={!canStart} onClick={props.onStart}>Start and set up</button>
      </div>
    </section>
  );
}
