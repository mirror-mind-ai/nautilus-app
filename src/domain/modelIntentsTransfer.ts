// RS034 CR427: Model Intents leave the machine as a file and come back in. The file is the store's own
// text (`serializeModelIntents`), which holds labels, models and thinking levels and never a key. An
// import is planned before it is applied: the plan says what is new, which names the person already
// uses and which models this machine cannot run, and nothing changes until the person chooses to
// replace their intents with the file's or to add the file's new ones (the Navigator, 2026-12-29:
// never merge silently). A model this machine lacks stays in its intent, marked as the list marks it.
import { unavailableModelReason, type ModelAvailabilityEntry, type ModelSelection } from "./modelAvailability";
import {
  MODEL_INTENTS_MAX,
  modelIntentProviderOrder,
  normalizeModelIntentLabel,
  parseModelIntents,
  serializeModelIntents,
  type ModelIntent,
  type ModelIntents,
} from "./modelIntents";

/** The same bound as the store's file on the native side. */
export const MODEL_INTENTS_FILE_MAX_BYTES = 64 * 1024;

export type ModelIntentsImportPlan =
  | { ok: false; reason: string }
  | {
    ok: true;
    incoming: ModelIntents;
    /** The file's intents whose name the person does not use yet. */
    added: ModelIntent[];
    /** The file's intents whose name the person already uses; adding keeps the person's. */
    clashing: ModelIntent[];
    unavailable: Array<{ label: string; model: string; reason: string }>;
    /** Why adding cannot be done, when it cannot. Replacing always can. */
    addRefusal?: string;
  };

export type ModelIntentsImportChoice = "replace" | "add";

const sameName = (left: string, right: string) => normalizeModelIntentLabel(left).toLowerCase() === normalizeModelIntentLabel(right).toLowerCase();

export function planModelIntentsImport(
  current: ModelIntents,
  text: string,
  catalog: readonly ModelAvailabilityEntry[],
): ModelIntentsImportPlan {
  const refuse = (why: string): ModelIntentsImportPlan => ({ ok: false, reason: `This file is not a set of Model Intents: ${why}` });
  if (new TextEncoder().encode(text).length > MODEL_INTENTS_FILE_MAX_BYTES) return refuse("it is larger than such a file can be.");
  let decoded: unknown;
  try {
    decoded = JSON.parse(text);
  } catch {
    return refuse("it is not JSON.");
  }
  let incoming: ModelIntents;
  try {
    incoming = parseModelIntents(decoded);
  } catch (failure) {
    return refuse(failure instanceof Error ? failure.message : String(failure));
  }
  const clashing = incoming.intents.filter((intent) => current.intents.some((mine) => sameName(mine.label, intent.label)));
  const added = incoming.intents.filter((intent) => !clashing.includes(intent));
  const unavailable = incoming.intents.flatMap((intent) => intent.bindings.flatMap((binding) => {
    const reason = missingModelReason(catalog, binding.model);
    return reason ? [{ label: intent.label, model: `${binding.model.provider}/${binding.model.model}`, reason }] : [];
  }));
  const addRefusal = current.intents.length + added.length > MODEL_INTENTS_MAX
    ? `Adding them would pass twelve intents, the limit. Remove some of yours, or replace yours with the file's.`
    : undefined;
  return { ok: true, incoming, added, clashing, unavailable, ...(addRefusal ? { addRefusal } : {}) };
}

/**
 * Why this machine cannot run a model the file names: the reason the list of intents already gives,
 * or, for a model the machine's catalog does not list at all, that it is not here. The intent keeps it.
 */
function missingModelReason(catalog: readonly ModelAvailabilityEntry[], model: ModelSelection): string | undefined {
  const known = unavailableModelReason(catalog, model);
  if (known) return known;
  if (catalog.length === 0 || catalog.some((entry) => entry.provider === model.provider && entry.model === model.model)) return undefined;
  return `This machine has no model ${model.provider}/${model.model}. The intent keeps it, and choosing the intent uses its other models.`;
}

export function applyModelIntentsImport(
  current: ModelIntents,
  plan: Extract<ModelIntentsImportPlan, { ok: true }>,
  choice: ModelIntentsImportChoice,
): ModelIntents {
  if (choice === "replace") return plan.incoming;
  if (plan.addRefusal) throw new Error(plan.addRefusal);
  const used = new Set(current.intents.map((intent) => intent.id));
  const added = plan.added.map((intent) => {
    let id = intent.id;
    for (let suffix = 2; used.has(id); suffix += 1) id = `${intent.id.slice(0, 76)}-${suffix}`;
    used.add(id);
    return { ...intent, id };
  });
  const order = modelIntentProviderOrder(current);
  const providerOrder = current.providerOrder.length === 0 && plan.incoming.providerOrder.length === 0
    ? []
    : [...order, ...modelIntentProviderOrder(plan.incoming).filter((provider) => !order.includes(provider))];
  // Written and read again, so the result is held to what a saved store is.
  return parseModelIntents(JSON.parse(serializeModelIntents({ ...current, providerOrder, intents: [...current.intents, ...added] })));
}
