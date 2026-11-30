/**
 * The setup screen when the app itself is incomplete (`installationProblemOf`): the reason, and that the
 * Mirror home is not what is wrong. Nothing here creates or opens a home.
 */
export function InstallationIncomplete({ message }: { message: string }) {
  return (
    <>
      <p className="eyebrow">Nautilus for Mirror</p>
      <h1>Install Nautilus again</h1>
      <p role="alert">{message}</p>
      <p className="provider-note">Your Mirror home is not affected: its Journeys, Conversations and memory open as before once Nautilus is installed again.</p>
    </>
  );
}
