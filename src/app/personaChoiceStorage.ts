import { invoke } from "@tauri-apps/api/core";
import { parsePersonaChoices, persistedPersonaChoices, type PersonaChoices } from "../domain/personaChoice";

/** CV-015.DS-007.US-1: who answers in each Journey conversation, kept in the bound home's state. */
export async function loadPersonaChoices(): Promise<PersonaChoices> {
  const payload = await invoke<string | null>("load_persona_choices");
  if (!payload) return {};
  return parsePersonaChoices(JSON.parse(payload));
}

let saveChain: Promise<void> = Promise.resolve();

export function savePersonaChoices(choices: PersonaChoices): Promise<void> {
  const payload = JSON.stringify(persistedPersonaChoices(choices));
  saveChain = saveChain.catch(() => undefined).then(() => invoke("save_persona_choices", { payload }));
  return saveChain;
}
