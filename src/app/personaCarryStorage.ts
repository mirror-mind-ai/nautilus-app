import { invoke } from "@tauri-apps/api/core";
import { emptyPersonaCarryState, parsePersonaCarryState, type PersonaCarryState } from "../domain/personaCarry";

/** CV-015.DS-005.US-2: the record of carried threads, kept in the bound home's state. */
export async function loadPersonaCarries(): Promise<PersonaCarryState> {
  const payload = await invoke<string | null>("load_persona_carries");
  if (!payload) return emptyPersonaCarryState();
  return parsePersonaCarryState(JSON.parse(payload));
}

let saveChain: Promise<void> = Promise.resolve();

export function savePersonaCarries(state: PersonaCarryState): Promise<void> {
  const payload = JSON.stringify({ schemaVersion: "1.0.0", carries: state.carries });
  saveChain = saveChain.then(() => invoke("save_persona_carries", { payload }));
  return saveChain;
}

/** The persona's own conversation, and the Core's holder, checked before a carried message is written (D5). */
export async function checkCarriedSource(personaId: string, sourceConversationId: string): Promise<void> {
  await invoke("check_carried_source", { personaId, sourceConversationId });
}
