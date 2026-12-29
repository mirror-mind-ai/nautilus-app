import { invoke } from "@tauri-apps/api/core";
import { validatePngDataUrl } from "../domain/imageDataUrl";

const validateImageDataUrl = validatePngDataUrl;

export async function importJourneyCustomImage(journeyId: string): Promise<string | undefined> {
  const value = await invoke<string | null>("import_journey_custom_image", { journeyId });
  if (value === null) return undefined;
  const validated = validateImageDataUrl(value);
  if (!validated) throw new Error("Native Journey image import returned invalid presentation data.");
  return validated;
}

export async function loadJourneyCustomImage(journeyId: string): Promise<string | undefined> {
  const value = await invoke<string | null>("load_journey_custom_image", { journeyId });
  if (value === null) return undefined;
  const validated = validateImageDataUrl(value);
  if (!validated) throw new Error("Stored Journey image returned invalid presentation data.");
  return validated;
}

export async function removeJourneyCustomImage(journeyId: string): Promise<void> {
  await invoke("remove_journey_custom_image", { journeyId });
}

/** CR429 (CR440): whether the Journey's folder holds the `icon.png` its setup asked the agent to draw; found by the id alone. */
export async function journeyFolderHasIcon(journeyId: string): Promise<boolean> {
  return (await invoke<boolean>("journey_folder_icon", { journeyId })) === true;
}

/** CR429 (CR440): the Journey's own icon made its custom image, normalized as a chosen file is, when the person chooses it. */
export async function takeJourneyIconAsImage(journeyId: string): Promise<string> {
  const image = validateImageDataUrl(await invoke<unknown>("use_journey_folder_icon", { journeyId }));
  if (!image) throw new Error("The Journey's icon could not be shown.");
  return image;
}
