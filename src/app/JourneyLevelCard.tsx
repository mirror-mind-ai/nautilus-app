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
/** What each section the app asks the agent to write gives the person, in the card's words. */
const WHAT_A_SECTION_GIVES: Partial<Record<string, string>> = {
  "Agentic Field": "the map of the folder, so the agent knows where your files are and where to put new ones",
  Trails: "where findings, decisions and documents are kept, so the work is not done twice",
};

export function JourneyLevelCard({ level, folder, composerHasText = false, onWriteSetupMessage }: Props) {
  const ready = level.level !== "not_ready";
  return (
    <section className="journey-level-card" aria-label="How far this Journey is from ready">
      <h3>{ready ? "Ready to talk" : "Not ready to talk yet"}</h3>
      <ul>
        <li>{level.hasFolder ? `Folder: ${folder ?? "registered"}. Your files live here, and the agent works here.` : `No folder of its own yet: the agent works in ${folder ?? "a folder the app chooses"}.`}</li>
        <li>{level.hasDescription ? "Description: written. The agent starts from it." : "No description yet. Without it the agent has little to start from."}</li>
        {level.notWritten.map((name) => {
          const gives = WHAT_A_SECTION_GIVES[name];
          return <li key={name}>{gives ? `${name}, not written yet: ${gives}.` : `${name}, not written yet.`}</li>;
        })}
        {!level.appSectionsAsWritten ? <li>The Language or Working Agreement section is not the app's text.</li> : null}
        <li>Complete when the briefing has all its sections, and the app's own two as it wrote them.</li>
        <li>Also possible, never required: an image for the Journey, and a canvas, a page the agent draws to show where the work stands.</li>
      </ul>
      <button type="button" className="secondary-button" disabled={composerHasText} onClick={onWriteSetupMessage}>Write the setup message</button>
    </section>
  );
}
