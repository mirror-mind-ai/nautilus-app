import { withChamberOn, type AppChambers } from "../domain/appChambers";

/**
 * CR393 (RS040): Settings › Chambers. One switch per chamber, today only the Journey Chamber; the
 * views it holds are named, not switched one by one. The state carries text as well as tint, under
 * CR102's rule, like the sound switch.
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
          A chamber is something the app has grown for your Journeys, beside their conversations.
          Turn a chamber on to see its views in every Journey, or off to keep only the conversation.
        </p>
      </section>
      <section className="settings-section chamber-card" aria-label="Journey Chamber">
        <h3>Journey Chamber</h3>
        <p className="settings-sound-hint">
          The Journey's views beside its conversation: Field, the files of its folder; Canvas, the
          drawing its agent keeps; Memory, what Mirror kept from it; and Briefing, the text the agent
          reads every turn.
        </p>
        <button
          className={`settings-sound-toggle${on ? " is-on" : ""}`}
          type="button"
          onClick={() => onChange(withChamberOn(value, "journey", !on))}
          aria-pressed={on}
          title={on ? "Turn the Journey Chamber off" : "Turn the Journey Chamber on"}
        >
          <span aria-hidden="true">{on ? "◆" : "◇"}</span>
          <span>{on ? "On" : "Off"}</span>
        </button>
      </section>
    </>
  );
}
