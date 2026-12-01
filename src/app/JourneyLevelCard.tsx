import type { JourneyLevel } from "../domain/journeyLevel";

type Props = {
  level: JourneyLevel;
  /** The folder the agent works in, as the surface shows it. */
  folder?: string;
  /** True while the composer holds text: the action would replace it, so it waits. */
  composerHasText?: boolean;
  onWriteSetupMessage: () => void;
};

/**
 * CV-017.DS-004.US-3: what a Journey the app set up has and what it is invited to have, in the empty
 * conversation, until it is complete. Text only: the rendering of emoji and glyphs on WebKit 15 and
 * WebView2 is not measured. Nothing here asks for approval, and the image and the canvas are never required.
 */
export function JourneyLevelCard({ level, folder, composerHasText = false, onWriteSetupMessage }: Props) {
  const ready = level.level !== "not_ready";
  return (
    <section className="journey-level-card" aria-label="How far this Journey is from ready">
      <h3>{ready ? "Ready to talk" : "Not ready to talk yet"}</h3>
      <ul>
        <li>{level.hasFolder ? `Folder: ${folder ?? "registered"}.` : `No folder of its own yet: the agent works in ${folder ?? "a folder the app chooses"}.`}</li>
        <li>{level.hasDescription ? "Description: written." : "No description yet."}</li>
        {level.notWritten.length > 0 ? <li>Not written yet: {level.notWritten.join(", ")}.</li> : null}
        {!level.appSectionsAsWritten ? <li>The Language or Working Agreement section is not the app's text.</li> : null}
        <li>Complete when the briefing has its six sections and the app's two as written.</li>
        <li>Also possible, never required: an image for the Journey and a canvas.</li>
      </ul>
      <button type="button" className="secondary-button" disabled={composerHasText} onClick={onWriteSetupMessage}>Write the setup message</button>
    </section>
  );
}
