import { journeySetupLine, type FirstScreenLanguage } from "../domain/journeyFirstScreen";

/**
 * CV-017.DS-004.US-2: over the composer while it holds the message "Start and set up" placed. The app
 * wrote the text, and the person is told so, and that it waits for them. CR440 (CR438): a Journey's setup
 * message is named for what it is, in the Journey's language; a persona's desk message keeps these words.
 */
export function OpeningMessageLine({ subject, language }: { subject: "journey" | "persona"; language: FirstScreenLanguage }) {
  return (
    <p className="opening-message-line" role="status">
      {subject === "journey" ? journeySetupLine(language) : "Nautilus wrote this message for you. Change it as you like: nothing is sent until you send it."}
    </p>
  );
}
