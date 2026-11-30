import { describeGroundPreview, groundSourceLine, type JourneyGroundChoice, type JourneyGroundPreview } from "../domain/journeyGround";

/**
 * CV-017.DS-001.US-1: where the new Journey's folder will be, shown before anything is made. "Create a
 * folder for me" is the default and shows the planned folder; "Use an existing folder" opens the
 * picker the form always had.
 */
export function JourneyGroundField({
  choice,
  onChoiceChange,
  path,
  onPathChange,
  onChoosePath,
  preview,
  previewError,
  slug,
  disabled,
}: {
  choice: JourneyGroundChoice;
  onChoiceChange: (choice: JourneyGroundChoice) => void;
  path: string;
  onPathChange: (path: string) => void;
  onChoosePath: () => void;
  preview: JourneyGroundPreview | null;
  previewError?: string;
  slug: string;
  disabled?: boolean;
}) {
  const noSlug = choice === "make" && !slug.trim();
  return (
    <fieldset className="journey-ground-field" disabled={disabled}>
      <legend>Folder</legend>
      <label className="journey-ground-choice">
        <input type="radio" name="journey-ground-choice" checked={choice === "make"} onChange={() => onChoiceChange("make")} />
        <span>Create a folder for me</span>
      </label>
      <label className="journey-ground-choice">
        <input type="radio" name="journey-ground-choice" checked={choice === "existing"} onChange={() => onChoiceChange("existing")} />
        <span>Use an existing folder</span>
      </label>
      {choice === "existing" ? (
        <span className="journey-path-picker">
          <input value={path} onChange={(event) => onPathChange(event.target.value)} placeholder="Full path to project folder" />
          <button type="button" onClick={onChoosePath}>Choose…</button>
        </span>
      ) : null}
      <div className="journey-ground-notes" role="status">
        {previewError ? <p>{previewError}</p> : noSlug ? <p>Type an id to see the folder.</p> : preview ? (
          <>
            {choice === "make" ? <p><code>{preview.folder}</code></p> : null}
            {choice === "make" ? <p>{groundSourceLine(preview.source)}</p> : null}
            {describeGroundPreview(preview, choice).map((line) => <p key={line}>{line}</p>)}
          </>
        ) : choice === "existing" ? <p>Choose a folder, or type its full path.</p> : null}
      </div>
    </fieldset>
  );
}
