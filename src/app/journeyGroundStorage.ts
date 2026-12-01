import { invoke } from "@tauri-apps/api/core";
import type { GroundOutcome, JourneyGroundPreview, JourneyGroundRequest, PreparedGround, SettledGround } from "../domain/journeyGround";

/**
 * CV-017.DS-001.TS-2: make the folder of a Journey about to be created, empty. The native side plans the
 * folder from a tree it reads just now, or takes the folder the person chose, and never replaces anything.
 */
export async function prepareJourneyGround(request: JourneyGroundRequest): Promise<PreparedGround> {
  return invoke<PreparedGround>("prepare_journey_ground", { request });
}

/**
 * CV-017.DS-001.TS-3: the last step, once the Core has answered. A registered Journey gets its three
 * folders and five starting files; a refused one gets back the folders the prepare made. The native side
 * acts only on the folder the prepare answered. CV-017.DS-003.TS-3: the files are in the Journey's language
 * when the app has them in it, and in English otherwise.
 */
export async function settleJourneyGround(request: { folder: string; name: string; description: string; outcome: GroundOutcome; language: string }): Promise<SettledGround> {
  return invoke<SettledGround>("settle_journey_ground", { request });
}

/**
 * CV-017.DS-001.US-1: the folder the create path would use for this slug and parent, or for the folder
 * the person chose, and which starting files it would add. Reads; makes nothing.
 */
export async function previewJourneyGround(request: { slug: string; parentId: string | null; folder?: string }): Promise<JourneyGroundPreview> {
  return invoke<JourneyGroundPreview>("preview_journey_ground", { request });
}
