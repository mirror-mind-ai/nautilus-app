import { isClaudeSignedOutFailure } from "./claudeSignIn";
import { isUsageLimitRefusal, usageResetLabel, type UsageWindowView } from "../domain/usageLimits";

type ProviderFailureLineProps = {
  failure: string;
  onOpenModelProviders?: () => void;
  /** The usage window of the selected model's account that is reached, when the app has read one. */
  reachedUsageLimit?: UsageWindowView;
  /** Test seam, Unix seconds. */
  now?: number;
};

/**
 * What the provider said when a turn ended in failure (CR159). CR262: when it is Claude Code saying
 * it has no sign-in, the line names that and opens Model providers, where Claude can be signed in
 * again, instead of repeating a command meant for a terminal.
 *
 * A refusal for usage arrives as the provider's raw error. When the app has read that a usage window
 * of this account is reached, the line says so and when the window resets; the provider's own words
 * stay in the title. Without that reading the refusal is repeated as it came, because a provider
 * also refuses for reasons the usage windows do not show.
 */
export function ProviderFailureLine({ failure, onOpenModelProviders, reachedUsageLimit, now }: ProviderFailureLineProps) {
  if (isClaudeSignedOutFailure(failure)) {
    return (
      <p className="provider-terminal-failure">
        Claude is signed out, so this turn could not run.{" "}
        {onOpenModelProviders ? <button className="secondary-button" type="button" onClick={onOpenModelProviders}>Sign in to Claude</button> : "Sign in again in Settings, Model providers."}
      </p>
    );
  }
  if (reachedUsageLimit && isUsageLimitRefusal(failure)) {
    const reset = usageResetLabel(reachedUsageLimit.resetsAt, now ?? Date.now() / 1000);
    return (
      <p className="provider-terminal-failure" title={`The provider reported: ${failure}`}>
        This account's usage limit ({reachedUsageLimit.label}) is reached, so this turn could not run. It resets {reset}; until then another model can continue.
      </p>
    );
  }
  return <p className="provider-terminal-failure">The provider reported: {failure}</p>;
}
