import { invoke } from "@tauri-apps/api/core";
import type { JourneyGround, JourneyGroundPreview, JourneyGroundRequest } from "../domain/journeyGround";

/**
 * CV-017.DS-001.TS-2: make the folder of a Journey about to be created, with its five starting
 * files. The native side plans the folder from a tree it reads just now, or fills the folder the
 * person chose, and never overwrites or removes anything.
 */
export async function createJourneyGround(request: JourneyGroundRequest): Promise<JourneyGround> {
  return invoke<JourneyGround>("create_journey_ground", { request });
}

/**
 * CV-017.DS-001.US-1: the folder the create path would use for this slug and parent, or for the folder
 * the person chose, and which starting files it would add. Reads; makes nothing.
 */
export async function previewJourneyGround(request: { slug: string; parentId: string | null; folder?: string }): Promise<JourneyGroundPreview> {
  return invoke<JourneyGroundPreview>("preview_journey_ground", { request });
}
