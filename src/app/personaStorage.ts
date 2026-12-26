import { invoke } from "@tauri-apps/api/core";
import { sanitizePersona, type Persona, type PersonaChanges } from "../domain/personaEditing";
import { sanitizePersonaDeletionPreview, type PersonaCreation, type PersonaDeletionPreview } from "../domain/personaLifecycle";
import {
  sanitizePersonaRenameFinish,
  sanitizePersonaRenamePreview,
  type PersonaRenameFinish,
  type PersonaRenamePreview,
  type PersonaRenameRequest,
} from "../domain/personaRename";

const UNREADABLE = "Mirror answered without the persona.";
const DELETION_UNREADABLE = "Mirror's list of what this persona holds could not be read.";
const RENAME_UNREADABLE = "Mirror's list of what this persona's id carries could not be read.";

/** CR223: Mirror's backup, and what Nautilus could not remove of its own after the Core deleted. */
export type PersonaDeletionReceipt = { backup: string | null; problem: string | null };

/** CR217: one persona whole, as the Core keeps it. */
export async function readPersona(persona: string): Promise<Persona> {
  const answer = sanitizePersona(await invoke<unknown>("read_persona", { persona }));
  if (!answer) throw new Error(UNREADABLE);
  return answer;
}

/** CR217: change the fields in `changes`, refused when the persona changed since `expectedUpdatedAt`. */
export async function updatePersona(persona: string, expectedUpdatedAt: string, changes: PersonaChanges): Promise<Persona> {
  const answer = sanitizePersona(await invoke<unknown>("update_persona", { request: { persona, expectedUpdatedAt, ...changes } }));
  if (!answer) throw new Error(UNREADABLE);
  return answer;
}

/** CR222: create a persona; it answers as `readPersona` reads it, so the edit screen takes it back. */
export async function createPersona(request: PersonaCreation): Promise<Persona> {
  const answer = sanitizePersona(await invoke<unknown>("create_persona", { request }));
  if (!answer) throw new Error(UNREADABLE);
  return answer;
}

/** CR223: what deleting `persona` takes, from the Core and from this device. */
export async function previewPersonaDeletion(persona: string): Promise<PersonaDeletionPreview> {
  const answer = sanitizePersonaDeletionPreview(await invoke<unknown>("preview_persona_deletion", { persona }));
  if (!answer) throw new Error(DELETION_UNREADABLE);
  return answer;
}

/** CR223: delete `persona` as the preview with `expectedDigest` showed it. */
export async function deletePersona(persona: string, expectedDigest: string): Promise<PersonaDeletionReceipt> {
  const answer = await invoke<unknown>("delete_persona", { persona, expectedDigest });
  const receipt = answer as Partial<PersonaDeletionReceipt> | null;
  return {
    backup: typeof receipt?.backup === "string" ? receipt.backup : null,
    problem: typeof receipt?.problem === "string" ? receipt.problem : null,
  };
}

/** RS045 CR423: Mirror's backup, the persona under its new id, and what Nautilus could not move of its own. */
export type PersonaRenameReceipt = { backup: string | null; problems: string[] };

/** RS045 CR423: what changing the id would move, in Mirror and here, and why not now. */
export async function previewPersonaRename({ persona, newPersona, name }: PersonaRenameRequest): Promise<PersonaRenamePreview> {
  const answer = sanitizePersonaRenamePreview(await invoke<unknown>("preview_persona_rename", { persona, newPersona, name }));
  if (!answer) throw new Error(RENAME_UNREADABLE);
  return answer;
}

/** RS045 CR423: change the id as the preview with `expectedDigest` showed it; the desk folder too when `renameDesk`. */
export async function renamePersona(
  { persona, newPersona, name }: PersonaRenameRequest,
  expectedDigest: string,
  renameDesk: boolean,
): Promise<PersonaRenameReceipt> {
  const answer = await invoke<unknown>("rename_persona", { persona, newPersona, name, expectedDigest, renameDesk });
  const receipt = answer as { backup?: unknown; problems?: unknown } | null;
  return {
    backup: typeof receipt?.backup === "string" ? receipt.backup : null,
    problems: Array.isArray(receipt?.problems) ? receipt.problems.filter((problem): problem is string => typeof problem === "string") : [],
  };
}

/** RS045 CR423: a rename Mirror made and Nautilus has not finished moving, tried again. */
export async function finishPersonaRename(): Promise<PersonaRenameFinish> {
  return sanitizePersonaRenameFinish(await invoke<unknown>("finish_persona_rename"));
}
