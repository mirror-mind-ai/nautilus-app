import type { KnownMirror } from "../domain/knownMirrors";

/**
 * RS034 CR370: the Mirrors this app has opened, in Settings' Mirror home section. The open one is
 * marked; another is a Switch away; one whose home is gone says so and can leave the list, which
 * never deletes a home. While the open Mirror is the only one, there is nothing to list.
 * RS034 CR437: a Mirror that is there and not open can be deleted, which moves it into ~/Mirror Backups.
 */
type KnownMirrorsListProps = {
  mirrors: KnownMirror[];
  busy: boolean;
  onSwitch: (homePath: string) => void;
  onForget: (homePath: string) => void;
  onDelete: (homePath: string) => void;
};

export function KnownMirrorsList({ mirrors, busy, onSwitch, onForget, onDelete }: KnownMirrorsListProps) {
  if (!mirrors.some((mirror) => !mirror.open)) return null;
  return (
    <div className="known-mirrors" aria-label="Mirrors opened in this app">
      <h4>Mirrors opened in this app</h4>
      <ul>
        {mirrors.map((mirror) => (
          <li key={mirror.homePath} className={mirror.available ? "known-mirror" : "known-mirror unavailable"}>
            <div className="known-mirror-place">
              <strong>{mirror.name}</strong>
              <code>{mirror.homePath}</code>
            </div>
            {mirror.open ? (
              <span className="known-mirror-state">Open now</span>
            ) : mirror.available ? (
              <span className="known-mirror-actions">
                <button className="secondary-button" type="button" disabled={busy} onClick={() => onSwitch(mirror.homePath)}>Switch</button>
                <button className="secondary-button" type="button" disabled={busy} onClick={() => onDelete(mirror.homePath)}>Delete Mirror…</button>
              </span>
            ) : (
              <>
                <span className="known-mirror-state">Not found on this computer</span>
                <button className="secondary-button" type="button" disabled={busy} onClick={() => onForget(mirror.homePath)}>Remove from list</button>
              </>
            )}
          </li>
        ))}
      </ul>
      <p className="provider-note">Removing a Mirror from this list keeps its folder. Delete Mirror… moves it into ~/Mirror Backups.</p>
    </div>
  );
}
