/**
 * CV-017.DS-004.US-2: over the composer while it holds the message "Start and set up" placed. The app
 * wrote the text, and the person is told so, and that it waits for them.
 */
export function OpeningMessageLine() {
  return (
    <p className="opening-message-line" role="status">
      Nautilus wrote this message for you. Change it as you like: nothing is sent until you send it.
    </p>
  );
}
