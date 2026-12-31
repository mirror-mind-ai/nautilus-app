import { describe, expect, it } from "vitest";
import cases from "../domain/pocketConversation.cases.json";
import {
  projectPiBackedConversationSurface,
  type PiConversationSurfaceInspection,
} from "../domain/piBackedConversationSurface";
import { createJourneyConversation, type JourneyConversation } from "../domain/journeyConversation";
import { normalizePiResponse } from "../agent/piResponseNormalizer";

type Case = (typeof cases.cases)[number] & {
  turns?: { turnId: string; userEntryId: string }[];
  steering?: { turnId: string; piUserEntryId: string; assistantMessageId: string }[];
  chapterClosures?: { firstKeptEntryId: string }[];
};
type Shown = { role: string; text: string; persona?: string; chapter?: boolean };

function metadata(entry: Case): JourneyConversation {
  const base = createJourneyConversation({ journeyId: "journey-a", initialMessages: [], now: new Date("2026-12-31T09:00:00Z") });
  return {
    ...base,
    steeringEvidence: (entry.steering ?? []).map((evidence, index) => ({
      schemaVersion: "0.1.0",
      requestId: `req-${index}`,
      sequence: index + 1,
      journeyId: "journey-a",
      generation: 1,
      runId: evidence.turnId,
      turnId: evidence.turnId,
      assistantMessageId: evidence.assistantMessageId,
      text: "correction",
      status: "applied",
      createdAt: "2026-12-31T10:00:30Z",
      updatedAt: "2026-12-31T10:00:31Z",
      piUserEntryId: evidence.piUserEntryId,
    })),
    reconciliation: {
      ...base.reconciliation,
      turns: (entry.turns ?? []).map((turn) => ({
        turnId: turn.turnId,
        runId: turn.turnId,
        origin: "nautilus",
        startedAt: "2026-12-31T10:00:00Z",
        harness: { state: "committed" },
        pi: { state: "committed", userEntryId: turn.userEntryId },
        mirror: { state: "committed" },
      })),
    },
  } as JourneyConversation;
}

// What the phone keeps of the window's Conversation: every request and each turn's final answer,
// never a note the agent left on the way (CV-021.DS-004, the Navigator, 2026-12-31).
function whatThePhoneShows(surface: JourneyConversation): Shown[] {
  const shown: Shown[] = [];
  let chapter = false;
  for (const message of surface.messages) {
    if (surface.chapterDividers?.[message.id]) chapter = true;
    if (message.role === "assistant" && (surface.agentCommentRoles?.[message.id] === "trail" || !message.content.trim())) continue;
    const persona = message.role === "assistant" ? surface.responsePersonas?.[message.id] : undefined;
    shown.push({
      role: message.role,
      text: message.content,
      ...(persona ? { persona } : {}),
      ...(chapter ? { chapter: true } : {}),
    });
    chapter = false;
  }
  return shown;
}

describe("CV-021.DS-004: the phone shows the window's requests and final answers", () => {
  for (const entry of cases.cases as Case[]) {
    it(entry.name, () => {
      const inspection = {
        schemaVersion: "0.1.0",
        entries: entry.entries,
        chapterClosures: entry.chapterClosures ?? [],
      } as PiConversationSurfaceInspection;
      const surface = projectPiBackedConversationSurface(metadata(entry), inspection);
      // The Door sends the answer as Pi wrote it, and the phone cleans it as the window does.
      const expected = (entry.shown as Shown[]).map((item) =>
        item.role === "assistant" ? { ...item, text: normalizePiResponse(item.text).assistantMessage } : item,
      );
      expect(whatThePhoneShows(surface)).toEqual(expected);
    });
  }
});
