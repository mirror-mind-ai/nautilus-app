import { JourneyMemoryPanel, type JourneyMemoryPanelStatus } from "./JourneyMemoryPanel";
import {
  personaMemoryTarget,
  type JourneyMemory,
  type JourneyMemoryKind,
  type MemoryConversationTarget,
  type PersonaMemory,
  type PersonaOwnConversations,
} from "../domain/journeyMemory";

/**
 * CV-015.DS-005.US-3: what Mirror learned with a persona, in any Journey, where DS-004 left it coming soon.
 * Drawn as a Journey's Memory is (D9), each memory tagged with the Journey it belongs to, or No Journey, and
 * At the desk when one of the persona's own conversations held it. It reads and leads back; it changes nothing.
 */
export function PersonaMemoryView({
  personaName, status, memories, truncated, error, own, journeyNameOf, onOpenConversation, onReload, initial,
}: {
  personaName: string;
  status: JourneyMemoryPanelStatus;
  memories: readonly PersonaMemory[];
  truncated: boolean;
  error?: string;
  own: PersonaOwnConversations;
  journeyNameOf: (journeyId: string) => string;
  onOpenConversation: (target: MemoryConversationTarget) => void;
  onReload: () => void;
  /** Explicit only in tests, where nothing can be clicked. */
  initial?: { focusKind?: JourneyMemoryKind; selectedId?: string };
}) {
  const byId = new Map(memories.map((memory) => [memory.id, memory]));
  const tagsOf = (memory: JourneyMemory): string[] => {
    const learned = byId.get(memory.id);
    if (!learned) return [];
    const target = personaMemoryTarget(learned, own);
    return [learned.journeyId ? journeyNameOf(learned.journeyId) : "No Journey", ...(target?.kind === "persona_conversation" ? ["At the desk"] : [])];
  };
  return (
    <section id="operational-memory-panel" className="journey-memory-view" role="tabpanel" aria-label={`${personaName} Memory`}>
      <JourneyMemoryPanel
        journeyName={personaName}
        status={status}
        memories={memories}
        truncated={truncated}
        {...(error ? { error } : {})}
        lede={`What Mirror learned with ${personaName}, in any Journey.`}
        emptyText={`Nothing learned with ${personaName} yet. Mirror learns from conversations after they rest.`}
        tagsOf={tagsOf}
        conversationTargetOf={(memory) => {
          const learned = byId.get(memory.id);
          return learned ? personaMemoryTarget(learned, own) : undefined;
        }}
        onOpenConversation={(_memory, target) => onOpenConversation(target)}
        onReload={onReload}
        {...(initial ? { initial } : {})}
      />
    </section>
  );
}
