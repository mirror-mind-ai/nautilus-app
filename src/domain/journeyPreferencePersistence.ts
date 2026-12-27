import { normalizeDisplayName } from "./personName";
import { DEFAULT_APP_CHAMBERS, parseAppChambers, readSavedChambers, type AppChambers } from "./appChambers";
import { personaOfSubject } from "./conversationSubject";
import { findJourneyById, type JourneyListOrder, type JourneyPreferences, type JourneyRegistry } from "./journeyRegistry";
import { parseApplicationTheme, type ApplicationTheme } from "./applicationTheme";
import { defaultVoiceLanguage, parseVoiceLanguage, type VoiceLanguage } from "./voiceTranscription";
import {
  parseJourneyAppearanceById,
  sanitizeJourneyAppearanceById,
  type JourneyAppearanceById,
} from "./journeyAppearance";
import {
  EMPTY_HIDDEN_CONVERSATIONS,
  parseHiddenConversations,
  sanitizeHiddenConversations,
  type HiddenConversationsByJourney,
} from "./conversationVisibility";
import {
  EMPTY_CONVERSATION_SELECTION_MEMORY,
  parseConversationSelectionMemory,
  sanitizeConversationSelectionMemory,
  type LastConversationSelectionByJourney,
} from "./conversationSelectionMemory";
import { parseHideMirrorHistory } from "./conversationKindFilter";
import {
  DEFAULT_TURN_COMPLETION_TONE_ID,
  parseTurnCompletionToneId,
  type TurnCompletionToneId,
} from "./turnCompletionTone";
import { parseWorkedConversations, sanitizeWorkedConversations, type WorkedConversation } from "./workedConversations";
import { parseTurnPhrases, sanitizeTurnPhrases, type TurnPhrases } from "./turnPhrase";
import {
  parseJourneyViewMemory,
  sanitizeJourneyViewMemory,
  type JourneyViewMemory,
} from "./journeyViewMemory";
import {
  parseJourneyLanguageById,
  parseNewJourneyLanguage,
  sanitizeJourneyLanguageById,
  type JourneyLanguageById,
} from "./journeyLanguages";

export type PersistedJourneyPreferences = {
  schemaVersion: "0.1.0";
  preferences: JourneyPreferences & {
    journeyListOrder: JourneyListOrder;
    sidebarCompact: boolean;
    lastWorkedAtByJourneyId: Record<string, string>;
    applicationTheme: ApplicationTheme;
    journeyAppearanceById: JourneyAppearanceById;
    voiceLanguage: VoiceLanguage;
    // The microphone chosen in Settings, a browser deviceId; absent means the system default.
    // A laptop docked with a webcam has two microphones and the system's default is often the
    // wrong one, which recorded silence.
    voiceInputDeviceId?: string;
    // CR133: which Journeys have their conversation disclosure open. Expansion is structural
    // visibility the Navigator chose, so it has to survive a relaunch; before this it was
    // runtime-only state and every reload started collapsed.
    expandedConversationJourneyIds: string[];
    // CR135: which conversations the Navigator put away, keyed per Journey by `kind:conversationId`.
    // The composite key matters: the catalog has two kinds and a bare conversation id could put
    // away a Desktop entry and a Mirror entry in one act.
    hiddenConversationIdsByJourneyId: HiddenConversationsByJourney;
    // CR137: where inside each Journey the Navigator last was, so a relaunch returns them there
    // instead of to the Journey's own workspace. Keyed per Journey because one global value is
    // destroyed by the first Journey switch; absent means the Journey workspace, so there is no
    // third spelling of the default.
    lastConversationSelectionByJourneyId: LastConversationSelectionByJourney;
    // CR153: whether the conversation list shows only Desktop conversations, excluding Mirror
    // history. Global rather than per-Journey, unlike its neighbours above, because the measurement
    // that justified it found 41, 45 and 57 Mirror entries across three Journeys — the noise is
    // universal, so per-Journey would make the Navigator state one intent thirteen times.
    hideMirrorHistory: boolean;
    // CR151: whether a settled or failed turn announces itself with a short tone. Global, and in
    // this file rather than `agent-settings.json`, because that file holds `globalProfile` and
    // `journeyOverrides` — how the *agent* runs — and this is how the *application* behaves, like
    // every neighbour above.
    turnCompletionSound: boolean;
    // CR151, after the field: which of the three success tones plays. Separate from the switch above
    // so that turning the sound off and on again restores the chosen tone rather than resetting it.
    turnCompletionToneId: TurnCompletionToneId;
    // CR190: the name the person wrote for themselves. Absent means the name read from the home's
    // user. Global, like the avatar it sits beside.
    userDisplayName?: string;
    // CR393: the chambers and views the person has on, Settings › Chambers. It replaced CV-012.DS-001's
    // `extensions`, which is no longer read: preferences saved before it open with the default.
    chambers?: AppChambers;
    // CR200: which tree branches the Navigator closed. Before this they lived only in memory, so a
    // restart reopened every branch; Collapse all is only worth having if it survives one.
    collapsedJourneyIds?: string[];
    // CR199: whether the tree leaves out completed, paused and planned Journeys. On by default.
    hideInactiveJourneys?: boolean;
    // CR221: whether the sidebar's Personas section is open. Closed by default.
    personasSectionOpen?: boolean;
    // CR301: the conversations a turn was sent in, newest first, so the Activity view keeps one being
    // worked between turns within reach after a relaunch. Absent in a file from an older build.
    workedConversations?: WorkedConversation[];
    // CR431: the phrase the app's own model wrote for each subject's last turn, with the instant that turn was sent.
    turnPhrases?: TurnPhrases;
    // CV-017.DS-003.TS-2: the language code new Journeys start with, stored only when the person chose one
    // in Settings; absent means "Follow the system", read again each time.
    newJourneyLanguage?: string;
    // CV-017.DS-003.TS-2: each Journey's language code, kept here as a structured value (the Navigator,
    // 2026-11-30) and never read back from the briefing. Beside the Journeys' images, and like them on
    // this device only.
    journeyLanguageById?: JourneyLanguageById;
    // CR320: where the person was in each Journey (its tab, open folders, file and preview), kept so
    // that closing the app does not cost them the way back.
    journeyViewById?: JourneyViewMemory;
  };
  savedAt: string;
};

export type JourneyPreferenceState = PersistedJourneyPreferences["preferences"];

export const defaultJourneyPreferenceState: JourneyPreferenceState = {
  pinnedJourneyIds: [],
  activeJourneyId: undefined,
  recentJourneyIds: [],
  journeyListOrder: "recent",
  sidebarCompact: false,
  lastWorkedAtByJourneyId: {},
  applicationTheme: "channel",
  journeyAppearanceById: {},
  voiceLanguage: defaultVoiceLanguage,
  voiceInputDeviceId: undefined,
  expandedConversationJourneyIds: [],
  hiddenConversationIdsByJourneyId: EMPTY_HIDDEN_CONVERSATIONS,
  lastConversationSelectionByJourneyId: EMPTY_CONVERSATION_SELECTION_MEMORY,
  hideMirrorHistory: false,
  // CR151: on, because the Navigator asked for this sound. The caution against a sound that arrives
  // switched on applies to one nobody requested; shipping a requested feature silent makes it look
  // like it never arrived.
  turnCompletionSound: true,
  turnCompletionToneId: DEFAULT_TURN_COMPLETION_TONE_ID,
  chambers: parseAppChambers(DEFAULT_APP_CHAMBERS),
  collapsedJourneyIds: [],
  hideInactiveJourneys: true,
  personasSectionOpen: false,
  workedConversations: [],
};

export function createPersistedJourneyPreferences(
  preferences: JourneyPreferenceState,
  now: Date = new Date(),
): PersistedJourneyPreferences {
  return {
    schemaVersion: "0.1.0",
    preferences,
    savedAt: now.toISOString(),
  };
}

export function parsePersistedJourneyPreferences(value: unknown): PersistedJourneyPreferences | undefined {
  if (!value || typeof value !== "object") {
    return undefined;
  }

  const record = value as Record<string, unknown>;
  if (record.schemaVersion !== "0.1.0" || !record.preferences || typeof record.preferences !== "object") {
    return undefined;
  }

  const preferences = record.preferences as Record<string, unknown>;
  const pinnedJourneyIds = parseStringArray(preferences.pinnedJourneyIds);
  const recentJourneyIds = parseStringArray(preferences.recentJourneyIds);
  const journeyListOrder = parseJourneyListOrder(preferences.journeyListOrder);
  const sidebarCompact = preferences.sidebarCompact === undefined ? false : preferences.sidebarCompact;
  const lastWorkedAtByJourneyId = preferences.lastWorkedAtByJourneyId === undefined
    ? {}
    : parseLastWorkedAtMap(preferences.lastWorkedAtByJourneyId);
  const applicationTheme = preferences.applicationTheme === undefined
    ? "channel"
    : parseApplicationTheme(preferences.applicationTheme);
  const journeyAppearanceById = preferences.journeyAppearanceById === undefined
    ? {}
    : parseJourneyAppearanceById(preferences.journeyAppearanceById);
  // A deliberate departure from the sibling fields below, which discard the whole file when
  // they are invalid. Expansion is cosmetic renderer state and must never be able to reset
  // the Navigator's pins, theme or recents, so a bad value degrades to empty on its own.
  const expandedConversationJourneyIds = parseStringArray(preferences.expandedConversationJourneyIds) ?? [];
  // CR135 follows CR133's departure for the same reason: a conversation the Navigator put away is
  // a presentation choice, and losing it must never be able to cost them their pins or theme.
  const hiddenConversationIdsByJourneyId = preferences.hiddenConversationIdsByJourneyId === undefined
    ? EMPTY_HIDDEN_CONVERSATIONS
    : parseHiddenConversations(preferences.hiddenConversationIdsByJourneyId) ?? EMPTY_HIDDEN_CONVERSATIONS;
  // CR137 follows the same departure: where the Navigator last stood is navigation state, and a
  // bad value must not be able to cost them their pins, theme or recents.
  const lastConversationSelectionByJourneyId = preferences.lastConversationSelectionByJourneyId === undefined
    ? EMPTY_CONVERSATION_SELECTION_MEMORY
    : parseConversationSelectionMemory(preferences.lastConversationSelectionByJourneyId) ?? EMPTY_CONVERSATION_SELECTION_MEMORY;
  // CR153 follows the same departure as CR133, CR135 and CR137: which kinds the Navigator wants to
  // see is a view preference, and an invalid value must never be able to cost them their pins,
  // theme or recents. So it degrades to `false` — showing everything — rather than failing the file.
  const hideMirrorHistory = parseHideMirrorHistory(preferences.hideMirrorHistory) ?? false;
  // CR151 takes the same departure, degrading to the *default* rather than to silence. An
  // unexpected tone is noticed once and switched off; unexpected silence is indistinguishable from
  // the feature being broken, which is the harder failure to report.
  const turnCompletionSound = parseTurnCompletionSoundPreference(preferences.turnCompletionSound)
    ?? defaultJourneyPreferenceState.turnCompletionSound;
  // CR151: an unrecognised id degrades to the default tone, never to silence. A file written by a
  // future version with a fourth option must not make the sound disappear.
  const turnCompletionToneId = parseTurnCompletionToneId(preferences.turnCompletionToneId)
    ?? defaultJourneyPreferenceState.turnCompletionToneId;
  // CR190 takes the same departure: a bad name falls back to the home's user and costs nothing else.
  const userDisplayName = normalizeDisplayName(preferences.userDisplayName);
  // CR199 and CR200 take CR133's departure: tree presentation must never cost the pins or theme, so
  // a bad value degrades to the default on its own.
  const collapsedJourneyIds = parseStringArray(preferences.collapsedJourneyIds) ?? [];
  const hideInactiveJourneys = typeof preferences.hideInactiveJourneys === "boolean"
    ? preferences.hideInactiveJourneys
    : defaultJourneyPreferenceState.hideInactiveJourneys;
  // CR221 takes the same departure: a bad value closes the section and costs nothing else.
  const personasSectionOpen = typeof preferences.personasSectionOpen === "boolean"
    ? preferences.personasSectionOpen
    : defaultJourneyPreferenceState.personasSectionOpen;
  // CR301 takes CR137's departure: which conversations were worked is navigation state, and a bad
  // value empties the Activity view's conversation lines and costs nothing else.
  const workedConversations = preferences.workedConversations === undefined
    ? []
    : parseWorkedConversations(preferences.workedConversations) ?? [];
  // CR431 takes CR301's departure: a phrase is a line of the Activity view, and a bad value costs nothing else.
  const turnPhrases = parseTurnPhrases(preferences.turnPhrases);
  // CV-017.DS-003.TS-2 takes CR133's departure: a language the app does not carry is no choice, and an
  // entry that cannot be read is dropped alone; neither costs the pins or the theme.
  const newJourneyLanguage = parseNewJourneyLanguage(preferences.newJourneyLanguage);
  const journeyLanguageById = preferences.journeyLanguageById === undefined
    ? undefined
    : parseJourneyLanguageById(preferences.journeyLanguageById) ?? {};
  // CR320 takes the same departure: where the person was is navigation state, and a value that
  // cannot be read degrades to no memory rather than costing them their pins or theme.
  const journeyViewById = preferences.journeyViewById === undefined
    ? undefined
    : parseJourneyViewMemory(preferences.journeyViewById) ?? {};
  const voiceLanguage = preferences.voiceLanguage === undefined
    ? defaultVoiceLanguage
    : parseVoiceLanguage(preferences.voiceLanguage);
  if (!voiceLanguage) return undefined;
  const voiceInputDeviceId = typeof preferences.voiceInputDeviceId === "string" && preferences.voiceInputDeviceId.length > 0 && preferences.voiceInputDeviceId.length <= 256
    ? preferences.voiceInputDeviceId
    : undefined;
  if (!pinnedJourneyIds || !recentJourneyIds || !journeyListOrder || typeof sidebarCompact !== "boolean" || !lastWorkedAtByJourneyId || !applicationTheme || !journeyAppearanceById) {
    return undefined;
  }

  if (preferences.activeJourneyId !== undefined && typeof preferences.activeJourneyId !== "string") {
    return undefined;
  }

  if (typeof record.savedAt !== "string") {
    return undefined;
  }

  return {
    schemaVersion: "0.1.0",
    preferences: {
      pinnedJourneyIds,
      activeJourneyId: preferences.activeJourneyId,
      recentJourneyIds,
      journeyListOrder,
      sidebarCompact,
      lastWorkedAtByJourneyId,
      applicationTheme,
      journeyAppearanceById,
      voiceLanguage,
      voiceInputDeviceId,
      expandedConversationJourneyIds,
      hiddenConversationIdsByJourneyId,
      lastConversationSelectionByJourneyId,
      hideMirrorHistory,
      turnCompletionSound,
      turnCompletionToneId,
      ...(userDisplayName ? { userDisplayName } : {}),
      // CR393 takes CR133's departure: a bad value falls back to the default and costs nothing else.
      // A file saved before chambers carries the old extension switches, read once into the chamber.
      chambers: readSavedChambers(preferences.chambers, preferences.extensions),
      collapsedJourneyIds,
      hideInactiveJourneys,
      personasSectionOpen,
      workedConversations,
      ...(Object.keys(turnPhrases).length > 0 ? { turnPhrases } : {}),
      ...(newJourneyLanguage ? { newJourneyLanguage } : {}),
      ...(journeyLanguageById ? { journeyLanguageById } : {}),
      ...(journeyViewById ? { journeyViewById } : {}),
    },
    savedAt: record.savedAt,
  };
}

export function sanitizeJourneyPreferenceState(
  preferences: JourneyPreferenceState,
  registry: JourneyRegistry,
): JourneyPreferenceState {
  return {
    pinnedJourneyIds: uniqueExistingJourneyIds(preferences.pinnedJourneyIds, registry),
    activeJourneyId:
      preferences.activeJourneyId && findJourneyById(registry, preferences.activeJourneyId)
        ? preferences.activeJourneyId
        : defaultJourneyPreferenceState.activeJourneyId,
    recentJourneyIds: uniqueExistingJourneyIds(preferences.recentJourneyIds, registry),
    journeyListOrder: preferences.journeyListOrder,
    sidebarCompact: preferences.sidebarCompact,
    // CV-015.DS-006 (D6): a persona's last work is kept under its subject key, which the registry does not know.
    lastWorkedAtByJourneyId: Object.fromEntries(
      Object.entries(preferences.lastWorkedAtByJourneyId).filter(([journeyId]) => Boolean(findJourneyById(registry, journeyId) ?? personaOfSubject(journeyId))),
    ),
    applicationTheme: preferences.applicationTheme,
    journeyAppearanceById: sanitizeJourneyAppearanceById(preferences.journeyAppearanceById, registry),
    voiceLanguage: preferences.voiceLanguage,
    voiceInputDeviceId: preferences.voiceInputDeviceId,
    expandedConversationJourneyIds: uniqueExistingJourneyIds(preferences.expandedConversationJourneyIds, registry),
    hiddenConversationIdsByJourneyId: sanitizeHiddenConversations(preferences.hiddenConversationIdsByJourneyId, registry),
    lastConversationSelectionByJourneyId: sanitizeConversationSelectionMemory(preferences.lastConversationSelectionByJourneyId, registry),
    // CR153: carried through unchanged. It names a kind rather than a Journey, so there is no
    // registry entry it could be stale against — unlike every per-Journey field above it.
    hideMirrorHistory: preferences.hideMirrorHistory,
    // CR151: carried through unchanged for the same reason as its neighbour — it names a behaviour,
    // not a Journey, so there is no registry entry it could be stale against.
    turnCompletionSound: preferences.turnCompletionSound,
    turnCompletionToneId: preferences.turnCompletionToneId,
    ...(preferences.userDisplayName ? { userDisplayName: preferences.userDisplayName } : {}),
    chambers: parseAppChambers(preferences.chambers),
    collapsedJourneyIds: uniqueExistingJourneyIds(preferences.collapsedJourneyIds ?? [], registry),
    hideInactiveJourneys: preferences.hideInactiveJourneys ?? defaultJourneyPreferenceState.hideInactiveJourneys,
    personasSectionOpen: preferences.personasSectionOpen ?? defaultJourneyPreferenceState.personasSectionOpen,
    workedConversations: sanitizeWorkedConversations(preferences.workedConversations ?? [], registry),
    ...(preferences.turnPhrases
      ? { turnPhrases: sanitizeTurnPhrases(preferences.turnPhrases, (subject) => Boolean(findJourneyById(registry, subject) ?? personaOfSubject(subject))) }
      : {}),
    ...(preferences.newJourneyLanguage ? { newJourneyLanguage: preferences.newJourneyLanguage } : {}),
    ...(preferences.journeyLanguageById
      ? { journeyLanguageById: sanitizeJourneyLanguageById(preferences.journeyLanguageById, (journeyId) => Boolean(findJourneyById(registry, journeyId))) }
      : {}),
    ...(preferences.journeyViewById
      ? { journeyViewById: sanitizeJourneyViewMemory(preferences.journeyViewById, (journeyId) => Boolean(findJourneyById(registry, journeyId))) }
      : {}),
  };
}

export function mergeJourneyPreferenceState(
  persisted: PersistedJourneyPreferences | undefined,
  defaults = defaultJourneyPreferenceState,
): JourneyPreferenceState {
  return persisted ? { ...defaults, ...persisted.preferences } : defaults;
}

function parseTurnCompletionSoundPreference(value: unknown): boolean | undefined {
  return typeof value === "boolean" ? value : undefined;
}

function parseStringArray(value: unknown): string[] | undefined {
  return Array.isArray(value) && value.every((item) => typeof item === "string") ? value : undefined;
}

function parseLastWorkedAtMap(value: unknown): Record<string, string> | undefined {
  if (!value || typeof value !== "object" || Array.isArray(value)) return undefined;
  const entries = Object.entries(value as Record<string, unknown>);
  if (entries.length > 256) return undefined;
  if (entries.some(([journeyId, timestamp]) => !journeyId.trim() || typeof timestamp !== "string" || !Number.isFinite(Date.parse(timestamp)))) {
    return undefined;
  }
  return Object.fromEntries(entries as Array<[string, string]>);
}

function parseJourneyListOrder(value: unknown): JourneyListOrder | undefined {
  if (value === "name") return "recent";
  return value === "recent" || value === "tree" ? value : undefined;
}

function uniqueExistingJourneyIds(journeyIds: string[], registry: JourneyRegistry): string[] {
  const seen = new Set<string>();
  return journeyIds.filter((journeyId) => {
    if (seen.has(journeyId) || !findJourneyById(registry, journeyId)) {
      return false;
    }
    seen.add(journeyId);
    return true;
  });
}
