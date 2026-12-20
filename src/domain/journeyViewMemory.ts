import { documentationAncestorPaths } from "./journeyDocumentation";
import type { FieldPlace } from "./fieldHistory";

// CR320: where the person was in each Journey, so that coming back, from another tab, another
// Journey or a closed app, finds the tab, the open folders, the file and the preview as they were.
// A place is a path, never a node, for the reason `fieldHistory` gives: the tree is read again.

const ALTITUDES = ["operational", "tactical", "strategic"] as const;
const OPERATIONAL_SURFACES = ["chat", "briefing", "artifacts", "canvas", "memory", "ariad"] as const;

/** Bounded like its neighbours in the preference file, so that it cannot grow without limit. */
export const MAX_REMEMBERED_VIEW_JOURNEYS = 256;
export const MAX_REMEMBERED_EXPANDED_PATHS = 200;
const MAX_REMEMBERED_PATH_LENGTH = 1024;

export type RememberedFieldView = {
  expandedPaths: readonly string[];
  place: FieldPlace;
  previewExpanded: boolean;
};

export type RememberedJourneyView = {
  altitude?: (typeof ALTITUDES)[number];
  operationalSurface?: (typeof OPERATIONAL_SURFACES)[number];
  field?: RememberedFieldView;
  /** CR402: when the person last had the Journey's memory open, so what came after can be marked. */
  memoryVisitedAt?: string;
};

export type JourneyViewMemory = Readonly<Record<string, RememberedJourneyView>>;

export const EMPTY_JOURNEY_VIEW_MEMORY: JourneyViewMemory = Object.freeze({});

export function recallJourneyView(memory: JourneyViewMemory, journeyId: string): RememberedJourneyView | undefined {
  return memory[journeyId];
}

/**
 * Updates what is known of one Journey and leaves what the update does not name as it was. When
 * nothing changes it returns the memory it was given, so a field that reports the same place again
 * costs no render and no write of the preference file.
 */
export function rememberJourneyView(
  memory: JourneyViewMemory,
  journeyId: string,
  update: RememberedJourneyView,
): JourneyViewMemory {
  if (!journeyId.trim()) return memory;
  const current = memory[journeyId];
  const next = { ...current, ...update };
  if (current && JSON.stringify(current) === JSON.stringify(next)) return memory;
  if (!current && Object.keys(memory).length >= MAX_REMEMBERED_VIEW_JOURNEYS) return memory;
  return { ...memory, [journeyId]: next };
}

/** The folders to read to show a remembered field again: the open ones and those above the place, shallow first. */
export function foldersToReadForFieldView(view: RememberedFieldView): string[] {
  const placeAncestors = view.place.kind === "node" ? documentationAncestorPaths(view.place.relativePath) : [];
  return [...new Set([...view.expandedPaths, ...placeAncestors])]
    .sort((left, right) => left.split("/").length - right.split("/").length);
}

/** The altitude and tab to show on arriving at a Journey; one never left opens on the Conversation. */
export function surfaceToPresentForJourney(
  memory: JourneyViewMemory,
  journeyId: string,
): { altitude: (typeof ALTITUDES)[number]; operationalSurface: (typeof OPERATIONAL_SURFACES)[number] } {
  const remembered = recallJourneyView(memory, journeyId);
  return {
    altitude: remembered?.altitude ?? "operational",
    operationalSurface: remembered?.operationalSurface ?? "chat",
  };
}

function oneOf<T extends string>(allowed: readonly T[], value: unknown): T | undefined {
  return allowed.find((candidate) => candidate === value);
}

// A path the tree could hold: relative, inside the Journey, within the bound. The native reader
// refuses the rest anyway; refusing it here keeps a damaged file from being read as a place.
function isWorkspacePath(value: unknown): value is string {
  return typeof value === "string"
    && value.length > 0
    && value.length <= MAX_REMEMBERED_PATH_LENGTH
    && !value.startsWith("/")
    && !value.split("/").some((component) => component === ".." || component === "");
}

function parseFieldView(value: unknown): RememberedFieldView | undefined {
  if (!value || typeof value !== "object" || Array.isArray(value)) return undefined;
  const { expandedPaths, place, previewExpanded } = value as Record<string, unknown>;
  if (!Array.isArray(expandedPaths) || typeof previewExpanded !== "boolean") return undefined;
  if (!place || typeof place !== "object") return undefined;
  const { kind, relativePath } = place as Record<string, unknown>;
  // CR401: a place remembered on the briefing, from before it left the Field, is read as the folder's root.
  const parsedPlace: FieldPlace | undefined = kind === "briefing"
    ? { kind: "node", relativePath: "" }
    : kind === "node" && (relativePath === "" || isWorkspacePath(relativePath))
      ? { kind: "node", relativePath: relativePath as string }
      : undefined;
  if (!parsedPlace) return undefined;
  const paths = expandedPaths.filter(isWorkspacePath);
  if (paths.length !== expandedPaths.length) return undefined;
  return { expandedPaths: paths, place: parsedPlace, previewExpanded };
}

/**
 * What the preference file holds, read as navigation state: a Journey whose entry cannot be read
 * loses that entry only, and a file that is not a map is no memory. It must never cost the person
 * their pins, theme or recents, which is why it degrades instead of failing the file (CR137's idiom).
 */
export function parseJourneyViewMemory(value: unknown): JourneyViewMemory | undefined {
  if (!value || typeof value !== "object" || Array.isArray(value)) return undefined;
  const memory: Record<string, RememberedJourneyView> = {};
  for (const [journeyId, entry] of Object.entries(value as Record<string, unknown>)) {
    if (!journeyId.trim() || !entry || typeof entry !== "object" || Array.isArray(entry)) continue;
    const { altitude, operationalSurface, field, memoryVisitedAt } = entry as Record<string, unknown>;
    const parsed: RememberedJourneyView = {
      ...(oneOf(ALTITUDES, altitude) ? { altitude: oneOf(ALTITUDES, altitude) } : {}),
      ...(oneOf(OPERATIONAL_SURFACES, operationalSurface) ? { operationalSurface: oneOf(OPERATIONAL_SURFACES, operationalSurface) } : {}),
      ...(parseFieldView(field) ? { field: parseFieldView(field) } : {}),
      ...(typeof memoryVisitedAt === "string" && !Number.isNaN(Date.parse(memoryVisitedAt)) ? { memoryVisitedAt } : {}),
    };
    if (Object.keys(parsed).length > 0) memory[journeyId] = parsed;
    if (Object.keys(memory).length >= MAX_REMEMBERED_VIEW_JOURNEYS) break;
  }
  return memory;
}

/** The memory without the Journeys the registry no longer holds, and with the open folders bounded. */
export function sanitizeJourneyViewMemory(
  memory: JourneyViewMemory,
  isJourney: (journeyId: string) => boolean,
): JourneyViewMemory {
  return Object.fromEntries(
    Object.entries(memory)
      .filter(([journeyId]) => isJourney(journeyId))
      .map(([journeyId, view]) => [
        journeyId,
        view.field
          ? { ...view, field: { ...view.field, expandedPaths: view.field.expandedPaths.slice(0, MAX_REMEMBERED_EXPANDED_PATHS) } }
          : view,
      ]),
  );
}
