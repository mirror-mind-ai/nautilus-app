import { writeText } from "@tauri-apps/plugin-clipboard-manager";

type ClipboardWriter = (text: string) => Promise<void>;

/**
 * CR323: puts an item's whole path on the clipboard, the path alone, so it can be pasted into a
 * message or a terminal. It does not throw: a clipboard that refuses, or no path to copy, is a result
 * the field says, not an error the app has to survive.
 */
export async function copyArtifactPath(
  fullPath: string | undefined,
  writeClipboardText: ClipboardWriter = writeText,
): Promise<"copied" | "failed"> {
  if (!fullPath) return "failed";
  try {
    await writeClipboardText(fullPath);
    return "copied";
  } catch {
    return "failed";
  }
}
