import { invoke } from "@tauri-apps/api/core";
import { validatePngDataUrl } from "../domain/imageDataUrl";
import { sanitizePersonaImages, type PersonaImages } from "../domain/personaImages";

/** CR218: choose an image for `persona`; undefined when the person chose none. */
export async function importPersonaImage(persona: string): Promise<string | undefined> {
  const value = await invoke<string | null>("import_persona_image", { persona });
  if (value === null) return undefined;
  const validated = validatePngDataUrl(value);
  if (!validated) throw new Error("The persona image could not be shown.");
  return validated;
}

/** CR218: the images kept for this home's personas. */
export async function loadPersonaImages(): Promise<PersonaImages> {
  return sanitizePersonaImages(await invoke<unknown>("load_persona_images"));
}

export async function choosePersonaMedal(persona: string, medal: string): Promise<string> {
  const image = validatePngDataUrl(await invoke<unknown>("choose_persona_medal", { persona, medal }));
  if (!image) throw new Error("The built-in medal could not be shown.");
  return image;
}

export async function removePersonaImage(persona: string): Promise<void> {
  await invoke("remove_persona_image", { persona });
}

/** RS045.CR425: whether the persona's desk holds the `icon.png` its agent drew; the desk is found by the id alone. */
export async function personaDeskHasIcon(persona: string): Promise<boolean> {
  return (await invoke<boolean>("persona_desk_icon", { persona })) === true;
}

/** RS045.CR425: the desk's icon made the persona's image, normalized as a chosen file is, when the person chooses it. */
export async function takeDeskIconAsPersonaImage(persona: string): Promise<string> {
  const image = validatePngDataUrl(await invoke<unknown>("use_persona_desk_icon", { persona }));
  if (!image) throw new Error("The desk's icon could not be shown.");
  return image;
}
