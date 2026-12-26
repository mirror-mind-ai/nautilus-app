import { withChamberOn, type AppChambers } from "../domain/appChambers";

/**
 * CR393 (RS040): Settings › Chambers. One switch per chamber, today only the Field Chamber; the
 * views it holds are named, not switched one by one. The state carries text as well as tint, under
 * CR102's rule, like the sound switch. CV-015.DS-004.US-4: Journeys and personas are where you go,
 * a chamber is what you see there, so its words name both places.
 */
export function ChambersSettings({
  value,
  onChange,
}: {
  value: AppChambers;
  onChange: (next: AppChambers) => void;
}) {
  const on = value.journey.on;
  return (
    <>
      <section className="settings-section chambers-intro" aria-label="About chambers">
        <h3>Chambers</h3>
        <p>
          A chamber is a set of views the app has grown beside the conversation, in every Journey and
          every persona. Turn a chamber on to see its views in every place, or off to keep only the
          conversation.
        </p>
      </section>
      <section className="settings-section chamber-card" aria-label="Field Chamber">
        <h3>Field Chamber</h3>
        <p className="settings-sound-hint">
          The views beside every conversation: in a Journey, Field, the files of its folder; Canvas, the
          drawing its agent keeps; Memory, what Mirror kept from it; and Briefing, the text the agent
          reads every turn. In a persona, Desk, the files of its desk; Journal, its own record of where
          it has been with you; Canvas, while its desk keeps one; Memory; and Briefing.
        </p>
        <button
          className={`settings-sound-toggle${on ? " is-on" : ""}`}
          type="button"
          onClick={() => onChange(withChamberOn(value, "journey", !on))}
          aria-pressed={on}
          title={on ? "Turn the Field Chamber off" : "Turn the Field Chamber on"}
        >
          <span aria-hidden="true">{on ? "◆" : "◇"}</span>
          <span>{on ? "On" : "Off"}</span>
        </button>
      </section>
    </>
  );
}
