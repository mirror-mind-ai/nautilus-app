import type { JourneyLanguage } from "../domain/journeyLanguages";
import { conversationStarters } from "../domain/journeyConversationStarters";
import { JourneySetupInvitation, type JourneySetupInvitationProps } from "./JourneySetupInvitation";

type Props = {
  journeyName: string;
  /** The language the app keeps for the Journey: the messages the buttons place follow it, the labels do not. */
  language?: JourneyLanguage;
  stage?: string;
  onChoose: (message: string) => void;
  /** CR440 (finding 5): a Journey whose briefing is incomplete is asked one question instead of the starters. */
  setUp?: JourneySetupInvitationProps | undefined;
};

export function JourneyArrivalSurface({ journeyName, stage, language, onChoose, setUp }: Props) {
  if (setUp) {
    return (
      <section className="journey-arrival" aria-label={`${journeyName} conversation starting point`}>
        <div className="journey-arrival-status"><span aria-hidden="true" /> Conversation ready · Journey context is active</div>
        <JourneySetupInvitation journeyName={journeyName} {...setUp} />
      </section>
    );
  }
  return (
    <section className="journey-arrival" aria-label={`${journeyName} conversation starting point`}>
      <div className="journey-arrival-status"><span aria-hidden="true" /> Conversation ready · Journey context is active</div>
      <p className="eyebrow">{journeyName}</p>
      <h2>Where would you like to begin?</h2>
      <p className="journey-arrival-copy">Choose a starting point or write your own message below. Nothing is sent until you decide.</p>
      <div className="journey-arrival-suggestions" aria-label="First message suggestions">
        {conversationStarters(language).map((suggestion) => (
          <button key={suggestion.label} type="button" onClick={() => onChoose(suggestion.message)}>
            {suggestion.label}
          </button>
        ))}
      </div>
      {stage ? <div className="journey-arrival-stage"><span>Current stage</span><strong>{stage}</strong></div> : null}
    </section>
  );
}
