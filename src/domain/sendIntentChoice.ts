// CR433: the Model Intent can be chosen in one of two forms. Below the composer, as it always was,
// the choice is the conversation's own and every send uses it. When sending, the send button and
// Enter open the list of intents, and the one chosen there runs that turn only: nothing is written,
// so a choice made for one message never becomes the default of the next.
import { orderedModelIntentBindings, type ModelIntent, type ModelIntentBinding, type ModelIntents } from "./modelIntents";
import { unavailableModelReason, type ModelAvailabilityEntry } from "./modelAvailability";

export type IntentChoiceForm = "composer" | "send";

export const INTENT_CHOICE_FORMS: readonly { id: IntentChoiceForm; label: string }[] = [
  { id: "composer", label: "Below the composer" },
  { id: "send", label: "When sending" },
];

export function parseIntentChoiceForm(value: unknown): IntentChoiceForm | undefined {
  return value === "composer" || value === "send" ? value : undefined;
}

/**
 * An intent offered in the list: the models of it that can run, in provider order, and the first of
 * them, the one choosing it by name would run (CR256); none when no provider can.
 */
export type SendIntentChoice = { intent: ModelIntent; runnable: ModelIntentBinding[]; binding?: ModelIntentBinding };

/** The intent and binding a send runs with, chosen for that send alone. */
export type TurnIntent = { intent: ModelIntent; binding: ModelIntentBinding };

export function sendIntentChoices(
  store: ModelIntents,
  catalog: readonly ModelAvailabilityEntry[],
): SendIntentChoice[] {
  return store.intents.map((intent) => {
    const runnable = orderedModelIntentBindings(store, intent).filter((binding) => !unavailableModelReason(catalog, binding.model));
    return runnable.length > 0 ? { intent, runnable, binding: runnable[0] } : { intent, runnable };
  });
}

export type SendIntentRoute =
  | { kind: "as_today" }
  | { kind: "ask" }
  | ({ kind: "straight" } & TurnIntent);

/**
 * Whether a send opens the list. The Navigator, 2026-12-27: with no intents the turn goes as it
 * always did, with one it goes straight with that one, and a correction to a running turn or a
 * message waiting in a queue never asks, because it does not start a turn of its own purpose.
 */
export function sendIntentRoute(
  input: { form: IntentChoiceForm; steering: boolean; queued: boolean; empty: boolean },
  store: ModelIntents,
  catalog: readonly ModelAvailabilityEntry[],
): SendIntentRoute {
  if (input.form !== "send" || input.steering || input.queued || input.empty) return { kind: "as_today" };
  if (store.intents.length === 0) return { kind: "as_today" };
  if (store.intents.length === 1) {
    const [only] = sendIntentChoices(store, catalog);
    return only.binding ? { kind: "straight", intent: only.intent, binding: only.binding } : { kind: "as_today" };
  }
  return { kind: "ask" };
}

/** What is known of the last turn: the intent it was sent with, or only the model it ran on. */
export type LastTurnIntent = { intentId?: string; providerModel?: string };

/**
 * The list opens on the intent of the last turn, so Enter twice repeats it; failing that, on an
 * intent whose binding runs the model the last turn ran on; failing that, on the first that can run.
 */
export function firstSendIntentIndex(choices: readonly SendIntentChoice[], last: LastTurnIntent | undefined): number {
  const runnable = (index: number) => index >= 0 && Boolean(choices[index].binding);
  const byIntent = last?.intentId ? choices.findIndex((choice) => choice.intent.id === last.intentId) : -1;
  if (runnable(byIntent)) return byIntent;
  const byModel = last?.providerModel
    ? choices.findIndex((choice) => bindingIndexOf(choice, last.providerModel) >= 0)
    : -1;
  if (runnable(byModel)) return byModel;
  return Math.max(0, choices.findIndex((choice) => Boolean(choice.binding)));
}

/** The next intent that can run in the direction of the arrow, wrapping at the ends. */
export function movedSendIntentIndex(choices: readonly SendIntentChoice[], from: number, step: 1 | -1): number {
  for (let offset = 1; offset <= choices.length; offset += 1) {
    const index = (from + step * offset + choices.length * offset) % choices.length;
    if (choices[index].binding) return index;
  }
  return from;
}

function bindingIndexOf(choice: SendIntentChoice, providerModel: string | undefined): number {
  if (!providerModel) return -1;
  return choice.runnable.findIndex((binding) => `${binding.model.provider}/${binding.model.model}` === providerModel);
}

/**
 * The Navigator, 2026-12-27: the model each line opens on. The line the list opens on shows the
 * model the last turn ran, when it is one of its intent's; every other line shows its first.
 */
export function firstSendBindings(choices: readonly SendIntentChoice[], last: LastTurnIntent | undefined): Record<string, number> {
  const opening = choices[firstSendIntentIndex(choices, last)];
  return Object.fromEntries(choices.map((choice) => {
    const ran = choice === opening ? bindingIndexOf(choice, last?.providerModel) : -1;
    return [choice.intent.id, Math.max(0, ran)];
  }));
}

/** The next model of an intent on the side arrows, wrapping; an intent with one model stays. */
export function movedSendBinding(choice: SendIntentChoice, from: number, step: 1 | -1): number {
  const count = choice.runnable.length;
  return count < 2 ? from : (from + step + count) % count;
}
