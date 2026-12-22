import { invoke } from "@tauri-apps/api/core";
import { sanitizePersonaBriefing, type PersonaBriefing } from "../domain/personaDeskAgreement";
import { parseDeskPlan, parseDeskState, type DeskPlanAnswer, type DeskState } from "../domain/personaDeskSetup";
import { parsePersonaJournal, type PersonaJournal } from "../domain/personaJournal";

/**
 * CV-015.DS-002: the native commands of a persona's desk and briefing. Each answer is read for the shape the
 * app depends on; an answer that is not one is a failure in words, never a guess.
 */
const PLAN_UNREADABLE = "Nautilus could not read where this desk would be.";
const STATE_UNREADABLE = "Nautilus could not read whether this persona has a desk.";
const BRIEFING_UNREADABLE = "Mirror answered without this persona's briefing.";
const JOURNAL_UNREADABLE = "Nautilus answered without this persona's journal.";

/** Where a persona's desk would be set up, or the folder chosen judged by the same rules; makes nothing. */
export async function planPersonaDesk(persona: string, folder?: string): Promise<DeskPlanAnswer> {
  const answer = parseDeskPlan(await invoke<unknown>("plan_persona_desk", { persona, folder: folder ?? null }));
  if (!answer) throw new Error(PLAN_UNREADABLE);
  return answer;
}

/** None, ready, or gone with where it was. */
export async function personaDeskState(persona: string): Promise<DeskState> {
  const answer = parseDeskState(await invoke<unknown>("persona_desk_state", { persona }));
  if (!answer) throw new Error(STATE_UNREADABLE);
  return answer;
}

/** Make the desk at `folder`, have Mirror record it and write its starting files in the language. */
export async function setUpPersonaDesk(persona: string, folder: string, language: string): Promise<{ folder: string }> {
  const answer = await invoke<{ folder?: unknown }>("set_up_persona_desk", { persona, folder, language });
  if (!answer || typeof answer.folder !== "string") throw new Error(PLAN_UNREADABLE);
  return { folder: answer.folder };
}

export async function readPersonaBriefing(persona: string): Promise<PersonaBriefing> {
  const answer = sanitizePersonaBriefing(await invoke<unknown>("read_persona_briefing", { persona }));
  if (!answer) throw new Error(BRIEFING_UNREADABLE);
  return answer;
}

export async function writePersonaBriefing(persona: string, content: string, expectedUpdatedAt: string | null): Promise<unknown> {
  return invoke<unknown>("write_persona_briefing", { persona, content, expectedUpdatedAt });
}

/** CV-015.DS-004.TS-1: the journal of the desk the Core recorded; the frontend names no path. */
export async function readPersonaJournal(persona: string): Promise<PersonaJournal> {
  const answer = parsePersonaJournal(await invoke<unknown>("read_persona_journal", { persona }));
  if (!answer) throw new Error(JOURNAL_UNREADABLE);
  return answer;
}

/** The recorded desk, opened in the system's file manager; refused in words when it is not there. */
export async function openPersonaDesk(persona: string): Promise<void> {
  await invoke("open_persona_desk", { persona });
}
