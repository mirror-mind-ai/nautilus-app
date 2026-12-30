import { useEffect, useState, type FormEvent } from "react";
import { mirrorNameMatches, type MirrorDeletionPreview, type MirrorDeletionReceipt } from "../domain/mirrorDeletion";
import { deleteMirror, previewMirrorDeletion } from "./runtimeChannelStorage";

type MirrorDeletionFormProps = {
  homePath: string;
  preview?: MirrorDeletionPreview;
  previewError?: string;
  typed: string;
  takeOutside: boolean;
  deleting: boolean;
  message?: string;
  onTyped: (typed: string) => void;
  onTakeOutside: (take: boolean) => void;
  onConfirm: () => void;
  onClose: () => void;
};

/**
 * RS034 CR437: the Delete Mirror confirmation, in the ink of the other deletions: where the Mirror goes,
 * what moves with it, what stays, and the Mirror's name typed before anything moves.
 */
export function MirrorDeletionForm({
  homePath,
  preview,
  previewError,
  typed,
  takeOutside,
  deleting,
  message,
  onTyped,
  onTakeOutside,
  onConfirm,
  onClose,
}: MirrorDeletionFormProps) {
  const ready = preview && !preview.refusal ? preview : undefined;
  const offered = ready?.outside.filter((folder) => !folder.problem) ?? [];
  const staying = ready?.outside.filter((folder) => folder.problem) ?? [];
  const confirmable = Boolean(ready) && mirrorNameMatches(typed, ready?.name ?? "") && !deleting;
  const submit = (event: FormEvent) => {
    event.preventDefault();
    if (confirmable) onConfirm();
  };

  return (
    <div className="settings-backdrop" role="presentation">
      <form
        className="settings-window journey-admin-dialog danger-dialog"
        role="alertdialog"
        aria-modal="true"
        aria-label="Delete Mirror"
        onSubmit={submit}
        onKeyDown={(event) => {
          if (event.key === "Escape" && !deleting) onClose();
        }}
      >
        <div className="settings-header">
          <div>
            <p className="eyebrow">Delete Mirror</p>
            <h2>{preview?.name ?? ""}</h2>
          </div>
          <button type="button" aria-label="Close" onClick={onClose} disabled={deleting}>×</button>
        </div>
        {previewError ? (
          <p className="settings-error" role="alert">{previewError}</p>
        ) : !preview ? (
          <p className="journey-deletion-loading" role="status">Reading what this Mirror holds…</p>
        ) : preview.refusal ? (
          <p className="settings-error" role="alert">{preview.refusal}</p>
        ) : (
          <>
            <div className="journey-admin-summary">
              Nautilus moves this Mirror whole into <code>{preview.backup}</code> and erases nothing. You can open it again
              with Add a Mirror…, and free the space by deleting that folder yourself.
            </div>
            <div className="journey-deletion-list">
              <p>Will be moved:</p>
              <ul aria-label="Will be moved">
                <li>The Mirror, <code>{homePath}</code></li>
                {preview.appState ? <li>What Nautilus keeps for it on this computer, its sessions and conversation records, <code>{preview.appState}</code></li> : null}
              </ul>
              {offered.length > 0 ? (
                <label className="journey-deletion-folder">
                  <input type="checkbox" checked={takeOutside} disabled={deleting} onChange={(event) => onTakeOutside(event.target.checked)} />
                  <span>
                    Also move its folders outside the Mirror:{" "}
                    {offered.map((folder, index) => (
                      <span key={folder.path}>{index > 0 ? ", " : null}<code>{folder.path}</code></span>
                    ))}
                    {takeOutside ? "." : ". Unchecked, they stay where they are."}
                  </span>
                </label>
              ) : null}
              {staying.length > 0 ? (
                <>
                  <p>Will stay:</p>
                  <ul aria-label="Will stay">
                    {staying.map((folder) => <li key={folder.path}>{folder.problem}</li>)}
                  </ul>
                </>
              ) : null}
            </div>
            <label className="mirror-deletion-name">
              <span>Type <strong>{preview.name}</strong> to confirm</span>
              <input type="text" value={typed} autoFocus disabled={deleting} onChange={(event) => onTyped(event.target.value)} />
            </label>
          </>
        )}
        {message ? <p className="settings-error" role="alert">{message}</p> : null}
        <div className="settings-actions">
          <button type="button" onClick={onClose} disabled={deleting}>Cancel</button>
          <button className="danger-button" type="submit" disabled={!confirmable}>{deleting ? "Moving…" : "Delete Mirror"}</button>
        </div>
      </form>
    </div>
  );
}

/** RS034 CR437: reads the preview, asks, and moves the Mirror; the native side refuses again before it moves. */
export function MirrorDeletionDialog({
  homePath,
  onClose,
  onDeleted,
}: {
  homePath: string;
  onClose: () => void;
  onDeleted: (name: string, receipt: MirrorDeletionReceipt) => void;
}) {
  const [preview, setPreview] = useState<MirrorDeletionPreview>();
  const [previewError, setPreviewError] = useState<string>();
  const [typed, setTyped] = useState("");
  const [takeOutside, setTakeOutside] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [message, setMessage] = useState<string>();

  useEffect(() => {
    let cancelled = false;
    previewMirrorDeletion(homePath).then(
      (read) => { if (!cancelled) setPreview(read); },
      (error: unknown) => { if (!cancelled) setPreviewError(error instanceof Error ? error.message : String(error)); },
    );
    return () => { cancelled = true; };
  }, [homePath]);

  const confirm = () => {
    if (!preview) return;
    setDeleting(true);
    setMessage(undefined);
    deleteMirror(homePath, typed, takeOutside).then(
      (receipt) => onDeleted(preview.name, receipt),
      (error: unknown) => {
        setDeleting(false);
        setMessage(error instanceof Error ? error.message : String(error));
      },
    );
  };

  return (
    <MirrorDeletionForm
      homePath={homePath}
      {...(preview ? { preview } : {})}
      {...(previewError ? { previewError } : {})}
      typed={typed}
      takeOutside={takeOutside}
      deleting={deleting}
      {...(message ? { message } : {})}
      onTyped={setTyped}
      onTakeOutside={setTakeOutside}
      onConfirm={confirm}
      onClose={onClose}
    />
  );
}
