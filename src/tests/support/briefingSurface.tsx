import { JourneyBriefingPanel, type BriefingSetUpAgain } from "../../app/JourneyBriefingPanel";
import type { BriefingReadStatus } from "../../domain/journeyBriefing";
import type { JourneyLanguage } from "../../domain/journeyLanguages";

// CR401: the briefing left the Agentic Field for a view of its own. These tests were written against
// the Field's props (`journeyBriefing`, `briefingStatus`, ...); this adapter keeps their wording and
// draws what is now the briefing's own panel, so what they say about the briefing still holds.
type BriefingSurfaceProps = {
  journeyId?: string;
  journeyBriefing?: string;
  briefingStatus?: BriefingReadStatus;
  briefingError?: string;
  journeyLanguage?: JourneyLanguage;
  briefingLevelLine?: string;
  setUpAgain?: BriefingSetUpAgain;
  /** Ignored: the panel is always the briefing. */
  briefingSelected?: boolean;
  [field: string]: unknown;
};

export function BriefingSurface({ journeyId, journeyBriefing, briefingStatus = "ready", briefingError, journeyLanguage, briefingLevelLine, setUpAgain }: BriefingSurfaceProps) {
  return (
    <JourneyBriefingPanel
      journeyId={journeyId}
      briefing={journeyBriefing}
      status={briefingStatus}
      error={briefingError}
      language={journeyLanguage}
      levelLine={briefingLevelLine}
      setUpAgain={setUpAgain}
      onReload={() => undefined}
    />
  );
}
