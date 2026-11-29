import { invoke } from "@tauri-apps/api/core";
import type { JourneyGround, JourneyGroundRequest } from "../domain/journeyGround";

/**
 * CV-017.DS-001.TS-2: make the folder of a Journey about to be created, with its five starting
 * files. The native side plans the folder from a tree it reads just now, or fills the folder the
 * person chose, and never overwrites or removes anything.
 */
export async function createJourneyGround(request: JourneyGroundRequest): Promise<JourneyGround> {
  return invoke<JourneyGround>("create_journey_ground", { request });
}
