import { journeySetupQuestion, type FirstScreenLanguage } from "../domain/journeyFirstScreen";

/** CR440 (finding 5): what an empty conversation of a Journey with an incomplete briefing offers. */
export type JourneySetupInvitationProps = {
  onSetUp: () => void;
  language: FirstScreenLanguage;
  /** True while the composer holds text: the setup message would replace it, so the button waits. */
  disabled?: boolean;
};

/**
 * CR440 (finding 5): one question and one button in place of the four starters, which would ask the agent to
 * summarize a Journey that has nothing yet. The button places the setup message that exists.
 */
export function JourneySetupInvitation({ journeyName, onSetUp, language, disabled = false }: JourneySetupInvitationProps & { journeyName: string }) {
  const words = journeySetupQuestion(journeyName, language);
  return (
    <div className="journey-setup-invitation">
      <h2>{words.title}</h2>
      <p className="journey-arrival-copy">{words.sentence}</p>
      <button type="button" className="secondary-button" disabled={disabled} onClick={onSetUp}>Set up this Journey</button>
    </div>
  );
}
