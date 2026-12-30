import { invoke } from "@tauri-apps/api/core";
import {
  createEmptyModelIntents,
  parseModelIntents,
  serializeModelIntents,
  type ModelIntents,
} from "../domain/modelIntents";

// CR078: an absent store is an empty one. A Navigator who has defined no intents is in a
// valid state, not a failed load.
export async function loadModelIntents(): Promise<ModelIntents> {
  const payload = await invoke<string | null>("load_model_intents");
  if (payload === null) return createEmptyModelIntents();
  let decoded: unknown;
  try {
    decoded = JSON.parse(payload);
  } catch {
    throw new Error("Model intents contain malformed JSON.");
  }
  return parseModelIntents(decoded);
}

/** RS034 CR427: the store's text to a file the person chooses; the path written, or nothing if they cancelled. */
export async function exportModelIntents(intents: ModelIntents): Promise<string | undefined> {
  return (await invoke<string | null>("export_model_intents", { payload: serializeModelIntents(intents) })) ?? undefined;
}

/** RS034 CR427: the text of a file the person chooses, read and bounded natively and checked by the caller. */
export async function readModelIntentsFile(): Promise<string | undefined> {
  return (await invoke<string | null>("read_model_intents_file")) ?? undefined;
}

export async function saveModelIntents(intents: ModelIntents): Promise<void> {
  await invoke("save_model_intents", { payload: serializeModelIntents(intents) });
}
