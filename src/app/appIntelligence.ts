import { invoke } from "@tauri-apps/api/core";

/**
 * CR431: the app's own model, called by the shell for what the app's screens need (first, the phrase of what a turn did
 * on the Activity line). The shell holds the key and the switch; the screen only reads and changes the setting and asks.
 */
export type AppIntelligenceSettings = { enabled: boolean; model: string; defaultModel: string };

export async function loadAppIntelligenceSettings(): Promise<AppIntelligenceSettings> {
  return invoke<AppIntelligenceSettings>("app_intelligence_settings");
}

export async function saveAppIntelligenceSettings(enabled: boolean, model: string): Promise<AppIntelligenceSettings> {
  return invoke<AppIntelligenceSettings>("save_app_intelligence_settings", { enabled, model });
}

/** The phrase of a finished turn from its final answer, or nothing; any failure is nothing too. */
export async function requestTurnPhrase(answer: string, language: string): Promise<string | undefined> {
  try {
    return (await invoke<string | null>("app_turn_phrase", { answer, language })) ?? undefined;
  } catch (error) {
    console.warn("The app's own model gave no phrase:", error);
    return undefined;
  }
}
