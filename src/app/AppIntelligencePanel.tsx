import { useEffect, useState } from "react";
import type { AppIntelligenceSettings } from "./appIntelligence";

/**
 * CR431: Settings › Mirror, beside the OpenRouter key: the app's own model, its switch and what it sends. The model is an
 * OpenRouter id; an empty field takes the default back.
 */
type AppIntelligencePanelProps = {
  settings?: AppIntelligenceSettings;
  keyConfigured: boolean;
  busy: boolean;
  message?: string;
  onSave: (enabled: boolean, model: string) => void;
};

export function AppIntelligencePanel({ settings, keyConfigured, busy, message, onSave }: AppIntelligencePanelProps) {
  const [model, setModel] = useState(settings?.model ?? "");
  useEffect(() => { setModel(settings?.model ?? ""); }, [settings?.model]);

  return (
    <>
      <h3>The app's own model · OpenRouter</h3>
      <p>
        When a turn finishes, the app asks a small model of its own for one short line saying what the turn did, and
        Activity shows it under the name. It sends only the agent's final answer, not your message, its comments, its
        thinking or its tools, straight to OpenRouter's API with your key, and the cost counts on that key.
      </p>
      {!keyConfigured ? <p className="provider-note">No key is kept, so nothing is sent; Activity shows the Conversation's title instead.</p> : null}
      {!settings && !message ? <p className="provider-note">Reading the setting…</p> : null}
      {message ? <p className="provider-note" role="status">{message}</p> : null}
      {settings ? (
        <form className="runtime-onboarding-form" onSubmit={(event) => { event.preventDefault(); onSave(settings.enabled, model); }}>
          <label className="provider-check">
            <input
              type="checkbox"
              checked={settings.enabled}
              disabled={busy}
              onChange={(event) => onSave(event.target.checked, model)}
            />
            Write a line for each finished turn
          </label>
          <label className="provider-field">Model
            <input
              type="text"
              autoComplete="off"
              spellCheck={false}
              placeholder={settings.defaultModel}
              value={model}
              onChange={(event) => setModel(event.target.value)}
            />
          </label>
          <div className="provider-actions">
            <button type="submit" disabled={busy || model.trim() === settings.model}>{busy ? "Saving…" : "Save model"}</button>
            {settings.model !== settings.defaultModel ? (
              <button className="secondary-button" type="button" disabled={busy} onClick={() => onSave(settings.enabled, "")}>Use {settings.defaultModel}</button>
            ) : null}
          </div>
        </form>
      ) : null}
    </>
  );
}
