import type { JourneyLanguage } from "../domain/journeyLanguages";
import { conversationQuestion, conversationScope, firstScreenLanguage } from "../domain/journeyFirstScreen";
import { JourneySetupInvitation, type JourneySetupInvitationProps } from "./JourneySetupInvitation";

type Props = {
  journeyName: string;
  /** The language the app keeps for the Journey: the sentences follow it, the button labels do not. */
  language?: JourneyLanguage;
  stage?: string;
  /** Whose conversation this is; a persona's is with the persona, not inside a Journey. */
  subject?: "journey" | "persona";
  /** CR440 (finding 5): a Journey whose briefing is incomplete is asked one question and offered its setup. */
  setUp?: JourneySetupInvitationProps | undefined;
};

/**
 * An empty conversation asks one question and says where it stands. The four starters that stood here were
 * removed on 2026-12-29: the Navigator found them unnecessary in any conversation, with or without a briefing.
 */
export function JourneyArrivalSurface({ journeyName, stage, language, subject = "journey", setUp }: Props) {
  return (
    <section className="journey-arrival" aria-label={`${journeyName} conversation starting point`}>
      <div className="journey-arrival-status"><span aria-hidden="true" /> Conversation ready · Journey context is active</div>
      {setUp ? <JourneySetupInvitation journeyName={journeyName} {...setUp} /> : (
        <>
          <h2>{conversationQuestion(firstScreenLanguage(language))}</h2>
          <p className="journey-arrival-copy">{conversationScope(journeyName, firstScreenLanguage(language), subject)}</p>
        </>
      )}
      {stage ? <div className="journey-arrival-stage"><span>Current stage</span><strong>{stage}</strong></div> : null}
    </section>
  );
}
