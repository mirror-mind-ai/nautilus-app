import { invoke } from "@tauri-apps/api/core";
import { CANVAS_HTML_FILE_NAME, normalizeJourneyCanvas, type JourneyCanvas } from "../domain/journeyCanvas";

/**
 * CR112: reads the drawing a Journey's agent keeps, plus whether standing instructions exist.
 * A dedicated command is required because the bounded document reader answers per relative path
 * and this surface needs both conventional files resolved against the Journey root at once.
 */
export async function readJourneyCanvas(journeyId: string): Promise<JourneyCanvas> {
  const payload = await invoke<unknown>("read_journey_canvas", { journeyId });
  return normalizeJourneyCanvas(payload);
}

/**
 * CR396: "View in Browser" opens `canvas.html` itself with the system's handler, the command that
 * already opens a Journey's documents inside its bounds. Printing and sharing happen there.
 */
export async function openJourneyCanvasInBrowser(journeyId: string): Promise<void> {
  await invoke("open_journey_document", { journeyId, relativePath: CANVAS_HTML_FILE_NAME });
}

/** CR396: a link in the HTML canvas opens in the browser; the command accepts http and https only. */
export async function openCanvasLink(url: string): Promise<void> {
  await invoke("open_external_url", { url });
}
