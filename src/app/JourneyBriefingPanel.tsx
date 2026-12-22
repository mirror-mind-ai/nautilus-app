import { briefingBodyOf, type BriefingReadStatus } from "../domain/journeyBriefing";
import { briefingCheckLines, checkBriefing } from "../domain/journeyBriefingCheck";
import type { JourneyLanguage } from "../domain/journeyLanguages";
import { ArtifactMarkdown } from "./ArtifactMarkdown";

type JourneyBriefingPanelProps = {
  /** CV-017.DS-002.US-1: the Journey whose briefing the check compares with the app's text. */
  journeyId?: string;
  /** CR263: the Journey's content whole, as Mirror keeps it; the panel decides what of it to show. */
  briefing?: string;
  status: BriefingReadStatus;
  error?: string;
  /** CV-017.DS-003.TS-3: the language the app keeps for this Journey, which the briefing check compares with. */
  language?: JourneyLanguage;
  /** CV-017.DS-004.US-3: one line saying the Journey's level, for a Journey the app set up. */
  levelLine?: string;
  setUpAgain?: BriefingSetUpAgain;
  /** Asks Mirror for the briefing again. */
  onReload: () => void;
};

/**
 * CR401 (RS040): the Journey's briefing as a view of its own, first of the Maps. It lived in the
 * Agentic Field since CR156, beside the files of the working folder, though it is another thing:
 * the identity layer Mirror keeps for the Journey and the agent reads every turn. The document is
 * the one the Field used to show; what is new is where it lives and that it can be reloaded here.
 */
export function JourneyBriefingPanel({ journeyId, briefing, status, error, language, levelLine, setUpAgain, onReload }: JourneyBriefingPanelProps) {
  return (
    <div className="journey-briefing-view" aria-label="Journey Briefing">
      <header className="journey-briefing-header">
        <p className="journey-briefing-subject">Kept by Mirror for this Journey, not a workspace file</p>
        <button
          type="button"
          className="journey-memory-reload"
          onClick={onReload}
          disabled={status === "loading"}
          aria-label="Reload the briefing"
          title="Reload the briefing"
        >
          <span aria-hidden="true">↻</span>
        </button>
      </header>
      <BriefingDocument journeyId={journeyId} briefing={briefing} status={status} error={error} language={language} levelLine={levelLine} setUpAgain={setUpAgain} />
    </div>
  );
}

// CR156 iteration 3: the briefing rendered in the same viewer as a file, as markdown, with no
// presence marker and none of the old admitted-context notes. Its content lives in the Journey
// registry, not in a workspace file, so it is selected from its own entry rather than the tree.
export function BriefingDocument({ journeyId, briefing, status, error, language, levelLine, setUpAgain, emptyText = "This Journey records no briefing text yet." }: { journeyId?: string; briefing?: string; status: BriefingReadStatus; error?: string; language?: JourneyLanguage; levelLine?: string; setUpAgain?: BriefingSetUpAgain; /** CV-015.DS-004.US-3: what an empty briefing says in a persona's place. */ emptyText?: string }) {
  // CR263: the whole content, minus the title, Status and Stage the app shows elsewhere.
  const body = briefing ? briefingBodyOf(briefing) : "";
  return (
    <article className="journey-documentation-content journey-documentation-briefing">
      {status === "ready" && briefing && body && journeyId ? <BriefingCheckFindings lines={[...briefingCheckLines(checkBriefing(briefing, journeyId, language)), ...(levelLine ? [levelLine] : [])]} /> : null}
      {status === "ready" && setUpAgain ? <BriefingSetUpAgainAction {...setUpAgain} /> : null}
      <div className="journey-documentation-body content-markdown">
        {status === "loading"
          ? <p className="journey-documentation-briefing-empty" role="status">Reading the briefing from Mirror…</p>
          : status === "failed"
            ? <p className="journey-documentation-briefing-empty" role="alert">Mirror could not give this briefing. {error ?? "Use Reload to try again."}</p>
            : body
              ? <ArtifactMarkdown content={body} />
              : <p className="journey-documentation-briefing-empty">{emptyText}</p>}
      </div>
    </article>
  );
}

/** CR375: setting the Journey up again from its briefing, and why it cannot now, when it cannot. */
export type BriefingSetUpAgain = { onSetUpAgain: () => void; refusal?: string; /** CV-015.DS-004.US-3: a persona's desk, set up again. */ subject?: "journey" | "desk" };

// CR375 (CV-017.DS-006.US-1): what the gesture does, said before the click, like Start and set up.
function BriefingSetUpAgainAction({ onSetUpAgain, refusal, subject = "journey" }: BriefingSetUpAgain) {
  const label = subject === "desk" ? "Set up desk again" : "Set up this Journey again";
  return (
    <section className="journey-briefing-setup-again" aria-label={label}>
      <p>
        Places the setup message in the composer, brought up to date with this version of Nautilus, for you to read,
        change and send. The agent compares it with what this {subject === "desk" ? "desk" : "Journey"} already has and changes only what differs.
      </p>
      <button type="button" className="secondary-button" disabled={Boolean(refusal)} onClick={onSetUpAgain}>{label}</button>
      {refusal ? <p className="journey-briefing-setup-again-refusal" role="status">{refusal}</p> : null}
    </section>
  );
}

// CV-017.DS-002.US-1: what the briefing check found, as quiet sentences under the title. Findings only:
// nothing here approves, fixes or asks.
function BriefingCheckFindings({ lines }: { lines: string[] }) {
  return (
    <section className="journey-briefing-check" aria-label="What the check found">
      {lines.map((line) => <p key={line}>{line}</p>)}
    </section>
  );
}
