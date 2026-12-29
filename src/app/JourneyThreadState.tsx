import type { NautilusJourneyThreadReadiness, NautilusThreadReasonCode } from "../domain/nautilusJourneyThread";
import { journeySetupScreen, type FirstScreenLanguage } from "../domain/journeyFirstScreen";

export type JourneyThreadDisplayState = NautilusJourneyThreadReadiness
  | { kind: "loading" }
  /** CR266: `detail` is the cause the read met, so the surface names more than that it failed. */
  | { kind: "unavailable"; reason: "runtime_read_failed"; detail?: string }
  /** CR168: made by the other build (user or development); not a broken record. */
  | { kind: "unavailable"; reason: "other_build"; message: string };

export function runtimeReadFailure(error: unknown): Extract<JourneyThreadDisplayState, { reason: "runtime_read_failed" }> {
  const detail = (error instanceof Error ? error.message : error === undefined ? "" : String(error)).trim().slice(0, 200);
  return detail ? { kind: "unavailable", reason: "runtime_read_failed", detail } : { kind: "unavailable", reason: "runtime_read_failed" };
}

/**
 * CV-017.DS-004.US-1: a Journey the app set up is offered Start and set up beside Start without setting up,
 * under a notice that says what each does before the click. While the briefing is read the actions wait.
 */
export type JourneySetup = {
  offer: "waiting" | "offered";
  /** CR375: the app is still setting up a Journey it has just created (its folder, then its agreement). */
  settingUp?: boolean;
  /** The folder the agent will work in, as the surface shows it. */
  folder?: string;
  onStartAndSetUp: () => void;
  onStartWithout: () => void;
  /** CR440 (finding 4): the language the screen's sentences are in; English when absent. */
  language?: FirstScreenLanguage;
};

type Props = {
  journeyName: string;
  state: Exclude<JourneyThreadDisplayState, { kind: "ready" }>;
  starting?: boolean;
  startingPhase?: string;
  error?: string;
  onStart?: () => void;
  /**
   * CR107: why starting is unavailable right now, when it is. This surface is the Journey's
   * only surface before it starts — every composer notice is hidden here — so a withheld
   * action must state its reason instead of disappearing.
   */
  startUnavailableReason?: string;
  setup?: JourneySetup;
  /** CR375: the step the reading of the conversation is at, while the Journey opens. */
  openingStep?: JourneyOpeningStep;
  /** CV-015.DS-006: a persona's place has a conversation of its own and is not a Journey, so it is not called one. */
  subject?: "journey" | "persona";
  /** RS034 CR404: My Mirror's first screen, one button; `onPress` is absent while starting is not available. */
  firstStart?: {
    title: string;
    label: string;
    onPress?: () => void;
    intro?: readonly string[];
    /** RS034 CR439: starts the conversation without a message; `onPress` is absent while starting is not available. */
    skip?: { label: string; line: string; onPress?: () => void };
    /** RS034 CR439: the way out to Settings, and to switching Mirrors, while the sidebar is hidden. */
    onOpenSettings?: (() => void) | undefined;
  };
};

/**
 * CR375: where the opening of a Journey is. The conversation is read first; a long Journey spends most of
 * its opening on the history after that; a Journey not started reads its briefing; one the app has just
 * created waits for the app to finish setting it up.
 */
export type JourneyOpeningStep = "conversation" | "history" | "briefing" | "setting_up";

function openingStepLabel(step: JourneyOpeningStep): string {
  switch (step) {
    case "conversation": return "Reading the conversation…";
    case "history": return "Reading the conversation's history…";
    case "briefing": return "Reading the Journey's briefing…";
    case "setting_up": return "Setting up the Journey…";
  }
}

/**
 * CR375: one surface for every wait before a Journey can be used, so the person sees that something is
 * happening and which step it is, and is never offered a choice the app has not settled yet. The bar is
 * the one of starting a Journey; the surface arrives a moment late, so a quick opening does not flicker.
 */
export function JourneyOpening({ journeyName, step }: { journeyName: string; step: JourneyOpeningStep }) {
  return (
    <section className="journey-thread-state journey-opening" role="status" aria-live="polite" aria-busy="true">
      <p className="eyebrow">Opening {journeyName}</p>
      <h2>{openingStepLabel(step)}</h2>
      {step === "setting_up" ? <p>Nautilus is writing its folder and its briefing. The way to start it comes next.</p> : null}
      <div className="journey-thread-progress" aria-hidden="true"><span /></div>
    </section>
  );
}

export function JourneyThreadState({
  journeyName,
  state,
  starting = false,
  startingPhase,
  error,
  onStart,
  startUnavailableReason,
  setup,
  openingStep = "conversation",
  subject = "journey",
  firstStart,
}: Props) {
  const persona = subject === "persona";
  if (state.kind === "loading") {
    return <JourneyOpening journeyName={journeyName} step={openingStep} />;
  }
  if (state.kind === "inconsistent") {
    return (
      <section className="journey-thread-state" role="alert">
        <p className="eyebrow">Nautilus conversation</p>
        <h2>{persona ? "This persona conversation needs recovery" : "This Journey conversation needs recovery"}</h2>
        <p>Nautilus found incomplete or contradictory dedicated-thread authority for {journeyName}. Conversation remains unavailable and no repair will run automatically.</p>
        <small>{reasonLabel(state.reasonCodes)}</small>
      </section>
    );
  }
  if (state.kind === "unavailable" && state.reason === "other_build") {
    return (
      <section className="journey-thread-state" role="status">
        <p className="eyebrow">Nautilus conversation</p>
        <h2>This conversation belongs to another Nautilus build</h2>
        <p>{state.message}</p>
        <p>Open it in the build that made it. Nothing was changed.</p>
      </section>
    );
  }
  if (state.kind === "unavailable") {
    return (
      <section className="journey-thread-state" role="alert">
        <p className="eyebrow">Nautilus conversation</p>
        <h2>{persona ? "This persona conversation could not be loaded" : "This Journey conversation could not be loaded"}</h2>
        <p>Nautilus could not read the dedicated runtime state for {journeyName}. Its authority has not been classified as invalid and no repair will run automatically.</p>
        <small>Availability reason: {state.reason}{state.detail ? ` (${state.detail})` : ""}</small>
      </section>
    );
  }
  if (starting) {
    return (
      <section className="journey-thread-state" role="status" aria-live="polite">
        <p className="eyebrow">Starting {journeyName}</p>
        <h2>{provisioningPhaseLabel(startingPhase)}</h2>
        <p>Preparing one dedicated native pair for {persona ? "this persona's conversation" : "this Journey"}. No model is being invoked.</p>
        <div className="journey-thread-progress" aria-hidden="true"><span /></div>
      </section>
    );
  }
  // RS034 CR404: the person who has just arrived sees the Journey's name and one thing to do.
  if (firstStart) {
    return (
      <section className="journey-thread-state journey-first-start" role="status">
        {firstStart.onOpenSettings ? <button type="button" className="journey-first-settings" onClick={firstStart.onOpenSettings} title="Settings, where you can also switch Mirrors">Settings</button> : null}
        <h2>{firstStart.title}</h2>
        {firstStart.intro?.map((paragraph) => <p key={paragraph}>{paragraph}</p>)}
        {error ? <p className="journey-thread-error">Start did not complete: {error}</p> : null}
        <div className="journey-first-actions">
          <button type="button" className="journey-thread-start" disabled={!firstStart.onPress} onClick={firstStart.onPress}>{firstStart.label}</button>{firstStart.skip ? <button type="button" className="journey-first-skip" disabled={!firstStart.skip.onPress} onClick={firstStart.skip.onPress}>{firstStart.skip.label}</button> : null}
        </div>
        {firstStart.skip ? <p className="journey-first-skip-line">{firstStart.skip.line}</p> : null}
        {startUnavailableReason ? <p className="journey-thread-unavailable" role="status">{startUnavailableReason}</p> : null}
      </section>
    );
  }
  if (setup?.offer === "waiting") {
    return <JourneyOpening journeyName={journeyName} step={setup.settingUp ? "setting_up" : "briefing"} />;
  }
  if (setup?.offer === "offered") {
    const enabled = Boolean(onStart);
    // CR440 (finding 4): as a persona's desk is set up, a title, one sentence, the two ways in and the folder.
    const words = journeySetupScreen(journeyName, setup.language ?? "en");
    return (
      <section className="journey-thread-state journey-setup-screen" role="status">
        <p className="eyebrow">Nautilus conversation</p>
        <h2>{words.title}</h2>
        <p>{words.sentence}</p>
        {error ? <p className="journey-thread-error">Start did not complete: {error}</p> : null}
        <div className="journey-thread-actions">
          <button type="button" className="journey-thread-start" disabled={!enabled} onClick={setup.onStartAndSetUp}>Start and set up</button>
          <button type="button" className="journey-thread-start secondary-button" disabled={!enabled} onClick={setup.onStartWithout}>Start without setting up</button>
        </div>
        {setup.folder ? <p className="journey-setup-folder">{words.folderLabel} <code>{setup.folder}</code></p> : null}
        {startUnavailableReason ? <p className="journey-thread-unavailable" role="status">{startUnavailableReason}</p> : null}
      </section>
    );
  }
  return (
    <section className="journey-thread-state" role="status">
      <p className="eyebrow">Nautilus conversation</p>
      <h2>{persona ? `${journeyName} has not started its conversation` : "This Journey has not started in Nautilus"}</h2>
      <p>{persona ? `${journeyName} does not yet have a continuous conversation.` : `${journeyName} does not yet have a dedicated Nautilus conversation.`}</p>
      {error ? <p className="journey-thread-error">Start did not complete: {error}</p> : null}
      {onStart || startUnavailableReason ? (
        <button
          type="button"
          className="journey-thread-start"
          disabled={!onStart}
          onClick={onStart}
        >{persona ? (error ? "Retry starting the conversation" : "Start conversation") : (error ? "Retry starting this Journey" : "Start this Journey")}</button>
      ) : null}
      {startUnavailableReason ? <p className="journey-thread-unavailable" role="status">{startUnavailableReason}</p> : null}
    </section>
  );
}

function provisioningPhaseLabel(phase?: string) {
  switch (phase) {
    // CR375: Start and set up writes the app's sections into the briefing before anything else.
    case "writing_briefing": return "Writing the Journey's briefing…";
    case "reserving_operation": return "Reserving dedicated generation…";
    case "creating_pi_session": return "Creating native Pi session…";
    case "creating_mirror_conversation": return "Creating Mirror conversation…";
    case "activating_journey_context": return "Activating Journey context…";
    case "verifying_authority": return "Verifying dedicated authority…";
    case "publishing_ready_thread": return "Opening situated conversation…";
    default: return "Creating dedicated conversation…";
  }
}

function reasonLabel(reasons: NautilusThreadReasonCode[]) {
  return `Recovery reason: ${reasons.join(", ")}`;
}
