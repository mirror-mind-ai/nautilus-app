import type { ImportedConversationActivityEvent } from "../domain/persistedJourneyConversation";
import { LinkifiedText } from "./LinkifiedText";
import { mirrorModeDisplay, type MirrorOperatingMode } from "./mirrorModeState";

type ImportedActivityProps = {
  events: ImportedConversationActivityEvent[];
  variant?: "inline" | "summary";
  basePath?: string;
};

/**
 * CR149: every scan in this module refuses content that cannot possibly match before it allocates
 * anything.
 *
 * A profile of a `Finishing` on a large conversation put 31.7% of all sampled main-thread time in
 * `collectBoxedExplorerSurfaces` and the regexes it owns. The reason was not the matching — it was
 * that the function split the whole message into lines, allocating an object and running a replace
 * per line, and only then asked whether any line opened a box. `ConversationMessageRow` calls into
 * here on every render of every row, and settlement re-renders every row once per phase.
 *
 * Each refusal below is an **implication of the scan's own pattern**, not a heuristic: the pattern
 * contains the marker in a mandatory position, so content without it has no match to find. A test
 * pins each marker against its pattern's source so the two cannot drift apart, and the
 * characterisation tests pin that everything which captured a surface before still captures the
 * identical surface.
 */
const ARIAD_SURFACE_MARKER = "<<<";
const MIRROR_REQUIRED_SURFACE_MARKER = "[[MIRROR_REQUIRED_SURFACE_BEGIN:";
const BOXED_SURFACE_MARKER = "╭";

/**
 * Hoisted so the refusal and the per-line test are the same pattern rather than two copies.
 *
 * Testing it against the whole content is equivalent to testing it against every line: the pattern
 * contains no `\n` and its only whitespace is literal spaces, so no match can span a line break.
 * It carries no `g` flag, so `test` holds no state between calls.
 */
const MIRROR_MODE_PATTERN = /\b(MIRROR|BUILDER|EXPLORER|SOUL) MODE (?:ACTIVE|DEACTIVATED)\b/i;

export function extractAriadSurfaceEventsFromContent(input: {
  content: string;
  messageId: string;
  createdAt: string;
}): ImportedConversationActivityEvent[] {
  const events: ImportedConversationActivityEvent[] = [];
  if (!input.content.includes(ARIAD_SURFACE_MARKER)) return events;
  const pattern = /<<<\s*ARIAD:([^>\s]+)\s*>>>([\s\S]*?)<<<\s*END:\1\s*>>>/g;
  let match: RegExpExecArray | null;
  let index = 1;

  while ((match = pattern.exec(input.content)) !== null) {
    const surfaceType = match[1];
    if (!isConcreteSurfaceType(surfaceType)) continue;
    events.push({
      id: `${input.messageId}-inline-ariad-${index}`,
      kind: "ariad_surface",
      timestamp: input.createdAt,
      title: `Ariad surface: ${surfaceType}`,
      source: { system: "mirror", table: "messages", id: input.messageId.replace(/^mirror-/, "") },
      content: match[0].trim(),
      payload: { surfaceType, detectedAtRenderTime: true },
      related: { messageId: input.messageId },
    });
    index += 1;
  }

  return events;
}

export function stripAriadSurfaceBlocks(content: string): string {
  if (!content.includes(ARIAD_SURFACE_MARKER)) return content.trim();
  return content.replace(
    /<<<\s*ARIAD:([^>\s]+)\s*>>>[\s\S]*?<<<\s*END:\1\s*>>>/g,
    (block, surfaceType: string) => isConcreteSurfaceType(surfaceType) ? "" : block,
  ).trim();
}

type CapturedSurface = {
  start: number;
  end: number;
  surfaceType: string;
  content: string;
};

export function extractMirrorSurfaceEventsFromContent(input: {
  content: string;
  messageId: string;
  createdAt: string;
}): ImportedConversationActivityEvent[] {
  return captureMirrorSurfaces(input.content).map((surface, index) => ({
    id: `${input.messageId}-inline-surface-${index + 1}`,
    kind: "ariad_surface",
    timestamp: input.createdAt,
    title: `Ariad surface: ${surface.surfaceType}`,
    source: { system: "mirror", table: "messages", id: input.messageId.replace(/^mirror-/, "") },
    content: surface.content,
    payload: { surfaceType: surface.surfaceType, detectedAtRenderTime: true },
    related: { messageId: input.messageId },
  }));
}

export function stripMirrorSurfaceBlocks(content: string): string {
  const surfaces = captureMirrorSurfaces(content);
  let stripped = content;
  for (const surface of [...surfaces].reverse()) {
    const { start, end } = widenToEmptiedFence(stripped, surface.start, surface.end);
    stripped = `${stripped.slice(0, start)}${stripped.slice(end)}`;
  }
  return stripped.replace(/\n{3,}/g, "\n\n").trim();
}

// A fence is three or more backticks or tildes; it may carry an info string, an indent and a blockquote
// prefix. The opener is on the line before the range or glued to its start, the closer on the line after
// it or glued to its end. Only a short stretch around the range is looked at, never the whole message.
const FENCE_LOOKAROUND = 300;
const FENCE_OPENING_BEFORE = /\n[ \t>]*(`{3,}|~{3,})[^\n`]*(?:\r?\n[\s>]*)?$/;
const FENCE_CLOSING_AFTER = /^(?:[ \t>]*\r?\n)*[ \t>]*(`{3,}|~{3,})[ \t]*(?=\r?\n|$)/;

/**
 * CR312, CR359: an agent may hand a surface back inside a code fence. Taking the surface out of the
 * fence left an empty code box in the chat where the component belongs, so the range grows to the
 * fence when the surface was all the fence held. A fence with anything else in it, one that was empty,
 * and one with no closer stay. The closer is a fence of the same character, at least as long as the opener.
 */
function widenToEmptiedFence(text: string, start: number, end: number): { start: number; end: number } {
  const before = text.slice(0, start);
  const tail = before.length > FENCE_LOOKAROUND ? before.slice(-FENCE_LOOKAROUND) : `\n${before}`;
  const opening = FENCE_OPENING_BEFORE.exec(tail);
  const closing = FENCE_CLOSING_AFTER.exec(text.slice(end, end + FENCE_LOOKAROUND));
  if (!opening || !closing) return { start, end };
  const opener = opening[1];
  const closer = closing[1];
  if (closer[0] !== opener[0] || closer.length < opener.length) return { start, end };
  return { start: start - opening[0].length + 1, end: end + closing[0].length };
}

export function normalizeMirrorSurfaceContent(content: string): string {
  return content.replace(/\r\n/g, "\n").trim();
}

function captureMirrorSurfaces(content: string): CapturedSurface[] {
  const captured: CapturedSurface[] = [];
  collectPatternSurfaces(
    content,
    ARIAD_SURFACE_MARKER,
    /<<<\s*ARIAD:([^>\s]+)\s*>>>([\s\S]*?)<<<\s*END:\1\s*>>>/g,
    (match) => ({ surfaceType: match[1], content: match[0].trim() }),
    captured,
  );
  collectPatternSurfaces(
    content,
    MIRROR_REQUIRED_SURFACE_MARKER,
    /\[\[MIRROR_REQUIRED_SURFACE_BEGIN:([^\]\s]+)\]\]\s*([\s\S]*?)\s*\[\[MIRROR_REQUIRED_SURFACE_END:\1\]\]/g,
    (match) => ({ surfaceType: match[1].toUpperCase(), content: match[2].trim() }),
    captured,
  );
  collectBoxedExplorerSurfaces(content, captured);
  return captured.sort((left, right) => left.start - right.start);
}

function collectPatternSurfaces(
  content: string,
  marker: string,
  pattern: RegExp,
  project: (match: RegExpExecArray) => { surfaceType: string; content: string },
  captured: CapturedSurface[],
) {
  if (!content.includes(marker)) return;
  let match: RegExpExecArray | null;
  while ((match = pattern.exec(content)) !== null) {
    if (overlapsCapturedRange(match.index, match.index + match[0].length, captured)) {
      continue;
    }
    const projected = project(match);
    if (!isConcreteSurfaceType(projected.surfaceType)) continue;
    captured.push({ start: match.index, end: match.index + match[0].length, ...projected });
  }
}

function isConcreteSurfaceType(value: string): boolean {
  return /^[A-Z0-9][A-Z0-9._:-]*$/i.test(value) && !/^(?:SURFACE_ID|TYPE|PLACEHOLDER)$/i.test(value);
}

function collectBoxedExplorerSurfaces(content: string, captured: CapturedSurface[]) {
  // The loop below cannot capture anything unless some line matches `/^\s*╭[─━═]+╮\s*$/`, and no
  // line can match that without this character. 31.7% of a profiled main thread was the line split
  // that used to happen before this question was asked.
  if (!content.includes(BOXED_SURFACE_MARKER)) return;
  const linePattern = /.*(?:\n|$)/g;
  const lines: Array<{ text: string; start: number; end: number }> = [];
  let lineMatch: RegExpExecArray | null;
  while ((lineMatch = linePattern.exec(content)) !== null && lineMatch[0]) {
    lines.push({ text: lineMatch[0].replace(/\n$/, ""), start: lineMatch.index, end: lineMatch.index + lineMatch[0].length });
  }
  for (let index = 0; index < lines.length; index += 1) {
    if (!/^\s*╭[─━═]+╮\s*$/.test(lines[index].text)) {
      continue;
    }
    const endIndex = lines.findIndex((line, candidate) => candidate > index && /^\s*╰[─━═]+╯\s*$/.test(line.text));
    if (endIndex < 0) {
      continue;
    }
    const heading = lines
      .slice(index + 1, endIndex)
      .map((line) => line.text.match(/[│|]\s*△\s+([A-Z][A-Z ]*?[A-Z])\s+[│|]\s*$/)?.[1]?.trim())
      .find(Boolean);
    if (!heading || /\bMODE (?:ACTIVE|DEACTIVATED)\b/.test(heading)) {
      index = endIndex;
      continue;
    }
    const includeMirrorPrefix = index > 0 && /^\s*Mirror\s*$/.test(lines[index - 1].text);
    const start = includeMirrorPrefix ? lines[index - 1].start : lines[index].start;
    const end = lines[endIndex].end;
    if (!overlapsCapturedRange(start, end, captured)) {
      captured.push({
        start,
        end,
        surfaceType: heading.replace(/\s+/g, "_"),
        content: content.slice(start, end).trim(),
      });
    }
    index = endIndex;
  }
}

function overlapsCapturedRange(start: number, end: number, captured: CapturedSurface[]): boolean {
  return captured.some((surface) => start < surface.end && end > surface.start);
}

export function extractMirrorModeEventsFromContent(input: {
  content: string;
  messageId: string;
  createdAt: string;
}): ImportedConversationActivityEvent[] {
  const block = findMirrorModeBlock(input.content);
  if (!block) {
    return [];
  }

  const transition = block.match(/\b(MIRROR|BUILDER|EXPLORER|SOUL) MODE (ACTIVE|DEACTIVATED)\b/i);
  const mode = transition?.[1] ?? "MIRROR";
  const action = transition?.[2].toUpperCase() === "DEACTIVATED" ? "deactivate" : "activate";
  return [
    {
      id: `${input.messageId}-inline-mode`,
      kind: "mirror_mode",
      timestamp: input.createdAt,
      title: `${capitalize(mode)} Mode ${action === "activate" ? "Active" : "Deactivated"}`,
      source: { system: "mirror", table: "messages", id: input.messageId.replace(/^mirror-/, "") },
      content: block.trim(),
      payload: { mode: mode.toLowerCase(), transition: action, detectedAtRenderTime: true },
      related: { messageId: input.messageId },
    },
  ];
}

export function stripMirrorModeBlocks(content: string): string {
  const block = findMirrorModeBlock(content);
  if (!block) return content;
  // CR315: a banner handed back inside a code fence takes the fence out with it, as a surface does.
  const at = content.indexOf(block);
  const widened = at < 0 ? undefined : widenToEmptiedFence(content, at, at + block.length);
  const withoutFence = widened && widened.start !== at;
  const stripped = !widened
    ? content.replace(block, "")
    : withoutFence
      ? joinAcrossGap(content.slice(0, widened.start), content.slice(widened.end))
      : `${content.slice(0, at)}${content.slice(at + block.length)}`;
  return stripped.replace(/^\s*Mirror\s*(?=\n|$)/i, "").trim();
}

/** The paragraphs on either side of a removed fence stay one blank line apart, not four newlines. */
function joinAcrossGap(before: string, after: string): string {
  const head = before.replace(/\s+$/, "");
  const tail = after.replace(/^\s+/, "");
  return head && tail ? `${head}\n\n${tail}` : `${head}${tail}`;
}

function findMirrorModeBlock(content: string): string | undefined {
  // Normalising CR/LF cannot create or destroy a match of this pattern — it holds no `\r` or `\n`,
  // and both are non-word characters to the `\b` boundaries — so asking before the split is safe.
  if (!MIRROR_MODE_PATTERN.test(content)) return undefined;
  const lines = content.replace(/\r\n/g, "\n").split("\n");
  let modeLine = -1;
  for (let index = 0; index < lines.length; index += 1) {
    if (MIRROR_MODE_PATTERN.test(lines[index])) {
      modeLine = index;
    }
  }
  if (modeLine < 0) {
    return undefined;
  }

  let start = modeLine;
  while (start > 0 && isDecorativeModeLine(lines[start - 1])) {
    start -= 1;
  }

  let end = modeLine + 1;
  while (end < lines.length) {
    const line = lines[end];
    if (/^\s*[◇✦]\s*(?:Persona:)?/i.test(line)) {
      break;
    }
    // CR315: the closing line of a code fence is not part of the banner it closes.
    if (/^\s*```/.test(line)) {
      break;
    }
    if (!line.trim() && end > start) {
      break;
    }
    end += 1;
  }

  while (end < lines.length && isDecorativeModeLine(lines[end])) {
    end += 1;
  }

  return lines.slice(start, end).join("\n");
}

function isDecorativeModeLine(line: string): boolean {
  const trimmed = line.trim();
  return !trimmed || /^Mirror$/i.test(trimmed) || /^[│|╭╮╰╯─━═┌┐└┘╔╗╚╝╠╣╦╩╬\s]+$/.test(trimmed);
}

export function mergeImportedActivityEvents(
  importedEvents: ImportedConversationActivityEvent[],
  fallbackEvents: ImportedConversationActivityEvent[],
): ImportedConversationActivityEvent[] {
  const seen = new Set(importedEvents.map((event) => `${event.kind}:${event.title}:${event.content ?? ""}`));
  return [
    ...importedEvents,
    ...fallbackEvents.filter((event) => {
      const key = `${event.kind}:${event.title}:${event.content ?? ""}`;
      if (seen.has(key)) {
        return false;
      }
      seen.add(key);
      return true;
    }),
  ];
}

export function groupImportedActivityByMessage(events: ImportedConversationActivityEvent[]): {
  byMessageId: Map<string, ImportedConversationActivityEvent[]>;
  unlinked: ImportedConversationActivityEvent[];
} {
  const byMessageId = new Map<string, ImportedConversationActivityEvent[]>();
  const unlinked: ImportedConversationActivityEvent[] = [];

  for (const event of events) {
    const messageId = event.related?.messageId;
    if (!messageId) {
      unlinked.push(event);
      continue;
    }

    byMessageId.set(messageId, [...(byMessageId.get(messageId) ?? []), event]);
  }

  return { byMessageId, unlinked };
}

export function activityKindLabel(kind: string): string {
  const labels: Record<string, string> = {
    mirror_mode: "Mode",
    ariad_surface: "Ariad",
    metadata: "Metadata",
    attachment_reference: "Attachment",
    operation_event: "Operation",
    command: "Command",
    tool_call: "Tool",
    error: "Error",
  };
  return labels[kind] ?? "Activity";
}

export function isMirrorModeActivity(event: Pick<ImportedConversationActivityEvent, "kind" | "title" | "content">): boolean {
  return event.kind === "mirror_mode" || /\b(MIRROR|BUILDER|EXPLORER|SOUL) MODE (?:ACTIVE|DEACTIVATED)\b/i.test(`${event.title}\n${event.content ?? ""}`);
}

export function mirrorModeLabel(event: Pick<ImportedConversationActivityEvent, "title" | "content">): string {
  const match = `${event.title}\n${event.content ?? ""}`.match(/\b(MIRROR|BUILDER|EXPLORER|SOUL) MODE (?:ACTIVE|DEACTIVATED)\b/i);
  return match ? `${capitalize(match[1])} Mode` : "Mirror Mode";
}

export function mirrorModeIcon(event: Pick<ImportedConversationActivityEvent, "title" | "content">): string {
  const match = `${event.title}\n${event.content ?? ""}`.match(/\b(MIRROR|BUILDER|EXPLORER|SOUL) MODE (?:ACTIVE|DEACTIVATED)\b/i);
  const mode = (match?.[1].toLowerCase() ?? "mirror") as MirrorOperatingMode;
  return mirrorModeDisplay(mode).icon;
}

export function isTerminalLikeActivity(kind: string): boolean {
  return ["mirror_mode", "ariad_surface", "operation_event", "command", "tool_call", "error"].includes(kind);
}

export function ImportedActivity({ events, variant = "inline", basePath }: ImportedActivityProps) {
  if (events.length === 0) {
    return null;
  }

  const eventViews = events.map((event) => (
    <ImportedActivityEventView key={event.id} event={event} basePath={basePath} />
  ));
  if (variant === "summary") {
    return (
      <details className="imported-context-disclosure" aria-label="Imported Mirror context">
        <summary>
          <span>Imported context</span>
          <strong>{events.length} {events.length === 1 ? "record" : "records"}</strong>
        </summary>
        <div className="imported-activity imported-activity-summary">
          {eventViews}
        </div>
      </details>
    );
  }

  return (
    <div className="imported-activity imported-activity-inline" aria-label="Imported Mirror activity">
      {eventViews}
    </div>
  );
}

function ImportedActivityEventView({ event, basePath }: { event: ImportedConversationActivityEvent; basePath?: string }) {
  const terminalLike = isTerminalLikeActivity(event.kind);
  const modeActivity = isMirrorModeActivity(event);
  const statusText = [event.status, event.severity].filter(Boolean).join(" · ");
  const label = modeActivity ? "MODE ACTIVATED" : activityKindLabel(event.kind);
  const title = modeActivity ? mirrorModeLabel(event) : event.title;

  return (
    <details className={`activity-event activity-${event.kind} ${modeActivity ? "activity-mode" : ""}`} open={event.kind === "error"}>
      <summary>
        <span className="activity-kind">{label}</span>
        <strong>
          {modeActivity ? <span className="activity-mode-icon" aria-hidden="true">{mirrorModeIcon(event)}</span> : null}
          {title}
        </strong>
        {statusText ? <small>{statusText}</small> : null}
      </summary>
      <div className="activity-body">
        {event.content ? (
          terminalLike ? (
            <pre className="activity-terminal"><code><LinkifiedText text={event.content} basePath={basePath} /></code></pre>
          ) : (
            <p><LinkifiedText text={event.content} basePath={basePath} /></p>
          )
        ) : null}
        {event.payload ? <PayloadPreview payload={event.payload} basePath={basePath} /> : null}
        <p className="activity-provenance">
          {event.source.table} · {event.source.id} · {event.timestamp}
        </p>
      </div>
    </details>
  );
}

function PayloadPreview({ payload, basePath }: { payload: unknown; basePath?: string }) {
  return (
    <pre className="activity-payload"><code><LinkifiedText text={JSON.stringify(payload, null, 2)} basePath={basePath} /></code></pre>
  );
}

function capitalize(value: string): string {
  return value.charAt(0).toUpperCase() + value.slice(1).toLowerCase();
}
