import { invoke } from "@tauri-apps/api/core";
import { normalizePersonaDeskCanvas, type PersonaDeskCanvas } from "../domain/personaDeskCanvas";

/** RS045.CR419: the canvas of a persona's desk; the native side finds the desk by the persona's id alone. */
export async function readPersonaDeskCanvas(persona: string): Promise<PersonaDeskCanvas> {
  const payload = await invoke<unknown>("read_persona_desk_canvas", { persona });
  return normalizePersonaDeskCanvas(payload);
}
