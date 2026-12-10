import type { WslHomeLocation } from "../domain/wslHome";

/**
 * CR364: what a Mirror home inside WSL is offered instead of the review. Nautilus does not open its
 * database through the bridge between Windows and WSL; it says so, says what a copy costs, and
 * offers to copy the home to a Windows folder, after which the copy is reviewed as any other home.
 */
type WslHomeCopyOfferProps = {
  homePath: string;
  location: WslHomeLocation;
  copying: boolean;
  error?: string;
  onCopy: () => void;
  onCancel: () => void;
};

export function WslHomeCopyOffer({ homePath, location, copying, error, onCopy, onCancel }: WslHomeCopyOfferProps) {
  return (
    <>
      <p className="eyebrow">Nautilus for Mirror</p>
      <h1>This Mirror home lives inside WSL</h1>
      <p><code>{homePath}</code></p>
      <p>
        It is in the Linux distribution <code>{location.distro}</code>, at <code>{location.linuxPath}</code>. Nautilus
        runs on Windows and does not open a Mirror database through the bridge between Windows and WSL: the database
        can be damaged there.
      </p>
      <p>
        Nautilus can copy this home into the <code>Mirror Homes</code> folder of your Windows user, check the copy, and
        then show you the copy before opening it. The home in WSL is not changed, and its backups folder is not copied.
        Close the Mirror in WSL before copying.
      </p>
      <p>
        After the copy you have two homes. What you write in the Mirror in WSL does not reach Nautilus, and what you
        write in Nautilus does not reach WSL.
      </p>
      {error ? <p className="provider-error" role="alert">{error}</p> : null}
      <div className="provider-actions">
        <button type="button" disabled={copying} onClick={onCopy}>{copying ? "Copying…" : "Copy to Windows and open"}</button>
        <button className="secondary-button" type="button" disabled={copying} onClick={onCancel}>Choose another home</button>
      </div>
    </>
  );
}
