import { invoke } from "@tauri-apps/api/core";
import { sanitizeJourneyMemoryRead, sanitizePersonaMemoryRead, type JourneyMemoryRead, type PersonaMemoryRead } from "../domain/journeyMemory";

/** What Mirror kept from one Journey, read from the active home through the host. */
export async function readJourneyMemories(journeyId: string): Promise<JourneyMemoryRead> {
  const read = sanitizeJourneyMemoryRead(await invoke<unknown>("list_journey_memories", { journeyId }));
  if (!read) throw new Error("Mirror answered without this Journey's memories.");
  return read;
}

/** CV-015.DS-005.US-3: what Mirror learned with one persona, in any Journey, through the host. */
export async function readPersonaMemories(personaId: string): Promise<PersonaMemoryRead> {
  const read = sanitizePersonaMemoryRead(personaId, await invoke<unknown>("list_persona_memories", { personaId }));
  if (!read) throw new Error("Mirror answered without this persona's memories.");
  return read;
}
