import {
  Fragment, useCallback, useEffect, useLayoutEffect, useMemo, useReducer, useRef, useState,
  type CSSProperties,
  type ClipboardEvent as ReactClipboardEvent,
  type PointerEvent as ReactPointerEvent,
  type FormEvent,
  type KeyboardEvent as ReactKeyboardEvent,
  type MouseEvent as ReactMouseEvent,
} from "react";
import { homeDir } from "@tauri-apps/api/path";
import { journeyTreeChanged, journeyTurnsEnded, personaListChanged } from "../domain/readAgainAfterTurn";
import { describeWorkingFolder, shouldReadJourneyWorkspace, workspacePreviewFor, type JourneyWorkspaceReading } from "../domain/journeyWorkingFolder";
import { openJourneyWorkspace, previewJourneyWorkspace } from "./journeyWorkspaceStorage";
import {
  eligibleParentJourneys,
  planJourneyDrop,
  type JourneyDropPlan,
  type JourneyDropZone,
} from "../domain/journeyDropTarget";
import {
  clickEndsADrag,
  dragGhostSentence,
  dropMessageLifetimeMs,
  dropOutcomeMessage,
  dropTargetUnderPointer,
  exceedsDragThreshold,
  isDragCancelKey,
  shouldBeginJourneyDrag,
  type JourneyDropMessage,
  type JourneyRowGeometry,
} from "../domain/journeyPointerDrag";

import {
  movePinnedJourney,
  pinnedDropPosition,
  pinnedDropSentence,
  pinnedMoveAvailability,
  placePinnedJourney,
  recentSidebarDividers,
  togglePinnedJourneyFirst,
  type PinnedDropTarget,
  type PinnedMove,
} from "../domain/journeyListOrdering";

function refuseSelectionStart(event: Event) {
  event.preventDefault();
}
import {
  journeyTreeAvailability,
  mutationTargetJourneyId,
  runningJourneyScope,
  treeOperationOfMutation,
  type JourneyTreeOperation,
} from "../domain/journeyTreeAvailability";
import { describeComposerModelSelection, visibleThinkingLabel } from "../agent/providerConfig";
import { ambiguousBareModelNames, modelDisplayName } from "../domain/modelIdentity";
import { mockPiAgentStream, reduceStreamedAssistantMessage, type AgentStreamEvent, type AgentStreamProvider, type TurnCorrelation } from "../agent/agentStream";
import {
  cancelLivePiInvocation,
  inspectPiInvocations,
  livePiAgentStream,
  readJourneyPiContextStats,
  reapExitedPiChild,
  releasePiInvocationLease,
  steerLivePiInvocation,
} from "../agent/piProcessStream";
import { normalizePiResponse } from "../agent/piResponseNormalizer";
import { startAgentRun } from "../agent/agentRun";
import { piProcessEventDispatcher } from "../agent/piProcessEventDispatcher";
import {
  configuredModelContextWindow,
  createProviderConfig,
  defaultPiProviderConfig,
  profileOwnedArgumentFlags,
  providerConfigToArgsText,
  providerModelLabel,
  projectAgentProfile,
  validateProviderConfig,
  type AgentInvocationMode,
} from "../agent/providerConfig";
import { groupImportedActivityByMessage } from "./ImportedActivity";
import { ConversationTranscript } from "./ConversationTranscript";
import {
  classifyChatLocalReference,
  openExternalChatLocalReference,
} from "./chatLocalReferenceNavigation";
import { classifyAssistantTurnProximity } from "./turnProximity";
import {
  attachTerminalAgentActionEvidence,
  createTerminalAgentActionEvidence,
  selectInterruptedFragment,
  terminalAgentActionEvidenceIsEmpty,
} from "./terminalAgentActionEvidence";
import { ComposerRuntimeFooter, ComposerRuntimeStatus } from "./ComposerRuntimeFooter";
import { ComposerDraftInput, type ComposerDraftHandle } from "./ComposerDraftInput";
import { cancelledBeforeAnyAnswer, draftAfterAdmission, draftAfterUnansweredCancel, hasAnswerProse } from "../domain/composerHandoff";
import {
  clearScheduledNotice,
  scheduleTransientComposerNotice,
  terminalStreamWarningNoticeKey,
} from "./transientComposerNotice";
import {
  cachedReadingPredatesCompaction,
  contextStateForInspection,
  contextStateForLiveUsage,
  CONTEXT_REFRESH_DELAYS_MS,
  contextReadingNeedsRefresh,
  hasConversationContextStats,
  hasMatchingContextStats,
  readContextStatsWithBoundedRetry,
  type PiContextState,
} from "./contextUsageState";
import { composerPlaceholder } from "./composerPlaceholder";
import { deriveComposerFinishing, deriveComposerTurnStatus, shouldShowConversationSyncNotice } from "./composerTurnStatus";
import { cancelExactJourneyRun } from "./journeyCancellation";
import { captureJourneyRunTerminal, type JourneyRunTerminal } from "./journeyRunTerminal";
import {
  applyPiInvocationInspection,
  beginPiInvocationReconciliation,
  createUnknownPiInvocationOccupancy,
  derivePiInvocationAdmission,
  failPiInvocationReconciliation,
  hasActiveNativeExecution,
  hasActiveNativeExecutionInJourney,
  hasBlockingPiInvocationOccupancy,
  liveWorkspacesInJourney,
  isActivePiInvocationLease,
  piInvocationAuthorityFromRunAuthority,
  releaseAndReinspectPiInvocationLease,
  resolveExactSettlementRecovery,
  selectWorkspaceNativeLease,
  shouldRehydratePiProcessRoute,
  retainExpectedPiInvocationLease,
  validatePiInvocationRegistryInspection,
  type PiInvocationAuthorityInspection,
} from "./piInvocationOccupancy";
import {
  deriveConversationRecenterState,
  isConversationNearBottom,
  nextConversationAutoFollow,
} from "./conversationAutoFollow";
import {
  conversationScrollTracer,
  createConversationEndFollower,
  type ConversationEndFollower,
} from "./conversationEndFollower";
import {
  conversationScrollAnchorCorrection,
  selectConversationScrollAnchor,
  type ConversationAnchorMeasurement,
  type ConversationScrollAnchor,
} from "./conversationScrollAnchor";
import {
  createJourneySettlementAuthority,
  executeCompletedSettlement,
  executeInterruptedSettlement,
  projectionCurrentTurnMatchesAuthority,
  rollbackRejectedReservation,
  validatePreFrontierSettlement,
  type JourneySettlementAuthority,
} from "./journeySettlement";
import { journeyPersistenceCoordinator } from "./journeyPersistenceCoordinator";
import {
  projectJourneySettlementErrors,
  updateExactSettlementError,
  type ExactSettlementError,
  type ExactSettlementIdentity,
} from "./settlementDiagnostics";
import {
  resolvePersistedSettlementRecovery,
  resolveRetainedLeaseForOutboxRecovery,
} from "./journeySettlementRecovery";
import { ConversationRecoveryNotice } from "./ConversationRecoveryNotice";
import { InterruptedNativeAttemptNotice } from "./InterruptedNativeAttemptNotice";
import { ProviderFailureLine } from "./ProviderFailureLine";
import { answerClaudeLogin, cancelClaudeLogin, inspectClaudeSignIn, signOutOfClaudeCode, startClaudeLogin, type ClaudeSignInState } from "./claudeSignIn";
import { MirrorHomeSetup } from "./MirrorHomeSetup";
import { KnownMirrorsList } from "./KnownMirrorsList";
import { MirrorDeletionDialog } from "./MirrorDeletionDialog";
import { mirrorDeletionDoneLine } from "../domain/mirrorDeletion";
import type { KnownMirror } from "../domain/knownMirrors";
import { InstallationIncomplete } from "./InstallationIncomplete";
import { installationProblemOf } from "../domain/installationProblem";
import { MirrorHomeAdoption } from "./MirrorHomeAdoption";
import { WslHomeCopyOffer } from "./WslHomeCopyOffer";
import { wslHomeLocation, type WslHomeLocation } from "../domain/wslHome";
import type { HomeAdoptionInspection } from "../domain/mirrorHomeAdoption";
import { PiInstallStep, type PiInstallView } from "./PiInstallStep";
import { ProviderConnectStep } from "./ProviderConnectStep";
import { CLAUDE_CODE, CLAUDE_CODE_NAME, ModelProvidersPanel, claudeConnection } from "./ModelProvidersPanel";
import { OpenRouterKeyPanel } from "./OpenRouterKeyPanel";
import { AppIntelligencePanel } from "./AppIntelligencePanel";
import { loadAppIntelligenceSettings, requestTurnPhrase, saveAppIntelligenceSettings, type AppIntelligenceSettings } from "./appIntelligence";
import { emptyFinalAnswer, finalAnswerOf, recordTurnPhrase, reduceFinalAnswer, type TurnPhrases } from "../domain/turnPhrase";
import {
  declineOpenRouterKey, loadOpenRouterKeyStatus, removeOpenRouterKey, saveOpenRouterKey, testOpenRouterKey,
  type OpenRouterKeyStatus,
} from "./openRouterKey";
import { describeLearning, loadMirrorLearningStatus, type MirrorLearningRun } from "./mirrorLearning";
import {
  answerPiLogin, applyPiLoginEvent, cancelPiLogin, disconnectPiProvider, inspectPiProviders, listenPiLogin, openSignInPage, startPiLogin, withoutPrompt,
  type PiLoginView, type PiProviderStatus,
} from "./piProviders";
import { PendingFileAttachments } from "./PendingFileAttachments";
import { VoiceComposerControl, VoiceInstallDialog, VoiceSessionStatus, VoiceSettingsPanel } from "./VoiceComposerControl";
import { installVoiceComponent, loadVoiceComponentCatalog, loadVoiceComponentStatus, removeVoiceComponent, transcribeVoiceWav } from "./voiceTranscriptionStorage";
import { recordingToPcm16Wav, startVoiceCapture, type VoiceCaptureHandle } from "./voiceCapture";
import {
  appendTranscriptToDraft,
  idleVoiceSession,
  transcriptDestinationNotice,
  voiceErrorCode,
  voiceErrorMessage,
  type VoiceComponentCatalog,
  type VoiceComponentStatus,
  type VoiceControlIntent,
  type VoiceLanguage,
  type VoiceInstallProgress,
  type VoiceSession,
} from "../domain/voiceTranscription";
import { chooseFileAttachments, inspectClipboardFiles, inspectDroppedFileAttachments, savePastedImage } from "./fileAttachmentStorage";
import { filesInPaste, pastedImageRefusal } from "../domain/pastedImage";
import { listenForFileAttachments } from "./fileAttachmentDrop";
import { JourneyAltitudeSwitcher } from "./JourneyAltitudeSwitcher";
import { JourneyAltitudeEmptyState } from "./JourneyAltitudeEmptyState";
import { JourneyBriefingPanel } from "./JourneyBriefingPanel";
import { JourneyDocumentationBrowser } from "./JourneyDocumentationBrowser";
import { AriadOperationalObservatory } from "./AriadOperationalObservatory";
import { TacticalJourneyWorkspace } from "./TacticalJourneyWorkspace";
import { StrategicJourneyWorkspace } from "./StrategicJourneyWorkspace";
import { JourneyProjectionNotice } from "./JourneyProjectionNotice";
import { JourneyProjectionLoadingState } from "./JourneyProjectionLoadingState";
import { JourneyThreadState, runtimeReadFailure, type JourneyOpeningStep, type JourneyThreadDisplayState } from "./JourneyThreadState";
import { JourneyArrivalSurface } from "./JourneyArrivalSurface";
import { journeySetupOffer, levelCardVisible, openingLineVisible, placeOpeningOver, withoutJourney } from "./journeySetupOffer";
import { howDoIStartIntro, howDoIStartLabel, howDoIStartMessage, howDoIStartSkipLabel, howDoIStartSkipLine, howDoIStartTitle, isMyMirror, withMirrorGuide } from "../domain/myMirrorStart";
import { firstMirrorScreen } from "../domain/firstMirrorScreen";
import { firstScreenLanguage } from "../domain/journeyFirstScreen";
import { OpeningMessageLine } from "./OpeningMessageLine";
import { checkBriefing } from "../domain/journeyBriefingCheck";
import { journeyLevel, levelLine, setUpByTheApp } from "../domain/journeyLevel";
import { openingMessage } from "../domain/journeyOpeningMessage";
import { EmptyDesktopConversation } from "./EmptyDesktopConversation";
import { FocusedConversationSidebar } from "./FocusedConversationSidebar";
import { deriveConversationEnds, deriveConversationWork } from "./conversationWorkIndicator";
import {
  believedRunFromJournal,
  deriveStrandedTurn,
  describeStrandedTurn,
  STRANDED_TURN_POLL_MS,
  newestJournalRecordForThread,
  type PiSessionLeaf,
} from "./strandedTurn";
import {
  describePostTerminalRecoveryOutcome,
  postTerminalRecoveryRefusal,
  type PostTerminalRecoveryOutcome,
} from "./postTerminalRecoveryGate";
import { deriveDeadChildRelease, describeDeadChildRelease } from "./deadChildRelease";
import { FocusedSidebarResizeHandle } from "./FocusedSidebarResizeHandle";
import { loadFocusedSidebarWidth, saveFocusedSidebarWidth } from "./focusedSidebarWidthStorage";
import { MirrorHistoryActionSurface } from "./MirrorHistoryActionSurface";
import { MIRROR_HISTORY_SUPPORTED } from "../domain/mirrorHistorySupport";
import { ConversationDetailHeader } from "./ConversationDetailHeader";
import {
  createDesktopConversation, deleteDesktopConversation, loadDesktopConversationCatalog,
  reconcileDesktopConversationCatalogEntry, renameDesktopConversation, restartDesktopConversation,
  suggestDesktopConversationTitle,
} from "./conversationSpaceStorage";
import { loadMirrorConversationCatalog, openMirrorConversationInTerminal, renameMirrorConversation } from "./mirrorConversationCatalog";
import { nextDesktopConversationTitle, normalizeConversationTitle, validateConversationTitle } from "./conversationTitles";
import {
  loadConversationSegments, publishConversationSegmentProjections, refreshConversationSegments,
} from "./conversationSegmentStorage";
import { partitionConversationBySegments } from "../domain/conversationSegmentProjection";
import { decideConversationAvailability } from "../domain/conversationAvailability";
import type { ConversationSegmentManifest } from "../domain/conversationSegments";
import {
  chapterOpeningMessageIds,
  chapterTitleFromSummary,
  compactionResultOutput,
  needsChapterEvidenceRefresh,
  projectConversationChapters,
  segmentProjectionsTouchedByCompaction,
} from "../domain/compactionChapters";
import { compactJourneySession } from "./compactionStorage";
import { otherBuildRefusal } from "../domain/otherBuildRefusal";
import {
  classifyCompactionRefusal,
  clearCompactionNoticesOnNewTurn,
  compactionNoticeLifecycle,
  compactionNoticeOf,
  dropCompactionNotice,
  putCompactionNotice,
  type CompactionNotices,
} from "./compactionNoticeLifecycle";
import {
  compactingJourneyIds,
  conversationIsCompacting,
  finishConversationCompaction,
  journeyIsCompacting,
  loadedConversationWorkspace,
  startConversationCompaction,
  type ConversationCompactions,
} from "../domain/conversationCompactions";
import { announceSettlement, playTurnCompletionTone, previewTurnCompletionTone } from "./turnCompletionSound";
import { TURN_COMPLETION_SUCCESS_TONES, TURN_COMPLETION_TONE_IDS } from "../domain/turnCompletionTone";
import { manualCompactionAvailability } from "./manualCompactionAvailability";
import {
  dropQueuePersona,
  enqueueMessage,
  holdQueue,
  holdWaitingQueue,
  markQueueSending,
  queueContent,
  queueReadyToRelease,
  queuedItemsForStorage,
  queuedPersonasForStorage,
  queuesRestoredAfterRestart,
  removeQueue,
  removeQueuedItem,
  waitingMessageCount,
  type CompactionQueueMap,
} from "../domain/compactionQueue";
import { WaitingMessages } from "./WaitingMessages";
import { journeyStartAvailability } from "./journeyStartAvailability";
import { describeAdmissionRefusal } from "./admissionRefusal";
import { CompactionNotice } from "./CompactionNotice";
import { ComposerContextMenu } from "./ComposerContextMenu";
import { deriveDurableSynchronizationDebt } from "../domain/durableSynchronizationStatus";
import { describeMirrorAppendRejection } from "../domain/mirrorAppendRejection";
import { describeAbandonedOperation, isAbandonedOperationReason } from "./boundedPersistenceOperation";
import { deriveBlockingTurnPresentation } from "./blockingTurnPresentation";
import {
  beginSynchronizationAttempt,
  deriveSynchronizationAttention,
  isSilentSynchronizationDeferral,
  recordSynchronizationAttempt,
  type JourneySynchronizationLedger,
  type SynchronizationAttemptOutcome,
} from "../domain/synchronizationAttention";
import {
  appendAndAcknowledgeProjection,
  enqueueProjectionOutbox,
  turnFinalizationCoordinator,
  upgradeMirrorCommitments,
  validateExactOutboxSummary,
} from "./turnFinalizationCoordinator";
import { createProductionFinalizationPorts } from "./turnFinalizationPorts";
import { createSettlementTimingRegistry, timeFinalizationPorts } from "./settlementPhaseTiming";
import { appendSettlementTiming } from "./settlementTimingStorage";
import { settlementAbandonmentOffer } from "./settlementAbandonment";
import {
  journeyWorkspace, runtimeWorkspaceKey, sameJourneyWorkspace, workspaceOfAuthority, type JourneyWorkspace,
} from "../domain/journeyWorkspaceKey";
import { createSendAdmissionGate } from "../domain/sendAdmissionGate";
import type { FinishingPhasePresentation } from "./ComposerRuntimeFooter";

// CR119: one collector per Journey while its turn is being settled. Timing is accumulated in
// memory and written once, after the record is complete; see settlementPhaseTiming.ts.
const settlementTimingRegistry = createSettlementTimingRegistry();

/**
 * CR132: a stall writes no timing record, because the collector is only written at `end` and a
 * settlement whose `await` never returns never reaches its own `finally`. When the Navigator stops
 * waiting, the application finally knows the wait is over, so this is the one moment the event can
 * be recorded at all.
 */
const ABANDONED_SETTLEMENT_REASON = "settlement_wait_abandoned_by_navigator";
import {
  clearUnsentDraft,
  recordUnsentDraft,
  resolveUnsentReason,
  type UnsentDraftNotices,
} from "./unsentDraftNotice";
import {
  deriveModelSelectionScope,
  modelFromOptionValue,
  modelKeyUnavailableReason,
  modelOptionValue,
  modelSupportsThinking,
  thinkingOptions,
  uniqueModelOptions,
  unavailableModelReason,
} from "../domain/modelAvailability";
import {
  deriveInactiveNativeAttemptCandidate,
  readProviderRefusalAfterLiveFailure,
  shouldPresentInactiveNativeAttempt,
  type InactiveNativeAttemptCandidate,
} from "../domain/inactiveNativeAttempt";
import {
  decideConversationRecoveryRoutes,
  type ConversationRecoveryRouteId,
} from "../domain/conversationRecovery";
import { inspectDedicatedPiTranscript, inspectPiSessionLeaf, loadDedicatedPiUserEntries, loadNautilusJourneyThread, provisionNautilusJourneyThread, restartNautilusJourneyThread, retireLegacyParityState, type PiTranscriptScope } from "./journeyThreadStorage";
import { classifyNautilusJourneyThread, type NautilusJourneyThread, type NautilusThreadGeneration } from "../domain/nautilusJourneyThread";
import { nextPocketMessage, pocketSubjectReading, type PendingPocketMessage } from "../domain/pocketTurns";
import { listenForPocketMessages, loadPendingPocketMessages, refusePocketMessage } from "./pocketInboxStorage";

/** CV-021.DS-005: a message of the phone, with its subject's own conversation, as `startPacket` runs it. */
type PocketTurn = {
  messageId: string;
  subjectKey: string;
  content: string;
  thread: NautilusJourneyThread;
  activeGeneration: NautilusThreadGeneration;
  conversation: JourneyConversation;
};
import { projectGenerationHistory } from "../domain/journeyThreadRestart";
import {
  OperationalWorkspaceSwitcher,
  type OperationalSurface,
} from "./OperationalWorkspaceSwitcher";
import { defaultJourneyAltitude } from "./journeyAltitudePreview";
import { normalizeJourneySurfaceSelection } from "./journeySurfaceAvailability";
import { composerRefusalFor } from "../domain/fieldFileActions";
import { documentationLocation } from "../domain/journeyDocumentation";
import {
  EMPTY_JOURNEY_VIEW_MEMORY,
  recallJourneyView,
  rememberJourneyView,
  surfaceToPresentForJourney,
  type RememberedFieldView,
} from "../domain/journeyViewMemory";
import { loadJourneyProjections } from "./journeyProjectionStorage";
import { readJourneyCanvas } from "./journeyCanvasStorage";
import { readPersonaDeskCanvas } from "./personaDeskCanvasStorage";
import { personaDeskCanvasShown, type PersonaDeskCanvas } from "../domain/personaDeskCanvas";
import { readJourneyBriefing, rewriteWorkingAgreement, writeWorkingAgreement } from "./journeyBriefingStorage";
import { readJourneyMemories, readPersonaMemories } from "./journeyMemoryStorage";
import { CarryToJourneyDialog } from "./CarryToJourneyDialog";
import { checkCarriedSource, loadPersonaCarries, savePersonaCarries } from "./personaCarryStorage";
import {
  admitPersonaPassages, CARRY_MESSAGE_LIMIT, CARRY_WORDS, carriedConversationTitle, carriedFromLine, carryDestinations, carryingFromLine,
  createPersonaHandoffPrompt, emptyPersonaCarryState, pendingPersonaPassages, personaCarryInto, personaPassageLine, recordPersonaCarry,
  settleWaitingPersonaCarries, waitingPersonaCarry, type CarryDestination, type PersonaCarryState,
} from "../domain/personaCarry";
import { JourneyMemoryPanel, type JourneyMemoryPanelStatus } from "./JourneyMemoryPanel";
import { memoryConversationTarget, memoryPersonaLabel, type JourneyMemory, type MemoryConversationTarget, type PersonaMemory, type PersonaOwnConversations, type PersonaThreadConversations } from "../domain/journeyMemory";
import { PromptCacheNotice } from "./PromptCacheNotice";
import { ModelUsageLimits } from "./ModelUsageLimits";
import { UsageLimitsInline, UsageLimitsRing } from "./ComposerUsageLimits";
import { USAGE_LIMITS_DISPLAYS, parseUsageLimitsDisplay, usageLimitsDisplayShows, type UsageLimitsDisplay } from "../domain/usageLimitsDisplay";
import { CONVERSATION_WIDTHS, type ConversationWidth } from "../domain/conversationWidth";
import { UsageLimitsTrigger } from "./UsageLimitsDetails";
import { loadUsageLimits, saveUsageLimits } from "./usageLimitsStorage";
import { isUsageLimitRefusal, recordUsageLimitRefusal, recordUsageLimitsReading, usageLimitsView, type UsageLimitsByProvider } from "../domain/usageLimits";
import { lastModelCallAtOf, promptCacheReceiptOf, type PromptCacheReceipt } from "../domain/promptCacheNotice";
import type { BriefingReadStatus } from "../domain/journeyBriefing";
import { JourneyCanvasSurface } from "./JourneyCanvasSurface";
import { openCanvasLink, openJourneyCanvasInBrowser } from "./journeyCanvasStorage";
import {
  deriveJourneyCanvasView,
  type JourneyCanvas,
  type JourneyCanvasViewState,
} from "../domain/journeyCanvas";
import {
  deriveLatestCertifiedModeTransition,
  extractCertifiedModeTransition,
  type CertifiedModeTransition,
} from "./mirrorModeState";
import {
  initialRuntimeProjectionState,
  mergeRuntimeContextUsage,
  reduceRuntimeProjection,
  type ProjectedRuntimeOperation,
} from "./runtimeActivityModel";
import {
  createInitialJourneyRuntimeState,
  hasActiveOrFinalizingJourneyRuntime,
  identityJourneyId,
  isJourneyRuntimeActiveOrFinalizing,
  isJourneyRuntimeStreaming,
  sameJourneyRunIdentity,
  journeyRuntimeReducer,
  identityWorkspace,
  selectJourneyRuntime,
  selectJourneyRuntimeConversationInJourney,
  selectJourneyRuntimeEntries,
  selectJourneyRuntimeOwnerPhase,
  type JourneyRunIdentity,
} from "./journeyRuntimeState";
import {
  deriveJourneyAgentStatus,
  journeyFinishedAttentionReducer,
  nextFinishedAttentionDeadline,
  type JourneyTurnOutcome,
} from "./journeyAgentStatus";
import { personaDisplayName, withCertifiedPersona } from "./conversationPresentation";
import { choicesAfterPersonaList, choosePersona, lastTurnPersona, turnNamedPersona, type PersonaChoices } from "../domain/personaChoice";
import { loadPersonaChoices, savePersonaChoices } from "./personaChoiceStorage";
import { PersonaChoiceButton } from "./PersonaChoiceButton";
import { PersonaMentionLine, PersonaMentionList } from "./PersonaMentionList";
import { PersonaMentionListContext } from "./personaMentionContext";
import { insertMention, mentionablePersonas, mentionOptions, mentionQueryAt, turnMention } from "../domain/personaMention";
import {
  conversationArrivalKey,
  createJourneyConversationLoadCoordinator,
  deriveJourneyNavigationPresentation,
  journeySearchReducer,
  resolveJourneyConversationRestore,
  resolveJourneySelection,
  shouldPreserveReadyJourneyConversation,
  shouldSubmitJourneyDraft,
  type JourneyNavigationIntent,
} from "./journeyNavigationCoordinator";
import {
  loadDedicatedJourneyConversation,
  loadDedicatedJourneyConversationMetadata,
  saveActiveSettlementProjection,
  saveAdmittedTurnProjection,
  saveDedicatedJourneyConversation,
  savePostFrontierReceiptProjection,
} from "./journeyConversationStorage";
import { loadJourneyPreferences, saveJourneyPreferences } from "./journeyPreferenceStorage";
import { getCurrentWindow } from "@tauri-apps/api/window";
import { cancelDesktopQuitRequest, confirmDesktopQuitRequest, listenForDesktopQuitRequest, loadDesktopCloseQuitsApp } from "./desktopQuitStorage";
import { loadComposerDrafts, saveComposerDrafts, type ComposerStore } from "./composerDraftStorage";
import { createComposerDraftPersistence, type ComposerDraftPersistence } from "./composerDraftPersistence";
import {
  advanceTurnJournal,
  decideTurnJournalRecovery,
  decideTurnJournalTerminal,
  deriveJourneyTurnOutcome,
  deriveJourneyTurnOutcomeOwner,
  findBlockingTurnJournalRecord,
  findExactTurnJournalRecord,
  isTurnJournalSuccessorEligible,
  loadTurnJournal,
  providerTerminalFailureDetail,
  requireExactTurnJournalRecord,
  type TurnJournalRecord,
} from "./turnJournal";
import { listPiModels, loadAgentSettings, saveAgentSettings, type PiModelCatalogEntry } from "./agentSettingsStorage";
import { loadJourneyRegistry, refreshJourneyRegistry } from "./journeyRegistryStorage";
import { chooseProjectDirectory, mutateJourneyRegistry, previewJourneyDeletion } from "./journeyMutationStorage";
import { JourneyDeletionList } from "./JourneyDeletionList";
import { childJourneysRefusal, deleteJourneyButtonLabel, JOURNEY_DELETION_CHANGED, journeyDeletionOutcome, journeyDeletionRefusal, journeyDeletionSummary, type JourneyDeletionPreview } from "../domain/journeyDeletion";
import {
  createMissionExtractionPacket,
  createUserConversationMessage,
  grammarStateFromViewModel,
  type ConversationMessage,
} from "../agent/piTaskPacket";
import {
  availableConversationActions,
  createAgentHandoffPrompt,
  conversationDraftKey,
  visibleComposerDraftKey,
  desktopConversationThread,
  reduceConversationExpansion,
  reduceConversationSelection,
  resolveSelectedConversationSpace,
  EMPTY_CONVERSATION_EXPANSION,
  type ConversationCatalogEntry,
  type ConversationSpaceSelection,
  DEFAULT_FOCUSED_SIDEBAR_WIDTH,
} from "../domain/conversationSpaces";
import {
  EMPTY_HIDDEN_CONVERSATIONS,
  forgetConversationVisibility,
  hideConversation,
  hideEveryOtherConversation,
  revealAllConversations,
  revealConversation,
  type HiddenConversationsByJourney,
} from "../domain/conversationVisibility";
import {
  EMPTY_CONVERSATION_SELECTION_MEMORY,
  forgetConversationSelection,
  rememberConversationSelection,
  resolveRestoredConversationSelection,
  type LastConversationSelectionByJourney,
} from "../domain/conversationSelectionMemory";
import {
  conversationPhraseOf,
  forgetGonePersonaActivity,
  recordConversationPhrase,
  recordWorkedConversation,
  type WorkedConversation,
} from "../domain/workedConversations";
import {
  EMPTY_JOURNEY_CONVERSATION_CATALOGS,
  beginJourneyCatalogLoad,
  completeJourneyCatalogLoad,
  failJourneyCatalogLoad,
  journeyCatalogState,
  updateJourneyCatalogEntries,
  type JourneyConversationCatalogs,
} from "./conversationCatalogState";
import {
  deriveJourneyWorkLocus,
  journeyIdsNeedingRootThread,
  journeyWorkOwnerOf,
  resolveJourneyRootThreadId,
  type JourneyWorkOwner,
} from "./journeyWorkLocus";
import {
  createJourneyConversation,
  createDedicatedJourneyConversation,
  restoreDedicatedJourneyConversation,
  replaceJourneyConversationMessages,
} from "../domain/journeyConversation";
import { projectPiBackedConversationSurface } from "../domain/piBackedConversationSurface";
import {
  commitHarnessTurn,
  pendingMirrorTurnRepair,
  stageCorrelatedTurn,
} from "../domain/threeBodyTurnCommit";
import {
  applyMirrorAppendReceipt,
  applyPiExecutionEvidence,
  classifyMirrorAppendMessagePair,
  classifyPendingMirrorAppend,
  createMirrorAppendOutboxItem,
} from "../domain/mirrorAppendOutbox";
import {
  acknowledgeMirrorAppendItem,
  appendMirrorOutboxItem,
  deliverPiBackedMirrorOutboxItem,
  enqueueMirrorAppendItem,
  listMirrorAppendOutbox,
  reconcilePiBackedMirrorDeliveryDebt,
  type MirrorAppendOutboxSummary,
} from "./mirrorAppendOutboxStorage";
import {
  collapseAllJourneyIds,
  deriveOrderedSidebarJourneys,
  filterCollapsedJourneyTree,
  filterInactiveJourneyTree,
  findJourneyById,
  journeyBreadcrumb,
  withoutAncestorsOf,
  isInactiveJourney,
  flattenJourneyRegistry,
  type FlattenedJourney,
  markJourneyRecent,
  orderSearchResults,
  journeyItemTitle,
  reconcileReloadedJourneyState,
  searchJourneyRegistry,
  type JourneyListOrder,
  type JourneyPreferences,
  type JourneyRegistry,
  type SidebarJourneyItem,
} from "../domain/journeyRegistry";
import type { JourneyConversation, SteeringEvidence } from "../domain/journeyConversation";
import {
  appendPendingSteering,
  hasReconcilableSteering,
  reconcileSteeringUserEntries,
  settleUnconsumedSteering,
  transitionSteering,
} from "../domain/steeringState";
import { applyQueueDepartureToLiveEvidence, mergeLiveSteeringEvidence } from "./liveSteeringEvidence";
import { deliverSteeringWhenReady, settleSteeringDelivery } from "./steeringDelivery";
import { createDedicatedTurnAuthority } from "../domain/dedicatedTurnAuthority";
import { createRunAuthority, samePiProcessEventAuthority } from "../domain/runAuthority";
import { classifyDedicatedTurnState, dedicatedTurnBlocksNewInvocation, interruptDedicatedTurn } from "../domain/dedicatedTurnCommit";
import {
  defaultJourneyPreferenceState,
  sanitizeJourneyPreferenceState,
  type JourneyPreferenceState,
} from "../domain/journeyPreferencePersistence";
import { prepareJourneyGround, previewJourneyGround, settleJourneyGround } from "./journeyGroundStorage";
import { JourneyGroundField } from "./JourneyGroundField";
import { createJourneyWithGround, groundRequestFor, registeredWithFolder, type JourneyGroundChoice, type JourneyGroundPreview } from "../domain/journeyGround";
import { appendJourneyPosition, createMutationRequest, identityEditIntent, journeyAdminHeading, isStaleSourceError, JOURNEY_STATUSES, journeyAdministrationError, projectPathIntent, rebaseCreateIntent, replacementJourneyAfterDeletion, suggestJourneySlug, type JourneyMutationRequest, type ProjectPathIntent } from "../domain/journeyMutation";
import {
  agentThinkingLevels,
  createDefaultAgentSettings,
  describeEffectiveAgentProfile,
  resolveAgentProfile,
  setConversationAgentOverride,
  setJourneyAgentOverride,
  type AgentModelSelection,
  type AgentSettings,
  type AgentThinkingLevel,
} from "../domain/agentProfile";
import {
  createAgentSettingsWriter,
  type AgentSettingsUpdate,
  type AgentSettingsWriter,
} from "./agentSettingsWriter";
import type { NautilusViewModel } from "../domain/nautilusViewModel";
import {
  COMPOSER_DRAFT_MAX_CHARS,
  updateComposerDraft,
  type ComposerDraftMap,
} from "../domain/composerDrafts";
import type { JourneyProjectionBundle } from "../domain/journeyProjections";
import { applicationThemeGroups, type ApplicationTheme } from "../domain/applicationTheme";
import {
  journeySystemIcons,
  isJourneySystemIconSelected,
  sanitizeJourneyAppearanceById,
  type JourneyAppearanceById,
  type JourneySystemIconId,
} from "../domain/journeyAppearance";
import {
  defaultNewJourneyLanguage,
  journeyLanguageByCode,
  keptJourneyLanguage,
  sanitizeJourneyLanguageById,
  systemJourneyLanguage,
  webviewLanguageTags,
  type JourneyLanguageById,
} from "../domain/journeyLanguages";
import { NewJourneyLanguageSettings } from "./NewJourneyLanguageSettings";
import { NewJourneyFields } from "./NewJourneyFields";
import { JourneyLanguageField } from "./JourneyLanguageField";
import { changedJourneyLanguage, changeJourneyLanguage } from "../domain/journeyLanguageChange";
import {
  addFileAttachments,
  MAX_FILE_ATTACHMENTS,
  removeFileAttachment,
  toAgentFileReferences,
  type FileAttachment,
  type FileAttachmentResponse,
} from "../domain/fileAttachments";
import appIconUrl from "../../src-tauri/icons/icon.svg";
import {
  adoptMirrorHome, bindMirrorHome, chooseRuntimeDirectory, copyWslHomeToWindows, createMirrorHome, forgetKnownMirror, inspectHomeForAdoption, listKnownMirrors, inspectRuntimeChannel, installAnthropicProvider, installPi, updateAnthropicProvider,
  type RuntimeChannelDiagnostic,
} from "./runtimeChannelStorage";
import { JourneyTreeIcon } from "./JourneyTreeIcon";
import { JourneySearchControl } from "./JourneySearchControl";
import { JourneyItemCopy } from "./JourneyItemCopy";
import { ActiveJourneyHeading } from "./ActiveJourneyHeading";
import { JourneyAgentStatusIndicator } from "./JourneyAgentStatusIndicator";
import { JourneyActivityList } from "./JourneyActivityList";
import { ActivityConversationContextMenu } from "./ActivityConversationContextMenu";
import { activityRowsShown, conversationActivityGroupOf, orderRail, personasOnRail, type JourneyActivityConversationLine, type JourneyListSort } from "../domain/journeyActivity";
import { conversationDeletionNotice, conversationDeletionPrompt, deletionMovesTheView } from "../domain/conversationDeletion";
import { deriveJourneyActivityInputs, personaOutcomeSubjects, type ActivityPersona } from "./journeyActivityInputs";
import {
  loadApplicationLayout,
  loadJourneyListSort,
  loadJourneysLayout,
  loadPersonaListSort,
  loadSidebarView,
  saveApplicationLayout,
  saveJourneyListSort,
  savePersonaListSort,
  saveJourneysLayout,
  saveSidebarView,
  type ApplicationLayout,
  loadPromptCacheNotices,
  loadUsageLimitsDisplay,
  saveUsageLimitsDisplay,
  loadConversationWidth,
  loadIntentChoiceForm,
  saveIntentChoiceForm,
  saveConversationWidth,
  savePromptCacheNotices,
} from "./sidebarPresentationStorage";
import type { JourneysLayout, SidebarView } from "./sidebarView";
import { JOURNEY_TOOL_LABELS, JourneyToolIcon } from "./JourneyToolIcon";
import { DeskLinksContext } from "./deskLinksContext";
import { AppActionsContext } from "./appActionsContext";
import type { NewJourneyPrefill } from "../domain/appActionLink";
import { JourneyItemContextMenu } from "./JourneyItemContextMenu";
import { cacheJourneyCustomImage, JourneyVisualMark } from "./JourneyVisualMark";
import {
  importJourneyCustomImage,
  journeyFolderHasIcon,
  removeJourneyCustomImage,
  takeJourneyIconAsImage,
} from "./journeyAppearanceStorage";
import { recordJourneyLastWorked } from "./journeyLastWorked";
import { followRecentJourneyAdmission } from "./recentJourneyAdmissionFollower";
import {
  defaultNewJourneyParentId,
  keyboardPlatformFrom,
  matchesSidebarToggleShortcut,
  sidebarToggleKeyshortcuts,
  sidebarToggleLabel,
  sidebarToggleTooltip,
} from "./journeySidebarPresentation";
import { SettingsTabList, settingsTabsFor, type SettingsTab } from "./SettingsTabList";
import { PocketSettings, tauriPocketApi } from "./PocketSettings";
import { ModelIntentsPanel } from "./ModelIntentsPanel";
import { ModelIntentMenu } from "./ModelIntentMenu";
import { exportModelIntents, loadModelIntents, readModelIntentsFile, saveModelIntents } from "./modelIntentsStorage";
import { createEmptyModelIntents, matchModelIntent, type ModelIntent, type ModelIntentBinding, type ModelIntents } from "../domain/modelIntents";
import {
  firstSendBindings,
  firstSendIntentIndex,
  INTENT_CHOICE_FORMS,
  parseIntentChoiceForm,
  sendIntentChoices,
  sendIntentRoute,
  type IntentChoiceForm,
  type LastTurnIntent,
  type TurnIntent,
} from "../domain/sendIntentChoice";
import { SendIntentList } from "./SendIntentList";
import { SelfUpdatePanel } from "./SelfUpdatePanel";
import { SelfUpdateNotification } from "./SelfUpdateNotification";
import { SettlementAbandonmentNotice } from "./SettlementAbandonmentNotice";
import { currentMirrorDesktopVersion, type SelfUpdateCheckResult } from "./selfUpdateStorage";
import { loadResolvedWhatsNewState, saveWhatsNewState } from "./whatsNewStorage";
import { acknowledgeWhatsNew, resolveWhatsNewState, type ResolvedWhatsNewState } from "../domain/whatsNewState";
import { PersonButton, UserAvatarSettings, UserNameSettings } from "./UserAvatar";
import { ChambersSettings } from "./ChambersSettings";
import { DEFAULT_APP_CHAMBERS, isJourneyChamberViewShown, parseAppChambers, type AppChambers } from "../domain/appChambers";
import { displayNameFromMirrorUser, normalizeDisplayName, resolvePerson } from "../domain/personName";
import { claimOnboardingName, forgetOnboardingName, rememberOnboardingName } from "./onboardingNameHandoff";
import { importUserAvatar, loadUserAvatar, removeUserAvatar } from "./userAvatarStorage";
import { loadPersonaNames, type PersonaNames } from "./personaNameStorage";
import { PersonaOpenableContext, PersonaOpenerContext } from "./personaOpener";
import { PersonaPlaceMark } from "./PersonaPlaceHeader";
import { PersonaDeskSetup } from "./PersonaDeskSetup";
import { personaDeskState, readPersonaBriefing, readPersonaJournal, writePersonaBriefing } from "./personaDeskStorage";
import { PersonaJournalView, type PersonaJournalReading } from "./PersonaJournalView";
import { PersonaDeskAbsent } from "./PersonaDeskView";
import { PersonaMemoryView } from "./PersonaMemoryView";
import { PersonaBriefingView } from "./PersonaBriefingView";
import {
  EMPTY_PERSONA_PLACE_MEMORY,
  isPersonaSurface,
  personaFieldOf,
  personaSurfaceToPresent,
  rememberPersonaField,
  rememberPersonaSurface,
  type PersonaSurface,
} from "../domain/personaPlace";
import { bringDeskUpToDate } from "../domain/personaDeskAgreement";
import { DESK_AGAIN_COMPOSER_NOTE, deskAgainWriteFailure, deskReadFailure, personaDeskGate, personaHasDesk, type PersonaDeskRead } from "../domain/personaDeskSetup";
import { deskOpeningMessage } from "../domain/personaDeskOpeningMessage";
import type { JourneyLanguage } from "../domain/journeyLanguages";
import { personaOfSubject, personaSubjectKey } from "../domain/conversationSubject";
import { mirrorSwitchAvailability } from "../domain/mirrorSwitch";
import { NewPersonaScreen, PersonaScreen } from "./PersonaScreen";
import { PersonaDeletionDialog } from "./PersonaDeletionDialog";
import { PersonaRenameDialog } from "./PersonaRenameDialog";
import { finishPersonaRename } from "./personaStorage";
import { personaRenameFinishNotice } from "../domain/personaRename";
import { personaHue } from "./personaColour";
import { PersonaAvatar, PersonaRail, PersonaSidebarSection, type PersonaListReading } from "./PersonaSidebarSection";
import { PersonaContextMenu } from "./PersonaContextMenu";
import { loadPersonaList } from "./personaListStorage";
import { filterPersonaList, orderPersonaList, personaListAfterSave, personaListLabel, type PersonaListSort } from "../domain/personaList";
import { personaListAfterCreate, personaListAfterDelete } from "../domain/personaLifecycle";
import { journeyEmptyState } from "../domain/journeyEmptyState";
import { openRouterSetupNeeded, providerSetupNeeded } from "../domain/launchSetupGate";
import { PersonaImagesContext } from "./personaImageContext";
import { loadPersonaImages } from "./personaImageStorage";
import { imagesAfterChange, type PersonaImages } from "../domain/personaImages";
import { namesAfterSave, type Persona } from "../domain/personaEditing";
import { useDelayedVisibility } from "./useDelayedVisibility";

type AppProps = {
  model: NautilusViewModel;
};

const DEVELOPMENT_BADGE_LABEL = "DEV LAB";
const EVALUATION_BADGE_LABEL = "EVAL";

const journeyVisuals: Record<string, { icon: string; accent: string }> = {
  "vida-criativa": { icon: "✺", accent: "green" },
  nautilus: { icon: "◌", accent: "teal" },
  "nautilus-harness": { icon: "◌", accent: "teal" },
  amplia: { icon: "✦", accent: "violet" },
  "lideranca-soberana": { icon: "◇", accent: "gold" },
  "livro-lideranca-soberana": { icon: "✎", accent: "gold" },
  "mirror-dev": { icon: "⬡", accent: "blue" },
  softwarezen: { icon: "✺", accent: "green" },
  ariad: { icon: "△", accent: "rose" },
};

function journeyVisual(journeyId: string) {
  return journeyVisuals[journeyId] ?? { icon: "•", accent: "teal" };
}

function sidebarDescription(journey: SidebarJourneyItem) {
  return journey.breadcrumb.length > 1 ? journey.breadcrumb.slice(0, -1).join(" / ") : "~";
}

async function* missingRunAuthorityStream(): AsyncGenerator<AgentStreamEvent> {
  yield createMissingRunAuthorityEvent();
  yield { type: "done" };
}

function createMissingRunAuthorityEvent() {
  return { type: "error" as const, message: "Live dedicated invocation requires RunAuthority." };
}

function applyCertifiedModeTransition(
  conversation: JourneyConversation,
  transition: CertifiedModeTransition,
  sourceId: string,
): JourneyConversation {
  const mode = transition.kind === "activate" ? transition.mode : null;
  if (
    conversation.certifiedMirrorMode?.mode === mode
    && conversation.certifiedMirrorMode.sourceId === sourceId
  ) {
    return conversation;
  }
  return {
    ...conversation,
    certifiedMirrorMode: { mode, certifiedAt: new Date().toISOString(), sourceId },
  };
}

const emptyJourneyRegistry: JourneyRegistry = {
  schemaVersion: "0.1.0",
  source: "fixture",
  syncedAt: "1970-01-01T00:00:00.000Z",
  roots: [],
};

const initialMessages: ConversationMessage[] = [
  {
    id: "assistant-opening",
    role: "assistant",
    content:
      "How can I help you?",
    createdAt: "2026-08-21T00:00:00.000Z",
  },
];

function waitForCatalogLoadingFeedbackPaint(): Promise<void> {
  return new Promise((resolve) => {
    window.requestAnimationFrame(() => window.requestAnimationFrame(() => resolve()));
  });
}

/** CV-015.DS-001.US-1: a persona's place shows its conversation and nothing of a Journey's altitudes. */

/** How long the notice of a deleted conversation stays under its list. */
const DELETION_NOTICE_MS = 15_000;

export function App({ model }: AppProps) {
  const [selectedJourney, setSelectedJourney] = useState(defaultJourneyPreferenceState.activeJourneyId ?? "");
  // CR119: the settlement phase each Journey's Finishing is in, for the Composer status to name.
  const [finishingPhases, setFinishingPhases] = useState<Record<string, FinishingPhasePresentation>>({});
  const [selectedAltitude, setSelectedAltitude] = useState(defaultJourneyAltitude);
  const [selectedOperationalSurface, setSelectedOperationalSurface] = useState<OperationalSurface>("chat");
  // CR393: the chambers and views the person has on, Settings › Chambers.
  const [chambers, setChambers] = useState<AppChambers>(() => parseAppChambers(DEFAULT_APP_CHAMBERS));
  // CR216: the names the Core keeps for this home's personas, for the bubbles.
  const [personaNames, setPersonaNames] = useState<PersonaNames>({});
  // CR217: the persona whose screen is open, from its name beside an answer.
  const [openPersonaId, setOpenPersonaId] = useState<string | null>(null);
  // CR218: the images Nautilus keeps for this home's personas.
  const [personaImages, setPersonaImages] = useState<PersonaImages>({});
  // CV-015.DS-004.US-3 (D7, as the Navigator corrected it): a persona's name beside an answer leads to its place,
  // on the view it was last on, as its row does; the form opens only from Edit….
  const selectPersonaConversationRef = useRef<(personaId: string) => void>(() => undefined);
  const openPersona = useCallback((personaId: string) => selectPersonaConversationRef.current(personaId), []);
  // CR222: the screen for a new persona, from the Personas section's ＋.
  const [creatingPersona, setCreatingPersona] = useState(false);
  // CR223: the persona whose deletion is being confirmed, from its screen or its row's ⋯.
  const [personaDeletionTarget, setPersonaDeletionTarget] = useState<string | null>(null);
  // RS045 CR423: the persona whose id is being changed, from its form.
  const [personaRenameTarget, setPersonaRenameTarget] = useState<string | null>(null);
  /** The persona row's context menu: which persona, and where the gesture was. */
  const [personaMenu, setPersonaMenu] = useState<{ personaId: string; x: number; y: number } | null>(null);
  const personaMenuTriggerRef = useRef<HTMLElement | null>(null);
  // CR223: what Nautilus could not remove of its own after Mirror deleted a persona.
  const [personaNotice, setPersonaNotice] = useState<string>();
  const chambersRef = useRef(chambers);
  chambersRef.current = chambers;
  // CV-015.DS-001.US-1: the persona the selected conversation is with, when it is one; its place shows
  // only the conversation.
  const selectedPersonaId = personaOfSubject(selectedJourney);
  // CV-015.DS-004: where the person was in each persona's place, its view and its Desk's tree, remembered
  // while the app is open (D8), never in a file nor in the Journey view memory.
  const [personaPlaceMemory, setPersonaPlaceMemory] = useState(EMPTY_PERSONA_PLACE_MEMORY);
  // RS045.CR419: the canvas the persona's desk keeps of its projects in progress; its Canvas shows only while there is one.
  const [personaDeskCanvasRead, setPersonaDeskCanvasRead] = useState<{ personaId?: string; answer?: PersonaDeskCanvas; reloading: boolean }>({ reloading: false });
  const [personaDeskCanvasNonce, setPersonaDeskCanvasNonce] = useState(0);
  const deskHasCanvas = Boolean(selectedPersonaId) && personaDeskCanvasRead.personaId === selectedPersonaId
    && personaDeskCanvasShown(personaDeskCanvasRead.answer);
  const showPersonaView = useCallback((personaId: string, surface: PersonaSurface) => {
    setPersonaPlaceMemory((current) => rememberPersonaSurface(current, personaId, surface));
  }, []);
  // The Journey's own altitude and surface, kept apart from what a persona's place presents, so leaving a
  // Journey for a persona remembers the Journey's tab and not the persona's.
  const journeyOwnSurface = normalizeJourneySurfaceSelection(selectedAltitude, selectedOperationalSurface, chambers);
  // CV-015.DS-004, revised: a persona's place draws the Field Chamber's views as a Journey's does.
  const personaSurface: PersonaSurface | null = selectedPersonaId ? personaSurfaceToPresent(personaPlaceMemory, selectedPersonaId, chambers, deskHasCanvas) : null;
  const presentedJourneySurface = personaSurface
    ? { altitude: "operational" as const, operationalSurface: personaSurface }
    : journeyOwnSurface;
  const presentedAltitude = presentedJourneySurface.altitude;
  const presentedOperationalSurface = presentedJourneySurface.operationalSurface;
  // CR320: where the person was in each Journey. It is kept in the preference file, so closing the
  // app, on Windows usually by the window's X, does not cost the way back. The ref is for the layout
  // effect below, which must read what it has just decided before the next render.
  const [journeyViewMemory, setJourneyViewMemory] = useState(EMPTY_JOURNEY_VIEW_MEMORY);
  const journeyViewMemoryRef = useRef(journeyViewMemory);
  journeyViewMemoryRef.current = journeyViewMemory;
  const previousJourneyRef = useRef<string | undefined>(undefined);
  const rememberFieldView = useCallback((journeyId: string, field: RememberedFieldView) => {
    setJourneyViewMemory((current) => rememberJourneyView(current, journeyId, { field }));
  }, []);
  // CV-015.DS-004.US-2: a persona's Desk tree, kept with its view for the session only, never in the file above.
  const rememberDeskView = useCallback((key: string, field: RememberedFieldView) => {
    const personaId = personaOfSubject(key);
    if (personaId) setPersonaPlaceMemory((current) => rememberPersonaField(current, personaId, field));
  }, []);
  const [artifactNavigationRequest, setArtifactNavigationRequest] = useState<{
    journeyId: string;
    relativePath: string;
    requestId: number;
    expandPreview: boolean;
  }>();
  const [localReferenceError, setLocalReferenceError] = useState<string>();
  const [dismissedStreamWarningKey, setDismissedStreamWarningKey] = useState<string>();
  const [journeyPreferences, setJourneyPreferences] = useState<JourneyPreferences>({
    pinnedJourneyIds: defaultJourneyPreferenceState.pinnedJourneyIds,
    activeJourneyId: defaultJourneyPreferenceState.activeJourneyId,
    recentJourneyIds: defaultJourneyPreferenceState.recentJourneyIds,
  });
  const [journeySearch, dispatchJourneySearch] = useReducer(journeySearchReducer, "");
  // CR365: the view the full sidebar shows, kept per runtime channel outside the preferences file.
  const [sidebarView, setSidebarView] = useState<SidebarView>("activity");
  // CR368: the Journeys tab as Activity's cards in one list, or as the tree; and the list's order.
  const [journeysLayout, setJourneysLayout] = useState<JourneysLayout>("tree");
  const [journeyListSort, setJourneyListSort] = useState<JourneyListSort>("recent");
  // CR421: the Personas tab's own order, A–Z until another is chosen (D2).
  const [personaListSort, setPersonaListSort] = useState<PersonaListSort>("name");
  const [sidebarCompact, setSidebarCompact] = useState(defaultJourneyPreferenceState.sidebarCompact);
  // CR365: the recent order is the compact sidebar's (icons) and the Pinned view's cards; the
  // Journeys view is the tree. The saved order is written for older builds and never read back.
  const journeyListOrder: JourneyListOrder = !sidebarCompact && sidebarView === "journeys" ? "tree" : "recent";
  // CR153: global, like `sidebarCompact` beside it, because the Mirror history it excludes is a
  // kind rather than a property of any one Journey.
  const [hideMirrorHistory, setHideMirrorHistory] = useState(defaultJourneyPreferenceState.hideMirrorHistory);
  // CR151: global like the two above it, because a completion tone is a property of the
  // application rather than of any one Journey.
  const [turnCompletionSound, setTurnCompletionSound] = useState(defaultJourneyPreferenceState.turnCompletionSound);
  // CR151 applies CR149's lesson to a preference instead of a clock. A settlement is announced
  // inside the run loop, which closes over the render that *started* the turn — and a turn can
  // run for ninety seconds. Read from state, switching the sound off mid-turn would still be
  // followed by a tone: the "I turned it off and it did not obey" surface this CR refused to
  // build deliberately elsewhere. The ref is read at the moment of the act.
  // CR151, after the field: which success tone plays. Separate from the switch so that turning
  // the sound off and on again restores the chosen tone instead of resetting it.
  const [turnCompletionToneId, setTurnCompletionToneId] = useState(defaultJourneyPreferenceState.turnCompletionToneId);
  const turnCompletionSoundRef = useRef(turnCompletionSound);
  // Same reason as the switch above: a settlement is announced from inside the run loop, which
  // closes over the render that started the turn, so changing the tone mid-turn must take effect.
  const turnCompletionToneIdRef = useRef(turnCompletionToneId);
  useEffect(() => {
    turnCompletionSoundRef.current = turnCompletionSound;
    turnCompletionToneIdRef.current = turnCompletionToneId;
  }, [turnCompletionSound, turnCompletionToneId]);
  const [lastWorkedAtByJourneyId, setLastWorkedAtByJourneyId] = useState(defaultJourneyPreferenceState.lastWorkedAtByJourneyId);
  const [applicationTheme, setApplicationTheme] = useState<ApplicationTheme>(defaultJourneyPreferenceState.applicationTheme);
  const [journeyAppearanceById, setJourneyAppearanceById] = useState<JourneyAppearanceById>(defaultJourneyPreferenceState.journeyAppearanceById);
  // CV-017.DS-003.TS-2: each Journey's language, kept here and never read back from its briefing.
  const [journeyLanguageById, setJourneyLanguageById] = useState<JourneyLanguageById>({});
  // CV-017.DS-003.US-2: the language new Journeys start in, when the person chose one; absent follows the system.
  const [newJourneyLanguage, setNewJourneyLanguage] = useState<string | undefined>();
  const [journeyAppearanceBusy, setJourneyAppearanceBusy] = useState(false);
  const [journeyAppearanceMessage, setJourneyAppearanceMessage] = useState<string>();
  // CR429 (CR440): the Journey whose folder holds the icon its setup asked for, while its Edit Journey is open.
  const [journeyFolderIcon, setJourneyFolderIcon] = useState<string | null>(null);
  const [userAvatar, setUserAvatar] = useState<string>();
  // CR190: what the person wrote as their name; empty means the home's user is read as one.
  const [userDisplayName, setUserDisplayName] = useState("");
  const [personMenuOpen, setPersonMenuOpen] = useState(false);
  const personMenuRef = useRef<HTMLDivElement | null>(null);
  const [userAvatarBusy, setUserAvatarBusy] = useState(false);
  const [userAvatarMessage, setUserAvatarMessage] = useState<string>();
  const [relativeTimeNow, setRelativeTimeNow] = useState(() => Date.now());
  const [collapsedJourneyIds, setCollapsedJourneyIds] = useState<Set<string>>(() => new Set());
  const [revealJourneyId, setRevealJourneyId] = useState<string | null>(null);
  // CR199: the tree leaves out completed, paused and planned Journeys unless the Navigator asks.
  const [hideInactiveJourneys, setHideInactiveJourneys] = useState(defaultJourneyPreferenceState.hideInactiveJourneys ?? true);
  // CR221: the sidebar's Personas section, and the personas the Core lists for it.
  const [personaListReading, setPersonaListReading] = useState<PersonaListReading>({ state: "loading", personas: [] });
  // CR201: the home, to abbreviate a Journey's folder in its tooltip. Unknown until read; the
  // tooltip shows the full path meanwhile.
  const [homeDirectory, setHomeDirectory] = useState<string | undefined>(undefined);
  // CR202: the folder the selected Journey's next turn would run in, resolved natively, kept with
  // the Journey it was read for so another Journey's is never shown.
  const [journeyWorkspaceReading, setJourneyWorkspaceReading] = useState<JourneyWorkspaceReading | undefined>(undefined);
  const journeyWorkspaceReadingRef = useRef(journeyWorkspaceReading);
  journeyWorkspaceReadingRef.current = journeyWorkspaceReading;
  const [journeyTreeMenuOpen, setJourneyTreeMenuOpen] = useState(false);
  // CR421: the Personas tab's menu, the Journeys tab's twin.
  const [personaTabMenuOpen, setPersonaTabMenuOpen] = useState(false);
  const [journeyRegistryRefreshState, setJourneyRegistryRefreshState] = useState<"idle" | "refreshing" | "succeeded" | "failed">("idle");
  const [journeyRegistryRefreshMessage, setJourneyRegistryRefreshMessage] = useState<string | undefined>();
  const [journeyItemMenu, setJourneyItemMenu] = useState<{ journeyId: string; x: number; y: number } | null>(null);
  const [journeyAdminDialog, setJourneyAdminDialog] = useState<{ mode: "create" | "edit" | "move" | "delete"; journeyId?: string; parentId?: string } | null>(null);
  const [journeyAdminName, setJourneyAdminName] = useState("");
  const [journeyAdminSlug, setJourneyAdminSlug] = useState("");
  const [journeyAdminDescription, setJourneyAdminDescription] = useState("");
  const [journeyAdminParent, setJourneyAdminParent] = useState("");
  const [journeyAdminPosition, setJourneyAdminPosition] = useState(0);
  const [journeyAdminPath, setJourneyAdminPath] = useState("");
  // CV-017.DS-003.US-1: the language code on the form; empty on the edit form of a Journey with none kept.
  const [journeyAdminLanguage, setJourneyAdminLanguage] = useState("");
  // CR440: the New Journey form's More options, closed each time the form opens.
  const [journeyAdminMoreOpen, setJourneyAdminMoreOpen] = useState(false);
  // CV-017.DS-001.TS-3: the ground a refused create already made, so a second attempt does not make it again.
  // CV-017.DS-001.US-1: "Create a folder for me" (default) or "Use an existing folder", and what the form reads of each.
  const [journeyAdminFolderChoice, setJourneyAdminFolderChoice] = useState<JourneyGroundChoice>("make");
  const [journeyGroundPreview, setJourneyGroundPreview] = useState<JourneyGroundPreview | null>(null);
  const [journeyGroundPreviewError, setJourneyGroundPreviewError] = useState<string | undefined>();
  const [journeyAdminStatus, setJourneyAdminStatus] = useState("");
  const [journeyAdminState, setJourneyAdminState] = useState<"idle" | "saving" | "failed">("idle");
  const [journeyAdminMessage, setJourneyAdminMessage] = useState<string | undefined>();
  // RS028 / CR204: what the open Delete Journey confirmation lists, and the folder box, off by default.
  const [journeyDeletionPreview, setJourneyDeletionPreview] = useState<JourneyDeletionPreview | null>(null);
  const [journeyDeletionPreviewError, setJourneyDeletionPreviewError] = useState<string | undefined>();
  const [journeyDeletionEmptiesFolder, setJourneyDeletionEmptiesFolder] = useState(false);
  const journeyDeletionPreviewRequestRef = useRef(0);
  const [journeyAdminPendingRequest, setJourneyAdminPendingRequest] = useState<JourneyMutationRequest | null>(null);
  const [draggedJourneyId, setDraggedJourneyId] = useState<string | null>(null);
  const journeyDragRef = useRef<{
    journeyId: string;
    /** Tree reshapes the hierarchy in Mirror; Pinned reorders the local pin order. */
    mode: "tree" | "pinned";
    pointerId: number;
    element: HTMLElement;
    origin: { x: number; y: number };
    started: boolean;
    moved: boolean;
    abandoned: boolean;
  } | null>(null);
  const abandonJourneyDragRef = useRef<() => void>(() => undefined);
  // CR258: a stable listener needs the latest toggle without re-subscribing on every sidebar change.
  const toggleSidebarPresentationRef = useRef<() => void>(() => undefined);
  const journeyDragClickRef = useRef(false);
  const journeyRootDropZoneRef = useRef<HTMLDivElement | null>(null);
  const journeyDragGhostRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => () => {
    document.body.classList.remove("is-dragging-journey");
    document.body.classList.remove("is-moving-journey");
    document.removeEventListener("selectstart", refuseSelectionStart);
  }, []);

  // CR203: Escape gives a drag up. Listened for only while a drag lasts, and in the capture phase,
  // so the key cannot also reach a dialog or the composer underneath.
  useEffect(() => {
    if (!draggedJourneyId) return;
    const cancelOnKey = (event: globalThis.KeyboardEvent) => {
      if (isDragCancelKey(event.key)) {
        event.preventDefault();
        event.stopPropagation();
        abandonJourneyDragRef.current();
      }
    };
    window.addEventListener("keydown", cancelOnKey, true);
    return () => window.removeEventListener("keydown", cancelOnKey, true);
  }, [draggedJourneyId]);

  // CR258: Command+B on macOS (Ctrl+B elsewhere) expands or collapses the Journey sidebar, the
  // same move the ‹ / › button runs. It is an app-level shortcut and works while typing: the
  // Composer is a plain textarea with no bold, so claiming the key takes nothing away. The same
  // platform choice names the shortcut in the button's tooltip below.
  const keyboardPlatform = keyboardPlatformFrom(navigator);
  useEffect(() => {
    const toggleOnShortcut = (event: globalThis.KeyboardEvent) => {
      if (!matchesSidebarToggleShortcut(event, keyboardPlatform)) return;
      event.preventDefault();
      toggleSidebarPresentationRef.current();
    };
    window.addEventListener("keydown", toggleOnShortcut);
    return () => window.removeEventListener("keydown", toggleOnShortcut);
  }, [keyboardPlatform]);
  /** CR203: the row under the pointer and what dropping there would do, read by the row and the line. */
  const [journeyDropTarget, setJourneyDropTarget] = useState<{ journeyId: string | null; zone: JourneyDropZone; plan: JourneyDropPlan }>();
  const [journeyDropMessage, setJourneyDropMessage] = useState<JourneyDropMessage>();
  /** The card under the pointer while a Pinned card is dragged, and which side of it. */
  const [pinnedDropTarget, setPinnedDropTarget] = useState<PinnedDropTarget>();
  const [pinnedDragActive, setPinnedDragActive] = useState(false);
  const journeyMoveInFlightRef = useRef(false);
  // CR113: the visible text is owned by the Composer input, not by this root component. What the
  // root keeps is the current value, for the send and steering boundaries that read it, and
  // whether it is blank, for the controls whose enablement depends on that.
  const draftRef = useRef("");
  const composerDraftHandleRef = useRef<ComposerDraftHandle | null>(null);
  const [draftBlank, setDraftBlank] = useState(true);
  const composerDraftsRef = useRef<ComposerDraftMap>({});
  // CR259: messages written while a compaction runs, by the key of their conversation's draft.
  const compactionQueuesRef = useRef<CompactionQueueMap>({});
  const [compactionQueues, setCompactionQueues] = useState<CompactionQueueMap>({});
  const composerDraftPersistenceRef = useRef<ComposerDraftPersistence<ComposerStore> | null>(null);
  if (!composerDraftPersistenceRef.current) {
    composerDraftPersistenceRef.current = createComposerDraftPersistence<ComposerStore>({
      save: saveComposerDrafts,
      idleMs: 750,
      onError: (error) => console.warn("Could not persist Composer drafts.", error),
    });
  }
  const composerDraftPersistence = composerDraftPersistenceRef.current;
  const [composerDraftsLoaded, setComposerDraftsLoaded] = useState(false);
  const [pendingFileAttachments, setPendingFileAttachments] = useState<FileAttachment[]>([]);
  const [fileAttachmentMaxFiles, setFileAttachmentMaxFiles] = useState(MAX_FILE_ATTACHMENTS);
  const [fileAttachmentBusy, setFileAttachmentBusy] = useState(false);
  const [fileDropActive, setFileDropActive] = useState(false);
  const [fileAttachmentError, setFileAttachmentError] = useState<string>();
  const [conversation, setConversation] = useState(() =>
    createJourneyConversation({ journeyId: selectedJourney, initialMessages }),
  );
  const [inactiveNativeAttempt, setInactiveNativeAttempt] = useState<InactiveNativeAttemptCandidate>();
  const [journeyRuntimeState, dispatchJourneyRuntime] = useReducer(
    journeyRuntimeReducer,
    undefined,
    createInitialJourneyRuntimeState,
  );
  // CR081: runtime authority remains in journeyRuntimeState. This second reducer remembers only
  // which finished Journeys still need the Navigator's attention during this app session.
  const [journeyFinishedAttention, dispatchJourneyFinishedAttention] = useReducer(
    journeyFinishedAttentionReducer,
    {},
  );
  const [runStartReservation, setRunStartReservation] = useState<JourneyRunIdentity | undefined>(undefined);
  const [piInvocationOccupancy, setPiInvocationOccupancy] = useState(createUnknownPiInvocationOccupancy);
  const [piInvocationBootstrapComplete, setPiInvocationBootstrapComplete] = useState(false);
  const [piContextState, setPiContextState] = useState<PiContextState>("checking");
  const [isRetryingMirrorCommit, setIsRetryingMirrorCommit] = useState(false);
  const postTerminalRecoveryRef = useRef(false);
  const [strandedRecoveryOutcome, setStrandedRecoveryOutcome] = useState<
    { readonly runId: string; readonly outcome: PostTerminalRecoveryOutcome } | undefined
  >(undefined);
  // CR086: synchronization attention derives from a per-Journey ledger of convergence
  // attempts, never from the first error string. A single transient failure stays internal.
  const [syncLedgers, setSyncLedgers] = useState<Record<string, JourneySynchronizationLedger | undefined>>({});
  const [syncAttentionClock, setSyncAttentionClock] = useState(() => Date.now());
  const [exactSettlementErrors, setExactSettlementErrors] = useState<Record<string, ExactSettlementError>>({});
  const [mirrorOutboxItems, setMirrorOutboxItems] = useState<MirrorAppendOutboxSummary[]>([]);
  const [journeyTurnJournalRecords, setJourneyTurnJournalRecords] = useState<TurnJournalRecord[]>([]);
  // CR142: advanced only by the poll below, so the stranded predicate is evaluated against a
  // clock that moves exactly when the journal has just been re-read and never between.
  const [strandedTurnTick, setStrandedTurnTick] = useState(() => Date.now());
  // CR160: the session leaf, read by the same poll and only while the journal still says running.
  const [strandedPiLeaf, setStrandedPiLeaf] = useState<PiSessionLeaf | undefined>();
  const [unsentDraftNotices, setUnsentDraftNotices] = useState<UnsentDraftNotices>({});
  // CV-008.DS-005 — voice prompt composition. Recording and transcription are
  // Desktop-local; the destination draft key is captured at recording start.
  const [voiceStatus, setVoiceStatus] = useState<VoiceComponentStatus>();
  const [voiceSession, setVoiceSession] = useState<VoiceSession>(idleVoiceSession);
  const [voiceInstalling, setVoiceInstalling] = useState(false);
  const [voiceRemoving, setVoiceRemoving] = useState(false);
  const [voiceInstallProgress, setVoiceInstallProgress] = useState<VoiceInstallProgress>();
  const [voiceInstallDialogOpen, setVoiceInstallDialogOpen] = useState(false);
  const [voiceError, setVoiceError] = useState<string>();
  const [voiceNotice, setVoiceNotice] = useState<string>();
  const [voiceElapsedSeconds, setVoiceElapsedSeconds] = useState(0);
  const [voiceMicrophone, setVoiceMicrophone] = useState<string | undefined>(undefined);
  const [voiceCatalog, setVoiceCatalog] = useState<VoiceComponentCatalog>();
  const [voiceCatalogLoading, setVoiceCatalogLoading] = useState(false);
  const [voiceModelId, setVoiceModelId] = useState<string>();
  const [voiceLanguage, setVoiceLanguage] = useState<VoiceLanguage>(defaultJourneyPreferenceState.voiceLanguage);
  const [voiceInputDeviceId, setVoiceInputDeviceId] = useState<string | undefined>(defaultJourneyPreferenceState.voiceInputDeviceId);
  const voiceCaptureRef = useRef<VoiceCaptureHandle | undefined>(undefined);
  const voiceOriginRef = useRef<{ draftKey: string; label: string; language: VoiceLanguage } | undefined>(undefined);
  const [providerConfig, setProviderConfig] = useState(defaultPiProviderConfig);
  const [providerCommand, setProviderCommand] = useState(defaultPiProviderConfig.command);
  const [providerArgsText, setProviderArgsText] = useState(providerConfigToArgsText(defaultPiProviderConfig));
  const [providerUseStdin, setProviderUseStdin] = useState(defaultPiProviderConfig.useStdin);
  const [providerSafeTestMode, setProviderSafeTestMode] = useState(defaultPiProviderConfig.safeTestMode);
  const [providerInvocationMode, setProviderInvocationMode] = useState<AgentInvocationMode>(defaultPiProviderConfig.invocationMode);
  const [agentSettings, setAgentSettings] = useState<AgentSettings>(() => createDefaultAgentSettings());
  /**
   * CR158: every agent-settings write goes through this one owner, so no caller can compute its
   * `next` from a baseline a render captured. Two writes issued inside one file write used to merge
   * onto the same pre-first value, and the second silently overwrote the first.
   */
  const agentSettingsWriterRef = useRef<AgentSettingsWriter>(
    createAgentSettingsWriter({ initial: createDefaultAgentSettings(), write: saveAgentSettings }),
  );
  const [agentSettingsState, setAgentSettingsState] = useState<"checking" | "ready" | "saving" | "error">("checking");
  // CR078: the Navigator's own vocabulary for choosing a model.
  const [modelIntents, setModelIntents] = useState<ModelIntents>(createEmptyModelIntents);
  const [modelIntentsBusy, setModelIntentsBusy] = useState(false);
  const [modelIntentsMessage, setModelIntentsMessage] = useState<string>();
  const [modelIntentsError, setModelIntentsError] = useState(false);
  const [modelIntentMenuOpen, setModelIntentMenuOpen] = useState(false);
  // CR433: the list a send opens when the intent is chosen at sending, and what each conversation's
  // last turn ran with, by conversation id, for the label and for where the list opens.
  const [sendIntentListOpen, setSendIntentListOpen] = useState(false);
  const [lastTurnIntents, setLastTurnIntents] = useState<Record<string, LastTurnIntent>>({});
  const modelIntentMenuRef = useRef<HTMLDivElement | null>(null);
  // CR080: manual compaction from the context label. The conversations compacting are occupancy;
  // the epoch forces the context reading to run again once the session was rewritten. CR308: one
  // per conversation, so a sibling and another Journey compact and send meanwhile.
  const [contextMenuOpen, setContextMenuOpen] = useState(false);
  const contextMenuRef = useRef<HTMLDivElement | null>(null);
  const [compactingConversations, setCompactingConversations] = useState<ConversationCompactions>([]);
  // CR104: the branch state Pi refuses on, as the last inspection reported it. Cleared as
  // soon as a turn is admitted, because a turn appends entries and the branch can no longer
  // end in a compaction. Undefined means unknown, which never forbids the action. CR308: it
  // describes one conversation's branch, so it carries that conversation.
  const [compactedLeaf, setCompactedLeaf] = useState<{ journeyId: string; threadId: string; leafIsCompaction: boolean }>();
  const [compactionNotices, setCompactionNotices] = useState<CompactionNotices<{
    journeyId: string;
    threadId: string;
    operation: ProjectedRuntimeOperation;
    nothingToDo?: true;
  }>>({});
  const [contextRefreshEpoch, setContextRefreshEpoch] = useState(0);
  const [contextRefreshAttempt, setContextRefreshAttempt] = useState(0);
  const [agentSettingsMessage, setAgentSettingsMessage] = useState<string | undefined>();
  const [agentProfileConfigured, setAgentProfileConfigured] = useState<boolean>();
  const [piModelCatalog, setPiModelCatalog] = useState<PiModelCatalogEntry[]>([]);
  const [piModelCatalogState, setPiModelCatalogState] = useState<"idle" | "loading" | "ready" | "error">("idle");
  const [onboardingModelDraft, setOnboardingModelDraft] = useState("");
  const [globalModelDraft, setGlobalModelDraft] = useState(() => modelOptionValue(createDefaultAgentSettings().globalProfile.model));
  const [globalThinkingDraft, setGlobalThinkingDraft] = useState<AgentThinkingLevel>(createDefaultAgentSettings().globalProfile.thinkingLevel);
  const [journeyModelDraft, setJourneyModelDraft] = useState("inherit");
  const [journeyThinkingDraft, setJourneyThinkingDraft] = useState<AgentThinkingLevel | "inherit">("inherit");
  const [journeyAgentProfileOpen, setJourneyAgentProfileOpen] = useState(false);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [settingsTab, setSettingsTab] = useState<SettingsTab>("models");
  // RS034 CR370: the Mirrors this app has opened, read when the Mirror tab of Settings opens.
  const [knownMirrors, setKnownMirrors] = useState<KnownMirror[]>([]);
  // RS034 CR437: the Mirror whose deletion is being confirmed, and the line saying where the last one went.
  const [mirrorDeletionTarget, setMirrorDeletionTarget] = useState<string | null>(null);
  const [mirrorDeletionNote, setMirrorDeletionNote] = useState<string>();
  const [reviewedUpdate, setReviewedUpdate] = useState<SelfUpdateCheckResult & { status: "available" }>();
  const [whatsNewState, setWhatsNewState] = useState<ResolvedWhatsNewState>();
  // CR133: structural visibility and selection are two states reduced by two functions, so
  // opening a disclosure cannot move the Navigator and moving cannot close a disclosure.
  const [expandedConversationJourneyIds, dispatchConversationExpansion] = useReducer(
    reduceConversationExpansion,
    EMPTY_CONVERSATION_EXPANSION,
  );
  // CR135: the Navigator's working set for each Journey's conversation list. Presentation only:
  // it filters what the list renders and never what the catalog holds.
  const [hiddenConversations, setHiddenConversations] = useState<HiddenConversationsByJourney>(EMPTY_HIDDEN_CONVERSATIONS);
  // CR137: where inside each Journey the Navigator last was. Navigation state only, like the two
  // above it: it decides where a relaunch lands and never who owns work.
  const [lastConversationSelection, setLastConversationSelection] = useState<LastConversationSelectionByJourney>(
    EMPTY_CONVERSATION_SELECTION_MEMORY,
  );
  // CR301: the conversations a turn was sent in, so the Activity view keeps one being worked between
  // turns within reach. Navigation state like CR137's, saved with the Journey preferences.
  const [workedConversations, setWorkedConversations] = useState<readonly WorkedConversation[]>([]);
  // CR431: the phrase the app's own model wrote for each subject's last turn, kept with the instant that turn was sent.
  const [turnPhrases, setTurnPhrases] = useState<TurnPhrases>({});
  const [conversationSelection, dispatchConversationSelection] = useReducer(
    reduceConversationSelection,
    { kind: "journey_workspace", journeyId: "" } as ConversationSpaceSelection,
  );
  // CR137: read inside the restore's async tail, to tell "still where startup left it" from "the
  // Navigator has already navigated". Restoring must never overwrite a choice they just made.
  const conversationSelectionRef = useRef(conversationSelection);
  conversationSelectionRef.current = conversationSelection;
  const [conversationCatalogs, setConversationCatalogs] = useState<JourneyConversationCatalogs>(
    EMPTY_JOURNEY_CONVERSATION_CATALOGS,
  );
  const conversationCatalogRequestRef = useRef(0);
  // CR134: the root thread of each Journey the registry says is busy, so a status can say whether
  // the work is the Journey's own workspace or a conversation inside it. Bounded by the process
  // limit: locus only matters where work exists, and at most four Journeys can be occupied.
  const [journeyRootThreadIds, setJourneyRootThreadIds] = useState<Record<string, string | undefined>>({});
  const selectedJourneyCatalog = journeyCatalogState(conversationCatalogs, selectedJourney);
  const conversationCatalog = selectedJourneyCatalog.entries;
  const conversationCatalogStatus = selectedJourneyCatalog.status;
  const conversationCatalogError = selectedJourneyCatalog.error;
  function updateConversationCatalogFor(
    journeyId: string,
    updater: (entries: ConversationCatalogEntry[]) => ConversationCatalogEntry[],
  ) {
    setConversationCatalogs((current) => updateJourneyCatalogEntries(current, journeyId, updater));
  }
  function setConversationCatalog(updater: (entries: ConversationCatalogEntry[]) => ConversationCatalogEntry[]) {
    updateConversationCatalogFor(selectedJourneyRef.current, updater);
  }
  const [historicalSegmentCount, setHistoricalSegmentCount] = useState(0);
  const [loadedHistoricalSegmentCount, setLoadedHistoricalSegmentCount] = useState(0);
  const [historicalSegmentState, setHistoricalSegmentState] = useState<"idle" | "loading" | "error">("idle");
  // CR114: how much of the Pi branch the loaded surface covers. A Journey opens on its current
  // chapter and widens only when the Navigator asks for earlier history, so every reprojection
  // during the visit — send preflight, compaction, recovery — has to reproduce the same extent
  // rather than silently growing or shrinking the transcript. It is a ref because the async paths
  // that reproject read it long after the render that set it.
  const loadedHistoryScopeRef = useRef<PiTranscriptScope>("current_segment");
  // How many chapters Pi itself has closed on this branch. Counting drawn dividers would make a
  // bounded surface look like a stale manifest on every visit.
  const [piClosedChapterCount, setPiClosedChapterCount] = useState(0);
  const [conversationActionBusy, setConversationActionBusy] = useState(false);
  const [conversationActionMessage, setConversationActionMessage] = useState<string>();
  // CR207: the Journey the New button belongs to, which is not always the selected one: every
  // open group has its own New. Undefined while the dialog is closed.
  const [conversationCreateTarget, setConversationCreateTarget] = useState<{ journeyId: string; journeyName: string }>();
  const [conversationCreateDraft, setConversationCreateDraft] = useState("");
  const [conversationCreateError, setConversationCreateError] = useState<string>();
  const [mirrorRenameTarget, setMirrorRenameTarget] = useState<{
    journeyId: string;
    entry: ConversationCatalogEntry;
  }>();
  const [mirrorRenameDraft, setMirrorRenameDraft] = useState("");
  const [mirrorRenameError, setMirrorRenameError] = useState<string>();
  const [conversationDeleteTarget, setConversationDeleteTarget] = useState<{ journeyId: string; entry: Extract<ConversationCatalogEntry, { kind: "desktop_conversation" }> }>();
  // CR362: the conversation line whose menu is open in the Activity view.
  const [activityConversationMenu, setActivityConversationMenu] = useState<{ line: JourneyActivityConversationLine; x: number; y: number } | null>(null);
  const activityConversationTriggerRef = useRef<HTMLElement | null>(null);
  const [conversationDeleteError, setConversationDeleteError] = useState<string>();
  const [focusedSidebarWidth, setFocusedSidebarWidth] = useState(DEFAULT_FOCUSED_SIDEBAR_WIDTH);
  const [runtimeChannel, setRuntimeChannel] = useState<RuntimeChannelDiagnostic>();
  // CV-021.DS-009: the Pocket tab shows where the build has a Door (the development channel, or the
  // macOS user build), which only the native side knows.
  const [pocketAvailable, setPocketAvailable] = useState(false);
  // The Activity view and the layout are the renderer's own choices, kept per runtime channel and
  // outside the Journey preferences file (see sidebarPresentationStorage).
  const presentationChannel = runtimeChannel?.channel ?? "checking";
  const [applicationLayout, setApplicationLayout] = useState<ApplicationLayout>("classic");
  // Prompt cache notices: an advanced reading, off by default (Navigator, 2026-11-24).
  const [promptCacheNotices, setPromptCacheNotices] = useState(false);
  // How the usage limits are shown: None until the person chooses another (Navigator, 2026-12-16).
  const [usageLimitsDisplay, setUsageLimitsDisplay] = useState<UsageLimitsDisplay>("none");
  // How wide the conversation's column is: Reading until the person chooses another (CR374).
  const [conversationWidth, setConversationWidth] = useState<ConversationWidth>("reading");
  const [intentChoiceForm, setIntentChoiceForm] = useState<IntentChoiceForm>("composer");
  useEffect(() => {
    setSidebarView(loadSidebarView(presentationChannel));
    setJourneysLayout(loadJourneysLayout(presentationChannel));
    setJourneyListSort(loadJourneyListSort(presentationChannel));
    setPersonaListSort(loadPersonaListSort(presentationChannel));
    setApplicationLayout(loadApplicationLayout(presentationChannel));
    setPromptCacheNotices(loadPromptCacheNotices(presentationChannel));
    setUsageLimitsDisplay(loadUsageLimitsDisplay(presentationChannel));
    setConversationWidth(loadConversationWidth(presentationChannel));
    setIntentChoiceForm(loadIntentChoiceForm(presentationChannel));
  }, [presentationChannel]);
  const chooseIntentChoiceForm = (form: IntentChoiceForm) => {
    setIntentChoiceForm(form);
    saveIntentChoiceForm(presentationChannel, form);
  };
  const chooseConversationWidth = (width: ConversationWidth) => {
    setConversationWidth(width);
    saveConversationWidth(presentationChannel, width);
  };
  const chooseUsageLimitsDisplay = (display: UsageLimitsDisplay) => {
    setUsageLimitsDisplay(display);
    saveUsageLimitsDisplay(presentationChannel, display);
  };
  const choosePromptCacheNotices = (shown: boolean) => {
    setPromptCacheNotices(shown);
    savePromptCacheNotices(presentationChannel, shown);
  };
  // What the last turn of each conversation did with the model's cache, from the usage its first
  // call reported; and the notice the person put aside, until the next turn ends.
  const [promptCacheReceipts, setPromptCacheReceipts] = useState<Record<string, PromptCacheReceipt | undefined>>({});
  // The usage limits belong to a provider's account, not to a Journey: a reading taken in one
  // conversation is true for every other that uses the same provider.
  const [usageLimits, setUsageLimits] = useState<UsageLimitsByProvider>(loadUsageLimits);
  useEffect(() => {
    saveUsageLimits(usageLimits);
  }, [usageLimits]);
  const [promptCacheNoticeDismissed, setPromptCacheNoticeDismissed] = useState<string | undefined>(undefined);
  const chooseSidebarView = (view: SidebarView) => {
    setSidebarView(view);
    saveSidebarView(presentationChannel, view);
  };
  const chooseJourneysLayout = (layout: JourneysLayout) => {
    setJourneysLayout(layout);
    saveJourneysLayout(presentationChannel, layout);
  };
  const chooseJourneyListSort = (sort: JourneyListSort) => {
    setJourneyListSort(sort);
    saveJourneyListSort(presentationChannel, sort);
  };
  const choosePersonaListSort = (sort: PersonaListSort) => {
    setPersonaListSort(sort);
    savePersonaListSort(presentationChannel, sort);
  };
  const chooseApplicationLayout = (layout: ApplicationLayout) => {
    setApplicationLayout(layout);
    saveApplicationLayout(presentationChannel, layout);
  };

  useEffect(() => {
    if (!runtimeChannel?.channel) return;
    setFocusedSidebarWidth(loadFocusedSidebarWidth(runtimeChannel.channel, window.innerWidth));
  }, [runtimeChannel?.channel]);

  useEffect(() => {
    dispatchJourneyFinishedAttention({ type: "journey_selected", journeyId: selectedJourney, at: Date.now() });
  }, [selectedJourney]);

  // CR261: the sentence after a drop leaves once it has been readable for its lifetime. It clears
  // only the message it was armed for, so a newer sentence is never cut short by an older timer.
  useEffect(() => {
    if (!journeyDropMessage) return;
    const lifetime = dropMessageLifetimeMs(journeyDropMessage.kind);
    if (lifetime === undefined) return;
    const timer = window.setTimeout(() => {
      setJourneyDropMessage((current) => (current === journeyDropMessage ? undefined : current));
    }, lifetime);
    return () => window.clearTimeout(timer);
  }, [journeyDropMessage]);

  useEffect(() => {
    const deadline = nextFinishedAttentionDeadline(journeyFinishedAttention);
    if (deadline === undefined) return;
    const timer = window.setTimeout(() => {
      dispatchJourneyFinishedAttention({ type: "time_elapsed", at: Date.now() });
    }, Math.max(0, deadline - Date.now()));
    return () => window.clearTimeout(timer);
  }, [journeyFinishedAttention]);

  useEffect(() => {
    const resize = () => setFocusedSidebarWidth((current) => saveFocusedSidebarWidth(
      runtimeChannel?.channel ?? "checking", current, window.innerWidth,
    ));
    window.addEventListener("resize", resize);
    return () => window.removeEventListener("resize", resize);
  }, [runtimeChannel?.channel]);

  useEffect(() => {
    let cancelled = false;
    void currentMirrorDesktopVersion()
      .then((version) => loadResolvedWhatsNewState(version))
      .then((state) => { if (!cancelled) setWhatsNewState(state); })
      .catch(() => undefined);
    return () => { cancelled = true; };
  }, []);

  useEffect(() => {
    let cancelled = false;
    void loadModelIntents()
      .then((stored) => { if (!cancelled) setModelIntents(stored); })
      .catch((error) => {
        if (cancelled) return;
        setModelIntentsError(true);
        setModelIntentsMessage(error instanceof Error ? error.message : String(error));
      });
    return () => { cancelled = true; };
  }, []);

  async function acknowledgeInstalledRelease() {
    const installed = whatsNewState?.installed;
    if (!installed) return;
    const acknowledged = acknowledgeWhatsNew(whatsNewState, installed.version);
    await saveWhatsNewState(acknowledged);
    setWhatsNewState(resolveWhatsNewState(acknowledged, installed.version));
  }
  const [runtimeChannelError, setRuntimeChannelError] = useState<string>();
  // CR174: once the person chooses on the setup screen, the old home's sentence is not theirs to read.
  const [runtimeHomeChosen, setRuntimeHomeChosen] = useState(false);
  // CV-010.DS-005 slice 5a: a chosen home Mirror Desktop TS did not make, under review.
  const [homeAdoption, setHomeAdoption] = useState<Extract<HomeAdoptionInspection, { marked: false }>>();
  // CR364: a chosen home inside WSL, offered as a copy before anything reads it.
  const [wslHome, setWslHome] = useState<{ homePath: string; location: WslHomeLocation }>();
  const [runtimeBindingState, setRuntimeBindingState] = useState<"idle" | "validating" | "saving">("idle");
  const [piInstallView, setPiInstallView] = useState<PiInstallView>({ kind: "idle" });
  const [claudeCodeView, setClaudeCodeView] = useState<PiInstallView>({ kind: "idle" });
  // CR262: what the app's Claude Code says about its sign-in, asked when Model providers opens.
  const [claudeSignIn, setClaudeSignIn] = useState<ClaudeSignInState>();
  const [claudeSignInAsks, setClaudeSignInAsks] = useState(0);
  // CV-010.DS-005 slice 3c-1: the model providers the app's Pi reports, and a sign-in in progress.
  const [piProviders, setPiProviders] = useState<PiProviderStatus[]>([]);
  const [piProvidersState, setPiProvidersState] = useState<"idle" | "loading" | "ready" | "error">("idle");
  const [piProvidersMessage, setPiProvidersMessage] = useState<string>();
  // Slice 3c-2: once read, the providers stay shown while Pi is asked again; only the first read gates setup.
  const [piProvidersLoadedOnce, setPiProvidersLoadedOnce] = useState(false);
  const [piDisconnecting, setPiDisconnecting] = useState<string>();
  // Slice 3c-2: the OpenRouter key for Mirror's context (decision 4); its status only, never the key.
  const [openRouterKey, setOpenRouterKey] = useState<OpenRouterKeyStatus>();
  // CR431: the app's own model, read each time Mirror is shown.
  const [appIntelligence, setAppIntelligence] = useState<AppIntelligenceSettings>();
  const [appIntelligenceBusy, setAppIntelligenceBusy] = useState(false);
  const [appIntelligenceMessage, setAppIntelligenceMessage] = useState<string>();
  useEffect(() => {
    if (settingsTab !== "mirror") return;
    void loadAppIntelligenceSettings()
      .then((settings) => { setAppIntelligence(settings); setAppIntelligenceMessage(undefined); })
      .catch((error) => setAppIntelligenceMessage(error instanceof Error ? error.message : String(error)));
  }, [settingsTab]);
  // Slice 4a: the last learning run, read each time Mirror (CR175; was Connections) is shown. No cleanup: the read
  // changes no dependency of this effect, so nothing re-runs it (the 3c defect's lesson).
  const [mirrorLearning, setMirrorLearning] = useState<MirrorLearningRun | null>(null);
  useEffect(() => {
    if (settingsTab !== "mirror") return;
    void loadMirrorLearningStatus().then(setMirrorLearning).catch(() => setMirrorLearning(null));
  }, [settingsTab]);
  const [openRouterState, setOpenRouterState] = useState<"idle" | "loading" | "ready" | "error">("idle");
  const [openRouterMessage, setOpenRouterMessage] = useState<string>();
  const [openRouterBusy, setOpenRouterBusy] = useState(false);
  // "Not now" holds for this launch even if it could not be recorded.
  const [openRouterSkipped, setOpenRouterSkipped] = useState(false);
  const [piLogin, setPiLogin] = useState<PiLoginView>();
  const [providerStepOpen, setProviderStepOpen] = useState(false);
  // The listener is registered once; it reads the sign-in in progress through this.
  const piLoginRef = useRef<PiLoginView | undefined>(undefined);
  piLoginRef.current = piLogin;
  const [runtimeOnboardingState, setRuntimeOnboardingState] = useState<"idle" | "importing" | "empty" | "error" | "ready">("idle");
  const [runtimeOnboardingEditing, setRuntimeOnboardingEditing] = useState(false);
  // CV-010.DS-001: an unbound channel opens on discovery; the manual form stays one click away.
  const [runtimeOnboardingMessage, setRuntimeOnboardingMessage] = useState<string>();
  const [journeyMenuOpen, setJourneyMenuOpen] = useState(false);
  const [closeConfirmationOpen, setCloseConfirmationOpen] = useState(false);
  const [closeConfirmationBusy, setCloseConfirmationBusy] = useState(false);
  const [closeConfirmationError, setCloseConfirmationError] = useState<string>();
  // Windows: closing the window quits instead of hiding it. Read once from the native side.
  const [closeQuitsApp, setCloseQuitsApp] = useState(false);
  const closeQuitsAppRef = useRef(false);
  const navigatorQuitRequestRef = useRef<() => void>(() => undefined);
  // CV-021.DS-005: the phone's messages the window is admitting now, and its latest way to look for them.
  const pocketInFlightRef = useRef(new Set<string>());
  const drainPocketMessagesRef = useRef<() => Promise<void>>(async () => undefined);
  const [conversationSearchOpen, setConversationSearchOpen] = useState(false);
  const [conversationTurnNavigatorOpen, setConversationTurnNavigatorOpen] = useState(false);
  // CR080: the chapter index, derived from the Segment manifest the compactions already wrote.
  const [conversationChaptersOpen, setConversationChaptersOpen] = useState(false);
  // What Mirror kept from the selected Journey, shown on request from the ⋯ menu. Read each time the
  // panel opens or the Journey changes under it, so a memory Mirror has just learned shows.
  // CV-015.DS-003.US-2: the Mirror Conversations of the personas the selected Journey's memories name, read
  // (never provisioned) so a memory born at a persona's desk can lead back to it.
  const [memoryPersonaThreads, setMemoryPersonaThreads] = useState<PersonaThreadConversations[]>([]);
  const [journeyMemoryRead, setJourneyMemoryRead] = useState<{ journeyId: string; status: JourneyMemoryPanelStatus; memories: JourneyMemory[]; truncated: boolean; error?: string }>({ journeyId: "", status: "loading", memories: [], truncated: false });
  const [journeyMemoryReadNonce, setJourneyMemoryReadNonce] = useState(0);
  // CR402: when the Journey's memory was last open, taken as the view is entered, so what came after is marked.
  const [memoryVisitBaseline, setMemoryVisitBaseline] = useState<{ journeyId: string; at: string | undefined }>({ journeyId: "", at: undefined });
  const [conversationSegmentManifest, setConversationSegmentManifest] = useState<ConversationSegmentManifest>();
  const chapterEvidenceRepairRef = useRef<string | undefined>(undefined);
  const [conversationLoaded, setConversationLoaded] = useState(false);
  const [journeyThreadState, setJourneyThreadState] = useState<JourneyThreadDisplayState>({ kind: "loading" });
  // CR375: the step the opening of the selected Journey is at, said while it loads.
  const [journeyOpeningStep, setJourneyOpeningStep] = useState<JourneyOpeningStep>("conversation");
  // CR375: the Journeys the app has created and is still setting up; in memory only.
  // CR375: why the last setup message was not placed, when the briefing could not be brought up to date.
  const [setupWriteError, setSetupWriteError] = useState<{ journeyId: string; message: string }>();
  const [journeysBeingSetUp, setJourneysBeingSetUp] = useState<ReadonlySet<string>>(() => new Set());
  const [startingJourneyId, setStartingJourneyId] = useState<string | undefined>();
  const [journeyStartPhase, setJourneyStartPhase] = useState<string | undefined>();
  const [journeyStartError, setJourneyStartError] = useState<string | undefined>();
  const [journeyReloadStatus, setJourneyReloadStatus] = useState<string | undefined>();
  const [isJourneyReloading, setIsJourneyReloading] = useState(false);
  const [restartConfirmationOpen, setRestartConfirmationOpen] = useState(false);
  const [abandonSettlementConfirmOpen, setAbandonSettlementConfirmOpen] = useState(false);
  const [releaseDeadChildConfirmOpen, setReleaseDeadChildConfirmOpen] = useState(false);
  const [releasingDeadChild, setReleasingDeadChild] = useState(false);
  const [turnRecoveryBusy, setTurnRecoveryBusy] = useState(false);
  const [turnRecoveryError, setTurnRecoveryError] = useState<string>();
  const [turnRecoveryNotice, setTurnRecoveryNotice] = useState<string>();
  const [activeRecoveryRoute, setActiveRecoveryRoute] = useState<ConversationRecoveryRouteId>();
  const [registryLoaded, setRegistryLoaded] = useState(false);
  const [preferencesLoaded, setPreferencesLoaded] = useState(false);

  // Leaving a Journey keeps the tab it was on; arriving at one, as at launch, presents the tab it was
  // left on. A layout effect, so that the other Journey's tab is never painted for the one just
  // opened, and held until the preference file is read so that launch does not decide on an empty memory.
  useLayoutEffect(() => {
    if (!preferencesLoaded || !selectedJourney) return;
    const leaving = previousJourneyRef.current;
    if (leaving === selectedJourney) return;
    previousJourneyRef.current = selectedJourney;
    let memory = journeyViewMemoryRef.current;
    // CV-015.DS-004.TS-3: a persona's place keeps its view in its own memory, for the session only; its key
    // never enters this one, which the preference file keeps.
    if (leaving && !personaOfSubject(leaving)) {
      memory = rememberJourneyView(memory, leaving, {
        altitude: journeyOwnSurface.altitude,
        operationalSurface: journeyOwnSurface.operationalSurface,
      });
      journeyViewMemoryRef.current = memory;
      setJourneyViewMemory(memory);
    }
    const arriving = surfaceToPresentForJourney(memory, selectedJourney);
    setSelectedAltitude(arriving.altitude);
    setSelectedOperationalSurface(arriving.operationalSurface);
  }, [selectedJourney, preferencesLoaded]);
  const [loadedJourneyRegistry, setLoadedJourneyRegistry] = useState<JourneyRegistry>(emptyJourneyRegistry);
  const [journeyProjections, setJourneyProjections] = useState<JourneyProjectionBundle | undefined>();
  const [projectionLoadStatus, setProjectionLoadStatus] = useState<"idle" | "loading" | "ready" | "error">("idle");
  // CR112: the drawing this Journey's agent keeps. Held as read, with the view derived in render
  // rather than in an effect. There is no freshness to derive: with no declared sources the app
  // knows only when the drawing was made.
  const [journeyCanvas, setJourneyCanvas] = useState<JourneyCanvas>();
  const [journeyCanvasStatus, setJourneyCanvasStatus] = useState<"idle" | "loading" | "ready" | "error">("idle");
  const [journeyCanvasReloading, setJourneyCanvasReloading] = useState(false);
  /**
   * CR112: bumping this re-reads the drawing. The app does not watch the disk, so a re-read is
   * always a gesture: selecting the Canvas surface, or asking for a reload.
   */
  const [journeyCanvasReadNonce, setJourneyCanvasReadNonce] = useState(0);
  /**
   * CR263: the Journey Briefing is the Journey's whole content in Mirror, read when the panel is
   * shown and again on its Reload. It carries the Journey it was read for, so an answer for a
   * Journey that is no longer selected is never shown under another's name.
   */
  const [journeyBriefingRead, setJourneyBriefingRead] = useState<{ journeyId: string; status: BriefingReadStatus; content: string; error?: string }>(
    { journeyId: "", status: "loading", content: "" },
  );
  const [journeyBriefingReadNonce, setJourneyBriefingReadNonce] = useState(0);
  /**
   * CV-017.DS-004: the briefing as the not-started surface and the empty conversation need it, to say
   * whether the app set the Journey up and how far it is. It is its own read, so the panel's reading
   * (above) is never turned back to "loading" by a change of conversation.
   */
  /** CV-017.DS-004.US-2: the Journey whose composer holds the message the app placed; in memory only. */
  const [openingPlacement, setOpeningPlacement] = useState<{ journeyId: string } | undefined>(undefined);
  // RS034 CR404: How do I Start's message, placed and waiting for its conversation to be ready to send it.
  const [firstSend, setFirstSend] = useState<{ journeyId: string; content: string } | undefined>(undefined);
  /** CV-015.DS-002.US-1: what has been read of each persona's desk; in memory only, nothing is kept on the device. */
  const [personaDesks, setPersonaDesks] = useState<Record<string, PersonaDeskRead>>({});
  const [personaDeskNonce, setPersonaDeskNonce] = useState(0);
  /** CV-015.DS-004.US-1: what has been read of the shown persona's journal; in memory only. */
  const [personaJournalRead, setPersonaJournalRead] = useState<{ personaId: string; reading: PersonaJournalReading }>({ personaId: "", reading: { status: "loading" } });
  const [personaJournalNonce, setPersonaJournalNonce] = useState(0);
  /** CV-015.DS-004.US-3: what has been read of the shown persona's briefing; in memory only. */
  const [personaBriefingRead, setPersonaBriefingRead] = useState<{ personaId: string; status: BriefingReadStatus; content: string; error?: string }>({ personaId: "", status: "loading", content: "" });
  const [personaBriefingNonce, setPersonaBriefingNonce] = useState(0);
  // CV-015.DS-005.US-3: what Mirror learned with the persona, and the persona's own conversations that tell
  // which memories were born at its desk.
  const [personaMemoryRead, setPersonaMemoryRead] = useState<{ personaId: string; status: JourneyMemoryPanelStatus; memories: PersonaMemory[]; truncated: boolean; error?: string; own: PersonaOwnConversations }>(
    { personaId: "", status: "loading", memories: [], truncated: false, own: { personaId: "", rootMirrorConversationIds: [], conversations: [] } },
  );
  const [personaMemoryNonce, setPersonaMemoryNonce] = useState(0);
  // CV-015.DS-005.US-2: the record of threads carried from a persona, in the bound home's state, and the dialog.
  const [personaCarries, setPersonaCarries] = useState<PersonaCarryState>(emptyPersonaCarryState);
  const personaCarriesRef = useRef(personaCarries);
  // CV-015.DS-007.US-1: who answers in each Journey conversation, kept per conversation (D3), and
  // the choices that went back to Mirror because their persona is gone, said on the button.
  const [personaChoices, setPersonaChoices] = useState<PersonaChoices>({});
  const personaChoicesRef = useRef<PersonaChoices>({});
  const [gonePersonaChoices, setGonePersonaChoices] = useState<Record<string, string>>({});
  // CV-015.DS-007.US-2: the @ word the caret is in, where the list opens, and the persona the
  // draft names. Each is set only when it changes, so typing outside an @ renders nothing (CR113).
  const [mentionQuery, setMentionQuery] = useState<{ start: number; end: number; query: string } | undefined>();
  const mentionQueryRef = useRef<{ start: number; end: number; query: string } | undefined>(undefined);
  const [mentionActive, setMentionActive] = useState(0);
  const [draftMention, setDraftMention] = useState<string | undefined>();
  const [carryDialog, setCarryDialog] = useState<{
    personaId: string; personaName: string; sourceConversationId: string | null; sourceTitle: string; mirrorConversationId: string | undefined;
    query: string; journeyId?: string; destinations: CarryDestination[]; destinationsStatus: "idle" | "loading" | "ready" | "failed";
    selected: number; title: string; error?: string; busy: boolean;
  }>();
  /** US-2: the persona whose desk the row's menu asked to set up again, until its place is open and read. */
  const [personaDeskAgain, setPersonaDeskAgain] = useState<string | undefined>();
  /** US-2: why Set up desk again placed nothing, shown in the persona's own place. */
  const [personaDeskNote, setPersonaDeskNote] = useState<{ personaId: string; message: string } | undefined>();
  const [levelBriefingRead, setLevelBriefingRead] = useState<{ journeyId: string; status: BriefingReadStatus; content: string }>(
    { journeyId: "", status: "loading", content: "" },
  );
  const chatStreamRef = useRef<HTMLElement | null>(null);
  // The scroller as state too: the setup screens render instead of it, so it is mounted after App is.
  const [chatStreamElement, setChatStreamElement] = useState<HTMLElement | null>(null);
  const attachChatStream = useCallback((element: HTMLElement | null) => {
    chatStreamRef.current = element;
    setChatStreamElement(element);
  }, []);
  // CR376: the one writer that moves the conversation to its end, and the dev app's trace of its scroll.
  const chatEndFollowerRef = useRef<ConversationEndFollower | undefined>(undefined);
  const [chatScrollTrace] = useState(() => conversationScrollTracer(typeof window === "undefined" ? undefined : window.localStorage));
  const composerInputRef = useRef<HTMLTextAreaElement | null>(null);
  // CR084: mirrors the scroll position reactively so the recenter control can react to it.
  const [conversationAwayFromEnd, setConversationAwayFromEnd] = useState(false);
  const chatAutoFollowRef = useRef(true);
  // Where the conversation was at the last scroll, so a scroll toward the end is not read as the person
  // leaving it.
  const chatLastScrollTopRef = useRef(0);
  // CR125: where the reader was last known to be looking, so a settling turn cannot take it away.
  const chatAnchorRef = useRef<ConversationScrollAnchor | undefined>(undefined);
  const journeyMenuRef = useRef<HTMLDivElement | null>(null);
  const journeyTreeButtonRef = useRef<HTMLButtonElement | null>(null);
  const journeyTreeMenuRef = useRef<HTMLDivElement | null>(null);
  const personaTabButtonRef = useRef<HTMLButtonElement | null>(null);
  const personaTabMenuRef = useRef<HTMLDivElement | null>(null);
  const journeyItemMenuTriggerRef = useRef<HTMLElement | null>(null);
  const journeyListRef = useRef<HTMLDivElement | null>(null);
  const journeyListPresentationRef = useRef({ order: journeyListOrder });
  const checkedMirrorTurnRef = useRef<Set<string>>(new Set());
  const artifactNavigationSequenceRef = useRef(0);
  const conversationRef = useRef<JourneyConversation>(conversation);
  const selectedJourneyRef = useRef(selectedJourney);
  // CR138: the selected workspace as the effects see it. Assigned where the workspace is derived,
  // below, because it depends on the selected conversation entry and the Journey's root thread.
  const selectedWorkspaceRef = useRef<JourneyWorkspace>(journeyWorkspace(selectedJourney, null));
  // CR133: an in-flight catalog load is abandoned when its own disclosure closes, never
  // because the Navigator went to another Journey.
  const expandedConversationJourneyIdsRef = useRef(expandedConversationJourneyIds);
  const journeyRuntimeStateRef = useRef(journeyRuntimeState);
  const conversationLoadCoordinatorRef = useRef(createJourneyConversationLoadCoordinator());
  const runStartReservationRef = useRef<JourneyRunIdentity | undefined>(undefined);
  // CR313: a second Enter while a send is still checking and has not reserved its run.
  const sendAdmissionGate = useRef(createSendAdmissionGate()).current;
  const piInvocationInspectionSequenceRef = useRef(0);
  const steeringEvidenceByRunRef = useRef<Record<string, SteeringEvidence[]>>({});
  conversationRef.current = conversation;
  selectedJourneyRef.current = selectedJourney;
  expandedConversationJourneyIdsRef.current = expandedConversationJourneyIds;
  // CV-015.DS-005.US-1: a persona's disclosure is the same expansion as a Journey's, under the persona's key.
  const expandedPersonaIds = useMemo(() => new Set([...expandedConversationJourneyIds].flatMap((key) => {
    const personaId = personaOfSubject(key);
    // CV-015.DS-005: a persona whose desk is not set up has no conversations beside its own to show.
    return personaId && personaHasDesk(personaDesks[personaId]) ? [personaId] : [];
  })), [expandedConversationJourneyIds, personaDesks]);
  journeyRuntimeStateRef.current = journeyRuntimeState;
  journeyListPresentationRef.current = { order: journeyListOrder };

  const currentState = useMemo(() => grammarStateFromViewModel(model), [model]);
  const journeyRegistry = loadedJourneyRegistry;
  const sidebarJourneys = useMemo(
    () => deriveOrderedSidebarJourneys(journeyRegistry, journeyPreferences, journeyListOrder),
    [journeyPreferences, journeyRegistry, journeyListOrder],
  );
  const totalJourneyCount = useMemo(() => flattenJourneyRegistry(journeyRegistry).length, [journeyRegistry]);
  const searchResults = useMemo(
    () =>
      orderSearchResults(searchJourneyRegistry(journeyRegistry, journeySearch), journeyPreferences, journeyListOrder).map((journey) => ({
        ...journey,
        pinned: journeyPreferences.pinnedJourneyIds.includes(journey.id),
        active: journey.id === selectedJourney,
        reasonVisible: "search" as const,
      })),
    [journeyPreferences, journeyListOrder, journeySearch, selectedJourney, journeyRegistry],
  );
  // CR199: the tree as it reads without inactive Journeys. Computed even when they are shown, so
  // the control can say how many it would hide. The selection is always kept on screen.
  const activeJourneyTree = useMemo(
    () => (journeyListOrder === "tree"
      ? filterInactiveJourneyTree(sidebarJourneys, new Set(selectedJourney ? [selectedJourney] : []))
      : undefined),
    [journeyListOrder, selectedJourney, sidebarJourneys],
  );
  // The compact sidebar is icons only, so it keeps the list it already had.
  const activityShown = sidebarView === "activity" && !sidebarCompact;
  // CR367: the personas take the list's place as Activity does; the icons keep the Journeys.
  const personasShown = sidebarView === "personas" && !sidebarCompact;
  // CV-015.DS-006.US-3: collapsed, the rail is one on every tab: the Journeys' tiles and the personas that are alive.
  const personaRailShown = sidebarCompact;
  // CR368: the Journeys tab drawn as a list takes the tree's place as Activity does; the tree stays mounted.
  const journeysShown = sidebarView === "journeys" && !sidebarCompact;
  const journeyCardsShown = journeysShown && journeysLayout === "list";
  const treeToolsVisible = journeyListOrder === "tree" && !journeySearch.trim() && !activityShown;
  // Recent says where its recent cards end and the ones only kept visible (pinned, selected) begin.
  const recentDividers = useMemo(
    () => (journeyListOrder === "recent" && !journeySearch.trim()
      ? recentSidebarDividers(sidebarJourneys, journeyPreferences.recentJourneyIds)
      : {}),
    [journeyListOrder, journeyPreferences.recentJourneyIds, journeySearch, sidebarJourneys],
  );
  const visibleSidebarJourneys = useMemo(() => {
    const orderedJourneys = journeySearch.trim()
      ? searchResults
      : journeyListOrder === "tree"
        ? filterCollapsedJourneyTree(hideInactiveJourneys && activeJourneyTree ? activeJourneyTree : sidebarJourneys, collapsedJourneyIds)
        : sidebarJourneys;
    return orderedJourneys;
  }, [activeJourneyTree, collapsedJourneyIds, hideInactiveJourneys, journeyListOrder, journeySearch, searchResults, sidebarJourneys]);
  /**
   * CR102: interruption and failure for the Journeys the sidebar is actually showing. The journal
   * is read rather than mirrored into new state, so the signal cannot drift from the authority that
   * decides recovery, and it survives a restart because the journal does.
   *
   * The read is keyed by the visible Journeys and their runtime phases: when a run ends, its phase
   * leaves `running`, the key changes, and that Journey's outcome is re-read. The cost is one
   * `list_turn_journal` per Journey on screen — pinned, active and recent — not per Journey known.
   */
  // CV-015.DS-006: a persona's journal is read too, or its interrupted and failed turns would never be known.
  const outcomePersonas = personaOutcomeSubjects({
    personaKeys: personaListReading.personas.flatMap((persona) => personaSubjectKey(persona.id) ?? []),
    lastWorkedAtByJourneyId,
    selectedJourney,
    runtimeKeys: personaListReading.personas.flatMap((persona) => {
      const key = personaSubjectKey(persona.id);
      return key && selectJourneyRuntimeOwnerPhase(journeyRuntimeState, key) ? [key] : [];
    }),
  });
  const sidebarOutcomeKey = [...visibleSidebarJourneys.map((journey) => journey.id), ...outcomePersonas]
    .map((id) => `${id}:${selectJourneyRuntimeOwnerPhase(journeyRuntimeState, id)?.phase ?? "-"}`)
    .join("|");
  const [journeyTurnOutcomes, setJourneyTurnOutcomes] = useState<Record<string, JourneyTurnOutcome | undefined>>({});
  // Which conversation each of those outcomes is about, for the Activity view to lead there.
  const [journeyTurnOutcomeOwners, setJourneyTurnOutcomeOwners] = useState<Record<string, JourneyWorkOwner | undefined>>({});
  useEffect(() => {
    const journeyIds = sidebarOutcomeKey ? sidebarOutcomeKey.split("|").map((entry) => entry.split(":")[0]) : [];
    if (journeyIds.length === 0) return;
    let cancelled = false;
    const owners: Record<string, JourneyWorkOwner | undefined> = {};
    void Promise.all(journeyIds.map(async (journeyId) => {
      try {
        const journal = await loadTurnJournal(journeyId);
        owners[journeyId] = deriveJourneyTurnOutcomeOwner(journal.records, journeyId);
        return [journeyId, deriveJourneyTurnOutcome(journal.records, journeyId)] as const;
      } catch {
        // An unreadable journal is not evidence of failure. Saying nothing is the honest answer.
        return [journeyId, undefined] as const;
      }
    })).then((entries) => {
      if (cancelled) return;
      setJourneyTurnOutcomes(Object.fromEntries(entries));
      setJourneyTurnOutcomeOwners(owners);
    });
    return () => { cancelled = true; };
  }, [sidebarOutcomeKey]);

  // CV-015.DS-001.US-1: a persona is never looked up in the Journey registry, whose fallback is the
  // first Journey; its place carries its own name and nothing of a Journey's.
  const selectedPersonaEntry = selectedPersonaId
    ? personaListReading.personas.find((persona) => persona.id === selectedPersonaId)
      ?? { id: selectedPersonaId, name: personaNames[selectedPersonaId] ?? null, description: null }
    : undefined;
  const selectedJourneyItem = selectedPersonaEntry ? {
      id: selectedJourney,
      name: personaListLabel(selectedPersonaEntry),
      breadcrumb: [personaListLabel(selectedPersonaEntry)],
      depth: 0,
    } : findJourneyById(journeyRegistry, selectedJourney) ??
    sidebarJourneys[0] ?? {
      id: selectedJourney,
      name: selectedJourney,
      breadcrumb: [selectedJourney],
      depth: 0,
    };
  const selectedJourneyVisual = journeyVisual(selectedJourneyItem.id);
  const selectedJourneyAppearance = journeyAppearanceById[selectedJourneyItem.id];
  const selectedJourneyLanguage = keptJourneyLanguage(journeyLanguageById, selectedJourneyItem.id);
  // CV-017.DS-003.US-2: the system is read each render, never stored, so "Follow the system" follows it.
  const systemLanguageTags = webviewLanguageTags(typeof navigator === "undefined" ? undefined : navigator);
  const systemLanguage = systemJourneyLanguage(systemLanguageTags);
  const newJourneyDefault = defaultNewJourneyLanguage(newJourneyLanguage, systemLanguageTags);
  const selectedConversationSpace = resolveSelectedConversationSpace(conversationSelection, selectedJourney);
  const conversationArrival = conversationArrivalKey(selectedConversationSpace);
  const selectedConversationEntry = selectedConversationSpace.kind === "journey_workspace"
    ? undefined
    : conversationCatalog.find((entry) => entry.kind === selectedConversationSpace.kind
      && entry.conversationId === selectedConversationSpace.conversationId);
  // CV-015.DS-005.US-2: the way back from a Journey's conversation a persona's thread went into.
  const selectedDesktopId = selectedConversationEntry?.kind === "desktop_conversation" ? selectedConversationEntry.conversationId : null;
  const carriedInto = !selectedPersonaId && selectedDesktopId ? personaCarryInto(personaCarries, selectedJourney, selectedDesktopId) : undefined;
  const carriedFromPersonaId = carriedInto?.personaId
    ?? (selectedConversationEntry?.kind === "desktop_conversation" ? selectedConversationEntry.sourcePersonaId : undefined);
  const carriedFrom = carriedFromPersonaId
    ? { personaId: carriedFromPersonaId, sourceTitle: carriedInto?.source.title, sourceConversationId: carriedInto?.source.conversationId ?? null }
    : undefined;
  const waitingCarry = selectedPersonaId ? undefined : waitingPersonaCarry(personaCarries, selectedJourney, selectedDesktopId);
  const personaLabelOf = (personaId: string) => {
    const persona = personaListReading.personas.find((candidate) => candidate.id === personaId);
    return persona ? personaListLabel(persona) : personaNames[personaId] ?? personaId;
  };
  const durableSyncDebt = useMemo(() => deriveDurableSynchronizationDebt({
    journalRecords: journeyTurnJournalRecords
      .filter((record) => record.authority.journeyId === selectedJourney)
      .map((record) => ({
        turnId: record.authority.turnId,
        phase: record.phase,
        terminalOutcome: record.terminalOutcome,
      })),
    outboxItems: mirrorOutboxItems
      .filter((item) => item.journeyId === selectedJourney)
      .map((item) => ({ itemId: item.itemId })),
  }), [journeyTurnJournalRecords, mirrorOutboxItems, selectedJourney]);
  const syncAttention = deriveSynchronizationAttention({
    durableDebt: Boolean(durableSyncDebt),
    ledger: syncLedgers[selectedJourney],
    now: new Date(Math.max(syncAttentionClock, Date.now())).toISOString(),
  });
  // Exact settlement errors are detail text for a legitimate notice, never evidence on their own.
  const mirrorCommitErrors = syncAttention.attention ? { [selectedJourney]: syncAttention.reason } : {};
  const projectedMirrorCommitErrors = projectJourneySettlementErrors(
    mirrorCommitErrors,
    syncAttention.attention ? exactSettlementErrors : {},
  );
  // CR138: the workspace the Navigator is looking at — the Journey plus the thread of the selected
  // conversation, or the Journey's root thread when the Journey workspace itself is selected. Every
  // runtime and occupancy question about "here" is asked about this, not about the Journey alone.
  const selectedThreadId = selectedConversationEntry?.kind === "desktop_conversation"
    ? selectedConversationEntry.threadId
    : selectedJourneyCatalog.rootThreadId;
  const selectedWorkspace = journeyWorkspace(selectedJourney, selectedThreadId ?? null);
  selectedWorkspaceRef.current = selectedWorkspace;
  // CR308: the conversation on screen is held only by its own compaction; the Journey's status
  // reads any of its conversations compacting. CR311: "on screen" is the loaded conversation, the one
  // the compaction claims, and not `selectedWorkspace`, whose thread is unknown for the Journey's own
  // conversation until its conversation list has been read.
  const compactionWorkspace = loadedConversationWorkspace(selectedJourney, journeyThreadState.kind === "ready" ? journeyThreadState.thread : undefined);
  const compactionInFlight = conversationIsCompacting(compactingConversations, compactionWorkspace);
  const selectedJourneyCompacting = journeyIsCompacting(compactingConversations, selectedJourney);
  const selectedCompactionNotice = compactionNoticeOf(compactionNotices, compactionWorkspace);
  const navigationPresentation = deriveJourneyNavigationPresentation({
    runtimeState: journeyRuntimeState,
    selectedJourneyId: selectedJourney,
    loadedConversation: conversation,
    selectedThreadId,
    mirrorCommitErrors: projectedMirrorCommitErrors,
  });
  const selectedRuntime = navigationPresentation.selectedRuntime;
  // CR134: the runtime entry can be present with no workspace coordinate — `identity` is optional
  // and its `mock` variant carries none — so the native registry inspection is the reliable
  // carrier of which workspace owns the work. Both sources are per-process; see CR134's
  // Correction of 2026-10-09.
  // CR138 left this provisional and CR140 confirms it: the selected workspace's own run wins when
  // it is live, because that is the work the Navigator is looking at; otherwise the Journey's
  // aggregate stands, so the Journey row still reports that something runs inside it. What CR140
  // replaced is the *aggregate's* tie-break, which used to be whichever entry sorted first — see
  // `deriveJourneyWorkLocus`.
  const selectedJourneyRuntimePhase = selectJourneyRuntimeOwnerPhase(journeyRuntimeState, selectedJourney);
  const selectedWorkspaceRuntime = selectJourneyRuntime(journeyRuntimeState, selectedWorkspace);
  const selectedJourneyRuntimeIdentity = isJourneyRuntimeActiveOrFinalizing(selectedWorkspaceRuntime)
    ? selectedWorkspaceRuntime.identity
    : selectedJourneyRuntimePhase?.identity;
  const selectedJourneyRootThreadId = resolveJourneyRootThreadId(
    journeyRootThreadIds, selectedJourneyCatalog.rootThreadId, selectedJourney,
  );
  const selectedJourneyWork = deriveJourneyWorkLocus({
    occupancy: piInvocationOccupancy,
    journeyId: selectedJourney,
    journeyRootThreadId: selectedJourneyRootThreadId,
    runtimePhase: selectedJourneyRuntimePhase?.phase,
    runtimeIdentity: selectedJourneyRuntimeIdentity,
  });
  const selectedAgentStatus = deriveJourneyAgentStatus({
    runtimePhase: selectedJourneyWork?.phase,
    finishedAttention: journeyFinishedAttention[selectedJourney],
    compacting: selectedJourneyCompacting,
    turnOutcome: journeyTurnOutcomes[selectedJourney],
  });
  const workingFolder = describeWorkingFolder(workspacePreviewFor(journeyWorkspaceReading, selectedJourney), homeDirectory);
  const {
    agentRun,
    isStreaming,
    isFinalizingTurn,
    missionDraft: streamMissionDraft,
    warnings: streamWarnings,
    diagnostics: streamDiagnostics,
    safety: streamSafety,
    mode: streamMode,
    runtimeProjection,
    runtimeProjectionMessageId,
    providerModel: liveRunProviderModel,
  } = selectedRuntime;
  const runtimeBusy = Boolean(runStartReservation)
    || navigationPresentation.runtimeBusy
    || hasBlockingPiInvocationOccupancy(piInvocationOccupancy);
  /**
   * CR099: the same two sources `runtimeBusy` mixes, kept per Journey. `runtimeBusy` still guards
   * what is genuinely app-wide (compaction, self-update, provider controls, file drop); the tree
   * asks this instead, so one Journey's turn stops disabling the whole tree.
   */
  const runningJourneys = useMemo(
    () => runningJourneyScope({
      runtimeEntries: Object.fromEntries(
        Object.values(journeyRuntimeState.entries).map((entry) => [entry.journeyId, isJourneyRuntimeActiveOrFinalizing(entry)]),
      ),
      nativeLeaseJourneyIds: piInvocationOccupancy.status === "known"
        ? piInvocationOccupancy.entries.filter(isActivePiInvocationLease).map((entry) => entry.authority.journeyId)
        : [],
      occupancyKnown: piInvocationOccupancy.status === "known",
    }),
    [journeyRuntimeState, piInvocationOccupancy],
  );
  const treeOperation = (operation: JourneyTreeOperation, targetJourneyId?: string) =>
    journeyTreeAvailability(operation, { targetJourneyId, registry: journeyRegistry, scope: runningJourneys });
  /** CR203: what the row under the pointer should paint, so the gesture is visible before the drop. */
  const journeyDropClass = (journeyId: string) => {
    if (pinnedDropTarget?.journeyId === journeyId) {
      const dragged = draggedJourneyId;
      const placed = dragged
        ? placePinnedJourney(journeyPreferences.pinnedJourneyIds, dragged, journeyId, pinnedDropTarget.position)
        : journeyPreferences.pinnedJourneyIds;
      return placed === journeyPreferences.pinnedJourneyIds ? "" : `drop-${pinnedDropTarget.position}`;
    }
    if (!journeyDropTarget || journeyDropTarget.journeyId !== journeyId) return "";
    if (journeyDropTarget.plan.outcome === "refused") return "drop-refused";
    if (journeyDropTarget.plan.outcome === "unchanged") return "";
    return `drop-${journeyDropTarget.zone}`;
  };
  const selectedRuntimeBusy = isJourneyRuntimeActiveOrFinalizing(selectedRuntime);
  const terminalStreamWarningKey = selectedRuntimeBusy
    ? undefined
    : terminalStreamWarningNoticeKey(selectedJourney, agentRun.id, streamWarnings, agentRun.status);
  const showTransientStreamWarning = Boolean(
    terminalStreamWarningKey && terminalStreamWarningKey !== dismissedStreamWarningKey,
  );
  const piInvocationPresentation = derivePiInvocationAdmission(piInvocationOccupancy, selectedWorkspace);
  const runtimeBindingReady = runtimeChannel?.status === "validated";
  // CR107: whether this Journey can be started, and why not when it cannot. The reason has to
  // travel to the not-started surface, because every composer notice is hidden there.
  // CR140: who holds this Journey's share, so a refusal can name them instead of saying the
  // Journey is busy. The catalog lookup is CR133's per-Journey one and is only consulted for the
  // threads the inspection already reports, so it is bounded by the process limit.
  const admissionRefusalContext = {
    occupants: liveWorkspacesInJourney(piInvocationOccupancy, selectedJourney)
      .map((authority) => ({ threadId: authority.threadId })),
    rootThreadId: selectedJourneyRootThreadId,
    conversationTitleOfThread: (threadId: string) => conversationCatalog.find(
      (entry) => entry.kind === "desktop_conversation" && entry.threadId === threadId,
    )?.title,
  };
  const journeyStart = journeyStartAvailability({
    runtimeBindingReady,
    nativeAdmission: piInvocationPresentation,
    refusalContext: admissionRefusalContext,
  });
  // CR140: the one sentence for a refusal the Navigator meets on a *started* Journey's Composer.
  // Before this, only `inspection_unknown` and `global_capacity_reached` had a notice, so an
  // occupied Journey disabled Send in silence. `inspection_unknown` keeps its own notice because
  // it is delayed by `useDelayedVisibility` rather than shown immediately.
  const admissionRefusal = piInvocationPresentation.allowed
    || piInvocationPresentation.reason === "inspection_unknown"
    ? undefined
    : describeAdmissionRefusal(piInvocationPresentation.reason, admissionRefusalContext);
  const mirrorCommitError = navigationPresentation.mirrorCommitError;
  // CV-017.DS-004: what the selected Journey's briefing says of its level, and whether the app set it up.
  const levelBriefing = levelBriefingRead.journeyId === selectedJourney ? levelBriefingRead : undefined;
  const levelBriefingStatus: BriefingReadStatus = !runtimeBindingReady ? "failed" : levelBriefing?.status ?? "loading";
  const levelCheck = levelBriefing?.status === "ready"
    ? checkBriefing(levelBriefing.content, selectedJourney, selectedJourneyLanguage)
    : undefined;
  const selectedLevel = journeyLevel({
    projectPath: selectedJourneyItem.projectPath,
    preview: workspacePreviewFor(journeyWorkspaceReading, selectedJourney),
    description: selectedJourneyItem.description,
    check: levelCheck,
  });
  // CV-015.DS-002.US-1: a persona's turn runs at its desk, so its place shows the setup surface, not the
  // conversation and its composer, until the Core records a desk the disk has.
  const personaDeskGateNow = selectedPersonaId ? personaDeskGate(personaDesks[selectedPersonaId] ?? { status: "loading" }) : "open";
  // CV-015.DS-004.US-2: what the Desk knows of the desk, and its folder while it is there, for the path bar and
  // for a file taken to the composer. The native side resolves the same desk again for every Field command.
  const selectedPersonaDesk = selectedPersonaId ? personaDesks[selectedPersonaId] : undefined;
  const selectedPersonaDeskFolder = selectedPersonaDesk?.status === "read" && selectedPersonaDesk.state.state === "ready"
    ? selectedPersonaDesk.state.desk
    : undefined;
  const selectedFieldFolder = selectedPersonaId ? selectedPersonaDeskFolder : selectedJourneyItem?.projectPath;
  const personaDeskFolderRef = useRef(selectedPersonaDeskFolder);
  personaDeskFolderRef.current = selectedPersonaDeskFolder;

  // CV-015.DS-004.US-1: the persona's journal, read when its view opens, again when a turn of the persona
  // ends (the runtime is no longer busy), and on Reload. What was read stays shown while a turn runs.
  useEffect(() => {
    const personaId = selectedPersonaId;
    if (!personaId || personaSurface !== "canvas" || selectedRuntimeBusy) return;
    let cancelled = false;
    setPersonaJournalRead((current) => current.personaId === personaId ? current : { personaId, reading: { status: "loading" } });
    readPersonaJournal(personaId).then(
      (journal) => { if (!cancelled) setPersonaJournalRead({ personaId, reading: { status: "read", journal } }); },
      (error: unknown) => {
        if (!cancelled) setPersonaJournalRead({ personaId, reading: { status: "failed", message: error instanceof Error ? error.message : String(error) } });
      },
    );
    return () => {
      cancelled = true;
    };
  }, [selectedPersonaId, personaSurface, selectedRuntimeBusy, personaJournalNonce]);
  // RS045.CR419: the desk's canvas, read when the persona is opened, when its desk is set up, again when a turn of the
  // persona ends (the agent redraws it as a project moves), and on Reload. What was read stays shown while it is read again.
  useEffect(() => {
    const personaId = selectedPersonaId;
    if (!personaId || selectedRuntimeBusy) return;
    let cancelled = false;
    setPersonaDeskCanvasRead((current) => current.personaId === personaId ? { ...current, reloading: true } : { personaId, reloading: true });
    readPersonaDeskCanvas(personaId).then(
      (answer) => { if (!cancelled) setPersonaDeskCanvasRead({ personaId, answer, reloading: false }); },
      (error: unknown) => {
        console.warn("Could not read the desk's canvas.", error);
        if (!cancelled) setPersonaDeskCanvasRead({ personaId, reloading: false });
      },
    );
    return () => {
      cancelled = true;
    };
  }, [selectedPersonaId, selectedPersonaDeskFolder, selectedRuntimeBusy, personaDeskCanvasNonce]);
  // CV-015.DS-004.US-3: the persona's briefing, read when its view opens and on ↻, as a Journey's is.
  useEffect(() => {
    const personaId = selectedPersonaId;
    if (!personaId || personaSurface !== "briefing") return;
    let cancelled = false;
    setPersonaBriefingRead({ personaId, status: "loading", content: "" });
    readPersonaBriefing(personaId).then(
      (briefing) => { if (!cancelled) setPersonaBriefingRead({ personaId, status: "ready", content: briefing.content }); },
      (error: unknown) => {
        if (!cancelled) setPersonaBriefingRead({ personaId, status: "failed", content: "", error: error instanceof Error ? error.message : String(error) });
      },
    );
    return () => {
      cancelled = true;
    };
  }, [selectedPersonaId, personaSurface, personaBriefingNonce]);
  // CV-015.DS-005.US-3: the persona's Memory, read when its view opens and on ↻; with it, the app's own reads of
  // the persona's thread and catalog (they provision nothing), so a memory from its desk is told apart.
  useEffect(() => {
    const personaId = selectedPersonaId;
    if (!runtimeBindingReady || !selectedPersonaId || personaSurface !== "memory") return;
    const key = personaSubjectKey(selectedPersonaId);
    if (!personaId || !key) return;
    let cancelled = false;
    const empty: PersonaOwnConversations = { personaId, rootMirrorConversationIds: [], conversations: [] };
    setPersonaMemoryRead((current) => current.personaId === personaId ? { ...current, status: "loading" } : { personaId, status: "loading", memories: [], truncated: false, own: empty });
    // A failed read of these fails the view, as a failed read of the memories does; nothing is guessed.
    const ownRead = Promise.all([
      loadNautilusJourneyThread(key),
      loadDesktopConversationCatalog(key),
    ]).then(([thread, entries]): PersonaOwnConversations => ({
      personaId,
      rootMirrorConversationIds: thread ? thread.generations.map((generation) => generation.mirrorConversationId) : [],
      conversations: entries.flatMap((entry) => entry.kind === "desktop_conversation"
        ? [{ conversationId: entry.conversationId, mirrorConversationIds: entry.authority.generations.map((generation) => generation.mirrorConversationId) }]
        : []),
    }));
    Promise.all([readPersonaMemories(personaId), ownRead]).then(
      ([read, own]) => { if (!cancelled) setPersonaMemoryRead({ personaId, status: "ready", memories: read.memories, truncated: read.truncated, own }); },
      (error: unknown) => {
        if (!cancelled) setPersonaMemoryRead({ personaId, status: "failed", memories: [], truncated: false, own: empty, error: error instanceof Error ? error.message : String(error) });
      },
    );
    return () => {
      cancelled = true;
    };
  }, [runtimeBindingReady, selectedPersonaId, personaSurface, personaMemoryNonce]);
  // CV-015.DS-007.US-1: who answers in each conversation, read once the home is bound.
  useEffect(() => {
    if (!runtimeBindingReady) return;
    let cancelled = false;
    loadPersonaChoices().then(
      (choices) => { if (!cancelled) { personaChoicesRef.current = choices; setPersonaChoices(choices); } },
      (error: unknown) => console.warn("Could not read who answers in each conversation.", error),
    );
    return () => {
      cancelled = true;
    };
  }, [runtimeBindingReady]);
  // A persona deleted while fixed somewhere: that conversation goes back to Mirror choosing, and says why.
  useEffect(() => {
    if (personaListReading.state !== "ready") return;
    const { choices, gone } = choicesAfterPersonaList(personaChoicesRef.current, personaListReading.personas.map((entry) => entry.id));
    if (Object.keys(gone).length === 0) return;
    updatePersonaChoices(choices);
    setGonePersonaChoices((current) => ({ ...current, ...gone }));
  }, [personaListReading, personaChoices]);
  // RS045 CR423: a rename Mirror made and Nautilus did not finish moving is tried again once the home is bound.
  // Finished now, the files the window read moved under it, so it reads them again; still not, it says what is left.
  useEffect(() => {
    if (!runtimeBindingReady) return;
    let cancelled = false;
    finishPersonaRename().then(
      (finish) => {
        if (cancelled) return;
        if (finish.from && !finish.pending && (finish.problems ?? []).length === 0) {
          reloadAfterPersonaRename();
          return;
        }
        const notice = personaRenameFinishNotice(finish);
        if (notice) setPersonaNotice(notice);
      },
      (error: unknown) => console.warn("Could not finish a persona's change of id.", error),
    );
    return () => {
      cancelled = true;
    };
  }, [runtimeBindingReady]);
  // CV-015.DS-005.US-2: the carried threads of the bound home, read once it is bound.
  useEffect(() => {
    if (!runtimeBindingReady) return;
    let cancelled = false;
    loadPersonaCarries().then(
      (state) => { if (!cancelled) { personaCarriesRef.current = state; setPersonaCarries(state); } },
      (error: unknown) => console.warn("Could not read the record of carried conversations.", error),
    );
    return () => {
      cancelled = true;
    };
  }, [runtimeBindingReady]);
  // RS034 CR404: My Mirror is offered How do I Start, and neither the setup nor its folder.
  const myMirrorFirstStart = !selectedPersonaId && isMyMirror(selectedJourney);
  // RS034 CR439 (CR440, finding 10): a new Mirror's first screen shows only its start, deduced, never stored.
  const firstMirrorScreenShown = firstMirrorScreen({
    roots: journeyRegistry.roots,
    selectedJourney,
    persona: Boolean(selectedPersonaId),
    thread: journeyThreadState.kind,
    starting: startingJourneyId === selectedJourney,
  });
  // RS034 CR439: when the conversation starts the sidebar comes in softly, once, and is not hidden again.
  const [sidebarEntering, setSidebarEntering] = useState(false);
  const firstMirrorScreenWasShown = useRef(firstMirrorScreenShown);
  useEffect(() => {
    const was = firstMirrorScreenWasShown.current;
    firstMirrorScreenWasShown.current = firstMirrorScreenShown;
    if (!was || firstMirrorScreenShown) return;
    setSidebarEntering(true);
    const timer = window.setTimeout(() => setSidebarEntering(false), 700);
    return () => window.clearTimeout(timer);
  }, [firstMirrorScreenShown]);
  // CR440 (finding 5): an empty conversation of a Journey whose briefing is incomplete asks one question and
  // offers its setup, where the card of CV-017.DS-004.US-3 stood; My Mirror is never asked to be set up (CR404).
  const journeySetupInvitation = !selectedPersonaId && !myMirrorFirstStart && levelCardVisible(levelCheck, selectedLevel)
    ? { onSetUp: () => void setUpJourneyAgain(), language: firstScreenLanguage(selectedJourneyLanguage), disabled: !draftBlank }
    : undefined;
  const setupOffer = selectedPersonaId ? "plain" : journeySetupOffer({
    read: levelBriefingStatus,
    check: levelCheck,
    level: selectedLevel,
    settingUp: journeysBeingSetUp.has(selectedJourney),
  });
  // The panel's own reading of the briefing, so its line is the level of what the panel shows.
  const panelCheck = journeyBriefingRead.journeyId === selectedJourney && journeyBriefingRead.status === "ready"
    ? checkBriefing(journeyBriefingRead.content, selectedJourney, selectedJourneyLanguage)
    : undefined;
  const panelLevelLine = panelCheck && setUpByTheApp(panelCheck)
    ? levelLine(journeyLevel({
      projectPath: selectedJourneyItem.projectPath,
      preview: workspacePreviewFor(journeyWorkspaceReading, selectedJourney),
      description: selectedJourneyItem.description,
      check: panelCheck,
    }))
    : undefined;
  // CR375 (CV-017.DS-006.US-1): Set up again from the Journey Briefing panel, and why not now, when it cannot.
  const briefingSetUpAgain = {
    onSetUpAgain: () => void setUpJourneyAgain(),
    refusal: journeyThreadState.kind !== "ready"
      ? "Start this Journey first: its first screen offers Start and set up."
      : !draftBlank
        ? "Empty the composer first: the message is placed there, never over your words."
        : selectedRuntimeBusy ? "Wait until the agent has finished this turn." : undefined,
  };
  // CR093: a bounded contract rejection has a cause the Navigator can act on. Name it above
  // the raw reason code instead of leaving only a generic persistence sentence.
  const mirrorCommitExplanation = mirrorCommitError
    ? describeMirrorAppendRejection(mirrorCommitError)
      // CR116: an abandoned persistence step is not a Mirror contract rejection, and it has its
      // own thing to say: the wait was given up, not the answer.
      ?? (isAbandonedOperationReason(mirrorCommitError)
        ? describeAbandonedOperation(mirrorCommitError)
        : undefined)
    : undefined;
  const unsentDraftNotice = unsentDraftNotices[selectedJourney];
  const messages = navigationPresentation.messages;
  const presentedConversation = navigationPresentation.conversation ?? conversation;
  const presentedImportedActivity = presentedConversation.importedActivity?.events;
  const importedActivity = useMemo(
    () => groupImportedActivityByMessage(presentedImportedActivity ?? []),
    [presentedImportedActivity],
  );
  // CR149: the second of the two unstable props the audit found. An object literal in the JSX was
  // rebuilt on every render whenever both operands were present.
  const liveResponseModel = useMemo(
    () => (runtimeProjectionMessageId && liveRunProviderModel
      ? { messageId: runtimeProjectionMessageId, label: liveRunProviderModel }
      : undefined),
    [runtimeProjectionMessageId, liveRunProviderModel],
  );
  const assistantTurnProximity = useMemo(
    () => classifyAssistantTurnProximity(messages, runtimeProjectionMessageId, selectedRuntimeBusy),
    [messages, runtimeProjectionMessageId, selectedRuntimeBusy],
  );
  // CR154: resolved at the workspace, so a conversation's own model choice is the one a send uses.
  // The dependencies are the two coordinates rather than the workspace object, which is rebuilt on
  // every render and would defeat the memo.
  const effectiveAgentProfile = useMemo(
    () => resolveAgentProfile(agentSettings, journeyWorkspace(selectedJourney, selectedThreadId ?? null)),
    [agentSettings, selectedJourney, selectedThreadId],
  );
  const effectiveProviderConfig = useMemo(
    () => projectAgentProfile(providerConfig, effectiveAgentProfile),
    [effectiveAgentProfile, providerConfig],
  );
  const selectedModelProvider = effectiveAgentProfile.model.provider;
  // The window of the selected model's account that is reached, for the failure line of a refused turn.
  const reachedUsageLimit = usageLimitsView(usageLimits[selectedModelProvider], Date.now() / 1000)?.windows.find((window) => window.state === "limit");
  // The compact displays sit in the composer's footer beside the model; the line ones under the composer.
  // Each opens the details window, and none is drawn, nor focusable, while it has nothing to show.
  const usageLimitsShown = usageLimitsDisplayShows(usageLimitsDisplay, usageLimitsView(usageLimits[selectedModelProvider], Date.now() / 1000));
  const composerUsageLimits = usageLimitsShown && (usageLimitsDisplay === "inline" || usageLimitsDisplay === "ring") ? (
    <UsageLimitsTrigger limits={usageLimits} selectedProvider={selectedModelProvider} placement="footer">
      {usageLimitsDisplay === "inline"
        ? <UsageLimitsInline limits={usageLimits[selectedModelProvider]} />
        : <UsageLimitsRing limits={usageLimits[selectedModelProvider]} />}
    </UsageLimitsTrigger>
  ) : undefined;
  const selectedCanSteer = isStreaming
    && agentRun.status === "running"
    && !isFinalizingTurn
    && selectedRuntime.identity?.kind === "live"
    && (selectedConversationEntry?.kind !== "desktop_conversation"
      || selectedRuntime.identity.authority.threadId === selectedConversationEntry.threadId)
    && effectiveProviderConfig.invocationMode === "mirror"
    && !effectiveProviderConfig.safeTestMode;
  const providerErrors = useMemo(() => validateProviderConfig(effectiveProviderConfig), [effectiveProviderConfig]);
  const onboardingModelOptions = useMemo(
    () => uniqueModelOptions(piModelCatalog.map(({ provider, model }) => ({ provider, model }))),
    [piModelCatalog],
  );
  const modelOptions = useMemo(() => uniqueModelOptions([
    ...piModelCatalog.map(({ provider, model }) => ({ provider, model })),
    agentSettings.globalProfile.model,
    effectiveAgentProfile.model,
    ...Object.values(agentSettings.journeyOverrides).flatMap((override) => override.model ? [override.model] : []),
  ]), [agentSettings, effectiveAgentProfile.model, piModelCatalog]);
  const activeModelIntent = matchModelIntent(modelIntents, {
    model: effectiveAgentProfile.model,
    thinkingLevel: effectiveAgentProfile.thinkingLevel,
  });
  const usingGlobalAgentDefault = effectiveAgentProfile.modelSource === "global"
    && effectiveAgentProfile.thinkingSource === "global";
  // CR154: whether this conversation holds a choice of its own, which is what decides if there is
  // anything for "Follow the Journey default" to undo.
  const conversationOwnsAgentChoice = effectiveAgentProfile.modelSource === "conversation"
    || effectiveAgentProfile.thinkingSource === "conversation";
  // CR154: what this conversation would use if it stopped holding a choice of its own. Dropping every
  // conversation override resolves identically for this workspace and reads more plainly than
  // deleting one key.
  const journeyDefaultAgentProfile = useMemo(
    () => resolveAgentProfile(
      { ...agentSettings, conversationOverrides: {} },
      journeyWorkspace(selectedJourney, selectedThreadId ?? null),
    ),
    [agentSettings, selectedJourney, selectedThreadId],
  );
  const selectedProviderModelLabel = providerModelLabel(effectiveProviderConfig);
  // CR103: abbreviating a name two providers claim would trade hard reading for ambiguity, so the
  // live catalog decides which names can safely lose their provider.
  const ambiguousModelNames = useMemo(
    () => ambiguousBareModelNames(piModelCatalog.map(({ provider, model }) => ({ provider, model }))),
    [piModelCatalog],
  );
  // CR433: the list belongs to the message on screen; another conversation closes it unsent.
  useEffect(() => { setSendIntentListOpen(false); }, [selectedJourney, selectedThreadId]);
  const selectedLastTurn = lastTurnIntentOf(conversation);
  const selectedLastTurnLabel = selectedLastTurn?.providerModel
    ? (() => {
        const label = modelIntents.intents.find((intent) => intent.id === selectedLastTurn.intentId)?.label;
        return { modelName: modelDisplayName(selectedLastTurn.providerModel, ambiguousModelNames), ...(label ? { intentLabel: label } : {}) };
      })()
    : undefined;
  // Safe test mode is the one case where the provider is the mode rather than a vendor, so
  // `safe-test/cat` keeps its qualifier instead of reading as a model called `cat`.
  const selectedModelDisplayName = effectiveProviderConfig.safeTestMode
    ? selectedProviderModelLabel
    : modelDisplayName(selectedProviderModelLabel, ambiguousModelNames);
  // CR090: the live turn keeps the model it was spawned with, so a newer selection reaches
  // the next message and the footer has to say which turn it means.
  const modelSelectionScope = deriveModelSelectionScope({
    liveRunProviderModel,
    selectedProviderModel: selectedProviderModelLabel,
  });
  const authoritativeContextStats = conversation.authoritativeContextStats;
  const contextIdentityMatches = authoritativeContextStats
    && authoritativeContextStats.piSessionId === conversation.liveIdentity.piSessionId
    && authoritativeContextStats.generation === conversation.liveIdentity.generation;
  const contextMeasuredBySelectedModel = Boolean(contextIdentityMatches
    && authoritativeContextStats.providerModel === providerModelLabel(effectiveProviderConfig));
  const reportedContextUsage = contextIdentityMatches ? authoritativeContextStats.usage : undefined;
  const pendingMirrorRepair = useMemo(
    () => pendingMirrorTurnRepair(presentedConversation),
    [presentedConversation],
  );
  const pendingSettlementRecoveryEvidence: PiInvocationAuthorityInspection | undefined = pendingMirrorRepair
    && pendingMirrorRepair.correlation.threadId
    && pendingMirrorRepair.correlation.mirrorConversationId
    ? {
        schemaVersion: "0.1.0",
        journeyId: pendingMirrorRepair.correlation.journeyId,
        runId: pendingMirrorRepair.correlation.runId,
        turnId: pendingMirrorRepair.correlation.turnId,
        threadId: pendingMirrorRepair.correlation.threadId,
        generation: pendingMirrorRepair.correlation.generation,
        piSessionId: pendingMirrorRepair.correlation.piSessionId,
        mirrorConversationId: pendingMirrorRepair.correlation.mirrorConversationId,
        harnessUserMessageId: pendingMirrorRepair.correlation.harnessUserMessageId,
        harnessAssistantMessageId: pendingMirrorRepair.correlation.harnessAssistantMessageId,
      }
    : undefined;
  const exactRetainedSettlementRecovery = pendingSettlementRecoveryEvidence
    ? resolveExactSettlementRecovery(piInvocationOccupancy, selectedJourney, pendingSettlementRecoveryEvidence)
    : null;
  // CR141: the selected workspace's own lease. Asking this by Journey returned a sibling's lease
  // once two workspaces could run, which hid this workspace's blocking record and skipped its
  // rehydration — see `selectWorkspaceNativeLease`.
  const selectedNativeLease = selectWorkspaceNativeLease(piInvocationOccupancy, selectedWorkspace);
  const selectedActiveNativeLease = selectedNativeLease && isActivePiInvocationLease(selectedNativeLease)
    ? selectedNativeLease
    : undefined;
  // CR088: the blocking record and the occupancy it is judged against are derived together
  // from this render, so the panel can no longer flash on an aged copy of either one.
  const { record: blockingTurnJournalRecord } = useMemo(
    () => deriveBlockingTurnPresentation({
      journalRecords: journeyTurnJournalRecords,
      journeyId: selectedJourney,
      activeGeneration: journeyThreadState.kind === "ready" ? journeyThreadState.activeGeneration.generation : 0,
      threadId: journeyThreadState.kind === "ready" ? journeyThreadState.thread.threadId : undefined,
      activeNativeRunId: selectedActiveNativeLease?.authority.runId,
    }),
    [journeyTurnJournalRecords, selectedJourney, journeyThreadState, selectedActiveNativeLease?.authority.runId],
  );
  const blockingTurnAwaitingNativeLease = Boolean(blockingTurnJournalRecord && selectedActiveNativeLease);
  const retainedLeaseWithoutRecovery = selectedNativeLease?.leasePhase === "finalizing"
    && !selectedRuntimeBusy
    && !exactRetainedSettlementRecovery;
  const delayedRetainedLeaseNotice = useDelayedVisibility(retainedLeaseWithoutRecovery, {
    showDelayMs: 300,
    minimumVisibleMs: 700,
  });
  const showRetainedLeaseNotice = delayedRetainedLeaseNotice
    || Boolean(retainedLeaseWithoutRecovery && mirrorCommitError);
  const pendingMirrorOutboxItem = mirrorOutboxItems.find((item) => item.itemId === pendingMirrorRepair?.correlation.turnId);
  const pendingMirrorDisposition = pendingMirrorRepair
    ? classifyPendingMirrorAppend(
        classifyMirrorAppendMessagePair(presentedConversation, pendingMirrorRepair.correlation),
        Boolean(pendingMirrorOutboxItem),
      )
    : undefined;
  const durableSyncAttention = Boolean(durableSyncDebt) && syncAttention.attention;
  const legacyMirrorGap = durableSyncAttention && pendingMirrorDisposition === "legacy_gap";
  const dedicatedThreadReady = journeyThreadState.kind === "ready";
  const dedicatedTurnState = classifyDedicatedTurnState(conversation, selectedRuntimeBusy);
  const latestNautilusTurn = [...conversation.reconciliation.turns].reverse().find((turn) => turn.origin === "nautilus");
  const interruptedProviderFailure = providerTerminalFailureDetail(journeyTurnJournalRecords, {
    threadId: conversation.id,
    generation: conversation.liveIdentity.generation,
    piSessionId: conversation.liveIdentity.piSessionId,
  });
  const durableInterruptedTurn = latestNautilusTurn?.pi.state === "failed"
    && latestNautilusTurn.pi.failureCode?.startsWith("turn_journal_")
    ? latestNautilusTurn
    : undefined;
  const reconciliationBlocksInvocation = dedicatedThreadReady
    ? dedicatedTurnBlocksNewInvocation(dedicatedTurnState)
    : conversation.reconciliation.classification !== "in_sync";
  const composerTurnStatus = deriveComposerTurnStatus({
    agentRunStatus: agentRun.status,
    runBelongsToSelectedJourney: selectedRuntime.identity
      ? identityJourneyId(selectedRuntime.identity) === selectedJourney
      : false,
    isStreaming,
    isFinalizingTurn,
    reconciliationBlocksInvocation,
    mirrorRepairPending: durableSyncAttention,
  });
  // CR161: the one Finishing every exit reads. The composer reaches "finishing" through the
  // settlement flag or through the reconciliation block; the offer used to read only the flag, so
  // it said `not_finishing` while the screen said *Finishing*. Derived once here, from the status
  // the composer actually draws, and handed to the offer, the notice and the stranded predicate.
  const composerFinishing = deriveComposerFinishing({
    status: composerTurnStatus,
    isFinalizingTurn,
    settlementSince: finishingPhases[selectedJourney]?.since,
    providerCommittedAt: latestNautilusTurn?.pi.state === "committed" ? latestNautilusTurn.pi.committedAt : undefined,
  });
  // A boolean for effect dependencies: the object above is fresh every render.
  const composerFinishingActive = composerFinishing !== undefined;
  // CR149: the clock CR132 kept here moved into `SettlementAbandonmentNotice`, which is the only
  // place a per-second value is drawn. These inputs change rarely, so passing them down costs
  // nothing, and the App root no longer advances state once per second while the Navigator types.
  // CR138: the workspace form, never the Journey aggregate. A sibling conversation executing must
  // not withhold this workspace's exit from a settlement that will not end.
  const abandonSettlementInputs = {
    finishing: composerFinishing,
    nativeExecutionActive: hasActiveNativeExecution(piInvocationOccupancy, selectedWorkspace),
    occupancyKnown: piInvocationOccupancy.status === "known",
  };
  // CR142: the renderer's belief, checked against the durable record rather than against itself.
  // CR161: when the runtime entry is already gone — the reconciliation source of Finishing sets
  // nothing there, and `cleanup` removes an entry that is neither streaming nor finalizing — the
  // journal's own newest unfinished record on this thread is the run the renderer is waiting on.
  const believedRun = selectedRuntime.identity?.kind === "live"
    ? {
      journeyId: selectedRuntime.identity.authority.journeyId,
      threadId: selectedRuntime.identity.authority.threadId,
      generation: selectedRuntime.identity.authority.generation,
      runId: selectedRuntime.identity.authority.runId,
    }
    : composerFinishingActive
      ? believedRunFromJournal(journeyTurnJournalRecords, {
        journeyId: selectedJourney,
        threadId: conversation.id,
        generation: conversation.liveIdentity.generation,
      })
      : undefined;
  const strandedTurn = deriveStrandedTurn({
    journalRecords: journeyTurnJournalRecords,
    believedRun,
    believedStreaming: isStreaming,
    believedFinishing: composerFinishing !== undefined,
    now: strandedTurnTick,
    piLeaf: strandedPiLeaf,
  });
  const strandedTurnNotice = strandedTurn.stranded ? describeStrandedTurn(strandedTurn.record, strandedTurn.shape) : undefined;
  // CR166: what the exit said when it was last pressed, for as long as the same turn is still
  // stranded. A turn that is still stranded after a convergence is a turn whose record stayed open.
  const strandedRecoveryMessage = strandedTurn.stranded
    && strandedRecoveryOutcome?.runId === strandedTurn.record.authority.runId
    ? describePostTerminalRecoveryOutcome(strandedRecoveryOutcome.outcome, true)
    : undefined;
  // CR145: one measured fact — the OS says this workspace's child exited while its lease still says
  // running. Read from the native inspection, never from elapsed time or the renderer's belief.
  const deadChildRelease = deriveDeadChildRelease(piInvocationOccupancy, selectedWorkspace);
  const deadChildReleaseNotice = deadChildRelease.offered ? describeDeadChildRelease() : undefined;
  const showBlockingTurnRecoveryNotice = Boolean(blockingTurnJournalRecord)
    && !isStreaming
    && (!blockingTurnAwaitingNativeLease || composerTurnStatus !== "finishing");
  const nativeOccupancyNoticeRequested = piInvocationOccupancy.status !== "known"
    && composerTurnStatus !== "finishing";
  const showNativeOccupancyNotice = useDelayedVisibility(nativeOccupancyNoticeRequested, {
    showDelayMs: 300,
    minimumVisibleMs: 700,
  });
  const showConversationSyncNotice = shouldShowConversationSyncNotice({
    mirrorRepairPending: durableSyncAttention,
    legacyMirrorGap,
    isStreaming,
    isFinalizingTurn,
  });
  const conversationAvailability = decideConversationAvailability({
    runtimeBindingReady,
    conversationAuthorityReady: journeyThreadState.kind === "ready",
    sameConversationExecutionActive: Boolean(runStartReservation) || selectedRuntimeBusy,
    nativeAdmission: piInvocationPresentation.allowed ? "allowed" : piInvocationPresentation.reason,
    recoveryInspectionActive: turnRecoveryBusy || isJourneyReloading,
    compactionActive: compactionInFlight,
    mirrorSynchronizationPending: showConversationSyncNotice,
  });
  const selectedInvocationAdmissionBlocked = !conversationAvailability.canSend;
  const recoveryRoutes = decideConversationRecoveryRoutes({
    availability: conversationAvailability,
    blockingTurnActive: Boolean(blockingTurnJournalRecord),
    mirrorSynchronization: durableSyncAttention
      ? legacyMirrorGap ? "legacy_gap" : "exact_repair_available"
      : "none",
    canCreateDesktopConversation: journeyThreadState.kind === "ready",
  });
  const showConversationRecoveryNotice = recoveryRoutes.length > 0
    && !isStreaming
    && (legacyMirrorGap || showConversationSyncNotice);
  const showInactiveNativeAttemptNotice = shouldPresentInactiveNativeAttempt({
    candidate: inactiveNativeAttempt,
    journeyId: selectedJourney,
    threadId: conversation.id,
    generation: conversation.liveIdentity.generation,
    piSessionId: conversation.liveIdentity.piSessionId,
    occupancyKnown: piInvocationOccupancy.status === "known",
    exactNativeLeaseActive: Boolean(selectedActiveNativeLease),
    selectedRuntimeBusy,
    isStreaming,
  });
  const configuredContextWindow = piModelCatalog.find((entry) =>
    entry.provider === effectiveAgentProfile.model.provider && entry.model === effectiveAgentProfile.model.model,
  )?.contextWindow ?? configuredModelContextWindow(effectiveProviderConfig);
  const displayContextWindow = configuredContextWindow ?? reportedContextUsage?.contextWindow ?? null;
  const authoritativeContextUsage = reportedContextUsage
    ? {
        ...reportedContextUsage,
        contextWindow: displayContextWindow,
        percent: reportedContextUsage.tokens !== null && displayContextWindow !== null
          ? (reportedContextUsage.tokens / displayContextWindow) * 100
          : reportedContextUsage.percent,
      }
    : undefined;
  const hasInlineGrammar = Boolean(streamMissionDraft || streamWarnings.length > 0 || streamSafety || streamDiagnostics.length > 0);
  // CR259: the queue of the conversation on screen, and whether a message typed now joins it.
  const selectedQueueKey = visibleComposerDraftKey(
    selectedJourney,
    selectedConversationEntry?.kind === "desktop_conversation" ? selectedConversationEntry.conversationId : undefined,
  );
  const selectedQueue = selectedQueueKey ? compactionQueues[selectedQueueKey] : undefined;
  // CV-015.DS-007.US-1: who answers in the conversation on screen, for the button under the composer.
  const selectedPersonaChoice = selectedQueueKey ? personaChoices[selectedQueueKey] : undefined;
  const selectedGonePersonaChoice = selectedQueueKey ? gonePersonaChoices[selectedQueueKey] : undefined;
  const selectedLastTurnPersona = lastTurnPersona(conversation.messages);
  // CV-015.DS-007.US-2 (D6): a steer's @ stays text. RS045 CR422: a persona's conversation has the
  // @ too, for every persona but its own.
  const selectedMentionablePersonas = useMemo(() => mentionablePersonas(personaListReading.personas, selectedPersonaId), [personaListReading.personas, selectedPersonaId]);
  const mentionAllowed = !selectedCanSteer && selectedMentionablePersonas.length > 0;
  const queueTakesDraft = compactionInFlight || selectedQueue?.state === "waiting";
  const queueCanLeave = conversationAvailability.canSend && !runStartReservation;
  const sendButtonLabel = queueTakesDraft
    ? "Send when the compaction ends"
    : selectedQueue?.state === "held" ? "Send with the waiting messages" : "Send message";
  // CR259: a waiting queue leaves on its own, but only from the conversation on screen, so a
  // turn is never started somewhere the Navigator is not looking.
  useEffect(() => {
    if (!selectedQueueKey || fileAttachmentBusy) return;
    if (!queueReadyToRelease(selectedQueue, { canSend: queueCanLeave, compacting: compactionInFlight })) return;
    releaseCompactionQueue(selectedQueueKey);
  }, [selectedQueueKey, selectedQueue, queueCanLeave, compactionInFlight, fileAttachmentBusy]);
  const altitudeSwitchDisabled = isJourneyReloading || projectionLoadStatus === "loading";
  const operationalChatSelected = presentedAltitude === "operational" && presentedOperationalSurface === "chat";
  // CR092: the floating recenter control lives in a viewport wrapping the scroller, so the
  // viewport must disappear under exactly the same condition as the Conversation surface.
  const conversationSurfaceHidden = !operationalChatSelected
    || selectedConversationSpace.kind === "mirror_history"
    || journeyThreadState.kind !== "ready"
    || personaDeskGateNow !== "open";
  const conversationRecenter = deriveConversationRecenterState({
    surfaceReady: !altitudeSwitchDisabled
      && selectedConversationSpace.kind !== "mirror_history"
      && journeyThreadState.kind === "ready",
    messageCount: messages.length,
    awayFromEnd: conversationAwayFromEnd,
  });

  useEffect(() => {
    if (selectedAltitude !== presentedAltitude) setSelectedAltitude(presentedAltitude);
    if (selectedOperationalSurface !== presentedOperationalSurface) setSelectedOperationalSurface(presentedOperationalSurface);
  }, [presentedAltitude, presentedOperationalSurface, selectedAltitude, selectedOperationalSurface]);

  async function reconcilePiInvocationOccupancy() {
    const requestId = piInvocationInspectionSequenceRef.current + 1;
    piInvocationInspectionSequenceRef.current = requestId;
    setPiInvocationOccupancy((current) => beginPiInvocationReconciliation(current, requestId));
    try {
      const inspection = await inspectPiInvocations();
      setPiInvocationOccupancy((current) => applyPiInvocationInspection(current, requestId, inspection));
      const validInspection = validatePiInvocationRegistryInspection(inspection);
      if (validInspection) setPiInvocationBootstrapComplete(true);
      return validInspection ? inspection : undefined;
    } catch (error) {
      setPiInvocationOccupancy((current) => failPiInvocationReconciliation(
        current,
        requestId,
        `Could not inspect native Pi invocation occupancy: ${error instanceof Error ? error.message : String(error)}`,
      ));
      return undefined;
    }
  }

  async function releaseDurablePiInvocationLease(authority: PiInvocationAuthorityInspection) {
    const requestId = piInvocationInspectionSequenceRef.current + 1;
    piInvocationInspectionSequenceRef.current = requestId;
    setPiInvocationOccupancy((current) => beginPiInvocationReconciliation(current, requestId));
    try {
      const inspection = await releaseAndReinspectPiInvocationLease(authority, {
        releaseLease: releasePiInvocationLease,
        inspectRegistry: inspectPiInvocations,
      });
      setPiInvocationOccupancy((current) => applyPiInvocationInspection(current, requestId, inspection));
    } catch (error) {
      setPiInvocationOccupancy((current) => failPiInvocationReconciliation(
        current,
        requestId,
        `Could not confirm native Pi invocation cleanup: ${error instanceof Error ? error.message : String(error)}`,
      ));
      throw error;
    }
  }

  useEffect(() => {
    void piProcessEventDispatcher.mount().catch((error) => {
      dispatchJourneyRuntime({
        type: "append_warning",
        workspace: selectedWorkspaceRef.current,
        message: `Could not attach to the Pi process event stream: ${error instanceof Error ? error.message : String(error)}`,
      });
    });
    return () => {
      void piProcessEventDispatcher.dispose();
    };
  }, []);

  useEffect(() => {
    void reconcilePiInvocationOccupancy();
  }, []);

  useEffect(() => {
    if (!shouldRehydratePiProcessRoute(selectedActiveNativeLease, selectedRuntimeBusy)
      || !selectedActiveNativeLease
      || !conversationLoaded
      || journeyThreadState.kind !== "ready"
      || selectedActiveNativeLease.authority.generation !== conversation.liveIdentity.generation) return;
    const evidence = conversation.reconciliation.turns.find((turn) => (
      turn.turnId === selectedActiveNativeLease.authority.turnId
      && turn.runId === selectedActiveNativeLease.authority.runId
      && turn.harness.userMessageId === selectedActiveNativeLease.authority.harnessUserMessageId
      && turn.harness.assistantMessageId === selectedActiveNativeLease.authority.harnessAssistantMessageId
    ));
    if (!evidence) return;
    try {
      const correlation = createDedicatedTurnAuthority(
        journeyThreadState.thread,
        selectedActiveNativeLease.authority.runId,
        selectedActiveNativeLease.authority.turnId,
        selectedActiveNativeLease.authority.harnessUserMessageId,
        selectedActiveNativeLease.authority.harnessAssistantMessageId,
      );
      const recoveredAuthority = createRunAuthority(
        correlation,
        conversation.liveIdentity,
        journeyThreadState.activeGeneration,
      );
      if (!samePiProcessEventAuthority(selectedActiveNativeLease.authority, recoveredAuthority)) return;
      void piProcessEventDispatcher.rehydrate(recoveredAuthority, (event) => {
        if (event.kind === "done") void reconcilePiInvocationOccupancy();
      }).catch(() => {
        dispatchJourneyRuntime({
          type: "append_warning",
          workspace: workspaceOfAuthority(recoveredAuthority),
          message: "settlement_route_rehydration_failed",
        });
      });
    } catch {
      dispatchJourneyRuntime({
        type: "append_warning",
        workspace: workspaceOfAuthority(selectedActiveNativeLease.authority),
        message: "settlement_authority_mismatch",
      });
    }
  }, [
    conversation,
    conversationLoaded,
    journeyThreadState,
    selectedActiveNativeLease,
    selectedRuntimeBusy,
  ]);

  const person = useMemo(
    () => resolvePerson(userDisplayName, runtimeChannel?.mirrorUser),
    [userDisplayName, runtimeChannel?.mirrorUser],
  );

  // CR190: a home just created claims the name its person typed at setup, once preferences are
  // loaded so the claim is saved with them. A name already written in Settings wins.
  useEffect(() => {
    if (!preferencesLoaded) return;
    const typed = claimOnboardingName(window.localStorage, runtimeChannel?.mirrorHome);
    if (typed) setUserDisplayName((current) => normalizeDisplayName(current) ? current : typed);
  }, [preferencesLoaded, runtimeChannel?.mirrorHome]);

  useEffect(() => {
    if (!personMenuOpen) return;
    function closePersonOnOutsidePointer(event: MouseEvent) {
      if (!personMenuRef.current?.contains(event.target as Node)) setPersonMenuOpen(false);
    }
    document.addEventListener("mousedown", closePersonOnOutsidePointer);
    return () => document.removeEventListener("mousedown", closePersonOnOutsidePointer);
  }, [personMenuOpen]);

  useEffect(() => {
    if (!journeyMenuOpen) {
      return;
    }

    function closeMenuOnOutsidePointer(event: MouseEvent) {
      if (!journeyMenuRef.current?.contains(event.target as Node)) {
        setJourneyMenuOpen(false);
      }
    }

    document.addEventListener("mousedown", closeMenuOnOutsidePointer);
    return () => document.removeEventListener("mousedown", closeMenuOnOutsidePointer);
  }, [journeyMenuOpen]);

  useEffect(() => {
    if (!modelIntentMenuOpen) return;
    function closeOnOutsidePointer(event: MouseEvent) {
      if (!modelIntentMenuRef.current?.contains(event.target as Node)) setModelIntentMenuOpen(false);
    }
    function closeOnEscape(event: KeyboardEvent) {
      if (event.key === "Escape") setModelIntentMenuOpen(false);
    }
    document.addEventListener("mousedown", closeOnOutsidePointer);
    document.addEventListener("keydown", closeOnEscape);
    return () => {
      document.removeEventListener("mousedown", closeOnOutsidePointer);
      document.removeEventListener("keydown", closeOnEscape);
    };
  }, [modelIntentMenuOpen]);

  useEffect(() => {
    if (!contextMenuOpen) return;
    function closeOnOutsidePointer(event: MouseEvent) {
      if (!contextMenuRef.current?.contains(event.target as Node)) setContextMenuOpen(false);
    }
    function closeOnEscape(event: KeyboardEvent) {
      if (event.key === "Escape") setContextMenuOpen(false);
    }
    document.addEventListener("mousedown", closeOnOutsidePointer);
    document.addEventListener("keydown", closeOnEscape);
    return () => {
      document.removeEventListener("mousedown", closeOnOutsidePointer);
      document.removeEventListener("keydown", closeOnEscape);
    };
  }, [contextMenuOpen]);

  useEffect(() => {
    if (!journeyTreeMenuOpen) return;
    const focusTimer = window.setTimeout(() => {
      journeyTreeMenuRef.current?.querySelector<HTMLButtonElement>('[role="menuitem"]')?.focus();
    }, 0);
    function closeTreeMenu(event: MouseEvent) {
      const target = event.target as Node;
      if (!journeyTreeMenuRef.current?.contains(target) && !journeyTreeButtonRef.current?.contains(target)) {
        setJourneyTreeMenuOpen(false);
      }
    }
    function closeTreeMenuWithKeyboard(event: KeyboardEvent) {
      if (event.key === "Escape") {
        setJourneyTreeMenuOpen(false);
        journeyTreeButtonRef.current?.focus();
      }
    }
    document.addEventListener("mousedown", closeTreeMenu);
    document.addEventListener("keydown", closeTreeMenuWithKeyboard);
    return () => {
      window.clearTimeout(focusTimer);
      document.removeEventListener("mousedown", closeTreeMenu);
      document.removeEventListener("keydown", closeTreeMenuWithKeyboard);
    };
  }, [journeyTreeMenuOpen]);

  useEffect(() => {
    if (!personaTabMenuOpen) return;
    const focusTimer = window.setTimeout(() => {
      personaTabMenuRef.current?.querySelector<HTMLButtonElement>('[role="menuitem"]')?.focus();
    }, 0);
    function closePersonaTabMenu(event: MouseEvent) {
      const target = event.target as Node;
      if (!personaTabMenuRef.current?.contains(target) && !personaTabButtonRef.current?.contains(target)) {
        setPersonaTabMenuOpen(false);
      }
    }
    function closePersonaTabMenuWithKeyboard(event: KeyboardEvent) {
      if (event.key === "Escape") {
        setPersonaTabMenuOpen(false);
        personaTabButtonRef.current?.focus();
      }
    }
    document.addEventListener("mousedown", closePersonaTabMenu);
    document.addEventListener("keydown", closePersonaTabMenuWithKeyboard);
    return () => {
      window.clearTimeout(focusTimer);
      document.removeEventListener("mousedown", closePersonaTabMenu);
      document.removeEventListener("keydown", closePersonaTabMenuWithKeyboard);
    };
  }, [personaTabMenuOpen]);

  useEffect(() => {
    let cancelled = false;
    void loadAgentSettings()
      .then((stored) => {
        if (cancelled) return;
        const next = stored ?? createDefaultAgentSettings();
        // CR158: the writer owns the baseline, so a read from disk has to reach it too — otherwise
        // the first write of a session would merge onto defaults and wipe what was stored.
        agentSettingsWriterRef.current.adopt(next);
        setAgentSettings(next);
        setProviderInvocationMode(next.globalProfile.invocationMode);
        setAgentProfileConfigured(Boolean(stored));
        setAgentSettingsState("ready");
        setAgentSettingsMessage(stored ? "Agent defaults restored from this device." : undefined);
      })
      .catch((error) => {
        if (cancelled) return;
        setAgentProfileConfigured(false);
        setAgentSettingsState("error");
        setAgentSettingsMessage(error instanceof Error ? error.message : String(error));
      });
    return () => { cancelled = true; };
  }, []);

  useEffect(() => {
    let cancelled = false;
    // A name a live turn brought before the kept ones load is the newer one.
    void loadPersonaNames()
      .then((kept) => {
        if (!cancelled) setPersonaNames((current) => ({ ...kept, ...current }));
      })
      .catch(() => undefined);
    // An image chosen before the kept ones load is the newer one.
    void loadPersonaImages()
      .then((kept) => {
        if (!cancelled) setPersonaImages((current) => ({ ...kept, ...current }));
      })
      .catch(() => undefined);
    return () => { cancelled = true; };
  }, []);

  const readPersonaList = useCallback(() => {
    let cancelled = false;
    setPersonaListReading((current) => ({ state: "loading", personas: current.personas }));
    void loadPersonaList()
      .then((personas) => {
        if (!cancelled) setPersonaListReading({ state: "ready", personas });
      })
      .catch((error) => {
        if (!cancelled) {
          setPersonaListReading((current) => ({ state: "error", personas: current.personas, message: error instanceof Error ? error.message : String(error) }));
        }
      });
    return () => { cancelled = true; };
  }, []);

  useEffect(() => readPersonaList(), [readPersonaList]);

  useEffect(() => {
    let cancelled = false;
    void loadUserAvatar()
      .then((avatar) => {
        if (!cancelled) setUserAvatar(avatar);
      })
      .catch((error) => {
        if (!cancelled) setUserAvatarMessage(error instanceof Error ? error.message : String(error));
      });
    return () => { cancelled = true; };
  }, []);

  useEffect(() => {
    let cancelled = false;
    void tauriPocketApi.status().then((status) => {
      if (!cancelled) setPocketAvailable(status.available);
    }).catch(() => {});
    return () => { cancelled = true; };
  }, []);

  useEffect(() => {
    let cancelled = false;
    void inspectRuntimeChannel()
      .then((diagnostic) => {
        if (!cancelled) setRuntimeChannel(diagnostic);
      })
      .catch((error) => {
        if (!cancelled) setRuntimeChannelError(error instanceof Error ? error.message : String(error));
      });
    return () => { cancelled = true; };
  }, []);

  useEffect(() => {
    if (runtimeChannel?.status !== "validated" || runtimeChannel.piInstalled !== true || piProvidersState !== "idle") return;
    // No cleanup that discards the answer: setting "loading" re-runs this effect, and a cleanup would
    // cancel the very request it started, leaving the screen at "Checking…" for good.
    setPiProvidersState("loading");
    void inspectPiProviders()
      .then((providers) => {
        setPiProviders(providers);
        setPiProvidersState("ready");
        setPiProvidersLoadedOnce(true);
      })
      .catch((error) => {
        setPiProvidersMessage(error instanceof Error ? error.message : String(error));
        setPiProvidersState("error");
      });
  }, [runtimeChannel, piProvidersState]);

  useEffect(() => {
    if (runtimeChannel?.status !== "validated" || runtimeChannel.piInstalled !== true || openRouterState !== "idle") return;
    // As above: no cleanup that discards the answer to the request this effect started.
    setOpenRouterState("loading");
    void loadOpenRouterKeyStatus()
      .then((status) => {
        setOpenRouterKey(status);
        setOpenRouterState("ready");
      })
      .catch((error) => {
        setOpenRouterMessage(error instanceof Error ? error.message : String(error));
        setOpenRouterState("error");
      });
  }, [runtimeChannel, openRouterState]);

  // A sign-in's events: prompts and pages update the view; its outcome reads the providers again.
  useEffect(() => {
    let unlisten: (() => void) | undefined;
    let disposed = false;
    void listenPiLogin((event) => {
      if (event.kind === "done" || event.kind === "failed") {
        const current = piLoginRef.current;
        if (current?.session !== event.session) return;
        setPiProvidersMessage(event.kind === "done"
          ? (event.ready ? `Connected to ${current.providerName}.` : `${current.providerName} did not report a sign-in. Try again.`)
          : event.message);
        if (current.provider === CLAUDE_CODE) setClaudeSignInAsks((asks) => asks + 1);
        setPiLogin(undefined);
        setPiProvidersState("idle");
        // A sign-in that ends lets setup move on by itself, without Continue: the models it made
        // available are read again here (found in the phase 3 acceptance).
        setPiModelCatalogState("idle");
        return;
      }
      setPiLogin((current) => (current ? applyPiLoginEvent(current, event) : current));
    }).then((stop) => {
      if (disposed) stop();
      else unlisten = stop;
    });
    return () => {
      disposed = true;
      unlisten?.();
    };
  }, []);

  useEffect(() => {
    if (runtimeChannel?.status !== "validated" || !registryLoaded) return;
    if (flattenJourneyRegistry(loadedJourneyRegistry).length > 0) {
      setRuntimeOnboardingState("ready");
      return;
    }
    if (runtimeOnboardingState === "idle") void importJourneysAfterBinding();
  }, [loadedJourneyRegistry, registryLoaded, runtimeChannel?.status, runtimeOnboardingState]);

  useEffect(() => {
    if (!settingsOpen) return;
    setGlobalModelDraft(modelOptionValue(agentSettings.globalProfile.model));
    setGlobalThinkingDraft(agentSettings.globalProfile.thinkingLevel);
    setProviderInvocationMode(agentSettings.globalProfile.invocationMode);
  }, [agentSettings, settingsOpen]);

  // CR154: this dialog is reached from inside a conversation, so it opens on what is in force
  // there — the conversation's own choice when it has one, the Journey's when it does not. Seeding
  // from the Journey override alone showed "inherit" while the conversation held its own model.
  useEffect(() => {
    if (!journeyAgentProfileOpen) return;
    setJourneyModelDraft(effectiveAgentProfile.modelSource === "global"
      ? "inherit"
      : modelOptionValue(effectiveAgentProfile.model));
    setJourneyThinkingDraft(effectiveAgentProfile.thinkingSource === "global"
      ? "inherit"
      : effectiveAgentProfile.thinkingLevel);
  }, [effectiveAgentProfile, journeyAgentProfileOpen]);

  useEffect(() => {
    if (!runtimeBindingReady || piModelCatalogState !== "idle") return;
    setPiModelCatalogState("loading");
    void listPiModels()
      .then((catalog) => {
        setPiModelCatalog(catalog);
        setPiModelCatalogState("ready");
      })
      .catch((error) => {
        setPiModelCatalogState("error");
        setAgentSettingsMessage(error instanceof Error ? error.message : String(error));
      });
  }, [piModelCatalogState, runtimeBindingReady]);

  useEffect(() => {
    let cancelled = false;

    async function restoreJourneyRegistryAndPreferences() {
      let registry = emptyJourneyRegistry;
      let preferences: JourneyPreferenceState = defaultJourneyPreferenceState;
      let restoredDrafts: ComposerDraftMap = {};
      let restoredQueues: CompactionQueueMap = {};
      try {
        const [loadedRegistry, loadedPreferences, loadedComposerDrafts] = await Promise.all([
          loadJourneyRegistry(),
          loadJourneyPreferences(),
          loadComposerDrafts().catch((error): ComposerStore => {
            console.warn("Composer drafts could not be restored.", error);
            return { drafts: {}, queued: {} };
          }),
          retireLegacyParityState().catch((error) => {
            console.warn("Legacy parity state was retained for manual review.", error);
          }),
        ]);
        registry = loadedRegistry ?? emptyJourneyRegistry;
        preferences = loadedPreferences ? { ...defaultJourneyPreferenceState, ...loadedPreferences } : defaultJourneyPreferenceState;
        restoredDrafts = loadedComposerDrafts.drafts;
        restoredQueues = queuesRestoredAfterRestart(loadedComposerDrafts.queued, loadedComposerDrafts.queuedPersonas);
      } catch (error) {
        console.warn("Could not load Journey registry/preferences from user disk.", error);
      }

      const sanitizedPreferences = sanitizeJourneyPreferenceState(preferences, registry);
      const firstJourney = flattenJourneyRegistry(registry)[0];
      const nextActiveJourney = findJourneyById(registry, sanitizedPreferences.activeJourneyId ?? "")
        ? sanitizedPreferences.activeJourneyId
        : firstJourney?.id ?? sanitizedPreferences.activeJourneyId;

      if (cancelled) {
        return;
      }

      setLoadedJourneyRegistry(registry);
      composerDraftsRef.current = restoredDrafts;
      compactionQueuesRef.current = restoredQueues;
      setCompactionQueues(restoredQueues);
      setJourneyPreferences({
        pinnedJourneyIds: sanitizedPreferences.pinnedJourneyIds,
        activeJourneyId: nextActiveJourney,
        recentJourneyIds: sanitizedPreferences.recentJourneyIds,
      });
      setSidebarCompact(sanitizedPreferences.sidebarCompact);
      setHideMirrorHistory(sanitizedPreferences.hideMirrorHistory);
      setTurnCompletionSound(sanitizedPreferences.turnCompletionSound);
      setTurnCompletionToneId(sanitizedPreferences.turnCompletionToneId);
      setUserDisplayName(sanitizedPreferences.userDisplayName ?? "");
      setChambers(sanitizedPreferences.chambers ?? parseAppChambers(DEFAULT_APP_CHAMBERS));
      dispatchConversationExpansion({ type: "restore", journeyIds: sanitizedPreferences.expandedConversationJourneyIds });
      setCollapsedJourneyIds(new Set(sanitizedPreferences.collapsedJourneyIds ?? []));
      setHideInactiveJourneys(sanitizedPreferences.hideInactiveJourneys ?? true);
      setHiddenConversations(sanitizedPreferences.hiddenConversationIdsByJourneyId);
      setLastConversationSelection(sanitizedPreferences.lastConversationSelectionByJourneyId);
      setJourneyViewMemory(sanitizedPreferences.journeyViewById ?? EMPTY_JOURNEY_VIEW_MEMORY);
      setWorkedConversations(sanitizedPreferences.workedConversations ?? []);
      setTurnPhrases(sanitizedPreferences.turnPhrases ?? {});
      setLastWorkedAtByJourneyId(sanitizedPreferences.lastWorkedAtByJourneyId);
      setApplicationTheme(sanitizedPreferences.applicationTheme);
      setVoiceLanguage(sanitizedPreferences.voiceLanguage);
      setVoiceInputDeviceId(sanitizedPreferences.voiceInputDeviceId);
      setJourneyAppearanceById(sanitizedPreferences.journeyAppearanceById);
      setJourneyLanguageById(sanitizedPreferences.journeyLanguageById ?? {});
      setNewJourneyLanguage(sanitizedPreferences.newJourneyLanguage);
      if (nextActiveJourney) {
        setSelectedJourney(nextActiveJourney);
        setVisibleComposerDraft(restoredDrafts[nextActiveJourney] ?? "");
      }
      setComposerDraftsLoaded(true);
      setRegistryLoaded(true);
      setPreferencesLoaded(true);
    }

    void restoreJourneyRegistryAndPreferences();

    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    if (journeyRegistryRefreshState !== "succeeded") return;
    const timeout = window.setTimeout(() => {
      setJourneyRegistryRefreshMessage(undefined);
      setJourneyRegistryRefreshState("idle");
    }, 3000);
    return () => window.clearTimeout(timeout);
  }, [journeyRegistryRefreshState]);

  useEffect(() => {
    setActiveRecoveryRoute(undefined);
    setTurnRecoveryNotice(undefined);
    setTurnRecoveryError(undefined);
    if (composerDraftsLoaded) {
      setVisibleComposerDraft(composerDraftsRef.current[selectedJourney] ?? "");
    }
  }, [selectedJourney, composerDraftsLoaded]);

  // CR403: arriving at a conversation, of another Journey or of this one, follows its end. It used to
  // happen only when the Journey changed, so a conversation opened inside the same Journey inherited the
  // following of the one left, and opened at its start or at the height the other was left at.
  useEffect(() => {
    chatAutoFollowRef.current = nextConversationAutoFollow(
      chatAutoFollowRef.current,
      { type: "conversation_arrived" },
    );
  }, [conversationArrival]);

  useEffect(() => {
    if (!composerDraftsLoaded) return;
    const conversationId = selectedConversationSpace.kind === "desktop_conversation"
      ? selectedConversationSpace.conversationId
      : undefined;
    const draftKey = visibleComposerDraftKey(selectedJourney, conversationId);
    setVisibleComposerDraft(draftKey ? composerDraftsRef.current[draftKey] ?? "" : "");
  }, [
    selectedJourney,
    selectedConversationSpace.kind,
    selectedConversationSpace.kind === "journey_workspace" ? undefined : selectedConversationSpace.conversationId,
    composerDraftsLoaded,
  ]);

  useEffect(() => {
    setInactiveNativeAttempt(undefined);
  }, [
    selectedJourney,
    selectedConversationSpace.kind,
    selectedConversationSpace.kind === "journey_workspace" ? undefined : selectedConversationSpace.conversationId,
  ]);

  useEffect(() => {
    setLocalReferenceError(undefined);
    setFileAttachmentError(undefined);
    setDismissedStreamWarningKey(undefined);
  }, [selectedJourney]);

  useEffect(() => {
    if (!runtimeBindingReady || !selectedJourney || !registryLoaded || !preferencesLoaded) {
      return;
    }

    let cancelled = false;
    setHistoricalSegmentCount(0);
    setLoadedHistoricalSegmentCount(0);
    setHistoricalSegmentState("idle");
    // A new Journey, Conversation or generation opens on its own current chapter.
    loadedHistoryScopeRef.current = "current_segment";
    const loadRequest = conversationLoadCoordinatorRef.current.begin(selectedJourney);
    const requestIsCurrent = () => !cancelled
      && conversationLoadCoordinatorRef.current.isCurrent(loadRequest, selectedJourneyRef.current);
    const preserveReadyConversation = shouldPreserveReadyJourneyConversation({
      selectedJourneyId: selectedJourney,
      currentConversationJourneyId: conversation.journeyId,
      threadReady: journeyThreadState.kind === "ready",
      selectedThreadId,
      currentConversationId: conversation.id,
      desktopConversationIds: conversationCatalog.flatMap((entry) => entry.kind === "desktop_conversation" ? [entry.threadId] : []),
    });
    if (!preserveReadyConversation) {
      setConversationLoaded(false);
      setJourneyOpeningStep("conversation");
      setJourneyThreadState({ kind: "loading" });
    }
    setPiContextState("checking");

    async function restoreConversation() {
      let threadAuthorityLoaded = false;
      try {
        const childEntry = selectedConversationEntry?.kind === "desktop_conversation"
          ? selectedConversationEntry
          : undefined;
        const dedicatedThread = childEntry
          ? desktopConversationThread(selectedJourney, childEntry)
          : await loadNautilusJourneyThread(selectedJourney);
        threadAuthorityLoaded = true;
        if (!requestIsCurrent()) return;
        const classified = classifyNautilusJourneyThread(dedicatedThread, selectedJourney);
        const restoreDecision = classified.kind === "ready"
          ? resolveJourneyConversationRestore(
              journeyRuntimeStateRef.current,
              selectedJourney,
              classified.activeGeneration.generation,
              classified.thread.threadId,
            )
          : { runtimeConversation: undefined, allowPersistedRecovery: true };
        const persistedConversation = classified.kind === "ready" && restoreDecision.allowPersistedRecovery
          ? await loadDedicatedJourneyConversation(
              selectedJourney,
              classified.activeGeneration.generation,
              classified.thread.threadId,
              classified.activeGeneration.piSessionFile ? {
                sessionId: classified.activeGeneration.piSessionId,
                sessionFile: classified.activeGeneration.piSessionFile,
              } : undefined,
            )
          : undefined;
        if (!requestIsCurrent()) return;
        setHistoricalSegmentCount(0);
        let restoredConversation = restoreDecision.runtimeConversation ?? (classified.kind === "ready"
          ? restoreDedicatedJourneyConversation(classified.thread, persistedConversation)
          : createJourneyConversation({ journeyId: selectedJourney, initialMessages }));
        if (classified.kind === "ready" && classified.activeGeneration.piSessionFile
          && !restoreDecision.runtimeConversation) {
          // CR114: the working set opens at the tail Pi retained at its last compaction — the
          // same context the agent is reasoning over. Earlier chapters stay durable and are
          // loaded only when the Navigator asks for them.
          // CR375: the long part of opening a long Journey, so the opening says so.
          setJourneyOpeningStep("history");
          const inspection = await inspectDedicatedPiTranscript(
            selectedJourney,
            classified.thread.threadId,
            classified.activeGeneration.generation,
            classified.activeGeneration.piSessionId,
            classified.activeGeneration.piSessionFile,
            false,
            loadedHistoryScopeRef.current,
          );
          restoredConversation = projectPiBackedConversationSurface(restoredConversation, inspection);
          setCompactedLeaf({ journeyId: selectedJourney, threadId: classified.thread.threadId, leafIsCompaction: inspection.leafIsCompaction });
          setPiClosedChapterCount(inspection.compactionCount);
          // What the reader can still reach, stated by the reading that bounded it.
          setHistoricalSegmentCount(inspection.window?.omittedChapterCount ?? 0);
          setInactiveNativeAttempt(deriveInactiveNativeAttemptCandidate({
            journeyId: selectedJourney,
            threadId: classified.thread.threadId,
            generation: classified.activeGeneration.generation,
            piSessionId: classified.activeGeneration.piSessionId,
          }, inspection));
        }
        // CR117 reopened: this gate used to restate the statuses by hand and was missed when
        // `delivered` was added, so a delivered correction was not repaired on restore either.
        const repairableSteering = hasReconcilableSteering(restoredConversation);
        const steeringSessionFile = restoredConversation.liveIdentity.piSessionFile;
        const steeringMirrorConversationId = restoredConversation.liveIdentity.mirrorConversationId;
        const steeringActivationReceipt = restoredConversation.liveIdentity.activationReceiptActivatedAt;
        if (classified.kind === "ready"
          && repairableSteering
          && steeringSessionFile
          && steeringMirrorConversationId
          && steeringActivationReceipt) {
          const userEntries = await loadDedicatedPiUserEntries(
            selectedJourney,
            classified.thread.threadId,
            classified.activeGeneration.generation,
            classified.activeGeneration.piSessionId,
            steeringSessionFile,
          );
          let repairedConversation = restoredConversation;
          for (const turn of restoredConversation.reconciliation.turns) {
            if (!turn.runId || !turn.harness.userMessageId || !turn.harness.assistantMessageId) continue;
            if (!restoredConversation.steeringEvidence?.some((item) => item.runId === turn.runId)) continue;
            const correlation: TurnCorrelation = {
              schemaVersion: "0.2.0",
              journeyId: selectedJourney,
              threadId: restoredConversation.id,
              harnessConversationId: restoredConversation.id,
              piSessionId: restoredConversation.liveIdentity.piSessionId,
              generation: restoredConversation.liveIdentity.generation,
              activationReceiptActivatedAt: steeringActivationReceipt,
              turnId: turn.turnId,
              runId: turn.runId,
              harnessUserMessageId: turn.harness.userMessageId,
              harnessAssistantMessageId: turn.harness.assistantMessageId,
              mirrorConversationId: steeringMirrorConversationId,
            };
            const authority = createRunAuthority(correlation, restoredConversation.liveIdentity, classified.activeGeneration);
            repairedConversation = reconcileSteeringUserEntries(repairedConversation, authority, userEntries);
          }
          if (repairedConversation !== restoredConversation) {
            restoredConversation = repairedConversation;
            await saveDedicatedJourneyConversation(restoredConversation);
          }
        }
        if (!requestIsCurrent()) return;
        conversationRef.current = restoredConversation;
        setConversation(restoredConversation);
        setJourneyThreadState(classified);
        setJourneyStartError(undefined);
      } catch (error) {
        if (requestIsCurrent()) {
          const otherBuild = otherBuildRefusal(error);
          setJourneyThreadState(otherBuild ? { kind: "unavailable", reason: "other_build", message: otherBuild }
            : threadAuthorityLoaded
            ? runtimeReadFailure(error)
            : { kind: "inconsistent", reasonCodes: ["invalid_record"] });
        }
      } finally {
        if (requestIsCurrent()) setConversationLoaded(true);
      }

    }

    void restoreConversation();

    return () => {
      cancelled = true;
      conversationLoadCoordinatorRef.current.cancel(loadRequest);
    };
  }, [
    selectedJourney,
    selectedConversationSpace.kind,
    selectedConversationSpace.kind === "journey_workspace" ? undefined : selectedConversationSpace.conversationId,
    registryLoaded,
    preferencesLoaded,
    runtimeBindingReady,
    piInvocationBootstrapComplete,
    selectedNativeLease?.leasePhase,
    selectedNativeLease?.terminalState,
  ]);

  useEffect(() => {
    if (!conversationLoaded || !piInvocationBootstrapComplete || journeyThreadState.kind !== "ready") return;
    let cancelled = false;
    const ownerJourneyId = selectedJourney;
    const activeGeneration = journeyThreadState.activeGeneration.generation;
    void loadTurnJournal(ownerJourneyId)
      .then(async (journal) => {
        if (cancelled || selectedJourneyRef.current !== ownerJourneyId) return;
        setJourneyTurnJournalRecords(journal.records);
        const blockingRecord = findBlockingTurnJournalRecord(
          journal,
          ownerJourneyId,
          activeGeneration,
          journeyThreadState.thread.threadId,
          selectedActiveNativeLease?.authority.runId,
        );
        setTurnRecoveryError(undefined);
        setTurnRecoveryBusy(false);
        if (!blockingRecord) {
          const projectedSyncRecord = [...journal.records].reverse().find((record) => (
            record.authority.journeyId === ownerJourneyId
            && record.authority.threadId === journeyThreadState.thread.threadId
            && record.authority.generation === activeGeneration
            && record.phase === "projected"
            && isTurnJournalSuccessorEligible(record)
          ));
          if (projectedSyncRecord && !checkedMirrorTurnRef.current.has(projectedSyncRecord.authority.turnId)) {
            checkedMirrorTurnRef.current.add(projectedSyncRecord.authority.turnId);
            void recoverPostTerminalPersistence(ownerJourneyId);
          }
        }
      })
      .catch(() => {
        if (cancelled || selectedJourneyRef.current !== ownerJourneyId) return;
        setTurnRecoveryError("Mirror couldn’t prepare the previous attempt automatically. Your data is preserved.");
        setTurnRecoveryBusy(false);
      });
    return () => {
      cancelled = true;
    };
  }, [
    conversationLoaded,
    journeyThreadState,
    piInvocationBootstrapComplete,
    selectedJourney,
    selectedNativeLease?.authority.runId,
    selectedNativeLease?.leasePhase,
    selectedNativeLease?.terminalState,
  ]);

  useEffect(() => {
    if (!localReferenceError) return;
    const scheduled = localReferenceError;
    return scheduleTransientComposerNotice(() => {
      setLocalReferenceError((current) => clearScheduledNotice(current, scheduled));
    });
  }, [localReferenceError]);

  useEffect(() => {
    if (!fileAttachmentError) return;
    const scheduled = fileAttachmentError;
    return scheduleTransientComposerNotice(() => {
      setFileAttachmentError((current) => clearScheduledNotice(current, scheduled));
    });
  }, [fileAttachmentError]);

  useEffect(() => {
    if (!voiceError) return;
    const scheduled = voiceError;
    return scheduleTransientComposerNotice(() => {
      setVoiceError((current) => clearScheduledNotice(current, scheduled));
    });
  }, [voiceError]);

  useEffect(() => {
    if (!voiceNotice) return;
    const scheduled = voiceNotice;
    return scheduleTransientComposerNotice(() => {
      setVoiceNotice((current) => clearScheduledNotice(current, scheduled));
    });
  }, [voiceNotice]);

  useEffect(() => {
    const cancels = Object.values(compactionNotices).filter((notice) => compactionNoticeLifecycle({
      status: notice.operation.status,
      nothingToDo: notice.nothingToDo,
    }) === "transient").map((scheduled) => scheduleTransientComposerNotice(() => {
      setCompactionNotices((current) => dropCompactionNotice(current, scheduled));
    }));
    return () => { for (const cancel of cancels) cancel(); };
  }, [compactionNotices]);

  useEffect(() => {
    let cancelled = false;
    loadVoiceComponentStatus()
      .then((status) => { if (!cancelled) setVoiceStatus(status); })
      .catch((error) => { if (!cancelled) setVoiceStatus({ state: "unsupported", platform: "unknown", architecture: "unknown", manifestUrl: "", message: voiceErrorMessage(error) }); });
    return () => { cancelled = true; };
  }, []);

  useEffect(() => {
    if (voiceSession.kind !== "recording") {
      setVoiceElapsedSeconds(0);
      return;
    }
    const startedAt = voiceSession.startedAt;
    const timer = setInterval(() => setVoiceElapsedSeconds(Math.floor((Date.now() - startedAt) / 1000)), 500);
    return () => clearInterval(timer);
  }, [voiceSession]);

  useEffect(() => () => { voiceCaptureRef.current?.cancel(); }, []);

  useEffect(() => {
    if (settingsOpen && settingsTab === "voice") void loadVoiceCatalog();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [settingsOpen, settingsTab]);

  // Slice 3c-2: Models (CR175; was Connections) asks Pi again each time it opens, since Pi in a terminal may have changed them.
  useEffect(() => {
    if (!settingsOpen || settingsTab !== "models") return;
    setPiProvidersState((current) => (current === "ready" || current === "error" ? "idle" : current));
  }, [settingsOpen, settingsTab]);

  useEffect(() => {
    if (!turnRecoveryNotice) return;
    const scheduled = turnRecoveryNotice;
    return scheduleTransientComposerNotice(() => {
      setTurnRecoveryNotice((current) => clearScheduledNotice(current, scheduled));
    });
  }, [turnRecoveryNotice]);

  useEffect(() => {
    if (!terminalStreamWarningKey || terminalStreamWarningKey === dismissedStreamWarningKey) return;
    return scheduleTransientComposerNotice(() => setDismissedStreamWarningKey(terminalStreamWarningKey));
  }, [dismissedStreamWarningKey, terminalStreamWarningKey]);

  useEffect(() => {
    if (!runtimeBindingReady || !selectedJourney || !registryLoaded || selectedPersonaId) return;
    let cancelled = false;
    setJourneyProjections(undefined);
    setProjectionLoadStatus("loading");
    void loadJourneyProjections(selectedJourney)
      .then((bundle) => {
        if (cancelled || bundle.journeyId !== selectedJourney) return;
        setJourneyProjections(bundle);
        setProjectionLoadStatus(bundle.errors.length > 0 ? "error" : "ready");
      })
      .catch(() => {
        if (cancelled) return;
        setJourneyProjections(undefined);
        setProjectionLoadStatus("error");
      });
    return () => {
      cancelled = true;
    };
  }, [selectedJourney, registryLoaded, runtimeBindingReady]);

  /**
   * CR112: the agent rewrites the drawing during the work, so reading it once per Journey
   * selection showed a drawing that was already old. The Navigator found exactly that in the
   * evaluation bundle: a restart was the only way to see what the agent had just written.
   *
   * So the read is also keyed on the selected surface and on an explicit nonce. Selecting Canvas
   * is the Navigator saying they want to look at it, and the reload control is them asking again.
   * No watcher and no polling: disk change is noticed by gesture, as in Context's tree reload.
   */
  // CV-012.DS-001: the presented surface, so a remembered Canvas selection does not read the
  // drawing while the Canvas is not shown.
  // CV-015.DS-004: a persona's place draws its own views in these positions; a Journey's reads stay a Journey's.
  const canvasSurfaceSelected = !selectedPersonaId && presentedAltitude === "operational"
    && presentedOperationalSurface === "canvas";
  // CR394: the Journey's memory is read while its view is shown, as the Canvas is.
  const memorySurfaceSelected = !selectedPersonaId && presentedAltitude === "operational"
    && presentedOperationalSurface === "memory";
  // CR402: entering the view reads the visit before it and records this one. A first visit has none,
  // so nothing is marked; leaving and coming back marks what arrived in between.
  useEffect(() => {
    if (!memorySurfaceSelected || !selectedJourney || !preferencesLoaded) return;
    const journeyId = selectedJourney;
    setMemoryVisitBaseline({ journeyId, at: recallJourneyView(journeyViewMemoryRef.current, journeyId)?.memoryVisitedAt });
    setJourneyViewMemory((current) => rememberJourneyView(current, journeyId, { memoryVisitedAt: new Date().toISOString() }));
  }, [memorySurfaceSelected, selectedJourney, preferencesLoaded]);

  useEffect(() => {
    if (!runtimeBindingReady || !selectedJourney || !registryLoaded) return;
    let cancelled = false;
    const firstRead = journeyCanvasStatus === "idle";
    // A re-read keeps the last good drawing on screen, so the panel does not blink through
    // absence on its way back to the same content.
    if (firstRead) setJourneyCanvasStatus("loading");
    else setJourneyCanvasReloading(true);
    void readJourneyCanvas(selectedJourney)
      .then((canvas) => {
        if (cancelled) return;
        setJourneyCanvas(canvas);
        setJourneyCanvasStatus("ready");
      })
      .catch(() => {
        if (cancelled) return;
        setJourneyCanvas(undefined);
        setJourneyCanvasStatus("error");
      })
      .finally(() => {
        if (!cancelled) setJourneyCanvasReloading(false);
      });
    return () => {
      cancelled = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selectedJourney, registryLoaded, runtimeBindingReady, canvasSurfaceSelected, journeyCanvasReadNonce]);

  const artifactsSurfaceSelected = !selectedPersonaId && presentedAltitude === "operational"
    && presentedOperationalSurface === "artifacts";
  // CR401: the briefing is a view of its own; it is read when it or the Field is shown.
  const briefingSurfaceSelected = !selectedPersonaId && presentedAltitude === "operational"
    && presentedOperationalSurface === "briefing";

  useEffect(() => {
    if (!runtimeBindingReady || !selectedJourney || !registryLoaded || (!artifactsSurfaceSelected && !briefingSurfaceSelected)) return;
    const journeyId = selectedJourney;
    let cancelled = false;
    setJourneyBriefingRead({ journeyId, status: "loading", content: "" });
    void readJourneyBriefing(journeyId)
      .then((briefing) => {
        if (cancelled) return;
        setJourneyBriefingRead({ journeyId, status: "ready", content: briefing.content });
      })
      .catch((error: unknown) => {
        if (cancelled) return;
        setJourneyBriefingRead({ journeyId, status: "failed", content: "", error: error instanceof Error ? error.message : String(error) });
      });
    return () => {
      cancelled = true;
    };
  }, [selectedJourney, registryLoaded, runtimeBindingReady, artifactsSurfaceSelected, briefingSurfaceSelected, journeyBriefingReadNonce]);

  // CV-017.DS-004: read where it is needed (a Journey not started, or a conversation with nothing in it)
  // and nowhere else, so a Journey being worked in pays nothing for it.
  const levelBriefingWanted = journeyThreadState.kind === "absent"
    || (journeyThreadState.kind === "ready" && messages.length === 0);
  useEffect(() => {
    if (!runtimeBindingReady || !selectedJourney || !registryLoaded || !levelBriefingWanted || selectedPersonaId) return;
    const journeyId = selectedJourney;
    let cancelled = false;
    setLevelBriefingRead({ journeyId, status: "loading", content: "" });
    void readJourneyBriefing(journeyId)
      .then((briefing) => { if (!cancelled) setLevelBriefingRead({ journeyId, status: "ready", content: briefing.content }); })
      .catch(() => { if (!cancelled) setLevelBriefingRead({ journeyId, status: "failed", content: "" }); });
    return () => {
      cancelled = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selectedJourney, registryLoaded, runtimeBindingReady, levelBriefingWanted, conversation.id, journeyBriefingReadNonce]);

  useEffect(() => {
    if (openingPlacement && !openingLineVisible({ placement: openingPlacement, selectedJourney, draftBlank, messageCount: messages.length })) {
      setOpeningPlacement(undefined);
    }
  }, [openingPlacement, selectedJourney, draftBlank, messages.length]);

  // The memory panel reads when it is open, and again when the Journey under it changes or the
  // person asks; closed, it costs nothing.
  useEffect(() => {
    if (!runtimeBindingReady || !selectedJourney || !registryLoaded || !memorySurfaceSelected) return;
    const journeyId = selectedJourney;
    let cancelled = false;
    setJourneyMemoryRead({ journeyId, status: "loading", memories: [], truncated: false });
    void readJourneyMemories(journeyId)
      .then((read) => {
        if (cancelled) return;
        setJourneyMemoryRead({ journeyId, status: "ready", memories: read.memories, truncated: read.truncated });
      })
      .catch((error: unknown) => {
        if (cancelled) return;
        setJourneyMemoryRead({ journeyId, status: "failed", memories: [], truncated: false, error: error instanceof Error ? error.message : String(error) });
      });
    return () => {
      cancelled = true;
    };
  }, [selectedJourney, registryLoaded, runtimeBindingReady, memorySurfaceSelected, journeyMemoryReadNonce]);

  // CV-015.DS-003.US-2: the persona conversations behind the memories shown, read only (a thread read
  // provisions nothing), once each persona; a persona with no conversation simply has no way back.
  useEffect(() => {
    if (journeyMemoryRead.status !== "ready" || journeyMemoryRead.journeyId !== selectedJourney) return;
    const personaIds = [...new Set(journeyMemoryRead.memories.map((memory) => memory.persona).filter((id): id is string => Boolean(id)))];
    let cancelled = false;
    void Promise.all(personaIds.map(async (personaId): Promise<PersonaThreadConversations | undefined> => {
      const key = personaSubjectKey(personaId);
      if (!key) return undefined;
      try {
        const thread = await loadNautilusJourneyThread(key);
        return thread ? { personaId, mirrorConversationIds: thread.generations.map((generation) => generation.mirrorConversationId) } : undefined;
      } catch {
        return undefined;
      }
    })).then((threads) => {
      if (!cancelled) setMemoryPersonaThreads(threads.filter((thread): thread is PersonaThreadConversations => thread !== undefined));
    });
    return () => {
      cancelled = true;
    };
  }, [journeyMemoryRead, selectedJourney]);

  useEffect(() => {
    setJourneyCanvas(undefined);
    setJourneyCanvasStatus("idle");
  }, [selectedJourney]);

  const journeyCanvasView: JourneyCanvasViewState = journeyCanvas
    ? deriveJourneyCanvasView(journeyCanvas)
    : journeyCanvasStatus === "error"
      ? { status: "error", message: "The Journey workspace could not be read from this machine." }
      : { status: "loading" };

  useEffect(() => {
    if (!conversationLoaded || isStreaming || effectiveProviderConfig.safeTestMode) {
      return;
    }
    const providerModel = providerModelLabel(effectiveProviderConfig);
    const identity = conversation.liveIdentity;
    // The reading the inspection below is judged against: the one stored when it began.
    const judgedContextStats = conversation.authoritativeContextStats;
    const hasMatchingCache = hasConversationContextStats(
      conversation.authoritativeContextStats,
      identity,
    );
    const cachedUsageIsEstimated = conversation.authoritativeContextStats?.usage.estimated === true;
    if (hasMatchingCache) {
      // This shortcut runs before the inspection resolves, so it must not relabel a compaction
      // estimate as a measurement while it waits.
      if (piContextState !== "updating") setPiContextState(cachedUsageIsEstimated ? "estimated" : "available");
    } else if (piContextState !== "unknown_after_compaction") {
      setPiContextState("checking");
    }
    if (!identity.piSessionFile) {
      if (!hasMatchingCache) setPiContextState("session_missing");
      return;
    }

    let cancelled = false;
    void readContextStatsWithBoundedRetry(() => readJourneyPiContextStats(
      conversation.journeyId,
      identity.piSessionId,
      identity.piSessionFile as string,
      identity.generation,
      identity.harnessConversationId,
    )).then((inspection) => {
      if (cancelled) return;
      const nextState = contextStateForInspection(inspection, providerModel);
      const snapshot = inspection.snapshot;
      if (!snapshot) {
        // The compaction ended while another Conversation was on screen, so its estimate never
        // reached this one: what is stored is the size before the cut. Saying nothing is true;
        // the next turn measures.
        if (cachedReadingPredatesCompaction(judgedContextStats, inspection)) {
          setPiContextState("unknown_after_compaction");
          // Only that reading goes. An estimate a compaction left on screen while this read was in
          // flight is the reading of what remains, and the re-read its end schedules keeps it.
          setConversation((currentConversation) => (
            currentConversation.liveIdentity.piSessionId === identity.piSessionId
              && currentConversation.liveIdentity.generation === identity.generation
              && currentConversation.authoritativeContextStats === judgedContextStats
              ? { ...currentConversation, authoritativeContextStats: undefined }
              : currentConversation
          ));
          return;
        }
        if (!hasMatchingCache) setPiContextState(nextState);
        return;
      }
      setPiContextState(nextState);
      setConversation((currentConversation) => {
        if (
          currentConversation.liveIdentity.piSessionId !== identity.piSessionId
          || currentConversation.liveIdentity.generation !== identity.generation
        ) {
          return currentConversation;
        }
        return {
          ...currentConversation,
          authoritativeContextStats: {
            piSessionId: currentConversation.liveIdentity.piSessionId,
            generation: currentConversation.liveIdentity.generation,
            providerModel: snapshot.providerModel,
            capturedAt: new Date().toISOString(),
            usage: { tokens: snapshot.tokens, contextWindow: null, percent: null },
          },
        };
      });
    }).catch(() => {
      if (!cancelled && !hasMatchingCache) setPiContextState("inspection_failed");
    });

    return () => {
      cancelled = true;
    };
  }, [
    conversation.id,
    conversation.journeyId,
    conversation.liveIdentity.generation,
    conversation.liveIdentity.piSessionFile,
    conversation.liveIdentity.piSessionId,
    conversationLoaded,
    isStreaming,
    effectiveProviderConfig,
    contextRefreshEpoch,
  ]);

  // The budget belongs to the Conversation being read; a newly opened one must not inherit an
  // exhausted one and stop re-reading before it has looked even once. CR288: it belongs to each
  // turn too, because the read when a turn ends can find Pi's file still behind the answer, and
  // three turns used to spend the whole budget.
  useEffect(() => {
    setContextRefreshAttempt(0);
  }, [conversation.id, conversation.liveIdentity.generation, conversation.liveIdentity.piSessionId, isStreaming]);

  useEffect(() => {
    if (!conversationLoaded || isStreaming || effectiveProviderConfig.safeTestMode) return;
    if (!contextReadingNeedsRefresh(piContextState)) return;
    const delay = CONTEXT_REFRESH_DELAYS_MS[contextRefreshAttempt];
    if (delay === undefined) return;
    const timer = setTimeout(() => {
      setContextRefreshAttempt((attempt) => attempt + 1);
      setContextRefreshEpoch((epoch) => epoch + 1);
    }, delay);
    return () => clearTimeout(timer);
  }, [
    contextRefreshAttempt,
    conversationLoaded,
    effectiveProviderConfig,
    isStreaming,
    piContextState,
  ]);

  useEffect(() => {
    if (!composerDraftsLoaded) return;
    void composerDraftPersistence.flush().catch((error) => {
      console.warn("Could not flush Composer drafts after destination change.", error);
    });
  }, [
    composerDraftPersistence,
    composerDraftsLoaded,
    selectedJourney,
    selectedConversationSpace.kind,
    selectedConversationSpace.kind === "journey_workspace" ? undefined : selectedConversationSpace.conversationId,
  ]);

  const activeCloseWorkCount = useMemo(
    () => Object.values(journeyRuntimeState.entries).filter(isJourneyRuntimeActiveOrFinalizing).length,
    [journeyRuntimeState],
  );

  // CR085: closing the window only removes it from view, so it never needs confirmation. Drafts
  // are still flushed, because the Navigator may not bring the window back for a long time.
  const hideWindowAfterDraftFlush = useCallback(async () => {
    const appWindow = getCurrentWindow();
    try {
      await composerDraftPersistence.flush();
      await appWindow.hide();
    } catch (error) {
      console.warn("Could not hide the window after flushing Composer drafts.", error);
    }
  }, [composerDraftPersistence]);

  const quitAfterDraftFlush = useCallback(async () => {
    setCloseConfirmationBusy(true);
    setCloseConfirmationError(undefined);
    try {
      await composerDraftPersistence.flush();
      await confirmDesktopQuitRequest();
    } catch (error) {
      const message = error instanceof Error ? error.message : String(error);
      setCloseConfirmationError(`Could not quit Nautilus: ${message}`);
      setCloseConfirmationBusy(false);
      console.warn("Could not quit the app after flushing Composer drafts.", error);
    }
  }, [composerDraftPersistence]);

  // CR085: after a close the window is hidden, so a quit confirmation would be invisible.
  const revealWindowForQuitConfirmation = useCallback(async () => {
    const appWindow = getCurrentWindow();
    try {
      await appWindow.show();
      await appWindow.unminimize();
      await appWindow.setFocus();
    } catch (error) {
      console.warn("Could not reveal the window for the quit confirmation.", error);
    }
  }, []);

  // CR085: quitting is the only path that ends local agent work, so it is the only path that asks.
  // File → Exit and, on Windows, closing the window both arrive here.
  const handleNavigatorQuitRequest = useCallback(() => {
    if (hasActiveOrFinalizingJourneyRuntime(journeyRuntimeStateRef.current)) {
      void revealWindowForQuitConfirmation();
      setCloseConfirmationError(undefined);
      setCloseConfirmationOpen(true);
      return;
    }
    void quitAfterDraftFlush();
  }, [quitAfterDraftFlush, revealWindowForQuitConfirmation]);
  navigatorQuitRequestRef.current = handleNavigatorQuitRequest;

  useEffect(() => {
    void loadDesktopCloseQuitsApp().then((quits) => {
      closeQuitsAppRef.current = quits;
      setCloseQuitsApp(quits);
    }).catch((error) => {
      console.warn("Could not read whether closing the window quits; it keeps hiding it.", error);
    });
  }, []);

  const dismissQuitConfirmation = useCallback(() => {
    setCloseConfirmationOpen(false);
    void cancelDesktopQuitRequest().catch((error) => {
      console.warn("Could not withdraw the quit request.", error);
    });
  }, []);

  useEffect(() => {
    const appWindow = getCurrentWindow();
    let unlisten: (() => void) | undefined;
    void appWindow.onCloseRequested((event) => {
      event.preventDefault();
      if (closeQuitsAppRef.current) {
        navigatorQuitRequestRef.current();
        return;
      }
      void hideWindowAfterDraftFlush();
    }).then((stopListening) => {
      unlisten = stopListening;
    }).catch((error) => {
      console.warn("Could not install the Composer draft close boundary.", error);
    });
    return () => {
      unlisten?.();
      composerDraftPersistence.dispose();
    };
  }, [hideWindowAfterDraftFlush, composerDraftPersistence]);

  useEffect(() => {
    let unlisten: (() => void) | undefined;
    void listenForDesktopQuitRequest(() => navigatorQuitRequestRef.current()).then((stopListening) => {
      unlisten = stopListening;
    }).catch((error) => {
      console.warn("Could not install the quit confirmation boundary.", error);
    });
    return () => {
      unlisten?.();
    };
  }, []);

  useEffect(() => {
    if (!registryLoaded || !preferencesLoaded) {
      return;
    }

    void saveJourneyPreferences({
      ...journeyPreferences,
      journeyListOrder,
      sidebarCompact,
      lastWorkedAtByJourneyId,
      applicationTheme,
      journeyAppearanceById,
      voiceLanguage,
      voiceInputDeviceId,
      expandedConversationJourneyIds: [...expandedConversationJourneyIds],
      hiddenConversationIdsByJourneyId: hiddenConversations,
      lastConversationSelectionByJourneyId: lastConversationSelection,
      journeyViewById: journeyViewMemory,
      hideMirrorHistory,
      turnCompletionSound,
      turnCompletionToneId,
      ...(normalizeDisplayName(userDisplayName) ? { userDisplayName: normalizeDisplayName(userDisplayName) } : {}),
      chambers,
      collapsedJourneyIds: [...collapsedJourneyIds],
      hideInactiveJourneys,
      workedConversations: [...workedConversations],
      ...(Object.keys(turnPhrases).length > 0 ? { turnPhrases } : {}),
      journeyLanguageById,
      ...(newJourneyLanguage ? { newJourneyLanguage } : {}),
    });
  }, [journeyPreferences, journeyListOrder, sidebarCompact, lastWorkedAtByJourneyId, applicationTheme, journeyAppearanceById, journeyLanguageById, newJourneyLanguage, voiceLanguage, voiceInputDeviceId, expandedConversationJourneyIds, hiddenConversations, lastConversationSelection, journeyViewMemory, hideMirrorHistory, turnCompletionSound, turnCompletionToneId, userDisplayName, chambers, collapsedJourneyIds, hideInactiveJourneys, workedConversations, turnPhrases, registryLoaded, preferencesLoaded]);

  // RS034 CR404: the tree read again when a turn ends, so a Journey the agent made with the `mirror`
  // command reaches the list without Reload Journey tree, and the personas with it. Each run of this
  // effect sees the last one's.
  const runningJourneyIdsRef = useRef<readonly string[]>([]);
  useEffect(() => {
    const before = runningJourneyIdsRef.current;
    runningJourneyIdsRef.current = runningJourneys.runningJourneyIds;
    if (!journeyTurnsEnded(before, runningJourneys.runningJourneyIds)) return;
    if (registryLoaded) void reloadJourneyTreeQuietly();
    void reloadPersonaListQuietly();
  }, [runningJourneys]);

  /**
   * CR202: the folder the selected Journey's next turn would run in. Re-read when the Journey
   * changes, when the registry does (a Journey edit or Reload Journey tree) and when a turn ends,
   * because a turn is what makes the folder matter and CR197's refresh may have corrected it. A
   * Journey selected while its turn runs is read at once when the folder kept is another's.
   */
  useEffect(() => {
    if (!shouldReadJourneyWorkspace({ journeyId: selectedJourney, streaming: isStreaming, readFor: journeyWorkspaceReadingRef.current?.journeyId })) return;
    let cancelled = false;
    previewJourneyWorkspace(selectedJourney)
      .then((preview) => { if (!cancelled) setJourneyWorkspaceReading({ journeyId: selectedJourney, preview }); })
      .catch(() => { if (!cancelled) setJourneyWorkspaceReading(undefined); });
    return () => { cancelled = true; };
  }, [isStreaming, journeyRegistry, selectedJourney]);

  useEffect(() => {
    let cancelled = false;
    homeDir()
      .then((directory) => { if (!cancelled && typeof directory === "string" && directory.trim()) setHomeDirectory(directory); })
      .catch(() => undefined);
    return () => { cancelled = true; };
  }, []);

  // CR133: disclosures restored from the preference file load their catalogs one after
  // another. Reopening with many groups expanded must not start many catalog subprocesses
  // at once; each group renders its own honest loading state until its turn arrives.
  const restoredConversationCatalogsRef = useRef(false);
  useEffect(() => {
    if (!registryLoaded || !preferencesLoaded || restoredConversationCatalogsRef.current) return;
    if (expandedConversationJourneyIds.size === 0) return;
    restoredConversationCatalogsRef.current = true;
    const restored = [...expandedConversationJourneyIds];
    void (async () => {
      for (const journeyId of restored) {
        if (!expandedConversationJourneyIdsRef.current.has(journeyId)) continue;
        await expandJourneyConversations(journeyId);
      }
    })();
  }, [registryLoaded, preferencesLoaded, expandedConversationJourneyIds]);

  // CR137: remember where the Navigator is, per Journey. Derived from the *resolved* selection, so
  // it records where they actually are rather than a coordinate belonging to another Journey, and
  // selecting a Journey workspace deletes the key rather than storing a third spelling of it.
  useEffect(() => {
    if (!registryLoaded || !preferencesLoaded) return;
    setLastConversationSelection((current) => rememberConversationSelection(current, selectedConversationSpace));
  }, [selectedConversationSpace, registryLoaded, preferencesLoaded]);

  // CR137: put the Navigator back inside the Journey they left, exactly once per launch.
  //
  // The catalog has to be loaded *before* the selection is dispatched, and that ordering is
  // load-bearing rather than tidy. `selectedConversationEntry` is derived from the catalog, and the
  // conversation-load effect falls back to the Journey's root thread when that entry is missing — so
  // dispatching against an empty catalog would show the Journey's transcript beneath a conversation
  // selection, which is the two-surfaces-disagree defect this CR exists to remove.
  //
  // `expandJourneyConversations` is reused because it already resolves a cold catalog, the same
  // reason CR134's route calls it — but in `disclose: false` mode. It originally ran in disclosing
  // mode, and the field proved that reopened and persisted a group the Navigator had deliberately
  // collapsed, which is CR133's "reload preserves expansion choices" failing. Restoring where
  // someone was must not cost them a choice they made about what they wanted to see.
  const restoredConversationSelectionRef = useRef(false);
  useEffect(() => {
    if (!registryLoaded || !preferencesLoaded || restoredConversationSelectionRef.current) return;
    const journeyId = selectedJourney;
    if (!journeyId) return;
    restoredConversationSelectionRef.current = true;
    const memory = lastConversationSelection;
    if (!memory[journeyId]) return;
    void (async () => {
      const loaded = journeyCatalogState(conversationCatalogs, journeyId);
      const entries = loaded.status === "ready"
        ? loaded.entries
        : await expandJourneyConversations(journeyId, { disclose: false });
      if (selectedJourneyRef.current !== journeyId) return;
      // The Navigator navigating during startup outranks anything stored. Only a selection still
      // sitting where startup left it may be replaced.
      if (conversationSelectionRef.current.kind !== "journey_workspace") return;
      const resolved = resolveRestoredConversationSelection({
        memory,
        journeyId,
        entries,
        hidden: hiddenConversations,
      });
      // Every refusal lands on the Journey workspace, which is already where the reducer starts,
      // so a degrade is the absence of a dispatch rather than a correction after one.
      if (!resolved.restored) return;
      dispatchConversationSelection(resolved.selection.kind === "desktop_conversation"
        ? { type: "select_desktop", journeyId, conversationId: resolved.selection.conversationId }
        : { type: "select_mirror", journeyId, conversationId: resolved.selection.conversationId });
    })();
  }, [registryLoaded, preferencesLoaded, selectedJourney, lastConversationSelection, conversationCatalogs, hiddenConversations]);

  // CR134: resolve the root thread only for Journeys the registry reports busy, reusing CR133's
  // read-only thread read. An unresolved root leaves the locus `unknown`, which still shows that
  // work is running — it only withholds the claim about which workspace owns it.
  useEffect(() => {
    const pending = journeyIdsNeedingRootThread(piInvocationOccupancy, journeyRootThreadIds);
    if (pending.length === 0) return;
    let cancelled = false;
    void (async () => {
      for (const journeyId of pending) {
        const fromCatalog = journeyCatalogState(conversationCatalogs, journeyId).rootThreadId;
        if (fromCatalog) {
          if (!cancelled) setJourneyRootThreadIds((current) => ({ ...current, [journeyId]: fromCatalog }));
          continue;
        }
        try {
          const thread = await loadNautilusJourneyThread(journeyId);
          if (!cancelled && thread) {
            setJourneyRootThreadIds((current) => ({ ...current, [journeyId]: thread.threadId }));
          }
        } catch {
          // Leaving it unresolved is the correct outcome: the work still shows, unattributed.
        }
      }
    })();
    return () => { cancelled = true; };
  }, [piInvocationOccupancy, conversationCatalogs, journeyRootThreadIds]);

  useEffect(() => {
    const interval = window.setInterval(() => setRelativeTimeNow(Date.now()), 60_000);
    return () => window.clearInterval(interval);
  }, []);

  // CR142: the one place the renderer can ask the journal about a turn it believes is live.
  //
  // Every other path that would notice is downstream of the `done` event — `reconcilePiInvocationOccupancy`
  // runs on mount, in the rehydrate handler on `done`, and inside the send and settlement paths —
  // so when that event is lost the renderer's view freezes and nothing looks again. This is the
  // only trigger that is not downstream of it.
  //
  // Gated on `isStreaming` or the composer's finishing, which is what keeps CR115's idle
  // post-terminal loop closed: an idle Journey has neither, so this interval never starts there.
  // CR161 added the finishing half — a surface reading *Finishing* proves `isStreaming` is false,
  // so the streaming gate alone was closed in exactly the state the field reports. It also reads
  // only, and never touches occupancy, which is what CR115 found was causing the flicker.
  useEffect(() => {
    if ((!isStreaming && !composerFinishingActive) || journeyThreadState.kind !== "ready") return;
    const ownerJourneyId = selectedJourney;
    let cancelled = false;
    const thread = journeyThreadState;
    const poll = () => {
      void loadTurnJournal(ownerJourneyId)
        .then(async (journal) => {
          if (cancelled || selectedJourneyRef.current !== ownerJourneyId) return;
          setJourneyTurnJournalRecords(journal.records);
          // CR160: the session leaf is read only while the journal still says the newest turn on
          // this thread is running — a settled journal and an idle Journey never pay for it. It is
          // the one durable fact that tells a frozen `running` from a long turn, and it is read from
          // the file's tail rather than by projecting the branch.
          const newest = newestJournalRecordForThread(journal.records, thread.thread.threadId);
          const leaf = newest && (newest.phase === "admitted" || newest.phase === "running") && thread.activeGeneration.piSessionFile
            ? await inspectPiSessionLeaf(
              ownerJourneyId,
              thread.thread.threadId,
              thread.activeGeneration.generation,
              thread.activeGeneration.piSessionId,
              thread.activeGeneration.piSessionFile,
            ).catch(() => undefined)
            : undefined;
          if (cancelled || selectedJourneyRef.current !== ownerJourneyId) return;
          setStrandedPiLeaf(leaf ?? undefined);
          setStrandedTurnTick(Date.now());
        })
        .catch(() => {
          // A journal that cannot be read says nothing about the turn. Staying quiet is correct:
          // the alternative is a notice derived from a failed read.
        });
    };
    const interval = window.setInterval(poll, STRANDED_TURN_POLL_MS);
    return () => {
      cancelled = true;
      window.clearInterval(interval);
    };
  }, [isStreaming, composerFinishingActive, journeyThreadState, selectedJourney]);


  useEffect(() => {
    if (!conversationLoaded || journeyThreadState.kind !== "ready" || runtimeBusy) return;
    void saveDedicatedJourneyConversation(conversation).catch((error) => {
      console.warn("Could not persist dedicated Journey projection.", error);
    });
  }, [conversation, conversationLoaded, runtimeBusy, journeyThreadState.kind]);

  useEffect(() => {
    if (!conversationLoaded || conversation.certifiedMirrorMode !== undefined) {
      return;
    }
    const transition = deriveLatestCertifiedModeTransition(
      conversation.messages,
      conversation.importedActivity?.events,
    );
    if (!transition) {
      return;
    }
    setConversation((currentConversation) => ({
      ...currentConversation,
      certifiedMirrorMode: {
        mode: transition.kind === "activate" ? transition.mode : null,
        certifiedAt: new Date().toISOString(),
        sourceId: "persisted-certified-surface",
      },
    }));
  }, [
    conversation.certifiedMirrorMode,
    conversation.id,
    conversation.importedActivity?.events,
    conversation.messages,
    conversationLoaded,
  ]);

  useEffect(() => {
    if (!conversationLoaded || journeyThreadState.kind !== "ready") return;
    let cancelled = false;
    void listMirrorAppendOutbox(conversation.journeyId).then((items) => {
      if (cancelled) return;
      setMirrorOutboxItems(items);
      void (async () => {
        if (!selectedRuntimeBusy && piInvocationOccupancy.status === "known") {
          await recoverPostTerminalPersistence(conversation.journeyId);
        }
      })();
    }).catch((error) => {
      if (cancelled) return;
      recordSyncAttempt(conversation.journeyId, {
        kind: "failed",
        at: new Date().toISOString(),
        reason: error instanceof Error ? error.message : String(error),
        evidenceUnavailable: true,
      });
    });
    return () => { cancelled = true; };
  }, [conversation.journeyId, conversationLoaded, journeyThreadState.kind, piInvocationOccupancy.status, selectedRuntimeBusy]);

  // A single failure ages into attention only after the bounded window; re-evaluate then.
  useEffect(() => {
    if (syncAttention.attention || !syncAttention.reevaluateAt) return;
    const delay = Math.max(0, Date.parse(syncAttention.reevaluateAt) - Date.now());
    const timer = window.setTimeout(() => setSyncAttentionClock(Date.now()), delay + 1);
    return () => window.clearTimeout(timer);
  }, [syncAttention]);

  useEffect(() => {
    checkedMirrorTurnRef.current.clear();
    setMirrorOutboxItems([]);
    setJourneyTurnJournalRecords([]);
    setConversationAwayFromEnd(false);
  }, [selectedJourney]);

  useEffect(() => turnFinalizationCoordinator.subscribe((event) => {
    if (event.type === "settlement_recovered") {
      // CR129: the same ledger and the same shape as an inline settlement, so a reader can tell
      // *failed* from *failed and repaired* without cross-referencing four artifacts. The append
      // reports rather than throws, exactly as the inline path's does, and the coordinator has
      // already finished the repair by the time this runs.
      void appendSettlementTiming(event.record, (reason) => {
        console.warn(
          `recovered settlement timing not recorded for ${event.record.journeyId}`
          + ` (${event.record.recovery?.route}): ${reason}`,
        );
      });
      return;
    }
    if (event.type === "durable_evidence_changed") {
      if (selectedJourneyRef.current !== event.journeyId) return;
      void listMirrorAppendOutbox(event.journeyId).then((items) => {
        if (selectedJourneyRef.current === event.journeyId) setMirrorOutboxItems(items);
      }).catch(() => {});
      void refreshTurnJournalEvidence(event.journeyId);
      return;
    }
    const authority = event.authority;
    // CR138: the settlement event carries the thread, so the entry is addressed by workspace.
    const entryIdentity = journeyRuntimeStateRef.current
      .entries[runtimeWorkspaceKey(workspaceOfAuthority(authority))]?.identity;
    if (entryIdentity?.kind === "live"
      && entryIdentity.authority.runId === authority.runId
      && entryIdentity.authority.generation === authority.generation) {
      dispatchJourneyRuntime({
        type: "conversation_snapshot",
        identity: entryIdentity,
        conversation: event.projection,
      });
    }
    if (selectedJourneyRef.current !== authority.journeyId) return;

    const current = conversationRef.current;
    if (current.id !== authority.threadId
      || current.liveIdentity.generation !== authority.generation) return;
    const currentTurnId = lastItem(current.reconciliation.turns)?.turnId;
    const next = !currentTurnId
      || event.projection.reconciliation.turns.some((turn) => turn.turnId === currentTurnId)
      ? event.projection
      : upgradeMirrorCommitments(current, event.projection);
    if (next === current) return;
    conversationRef.current = next;
    setConversation(next);
  }), []);

  // Measured at the call site because only the DOM knows these numbers; every decision made from
  // them lives in `conversationScrollAnchor.ts`.
  function measureChatAnchors(chatStream: HTMLElement): ConversationAnchorMeasurement[] {
    const viewportTop = chatStream.getBoundingClientRect().top;
    return [...chatStream.querySelectorAll<HTMLElement>("[data-conversation-message-id]")].flatMap((element) => {
      const messageId = element.dataset.conversationMessageId;
      if (!messageId) return [];
      const rect = element.getBoundingClientRect();
      return [{ messageId, top: rect.top - viewportTop, bottom: rect.bottom - viewportTop }];
    });
  }

  // CR125: WKWebView implements no scroll anchoring, so when the previous turn collapses into its
  // summary at the instant a turn settles, the content under the reader travels upward while
  // `scrollTop` stays put. This puts their place back, before paint — in a plain effect the reader
  // would see the displacement and then see it undone, which is the flicker CR024 removed.
  //
  // It declines three readers: one following the end, who belongs to the effect below; one watching
  // a live turn, which grows *below* them, so there is nothing to correct and nothing is measured on
  // the streaming path; and one whose anchored message is gone, where a guess is worse than staying.
  useLayoutEffect(() => {
    const chatStream = chatStreamRef.current;
    if (!chatStream || chatAutoFollowRef.current || isStreaming) return;
    const measurements = measureChatAnchors(chatStream);
    const anchor = chatAnchorRef.current;
    const correction = anchor ? conversationScrollAnchorCorrection(anchor, measurements) : undefined;
    if (correction !== undefined) {
      chatStream.scrollTop += correction;
      // The anchor is back at the offset it records, so it still describes the reader and needs no
      // second measuring pass.
      return;
    }
    if (!anchor || !measurements.some((measurement) => measurement.messageId === anchor.messageId)) {
      chatAnchorRef.current = selectConversationScrollAnchor(measurements);
    }
  }, [messages, isStreaming]);

  // CR376: whatever changes size while the view follows the end keeps the end in view, through the one
  // writer, which moves the view on the next frame and never from inside an observer.
  useEffect(() => {
    if (!chatStreamElement) return;
    const follower = createConversationEndFollower(chatStreamElement, () => chatAutoFollowRef.current, {
      ResizeObserver: globalThis.ResizeObserver,
      MutationObserver: globalThis.MutationObserver,
      trace: chatScrollTrace,
    });
    chatEndFollowerRef.current = follower;
    return () => {
      follower.stop();
      if (chatEndFollowerRef.current === follower) chatEndFollowerRef.current = undefined;
    };
  }, [chatStreamElement, chatScrollTrace]);

  // A new message, a turn that starts or settles, a Journey arrived at: the end at once, while the view
  // follows it. A settling turn is not animated, since its actions fold under the scroll (CR376).
  useEffect(() => {
    chatAutoFollowRef.current = nextConversationAutoFollow(
      chatAutoFollowRef.current,
      { type: "content_updated" },
    );
    if (chatAutoFollowRef.current) chatEndFollowerRef.current?.follow();
  }, [messages, isStreaming, runtimeProjection]);

  useEffect(() => {
    let disposed = false;
    let unlisten: (() => void) | undefined;
    void listenForFileAttachments({
      onActiveChange: (active) => {
        if (!disposed) setFileDropActive(active && journeyThreadState.kind === "ready" && !runtimeBusy && !isJourneyReloading);
      },
      onDrop: (paths) => {
        if (!disposed) void attachDroppedFiles(paths);
      },
    }).then((dispose) => {
      if (disposed) dispose();
      else unlisten = dispose;
    }).catch(() => undefined);
    return () => {
      disposed = true;
      unlisten?.();
    };
  }, [journeyThreadState.kind, runtimeBusy, isJourneyReloading]);

  // How many chapters the Pi session itself says have closed; the manifest must agree.
  const closedChapterCount = piClosedChapterCount;

  // CR080: the manifest is a view over the Pi session, so it is read for the selected
  // generation and re-read after a compaction closed a chapter.
  useEffect(() => {
    if (journeyThreadState.kind !== "ready") {
      setConversationSegmentManifest(undefined);
      return;
    }
    const authority = {
      journeyId: selectedJourney,
      threadId: journeyThreadState.thread.threadId,
      generation: journeyThreadState.activeGeneration.generation,
      sessionId: journeyThreadState.activeGeneration.piSessionId,
    };
    const sessionFile = journeyThreadState.activeGeneration.piSessionFile;
    let cancelled = false;
    void (async () => {
      // CR127: the display path already treated both an absent and an unreadable manifest as
      // "no chapters to show", through the catch below. It still does; the difference is that
      // settlement no longer disagrees with it.
      const loaded = await loadConversationSegments(authority).catch(() => undefined);
      const published = loaded?.kind === "manifest" ? loaded.manifest : undefined;
      if (cancelled) return;
      // A manifest that missed a compaction, or that predates chapter evidence, would hide
      // or fail to name chapters. Segments are presentation only (CR046), so rewriting the
      // projection from Pi is safe and it is the only way an already-compacted Conversation
      // gets its index. Attempted once per authority and chapter count, so a session whose
      // compactions carry no summary is not rewritten on every visit.
      const repairKey = `${authority.journeyId}:${authority.threadId}:${authority.generation}:${closedChapterCount}`;
      if (!needsChapterEvidenceRefresh(published, closedChapterCount)
        || !sessionFile || isStreaming
        || chapterEvidenceRepairRef.current === repairKey) {
        setConversationSegmentManifest(published);
        return;
      }
      chapterEvidenceRepairRef.current = repairKey;
      const refreshed = await refreshConversationSegments({ ...authority, sessionFile }).catch(() => undefined);
      if (!cancelled) setConversationSegmentManifest(refreshed ?? published);
    })();
    return () => { cancelled = true; };
  }, [
    journeyThreadState.kind,
    selectedJourney,
    conversationLoaded,
    contextRefreshEpoch,
    closedChapterCount,
    isStreaming,
  ]);

  const conversationChapters = useMemo(() => (
    conversationSegmentManifest
      ? projectConversationChapters(conversationSegmentManifest, {
        openingMessageIds: chapterOpeningMessageIds({
          messages,
          ...(presentedConversation.chapterDividers ? { chapterDividers: presentedConversation.chapterDividers } : {}),
        }),
      })
      : []
  ), [conversationSegmentManifest, messages, presentedConversation.chapterDividers]);

  function addPendingFiles(response: FileAttachmentResponse, ownerJourneyId: string) {
    if (selectedJourneyRef.current !== ownerJourneyId) return;
    setFileAttachmentMaxFiles(response.maxFiles);
    setPendingFileAttachments((current) => {
      try {
        const combined = addFileAttachments(current, response.attachments, ownerJourneyId, response.maxFiles);
        setFileAttachmentError(undefined);
        return combined;
      } catch (error) {
        setFileAttachmentError(error instanceof Error ? error.message : String(error));
        return current;
      }
    });
  }

  async function chooseFiles() {
    if (fileAttachmentBusy || selectedRuntimeBusy || isJourneyReloading) return;
    const ownerJourneyId = selectedJourneyRef.current;
    setFileAttachmentBusy(true);
    setFileAttachmentError(undefined);
    try {
      addPendingFiles(await chooseFileAttachments(ownerJourneyId), ownerJourneyId);
    } catch (error) {
      if (selectedJourneyRef.current === ownerJourneyId) setFileAttachmentError(error instanceof Error ? error.message : String(error));
    } finally {
      if (selectedJourneyRef.current === ownerJourneyId) setFileAttachmentBusy(false);
    }
  }

  function updateComposerDrafts(
    update: (current: ComposerDraftMap) => ComposerDraftMap,
    flush = false,
  ) {
    const next = update(composerDraftsRef.current);
    composerDraftsRef.current = next;
    // CR113: the draft map is read through its ref, never rendered, so a keystroke does not need
    // root state. Durability still comes from the coalesced write below.
    composerDraftPersistence.schedule({ drafts: next, queued: queuedItemsForStorage(compactionQueuesRef.current), queuedPersonas: queuedPersonasForStorage(compactionQueuesRef.current) });
    if (flush) {
      void composerDraftPersistence.flush().catch((error) => {
        console.warn("Could not flush Composer drafts.", error);
      });
    }
  }

  function flushComposerDrafts() {
    void composerDraftPersistence.flush().catch((error) => {
      console.warn("Could not flush Composer drafts.", error);
    });
  }

  // CR259: the queue holds words that already left the Composer, so it is written at once.
  function updateCompactionQueues(update: (current: CompactionQueueMap) => CompactionQueueMap) {
    const next = update(compactionQueuesRef.current);
    if (next === compactionQueuesRef.current) return;
    compactionQueuesRef.current = next;
    setCompactionQueues(next);
    composerDraftPersistence.schedule({ drafts: composerDraftsRef.current, queued: queuedItemsForStorage(next), queuedPersonas: queuedPersonasForStorage(next) });
    flushComposerDrafts();
  }

  function enqueueComposerDraft(): boolean {
    // CV-015.DS-007 (D5): the message waits with the persona its @ names, else the one fixed for its conversation.
    // RS045 CR422: in a persona's conversation only its @ counts.
    const key = currentComposerDraftKey();
    const heldPersona = personaOfSubject(selectedJourneyRef.current);
    const mentioned = turnMention(draftRef.current, mentionablePersonas(personaListReading.personas, heldPersona));
    const persona = heldPersona ? mentioned : mentioned ?? personaChoicesRef.current[key];
    const result = enqueueMessage(compactionQueuesRef.current, key, draftRef.current, persona);
    if (result.refused) {
      const refused = result.refused;
      setUnsentDraftNotices((current) => recordUnsentDraft(current, selectedJourneyRef.current, refused));
      return false;
    }
    updateCompactionQueues(() => result.queues);
    setJourneyComposerDraft(selectedJourneyRef.current, "", true);
    return true;
  }

  function releaseCompactionQueue(key: string) {
    const queue = compactionQueuesRef.current[key];
    if (!queue || queue.state === "sending") return;
    updateCompactionQueues((current) => markQueueSending(current, key));
    void generatePacket("live", { key, content: queueContent(queue) });
  }

  /**
   * CR259: Enter and Send. While a compaction runs the message waits for it; beside a held queue
   * it joins the queue and both go, in the order they were written.
   */
  function submitComposerMessage() {
    if (queueTakesDraft) {
      enqueueComposerDraft();
      return;
    }
    if (selectedQueue?.state === "held" && selectedQueueKey) {
      if (!queueCanLeave) return;
      if (draftRef.current.trim() && !enqueueComposerDraft()) return;
      releaseCompactionQueue(selectedQueueKey);
      return;
    }
    sendOrAskForIntent();
  }

  /**
   * CR433: with the intent chosen when sending, a send opens the list when there are two intents or
   * more, goes straight with the only one, and goes as it always did with none. A queued message and
   * a correction to a running turn never reach this.
   */
  function sendOrAskForIntent() {
    const route = sendIntentRoute({
      form: intentChoiceForm,
      steering: false,
      queued: false,
      empty: !draftRef.current.trim() && pendingFileAttachments.length === 0,
    }, modelIntents, piModelCatalog);
    if (route.kind === "ask") {
      setModelIntentMenuOpen(false);
      // A second press on the send button closes the list it opened.
      setSendIntentListOpen((open) => !open);
    } else if (route.kind === "straight") {
      void generatePacket("live", undefined, { intent: route.intent, binding: route.binding });
    } else {
      void generatePacket("live");
    }
  }

  // CR433: the choice runs this message only. Nothing is written, so it is not the next one's default.
  function sendWithIntent(choice: TurnIntent) {
    setSendIntentListOpen(false);
    composerInputRef.current?.focus();
    void generatePacket("live", undefined, choice);
  }

  // CR433: Esc or a click outside sends nothing; the message stays and the focus returns to it.
  function closeSendIntentList() {
    setSendIntentListOpen(false);
    composerInputRef.current?.focus();
  }

  /** CR433: what the last turn of a conversation ran with; after a restart, only the model it measured. */
  function lastTurnIntentOf(current: typeof conversation): LastTurnIntent | undefined {
    return lastTurnIntents[current.id]
      ?? (current.authoritativeContextStats ? { providerModel: current.authoritativeContextStats.providerModel } : undefined);
  }

  function returnQueueToComposer() {
    if (!selectedQueueKey || !selectedQueue || selectedQueue.state === "sending") return;
    const typed = draftRef.current;
    const waiting = queueContent(selectedQueue);
    setJourneyComposerDraft(selectedJourney, typed.trim() ? `${waiting}\n\n${typed}` : waiting, true);
    updateCompactionQueues((current) => removeQueue(current, selectedQueueKey));
  }

  function updatePersonaChoices(next: PersonaChoices) {
    personaChoicesRef.current = next;
    setPersonaChoices(next);
    void savePersonaChoices(next).catch((error) => console.warn("Could not keep who answers in this conversation.", error));
  }

  /** CV-015.DS-007.US-1: the button's choice, for the conversation on screen; null gives it back to Mirror. */
  function choosePersonaHere(personaId: string | null) {
    const key = currentComposerDraftKey();
    updatePersonaChoices(choosePersona(personaChoicesRef.current, key, personaId));
    setGonePersonaChoices((current) => {
      if (!(key in current)) return current;
      const { [key]: _told, ...rest } = current;
      return rest;
    });
  }

  function personaChoiceName(personaId: string): string {
    return personaListReading.personas.find((entry) => entry.id === personaId)?.name ?? personaDisplayName(personaId, personaNames);
  }

  function currentComposerDraftKey(): string {
    const childEntry = selectedConversationEntry?.kind === "desktop_conversation" ? selectedConversationEntry : undefined;
    return conversationDraftKey(selectedJourneyRef.current, childEntry?.conversationId);
  }

  function currentComposerDestinationLabel(): string {
    const journeyName = findJourneyById(journeyRegistry, selectedJourneyRef.current)?.name ?? selectedJourneyRef.current;
    return selectedConversationEntry?.kind === "desktop_conversation" ? `${journeyName} · ${selectedConversationEntry.title}` : journeyName;
  }

  /**
   * Read-only manifest lookup so the Navigator can weigh model size, speed and
   * accuracy. Triggered only by opening the install dialog or Settings -> Voice.
   */
  async function loadVoiceCatalog() {
    if (voiceCatalog || voiceCatalogLoading) return;
    setVoiceCatalogLoading(true);
    try {
      const catalog = await loadVoiceComponentCatalog();
      setVoiceCatalog(catalog);
      setVoiceModelId((current) => current ?? voiceStatus?.modelId ?? catalog.defaultModel);
    } catch (error) {
      setVoiceError(voiceErrorMessage(error));
    } finally {
      setVoiceCatalogLoading(false);
    }
  }

  async function installVoice() {
    if (voiceInstalling || voiceSession.kind !== "idle") return;
    setVoiceInstalling(true);
    setVoiceError(undefined);
    setVoiceInstallProgress(undefined);
    try {
      setVoiceStatus(await installVoiceComponent(setVoiceInstallProgress, voiceModelId));
    } catch (error) {
      setVoiceError(voiceErrorMessage(error));
    } finally {
      setVoiceInstalling(false);
    }
  }

  async function removeVoice() {
    if (voiceInstalling || voiceRemoving || voiceSession.kind !== "idle") return;
    setVoiceRemoving(true);
    setVoiceError(undefined);
    try {
      setVoiceStatus(await removeVoiceComponent());
    } catch (error) {
      setVoiceError(voiceErrorMessage(error));
    } finally {
      setVoiceRemoving(false);
    }
  }

  async function startVoiceRecording() {
    if (voiceSession.kind !== "idle" || voiceStatus?.state !== "ready") return;
    const draftKey = currentComposerDraftKey();
    // Destination and language are both fixed at recording start, so changing
    // either mid-recording cannot retarget or relabel the in-flight transcript.
    voiceOriginRef.current = { draftKey, label: currentComposerDestinationLabel(), language: voiceLanguage };
    setVoiceError(undefined);
    setVoiceSession({ kind: "requesting_permission", draftKey });
    try {
      const capture = await startVoiceCapture({
        inputDeviceId: voiceInputDeviceId,
        onLimitReached: () => { void stopVoiceRecording(); },
      });
      voiceCaptureRef.current = capture;
      setVoiceMicrophone(capture.microphone);
      setVoiceSession({ kind: "recording", draftKey, startedAt: Date.now() });
    } catch (error) {
      voiceCaptureRef.current = undefined;
      setVoiceSession(idleVoiceSession);
      setVoiceError(voiceErrorMessage(error));
    }
  }

  async function stopVoiceRecording() {
    const capture = voiceCaptureRef.current;
    const origin = voiceOriginRef.current;
    if (!capture || !origin) return;
    voiceCaptureRef.current = undefined;
    setVoiceSession({ kind: "transcribing", draftKey: origin.draftKey });
    try {
      const recording = await capture.stop();
      const transcript = await transcribeVoiceWav(await recordingToPcm16Wav(recording), origin.language);
      if (voiceOriginRef.current !== origin) return; // cancelled while transcribing
      if (!transcript.text.trim()) {
        setVoiceError(voiceErrorMessage("voice_recording_empty"));
        return;
      }
      let merged = "";
      updateComposerDrafts((current) => {
        merged = appendTranscriptToDraft(current[origin.draftKey] ?? "", transcript.text);
        return updateComposerDraft(current, origin.draftKey, merged);
      }, true);
      const visibleDraftKey = currentComposerDraftKey();
      if (visibleDraftKey === origin.draftKey) setVisibleComposerDraft(merged);
      setVoiceNotice(transcriptDestinationNotice(origin.draftKey, visibleDraftKey, origin.label));
    } catch (error) {
      if (voiceOriginRef.current === origin) setVoiceError(voiceErrorMessage(error));
      // Settings read the status once, when the app opened: a program that cannot start is only
      // known now, so read it again and let Settings offer the removal.
      if (voiceErrorCode(error) === "voice_component_cannot_start") {
        loadVoiceComponentStatus().then(setVoiceStatus).catch(() => undefined);
      }
    } finally {
      if (voiceOriginRef.current === origin) {
        voiceOriginRef.current = undefined;
        setVoiceSession(idleVoiceSession);
      }
    }
  }

  function cancelVoiceRecording() {
    voiceCaptureRef.current?.cancel();
    voiceCaptureRef.current = undefined;
    voiceOriginRef.current = undefined;
    setVoiceSession(idleVoiceSession);
  }

  function handleVoiceIntent(intent: VoiceControlIntent) {
    if (intent === "install") {
      setVoiceInstallDialogOpen(true);
      void loadVoiceCatalog();
    }
    else if (intent === "record") void startVoiceRecording();
    else if (intent === "stop") void stopVoiceRecording();
    else if (intent === "explain") {
      setVoiceError(voiceStatus?.message ?? voiceErrorMessage("voice_component_damaged"));
      setSettingsTab("voice");
      setSettingsOpen(true);
    }
  }

  /**
   * CR113: the current visible text, pushed into the Composer input. Used for restore, destination
   * change, voice transcription, Canvas prefill and clearing after a send — never for a keystroke,
   * which the input already shows without asking this component to render.
   */
  function setVisibleComposerDraft(text: string) {
    draftRef.current = text;
    composerDraftHandleRef.current?.setText(text);
    setDraftBlank(!text.trim());
    // CV-015.DS-007.US-2: text put in by the app closes the list and is read again for its @.
    closeMentionList();
    setDraftMention(turnMention(text, selectedMentionablePersonas));
  }

  /** CV-015.DS-007.US-2: what the composer's text and caret say about an @. */
  function readComposerMention(text: string, caret: number) {
    const next = mentionQueryAt(text, caret);
    const current = mentionQueryRef.current;
    if (current?.start !== next?.start || current?.end !== next?.end || current?.query !== next?.query) {
      mentionQueryRef.current = next;
      setMentionQuery(next);
      setMentionActive(0);
    }
    setDraftMention(turnMention(text, selectedMentionablePersonas));
  }

  function closeMentionList() {
    mentionQueryRef.current = undefined;
    setMentionQuery(undefined);
  }

  function chooseMention(personaId: string) {
    const textarea = composerInputRef.current;
    if (!textarea || !mentionQuery) return;
    const { text, caret } = insertMention(textarea.value, mentionQuery, personaId);
    setJourneyComposerDraft(selectedJourney, text);
    textarea.focus();
    textarea.setSelectionRange(caret, caret);
  }

  /** The keys the list over the composer takes while it is open. */
  function interceptMentionKey(event: ReactKeyboardEvent<HTMLTextAreaElement>): boolean {
    if (!mentionQuery || !mentionAllowed) return false;
    const options = mentionOptions(selectedMentionablePersonas, mentionQuery.query);
    if (event.key === "Escape") {
      event.preventDefault();
      closeMentionList();
      return true;
    }
    if (options.length === 0) return false;
    if (event.key === "ArrowDown" || event.key === "ArrowUp") {
      event.preventDefault();
      setMentionActive((index) => Math.max(0, Math.min(options.length - 1, index + (event.key === "ArrowDown" ? 1 : -1))));
      return true;
    }
    if ((event.key === "Enter" && !event.shiftKey) || event.key === "Tab") {
      event.preventDefault();
      chooseMention(options[Math.min(mentionActive, options.length - 1)].id);
      return true;
    }
    return false;
  }

  function setJourneyComposerDraft(
    journeyId: string,
    text: string,
    flush = false,
    origin: "input" | "program" = "program",
  ) {
    const boundedText = text.slice(0, COMPOSER_DRAFT_MAX_CHARS);
    const childEntry = selectedConversationEntry?.kind === "desktop_conversation"
      ? selectedConversationEntry
      : undefined;
    const draftKey = conversationDraftKey(journeyId, childEntry?.conversationId);
    const selectedAuthorityStillMatches = selectedJourneyRef.current === journeyId
      && (!childEntry || conversationRef.current.id === childEntry.threadId);
    if (selectedAuthorityStillMatches) {
      if (origin === "input") {
        // The input is already showing these characters; pushing them back would be a loop.
        draftRef.current = boundedText;
        // React bails out when the value is unchanged, so this renders only on a blank flip.
        setDraftBlank(!boundedText.trim());
      } else {
        setVisibleComposerDraft(boundedText);
      }
    }
    updateComposerDrafts((current) => updateComposerDraft(current, draftKey, boundedText), flush);
  }

  async function attachDroppedFiles(paths: string[]) {
    if (journeyThreadState.kind !== "ready" || selectedRuntimeBusy || isJourneyReloading) return;
    const ownerJourneyId = selectedJourneyRef.current;
    setFileAttachmentBusy(true);
    setFileAttachmentError(undefined);
    try {
      addPendingFiles(await inspectDroppedFileAttachments(ownerJourneyId, paths), ownerJourneyId);
    } catch (error) {
      if (selectedJourneyRef.current === ownerJourneyId) setFileAttachmentError(error instanceof Error ? error.message : String(error));
    } finally {
      if (selectedJourneyRef.current === ownerJourneyId) setFileAttachmentBusy(false);
    }
  }

  // Files pasted into the Composer. Files copied in the file manager are attached by their own
  // paths, as dropped files are. An image with no file behind it (a screenshot, an image copied
  // from another program) is kept in the Journey's own folder first and attached from there. A
  // paste that carries text is left to the input.
  function handleComposerPaste(event: ReactClipboardEvent<HTMLTextAreaElement>) {
    const files = filesInPaste(event.clipboardData);
    if (!files.length) return;
    event.preventDefault();
    void attachPastedFiles(files);
  }

  async function attachPastedFiles(files: File[]) {
    const ownerJourneyId = selectedJourneyRef.current;
    if (journeyThreadState.kind !== "ready" || selectedRuntimeBusy || isJourneyReloading || fileAttachmentBusy) {
      // The other ways of attaching are visibly unavailable here; a paste has nothing to show that.
      setFileAttachmentError("Nothing can be attached right now. Paste again once the agent has finished.");
      return;
    }
    setFileAttachmentBusy(true);
    setFileAttachmentError(undefined);
    try {
      // Where the pasted files are, when the clipboard says: every one of them, or the paste has no files behind it.
      const byPath = await inspectClipboardFiles(ownerJourneyId, files.map((file) => file.name));
      if (byPath.attachments.length === files.length) {
        addPendingFiles(byPath, ownerJourneyId);
        return;
      }
      const refusal = pastedImageRefusal({ files, pending: pendingFileAttachments.length, maxFiles: fileAttachmentMaxFiles });
      if (refusal) {
        if (selectedJourneyRef.current === ownerJourneyId) setFileAttachmentError(refusal);
        return;
      }
      for (const image of files) {
        addPendingFiles(await savePastedImage(ownerJourneyId, image), ownerJourneyId);
      }
    } catch (error) {
      if (selectedJourneyRef.current === ownerJourneyId) setFileAttachmentError(error instanceof Error ? error.message : String(error));
    } finally {
      if (selectedJourneyRef.current === ownerJourneyId) setFileAttachmentBusy(false);
    }
  }

  // CV-015.DS-006.US-2 (D6): what a persona did is kept under its key until Mirror's list no longer names the persona.
  useEffect(() => {
    if (personaListReading.state !== "ready") return;
    const known = new Set(personaListReading.personas.map((persona) => persona.id));
    const kept = forgetGonePersonaActivity({ lastWorked: lastWorkedAtByJourneyId, worked: workedConversations }, known);
    if (kept.lastWorked !== lastWorkedAtByJourneyId) setLastWorkedAtByJourneyId(kept.lastWorked);
    if (kept.worked !== workedConversations) setWorkedConversations(kept.worked);
  }, [personaListReading, lastWorkedAtByJourneyId, workedConversations]);

  function recordAdmittedJourneyActivity(ownerJourneyId: string, admittedAt: string) {
    setLastWorkedAtByJourneyId((current) => recordJourneyLastWorked(current, ownerJourneyId, admittedAt));
    // CV-015.DS-006.US-2: a persona's last work is kept for its row in Activity; it never enters the Journeys' recency.
    if (personaOfSubject(ownerJourneyId)) return;
    setJourneyPreferences((preferences) => markJourneyRecent(preferences, ownerJourneyId));
    window.requestAnimationFrame(() => {
      followRecentJourneyAdmission(
        journeyListRef.current,
        journeyListPresentationRef.current,
        window.matchMedia("(prefers-reduced-motion: reduce)").matches,
      );
    });
  }

  /** CV-021.DS-005: a refusal the phone reads later; a refusal that could not be written leaves the message waiting. */
  async function refuseQuietly(messageId: string, reason: string) {
    try {
      await refusePocketMessage(messageId, reason);
    } catch (error) {
      console.warn("Could not refuse a message of the phone.", error);
    }
  }

  /**
   * CV-021.DS-005: the subject's own conversation, read by the functions the window opens it with,
   * or the reason it cannot take the phone's message. The conversation the window shows is used as it
   * is, so a turn of the phone in view stages on what the person sees.
   */
  async function loadPocketTurn(message: PendingPocketMessage): Promise<PocketTurn | { refuse: string }> {
    try {
      const reading = pocketSubjectReading(classifyNautilusJourneyThread(await loadNautilusJourneyThread(message.subjectKey), message.subjectKey));
      if (reading.kind === "refuse") return { refuse: reading.reason };
      const inView = selectedJourneyRef.current === message.subjectKey
        && conversationRef.current.journeyId === message.subjectKey
        && conversationRef.current.id === reading.thread.threadId;
      const conversation = inView
        ? conversationRef.current
        : restoreDedicatedJourneyConversation(reading.thread, await loadDedicatedJourneyConversation(
            message.subjectKey,
            reading.activeGeneration.generation,
            reading.thread.threadId,
            reading.activeGeneration.piSessionFile ? {
              sessionId: reading.activeGeneration.piSessionId,
              sessionFile: reading.activeGeneration.piSessionFile,
            } : undefined,
          ));
      return {
        messageId: message.messageId,
        subjectKey: message.subjectKey,
        content: message.text,
        thread: reading.thread,
        activeGeneration: reading.activeGeneration,
        conversation,
      };
    } catch (error) {
      return { refuse: otherBuildRefusal(error) ?? `The computer could not read this conversation: ${error instanceof Error ? error.message : String(error)}` };
    }
  }

  /**
   * CV-021.DS-005: runs the next message of the phone the window can run now. A message the window
   * cannot run yet stays on the computer for its next look; one whose subject can never take it is
   * refused with the reason. Taking it is the native admission's, exactly once.
   */
  async function drainPocketMessages() {
    let next: PendingPocketMessage | undefined;
    try {
      next = nextPocketMessage(await loadPendingPocketMessages(), {
        ready: pocketDrainReady,
        reserving: Boolean(runStartReservationRef.current),
        busySubjects: new Set(Object.values(journeyRuntimeStateRef.current.entries)
          .filter(isJourneyRuntimeActiveOrFinalizing)
          .map((entry) => entry.journeyId)),
        inFlight: pocketInFlightRef.current,
      });
    } catch (error) {
      console.warn("Could not read the phone's messages.", error);
      return;
    }
    if (!next) return;
    pocketInFlightRef.current.add(next.messageId);
    try {
      const turn = await loadPocketTurn(next);
      if ("refuse" in turn) {
        await refuseQuietly(next.messageId, turn.refuse);
        return;
      }
      await generatePacket("live", undefined, undefined, turn);
    } finally {
      pocketInFlightRef.current.delete(next.messageId);
    }
  }
  drainPocketMessagesRef.current = drainPocketMessages;
  const pocketDrainReady = runtimeBindingReady && piInvocationBootstrapComplete && agentSettingsState === "ready";

  useEffect(() => {
    if (pocketDrainReady) void drainPocketMessagesRef.current();
  }, [pocketDrainReady]);

  useEffect(() => {
    let unlisten: (() => void) | undefined;
    let stopped = false;
    void listenForPocketMessages(() => void drainPocketMessagesRef.current()).then((stopListening) => {
      if (stopped) stopListening();
      else unlisten = stopListening;
    }).catch((error) => {
      console.warn("Could not listen for the phone's messages.", error);
    });
    // A suspended window may miss the word; it looks again when it is seen.
    const onVisible = () => {
      if (document.visibilityState === "visible") void drainPocketMessagesRef.current();
    };
    document.addEventListener("visibilitychange", onVisible);
    return () => {
      stopped = true;
      unlisten?.();
      document.removeEventListener("visibilitychange", onVisible);
    };
  }, []);

  async function generatePacket(mode: "mock" | "live", queued?: { key: string; content: string }, turnIntent?: TurnIntent, pocket?: PocketTurn) {
    // CR313: the draft stays in the composer and no run is reserved until the awaits below have
    // finished, so a second Enter in that stretch read the same draft through the same open guards and
    // started the message twice. The gate is freed when the run is reserved, which the guard on
    // `runStartReservationRef` covers from there, and when the send ends by any other road.
    const leaveGate = sendAdmissionGate.enter();
    if (!leaveGate) return;
    let reserved = false;
    try {
      reserved = await startPacket(mode, queued, leaveGate, turnIntent, pocket);
    } finally {
      leaveGate();
      // CV-021.DS-005: a turn that ran may have kept a message of the phone waiting for its subject.
      if (reserved) void drainPocketMessagesRef.current();
    }
  }

  /**
   * Starts a turn and resolves, once it has ended, whether a run was reserved for it. CV-021.DS-005: a
   * turn of the phone (`pocket`) runs in the subject its message names, which need not be the one the
   * window shows; the selected subject is read once, below, and everything after reads the turn's own.
   */
  async function startPacket(mode: "mock" | "live", queued: { key: string; content: string } | undefined, leaveGate: () => void, turnIntent?: TurnIntent, pocket?: PocketTurn): Promise<boolean> {
    const turnJourney = pocket?.subjectKey ?? selectedJourney;
    const turnThreadState: JourneyThreadDisplayState = pocket
      ? { kind: "ready", thread: pocket.thread, activeGeneration: pocket.activeGeneration }
      : journeyThreadState;
    const turnConversationEntry = pocket ? undefined : selectedConversationEntry;
    // The phone's turn is in the window's view only when it is the conversation the window shows.
    const turnInView = !pocket || (selectedJourneyRef.current === pocket.subjectKey && conversationRef.current.id === pocket.conversation.id);
    // CR114: the extent the visit is showing; another conversation's turn reads the default.
    const turnHistoryScope: PiTranscriptScope = turnInView ? loadedHistoryScopeRef.current : "current_segment";
    // CR433: an intent chosen when sending runs this turn only; nothing of the conversation's choice is written.
    const baseAgentProfile = pocket
      ? resolveAgentProfile(agentSettings, journeyWorkspace(pocket.subjectKey, pocket.thread.threadId))
      : effectiveAgentProfile;
    const turnAgentProfile = turnIntent
      ? { ...baseAgentProfile, model: turnIntent.binding.model, thinkingLevel: turnIntent.binding.thinkingLevel }
      : baseAgentProfile;
    const turnProviderConfig = turnIntent || pocket ? projectAgentProfile(providerConfig, turnAgentProfile) : effectiveProviderConfig;
    const turnProviderErrors = pocket ? validateProviderConfig(turnProviderConfig) : providerErrors;
    const content = (queued?.content ?? pocket?.content ?? draftRef.current).trim();
    const fileAttachments = pocket ? [] : pendingFileAttachments;
    // CR259: a queue that cannot become a turn stops waiting and says why, rather than retrying.
    const holdQueuedTurn = (reason: string) => {
      if (queued) updateCompactionQueues((current) => holdQueue(current, queued.key, reason));
    };
    // A send that cannot become a turn says why: beside the composer, or to the phone that sent it.
    const stopBeforeAdmission = (message: string) => {
      if (pocket) {
        void refuseQuietly(pocket.messageId, message);
      } else {
        setUnsentDraftNotices((current) => recordUnsentDraft(current, turnJourney, message));
        dispatchJourneyRuntime({ type: "append_warning", workspace: selectedWorkspace, message });
        holdQueuedTurn(message);
      }
    };
    const invocationAdmissionBlocked = mode === "live"
      ? turnInView && (selectedInvocationAdmissionBlocked || turnRecoveryBusy)
      : selectedRuntimeBusy;
    const composerBlocked = !pocket && (Boolean(fileAttachmentError) || fileAttachmentBusy);
    if (mode === "live" && pocket && turnProviderErrors.length > 0) {
      stopBeforeAdmission(`The agent's settings on the computer need attention: ${turnProviderErrors.join(" ")}`);
      return false;
    }
    // A message of the phone that meets one of these waits for the window's next look.
    if ((!content && fileAttachments.length === 0) || composerBlocked || turnThreadState.kind !== "ready" || invocationAdmissionBlocked || runStartReservationRef.current || (mode === "live" && (turnProviderErrors.length > 0 || agentSettingsState !== "ready"))) {
      holdQueuedTurn("Not sent: the conversation was not ready to take them.");
      return false;
    }
    // CV-015.DS-007: the persona this turn names, if the person chose one. While the persona list
    // cannot be read, a chosen persona is taken as it is; the Core refuses one it does not keep.
    const turnKey = queued?.key ?? currentComposerDraftKey();
    const queuedPersona = queued ? compactionQueuesRef.current[queued.key]?.persona : undefined;
    const chosenPersona = personaChoicesRef.current[turnKey];
    // US-2: a message sent now names the persona its @ names; a queue carries its own (D5).
    // RS045 CR422: in a persona's conversation an @ calls another persona for its message.
    const mentioned = queued ? undefined : turnMention(content, selectedMentionablePersonas);
    const heldPersona = personaOfSubject(turnJourney) ?? undefined;
    // CV-021.DS-005 (decision e): the phone calls no persona; its subject's own, or Mirror's choice.
    const turnPersona = pocket ? {} : turnNamedPersona({
      ...(heldPersona ? { heldPersona } : {}),
      ...(mentioned ? { mentioned } : {}),
      ...(queuedPersona ? { queuedPersona } : {}),
      ...(chosenPersona ? { chosen: chosenPersona } : {}),
      personaIds: personaListReading.state === "ready"
        ? personaListReading.personas.map((entry) => entry.id)
        : [queuedPersona, chosenPersona].filter((id): id is string => Boolean(id)),
    });
    if (turnPersona.gone && queued) {
      const reason = `${personaDisplayName(turnPersona.gone, personaNames)} is no longer a persona. Choose who answers, then send again.`;
      updateCompactionQueues((current) => dropQueuePersona(holdQueue(current, queued.key, reason), queued.key));
      return false;
    }
    const turnChoice = {
      ...(turnPersona.namedPersona ? { namedPersona: turnPersona.namedPersona } : {}),
      ...(pocket ? { pocketMessageId: pocket.messageId } : {}),
    };

    let baseConversation = conversation;
    if (mode === "live") {
      baseConversation = pocket ? pocket.conversation : conversationRef.current;
      const preflightBlocked = baseConversation.journeyId !== turnJourney
        || turnThreadState.kind !== "ready";
      if (preflightBlocked) {
        stopBeforeAdmission("Live invocation stopped because Journey conversation authority changed or is still being inspected. Reconcile the selected Journey and try again.");
        return false;
      }
      const modelRejection = unavailableModelReason(piModelCatalog, turnAgentProfile.model);
      if (modelRejection) {
        stopBeforeAdmission(`Live invocation stopped: ${modelRejection}`);
        return false;
      }
      const durableMetadata = await loadDedicatedJourneyConversation(
        turnJourney,
        turnThreadState.activeGeneration.generation,
        turnThreadState.thread.threadId,
      );
      const metadataBase = durableMetadata ?? baseConversation;
      if (metadataBase.id !== baseConversation.id
        || metadataBase.journeyId !== turnJourney
        || metadataBase.liveIdentity.generation !== baseConversation.liveIdentity.generation
        || !turnThreadState.activeGeneration.piSessionFile) {
        stopBeforeAdmission("Live invocation stopped because exact Conversation metadata or Pi session authority changed.");
        return false;
      }
      try {
        // CR114: the same extent the visit is already showing. Widening here would rebuild the
        // whole generation on Send; narrowing would drop loaded history from under the Navigator.
        const inspection = await inspectDedicatedPiTranscript(
          turnJourney,
          turnThreadState.thread.threadId,
          turnThreadState.activeGeneration.generation,
          turnThreadState.activeGeneration.piSessionId,
          turnThreadState.activeGeneration.piSessionFile,
          false,
          turnHistoryScope,
        );
        baseConversation = projectPiBackedConversationSurface(metadataBase, inspection);
      } catch (error) {
        stopBeforeAdmission(`Live invocation stopped because the Pi transcript could not be inspected: ${error instanceof Error ? error.message : String(error)}`);
        return false;
      }
    }

    if (fileAttachments.some((attachment) => attachment.journeyId !== turnJourney) || fileAttachments.length > fileAttachmentMaxFiles) {
      setFileAttachmentError("Pending files no longer match the selected Journey or file-count limit.");
      holdQueuedTurn("Not sent: the pending files no longer match this conversation.");
      return false;
    }
    const userMessage: ConversationMessage = {
      ...createUserConversationMessage(content),
      ...(fileAttachments.length ? { attachments: fileAttachments } : {}),
    };
    const nextMessages = [...baseConversation.messages, userMessage];
    // CV-015.DS-005.US-2 (D8): in a persona's conversation, where its threads went since its last turn there.
    const sentConversationId = turnConversationEntry?.kind === "desktop_conversation" ? turnConversationEntry.conversationId : null;
    const sendingPersonaId = personaOfSubject(turnJourney);
    const passages = sendingPersonaId ? pendingPersonaPassages(personaCarriesRef.current, sendingPersonaId, sentConversationId) : [];
    const packet = {
      ...createMissionExtractionPacket({
        conversation: nextMessages,
        currentState,
        journeyId: turnJourney,
        liveConversation: baseConversation.liveIdentity,
        fileAttachments: toAgentFileReferences(fileAttachments),
      }),
      ...(passages.length ? { personaPassages: passages.map(personaPassageLine) } : {}),
      ...(sendingPersonaId && turnPersona.namedPersona ? { calledPersona: turnPersona.namedPersona } : {}),
    };
    const assistantMessage: ConversationMessage = {
      id: `assistant-${new Date().toISOString()}`,
      role: "assistant",
      content: "",
      createdAt: new Date().toISOString(),
    };
    const run = startAgentRun({ content, mode });
    // CR290: sending a turn shows where it will be followed. The saved choice of view is left as it is.
    if (mode === "live" && !queued && !pocket) setSidebarView("activity");
    const correlation: TurnCorrelation | undefined = mode === "live" && run.id && turnThreadState.kind === "ready"
      ? createDedicatedTurnAuthority(
          turnThreadState.thread,
          run.id,
          `turn-${run.id}`,
          userMessage.id,
          assistantMessage.id,
        )
      : undefined;
    const stagedConversation = correlation
      ? stageCorrelatedTurn(baseConversation, correlation, userMessage, assistantMessage)
      : replaceJourneyConversationMessages(baseConversation, [...nextMessages, assistantMessage]);
    let runAuthority: ReturnType<typeof createRunAuthority> | undefined;
    try {
      runAuthority = correlation && turnThreadState.kind === "ready"
        ? createRunAuthority(correlation, baseConversation.liveIdentity, turnThreadState.activeGeneration)
        : undefined;
    } catch (error) {
      stopBeforeAdmission(`Live invocation stopped because run authority could not be built: ${error instanceof Error ? error.message : String(error)}`);
      return false;
    }
    const settlementAuthority = runAuthority
      ? createJourneySettlementAuthority(runAuthority)
      : undefined;
    const runtimeIdentity: JourneyRunIdentity = runAuthority
      ? { kind: "live", authority: runAuthority }
      : { kind: "mock", journeyId: turnJourney, runId: run.id ?? `mock-${assistantMessage.id}` };
    const invocationAuthority = runAuthority
      ? piInvocationAuthorityFromRunAuthority(runAuthority)
      : undefined;
    const provider: AgentStreamProvider = mode === "mock"
      ? mockPiAgentStream
      : (packet) => runAuthority
        ? livePiAgentStream(packet, turnProviderConfig, runAuthority, undefined, turnChoice)
        : missingRunAuthorityStream();
    const ownerJourneyId = baseConversation.journeyId;
    const ownerWorkspace = journeyWorkspace(ownerJourneyId, baseConversation.liveIdentity.harnessConversationId);
    const ownerGeneration = baseConversation.liveIdentity.generation;
    if (mode === "live" && selectedJourneyRef.current === ownerJourneyId) {
      setPiContextState(hasMatchingContextStats(
        baseConversation.authoritativeContextStats,
        baseConversation.liveIdentity,
        providerModelLabel(turnProviderConfig),
      ) ? "updating" : "waiting");
    }
    runStartReservationRef.current = runtimeIdentity;
    setRunStartReservation(runtimeIdentity);
    leaveGate();

    if (invocationAuthority) {
      setPiInvocationOccupancy((current) => retainExpectedPiInvocationLease(current, invocationAuthority));
    }
    setUnsentDraftNotices((current) => clearUnsentDraft(current, ownerJourneyId));
    // CV-015.DS-005.US-2: the turn is admitted, so its passages were told, and a waiting line has been sent.
    updatePersonaCarries((state) => settleWaitingPersonaCarries(admitPersonaPassages(state, passages.map((carry) => carry.id)), ownerJourneyId, sentConversationId));
    setCompactedLeaf((current) => (current && sameJourneyWorkspace(current, ownerWorkspace) ? undefined : current));
    // CR150: the Navigator named their next turn as a dismissal for a compaction result they are
    // done with. This is the admission site rather than `run_started`, which also fires for the
    // compaction's own run two lines before it sets this notice. The reducer decides which
    // outcomes a turn may clear, so a failure still survives it. CR308: only in its conversation.
    setCompactionNotices((current) => clearCompactionNoticesOnNewTurn(current, ownerWorkspace));
    dispatchJourneyFinishedAttention({ type: "run_started", journeyId: ownerJourneyId });
    dispatchJourneyRuntime({
      type: "register",
      identity: runtimeIdentity,
      run,
      assistantMessageId: assistantMessage.id,
      providerModel: providerModelLabel(turnProviderConfig),
      conversationSnapshot: stagedConversation,
    });
    if (mode === "live") {
      // CR433: what the label says once the turn is over, and where the list opens next time.
      const ranIntent = turnIntent?.intent ?? matchModelIntent(modelIntents, { model: turnAgentProfile.model, thinkingLevel: turnAgentProfile.thinkingLevel })?.intent;
      const lastTurn = { providerModel: providerModelLabel(turnProviderConfig), ...(ranIntent ? { intentId: ranIntent.id } : {}) };
      setLastTurnIntents((current) => ({ ...current, [baseConversation.id]: lastTurn }));
    }
    if (selectedJourneyRef.current === ownerJourneyId) {
      chatAutoFollowRef.current = nextConversationAutoFollow(
        chatAutoFollowRef.current,
        { type: "explicit_bottom" },
      );
      conversationRef.current = stagedConversation;
      setConversation(stagedConversation);
    }
    if (mode === "mock") {
      setJourneyComposerDraft(baseConversation.journeyId, "", true);
    } else if (!queued && !pocket && selectedJourneyRef.current === ownerJourneyId) {
      // CR259: a queue leaves from beside the Composer, so what is being typed there stays.
      setVisibleComposerDraft("");
    }
    if (!pocket) {
      setPendingFileAttachments([]);
      setFileAttachmentMaxFiles(MAX_FILE_ATTACHMENTS);
      setFileAttachmentError(undefined);
    }

    const conversationBeforeRun = baseConversation;
    const ownerDraftKey = conversationDraftKey(
      ownerJourneyId,
      turnConversationEntry?.kind === "desktop_conversation"
        ? turnConversationEntry.conversationId
        : undefined,
    );
    const persistOwnerComposerDraft = (text: string, flush = false) => {
      const boundedText = text.slice(0, COMPOSER_DRAFT_MAX_CHARS);
      updateComposerDrafts((current) => updateComposerDraft(current, ownerDraftKey, boundedText), flush);
      if (selectedJourneyRef.current === ownerJourneyId
        && conversationRef.current.id === baseConversation.id) {
        setVisibleComposerDraft(boundedText);
      }
    };
    // CR259: what did not reach the agent goes back where it came from; a queue is held again.
    const returnUnsentContent = (reason: string, composerText = content, flush = false) => {
      if (pocket) void refuseQuietly(pocket.messageId, `Not sent: ${reason}`);
      else if (queued) holdQueuedTurn(`Not sent: ${reason}`);
      else persistOwnerComposerDraft(composerText, flush);
    };
    // CR183: the owner's draft as the person last left it, on screen or stored.
    const currentOwnerDraft = () => (
      selectedJourneyRef.current === ownerJourneyId && conversationRef.current.id === baseConversation.id
        ? draftRef.current
        : composerDraftsRef.current[ownerDraftKey] ?? ""
    );
    let agentStartApplied = false;
    // The prompt cache receipt reads the turn's first reported usage against the previous answer.
    let promptCacheUsagePending = true;
    const promptCachePreviousCallAt = lastModelCallAtOf(baseConversation.messages);
    const promptCacheConversationId = baseConversation.id;
    const turnModelProvider = turnAgentProfile.model.provider;
    let rawLiveOutput = "";
    let runReachedAgent = false;
    let workActivityRecorded = false;
    let runTerminal: JourneyRunTerminal | undefined;
    let preAgentFailureMessage = "The local Pi invocation was rejected before the agent started.";
    const preAgentProviderWarnings: string[] = [];
    const diagnostics: string[] = [];
    let streamedAssistantContent = "";
    // CR431: the agent's final answer alone, what came after its last comment, for the phrase of the turn.
    let finalAnswer = emptyFinalAnswer;
    let runAdmittedAt: string | undefined;
    let runConversation = stagedConversation;
    let runRuntimeProjection = initialRuntimeProjectionState;

    function updateRunConversation(update: (current: JourneyConversation) => JourneyConversation) {
      runConversation = update(runConversation);
      runConversation = mergeLiveSteeringEvidence(
        runConversation,
        run.id ?? "",
        steeringEvidenceByRunRef.current[run.id ?? ""],
      );
      dispatchJourneyRuntime({ type: "conversation_snapshot", identity: runtimeIdentity, conversation: runConversation });
      if (
        selectedJourneyRef.current === ownerJourneyId
        && conversationRef.current.id === baseConversation.id
        && conversationRef.current.liveIdentity.generation === ownerGeneration
      ) {
        conversationRef.current = runConversation;
        setConversation(runConversation);
      }
    }

    try {
      for await (const event of provider(packet)) {
        runRuntimeProjection = reduceRuntimeProjection(runRuntimeProjection, event);
        if (runStartReservationRef.current === runtimeIdentity) {
          runStartReservationRef.current = undefined;
          setRunStartReservation((current) => current === runtimeIdentity ? undefined : current);
        }
        dispatchJourneyRuntime({ type: "stream_event", identity: runtimeIdentity, event });
        if (mode === "live" && !workActivityRecorded && event.type === "run_status" && event.status === "starting") {
          workActivityRecorded = true;
          const admittedAt = new Date().toISOString();
          runAdmittedAt = admittedAt;
          recordAdmittedJourneyActivity(ownerJourneyId, admittedAt);
          // CR301: a turn in a conversation that is not the Journey's own keeps it under the Journey's
          // row in the Activity view for a day. The conversation is the one this send was made in, which
          // this closure still holds, and only when it is the one the run belongs to.
          if (runAuthority
            && turnConversationEntry?.kind === "desktop_conversation"
            && turnConversationEntry.threadId === runAuthority.threadId) {
            const conversation = { threadId: runAuthority.threadId, title: turnConversationEntry.title };
            setWorkedConversations((current) => recordWorkedConversation(current, { journeyId: ownerJourneyId, ...conversation }, admittedAt));
          }
        }
        if (event.type === "run_status" && event.status === "working") {
          runReachedAgent = true;
          if (mode === "live" && correlation && settlementAuthority && !agentStartApplied) {
            agentStartApplied = true;
            setInactiveNativeAttempt((current) => current
              && current.journeyId === ownerJourneyId
              && current.threadId === baseConversation.id
              && current.generation === ownerGeneration
              && current.piSessionId === baseConversation.liveIdentity.piSessionId
                ? undefined
                : current);
            // CR181: the agent has the message, so its stored copy goes. The visible composer is left
            // alone: it already shows only what the person typed since sending.
            if (queued) {
              updateCompactionQueues((current) => removeQueue(current, queued.key));
            } else if (!pocket) {
              updateComposerDrafts((current) => updateComposerDraft(
                current,
                ownerDraftKey,
                draftAfterAdmission(composerDraftsRef.current[ownerDraftKey], content),
              ), true);
            }
            try {
              await journeyPersistenceCoordinator.run(
                settlementAuthority,
                "pre_frontier",
                () => saveAdmittedTurnProjection(stagedConversation, settlementAuthority),
              );
            } catch (error) {
              diagnostics.push(`Could not persist the admitted compatibility projection: ${error instanceof Error ? error.message : String(error)}`);
            }
          }
        }
        if (event.type === "usage_limits") {
          setUsageLimits((current) => recordUsageLimitsReading(current, event.reading));
        }
        // A refusal carries no reading (Pi drops the refused response's headers), so it is recorded
        // for the turn's provider and read against the last reading that provider gave.
        if (event.type === "usage_limit_refusal" || (event.type === "error" && isUsageLimitRefusal(event.message))) {
          setUsageLimits((current) => recordUsageLimitRefusal(current, turnModelProvider, Date.now() / 1000));
        }
        if (event.type === "context_usage") {
          if (promptCacheUsagePending && !event.usage.estimated) {
            promptCacheUsagePending = false;
            const receipt = promptCacheReceiptOf({ conversationId: promptCacheConversationId, at: new Date().toISOString(), usage: event.usage, previousCallAt: promptCachePreviousCallAt });
            setPromptCacheReceipts((current) => ({ ...current, [promptCacheConversationId]: receipt }));
            setPromptCacheNoticeDismissed((current) => (current === promptCacheConversationId ? undefined : current));
          }
          if (
            selectedJourneyRef.current === ownerJourneyId
            && conversationRef.current.liveIdentity.generation === ownerGeneration
          ) {
            setPiContextState(contextStateForLiveUsage(event.usage));
          }
          updateRunConversation((currentConversation) => {
            const currentStats = currentConversation.authoritativeContextStats;
            const sameAuthority = currentStats
              && currentStats.piSessionId === currentConversation.liveIdentity.piSessionId
              && currentStats.generation === currentConversation.liveIdentity.generation
              && currentStats.providerModel === providerModelLabel(turnProviderConfig);
            return {
              ...currentConversation,
              authoritativeContextStats: {
                piSessionId: currentConversation.liveIdentity.piSessionId,
                generation: currentConversation.liveIdentity.generation,
                providerModel: providerModelLabel(turnProviderConfig),
                capturedAt: new Date().toISOString(),
                usage: mergeRuntimeContextUsage(sameAuthority ? currentStats.usage : undefined, event.usage),
              },
            };
          });
        }
        if (event.type === "persona_context") {
          if (event.persona && event.personaName) {
            const persona = event.persona;
            const personaName = event.personaName;
            setPersonaNames((current) => ({ ...current, [persona]: personaName }));
          }
          // CR188: the turn settles on this surface (CR184) without reading Pi again, so the persona
          // is put where the transcript reads it, not only in the live text the settlement replaces.
          updateRunConversation((currentConversation) => ({
            ...replaceJourneyConversationMessages(
              currentConversation,
              currentConversation.messages.map((message) =>
                message.id === assistantMessage.id
                  // CR213: none is recorded below, never certified into the text.
                  ? { ...message, content: event.persona === null ? message.content : withCertifiedPersona(message.content, event.persona) }
                  : message,
              ),
            ),
            responsePersonas: { ...currentConversation.responsePersonas, [assistantMessage.id]: event.persona },
          }));
        }
        if (event.type === "message_delta" || event.type === "agent_comment_boundary") {
          streamedAssistantContent = reduceStreamedAssistantMessage(streamedAssistantContent, event);
          finalAnswer = reduceFinalAnswer(finalAnswer, event);
          const transition = extractCertifiedModeTransition(streamedAssistantContent);
          updateRunConversation((currentConversation) => {
            const withMode = transition
              ? applyCertifiedModeTransition(currentConversation, transition, assistantMessage.id)
              : currentConversation;
            return replaceJourneyConversationMessages(
              withMode,
              withMode.messages.map((message) =>
                message.id === assistantMessage.id
                  ? { ...message, content: reduceStreamedAssistantMessage(message.content, event) }
                  : message,
              ),
            );
          });
        }
        if (event.type === "operation_update" && event.operation.output) {
          const transition = extractCertifiedModeTransition(event.operation.output);
          if (transition) {
            updateRunConversation((currentConversation) =>
              applyCertifiedModeTransition(currentConversation, transition, `runtime-${event.operation.id}`),
            );
          }
        }
        // CR117: Pi reports its own steering queue, and a correction that has left it is one the
        // model has been handed. Before this, the only producer of a post-accepted status ran on
        // the terminal `done` event, so a correction read as merely queued until the whole turn
        // ended — exactly when the status had stopped being useful.
        // CR117: Pi reports its own steering queue, and a correction that has left it is one the
        // model has been handed. The transition has to be written to the live ref, because that
        // ref is this run's steering authority while it is alive and every run-conversation update
        // re-merges it over whatever the conversation value holds.
        if (event.type === "steering_queue" && runAuthority) {
          const currentLive = steeringEvidenceByRunRef.current[runAuthority.runId];
          const nextLive = applyQueueDepartureToLiveEvidence(
            runConversation,
            runAuthority,
            currentLive,
            event.queued,
          );
          if (nextLive !== currentLive) {
            steeringEvidenceByRunRef.current[runAuthority.runId] = nextLive ?? [];
            // Republish so the merge carries the new status to the surface. The durable record is
            // still settled at `done`; a write per queue update would be needless persistence.
            updateRunConversation((currentConversation) => currentConversation);
          }
        }
        if (event.type === "raw_output") {
          rawLiveOutput = `${rawLiveOutput}${event.content}`;
        }
        if (event.type === "diagnostic") {
          diagnostics.push(event.message);
        }
        if (event.type === "cancelled" && mode === "mock") {
          runTerminal = captureJourneyRunTerminal(runTerminal, "cancelled");
        }
        if (event.type === "warning" && !runReachedAgent) {
          preAgentProviderWarnings.push(event.message);
        }
        if (event.type === "error") {
          if (mode === "mock") runTerminal = captureJourneyRunTerminal(runTerminal, "failed");
          preAgentFailureMessage = event.message;
        }
        if (event.type === "done" && mode === "live") {
          if (!settlementAuthority) throw new Error("turn_journal_settlement_authority_missing");
          const journal = await loadTurnJournal(settlementAuthority.journeyId);
          const journalRecord = findExactTurnJournalRecord(journal, settlementAuthority);
          if (!journalRecord) {
            runTerminal = "failed";
            continue;
          }
          const decision = decideTurnJournalTerminal(journalRecord);
          runTerminal = decision === "cancelled" ? "cancelled" : decision === "failed" ? "failed" : undefined;
          // CR117 reopened: omitting `delivered` here meant the correction that had actually
          // reached the model was the one never reconciled, so it never acquired its Pi entry id.
          if (runAuthority && hasReconcilableSteering(runConversation, runAuthority.runId)) {
            try {
              const userEntries = await loadDedicatedPiUserEntries(
                runAuthority.journeyId,
                runAuthority.threadId,
                runAuthority.generation,
                runAuthority.piSessionId,
                runAuthority.piSessionFile,
              );
              let reconciled = reconcileSteeringUserEntries(runConversation, runAuthority, userEntries);
              reconciled = settleUnconsumedSteering(
                reconciled,
                runAuthority,
                decision === "cancelled" ? "cancelled" : decision === "failed" ? "provider_failed" : "settled_without_application",
              );
              steeringEvidenceByRunRef.current[runAuthority.runId] = reconciled.steeringEvidence?.filter(
                (item) => item.runId === runAuthority.runId,
              ) ?? [];
              updateRunConversation(() => reconciled);
            } catch (error) {
              diagnostics.push(`Could not reconcile Steering evidence: ${error instanceof Error ? error.message : String(error)}`);
            }
          }
          if (decision !== "completed" || rawLiveOutput.trim().length === 0) continue;
          const normalized = normalizePiResponse(rawLiveOutput, diagnostics);
          updateRunConversation((currentConversation) =>
            replaceJourneyConversationMessages(
              currentConversation,
              currentConversation.messages.map((message) =>
                message.id === assistantMessage.id ? { ...message, content: normalized.assistantMessage } : message,
              ),
            ),
          );
          dispatchJourneyRuntime({
            type: "patch",
            workspace: identityWorkspace(runtimeIdentity),
            identity: runtimeIdentity,
            patch: {
              missionDraft: normalized.missionDraft,
              warnings: normalized.openQuestions,
              diagnostics: normalized.diagnostics,
              safety: normalized.safety,
            },
          });
        }
      }
    } catch (error) {
      runTerminal = captureJourneyRunTerminal(runTerminal, "failed");
      if (mode === "live" && settlementAuthority) {
        try {
          const journal = await loadTurnJournal(settlementAuthority.journeyId);
          const journalRecord = requireExactTurnJournalRecord(journal, settlementAuthority);
          if (journalRecord.phase === "terminal_durable") {
            runReachedAgent = true;
            const decision = decideTurnJournalTerminal(journalRecord);
            runTerminal = decision === "completed"
              ? undefined
              : decision === "cancelled" ? "cancelled" : "failed";
          }
        } catch {
          // No exact durable terminal means reversible pre-agent rejection remains authoritative.
        }
      }
      const message = error instanceof Error ? error.message : String(error);
      preAgentFailureMessage = message;
      dispatchJourneyRuntime({ type: "stream_event", identity: runtimeIdentity, event: { type: "error", message } });
    } finally {
      const runWasCancelled = runTerminal === "cancelled";
      const runFailed = runTerminal === "failed";
      dispatchJourneyRuntime({ type: "stream_finished", identity: runtimeIdentity });
      if (invocationAuthority && !(runFailed && !runReachedAgent)) {
        await reconcilePiInvocationOccupancy();
      }
      if (runFailed && !runReachedAgent) {
        runConversation = conversationBeforeRun;
        if (selectedJourneyRef.current === ownerJourneyId
          && conversationRef.current.id === baseConversation.id
          && conversationRef.current.liveIdentity.generation === ownerGeneration) {
          conversationRef.current = conversationBeforeRun;
          setConversation(conversationBeforeRun);
        }
        if (correlation) {
          try {
            if (invocationAuthority) {
              await rollbackRejectedReservation({
                authority: invocationAuthority,
              }, {
                inspectAfterRollback: async () => {
                  const inspection = await reconcilePiInvocationOccupancy();
                  if (!inspection) throw new Error("rejected_reservation_reinspection_invalid");
                  return inspection;
                },
                isExactFinalizingLease: (inspection, authority) => Boolean(inspection.entries.some((entry) => (
                  entry.authority.journeyId === authority.journeyId
                  && entry.authority.runId === authority.runId
                  && entry.leasePhase === "finalizing"
                ))),
                cleanupExactFinalizingLease: releaseDurablePiInvocationLease,
                onRollbackConfirmed: () => {
                  returnUnsentContent(resolveUnsentReason(preAgentProviderWarnings, preAgentFailureMessage));
                  if (!pocket && selectedJourneyRef.current === ownerJourneyId) {
                    setPendingFileAttachments(fileAttachments);
                  }
                  dispatchJourneyRuntime({ type: "cleanup", identity: runtimeIdentity });
                  const message = `Message returned to the composer: ${resolveUnsentReason(preAgentProviderWarnings, preAgentFailureMessage)}`;
                  // CR259: a held queue says why beside its messages, so only the Composer's need this.
                  if (!queued && !pocket) setUnsentDraftNotices((current) => recordUnsentDraft(current, ownerJourneyId, message));
                  dispatchJourneyRuntime({
                    type: "append_warning", workspace: identityWorkspace(runtimeIdentity), message,
                  });
                },
              });
            }
          } catch (error) {
            returnUnsentContent(resolveUnsentReason(preAgentProviderWarnings, error instanceof Error ? error.message : String(error)));
            if (!pocket && selectedJourneyRef.current === ownerJourneyId) {
              setPendingFileAttachments(fileAttachments);
            }
            const rollbackMessage = `Message returned to the composer after rollback failed: ${resolveUnsentReason(preAgentProviderWarnings, error instanceof Error ? error.message : String(error))}`;
            if (!queued && !pocket) setUnsentDraftNotices((current) => recordUnsentDraft(current, ownerJourneyId, rollbackMessage));
            dispatchJourneyRuntime({
              type: "append_warning", workspace: identityWorkspace(runtimeIdentity), identity: runtimeIdentity,
              message: rollbackMessage,
            });
          }
        }
      } else if (runWasCancelled || runFailed) {
        // CR089: the terminal evidence below is keyed by this message id, so dropping a silent
        // assistant message would orphan the record of everything the agent actually did. An
        // interrupted turn keeps its message when it performed work, even with no words written.
        const performedWork = runRuntimeProjection.operations.length > 0
          || runRuntimeProjection.reasoningSummaries.length > 0;
        // CR089: only the prose Pi never committed can be lost, so only that is captured here as
        // evidence about the turn. It never becomes transcript content.
        const interruptedFragment = selectInterruptedFragment(runRuntimeProjection);
        let interrupted = replaceJourneyConversationMessages(
          runConversation,
          runConversation.messages.filter(
            // CR193: the persona CR188 names before Pi has the message is not something written.
            (message) => message.id !== assistantMessage.id
              || hasAnswerProse(message.content)
              || performedWork,
          ),
        );
        if (correlation) {
          interrupted = interruptDedicatedTurn(
            interrupted,
            correlation.turnId,
            mode === "live"
              ? runWasCancelled ? "turn_journal_cancelled" : "turn_journal_failed"
              : runWasCancelled ? "provider_cancelled" : "provider_failed",
            new Date().toISOString(),
          );
        }
        if (correlation) {
          runRuntimeProjection = reduceRuntimeProjection(
            runRuntimeProjection,
            runWasCancelled
              ? { type: "cancelled", message: "Pi invocation cancelled." }
              : { type: "error", message: "Pi invocation failed." },
          );
          const evidence = createTerminalAgentActionEvidence({
            correlation,
            projection: runRuntimeProjection,
            terminalStatus: runWasCancelled ? "cancelled" : "failed",
            interruptedFragment,
          });
          // An interruption that produced neither work nor prose leaves nothing to record.
          if (!terminalAgentActionEvidenceIsEmpty(evidence)) {
            interrupted = attachTerminalAgentActionEvidence(interrupted, evidence);
          }
        }
        runConversation = interrupted;
        // CR183: cancelled before the agent wrote or did anything, the message goes back to the
        // composer, before whatever the person typed since. CR193: a persona already named is not
        // an answer.
        const unanswered = cancelledBeforeAnyAnswer({
          runWasCancelled,
          performedWork,
          interruptedFragment,
          assistantContent: runConversation.messages.find((message) => message.id === assistantMessage.id)?.content,
        });
        if (unanswered) {
          returnUnsentContent("the turn was cancelled before any answer.", draftAfterUnansweredCancel(currentOwnerDraft(), content), true);
          if (selectedJourneyRef.current === ownerJourneyId && fileAttachments.length) {
            setPendingFileAttachments((current) => current.length ? current : fileAttachments);
          }
          if (!queued && !pocket) setUnsentDraftNotices((current) => recordUnsentDraft(current, ownerJourneyId, "Message returned to the composer: the turn was cancelled before any answer."));
        }
        dispatchJourneyRuntime({ type: "conversation_snapshot", identity: runtimeIdentity, conversation: runConversation });
        if (selectedJourneyRef.current === ownerJourneyId
          && conversationRef.current.id === baseConversation.id
          && conversationRef.current.liveIdentity.generation === ownerGeneration) {
          conversationRef.current = interrupted;
          setConversation(interrupted);
        }
        if (correlation) {
          try {
            if (settlementAuthority) {
              await turnFinalizationCoordinator.finalizeInterruptedTurn({
                projection: interrupted,
                authority: settlementAuthority,
              }, {
                loadActiveEvidence: loadActiveSettlementEvidence,
                saveInterruptedProjection: saveInterruptedTurnLifecycle,
                cleanupLease: releaseDurablePiInvocationLease,
              });
              if (selectedJourneyRef.current === ownerJourneyId) {
                setTurnRecoveryError(undefined);
                setTurnRecoveryBusy(false);
              }
              await refreshTurnJournalEvidence(ownerJourneyId);
            } else {
              await saveDedicatedJourneyConversation(interrupted);
            }
          } catch (error) {
            dispatchJourneyRuntime({
              type: "append_warning", workspace: identityWorkspace(runtimeIdentity), identity: runtimeIdentity,
              message: error instanceof Error ? error.message : String(error),
            });
          }
        }
        // CR159 reopened: the refusal is read here, by the failure, because restore cannot be relied
        // on to read it. A refused run is marked finalizing by `agent_end`, restore hands back the
        // in-memory conversation while it is, and the lease release that triggers restore happens
        // inside that window. Field, 2026-10-22: three refusals, no reason shown.
        const failedRunAuthority = runAuthority;
        if (runFailed && mode === "live" && failedRunAuthority) {
          const refusal = await readProviderRefusalAfterLiveFailure(
            {
              journeyId: failedRunAuthority.journeyId,
              threadId: failedRunAuthority.threadId,
              generation: failedRunAuthority.generation,
              piSessionId: failedRunAuthority.piSessionId,
            },
            () => inspectDedicatedPiTranscript(
              failedRunAuthority.journeyId,
              failedRunAuthority.threadId,
              failedRunAuthority.generation,
              failedRunAuthority.piSessionId,
              failedRunAuthority.piSessionFile,
              false,
              turnHistoryScope,
            ),
          );
          if (refusal
            && selectedJourneyRef.current === ownerJourneyId
            && conversationRef.current.id === baseConversation.id
            && conversationRef.current.liveIdentity.generation === ownerGeneration) {
            setInactiveNativeAttempt(refusal);
          }
        }
        dispatchJourneyRuntime({ type: "finalization_finished", identity: runtimeIdentity });
      } else if (correlation && settlementAuthority) {
        dispatchJourneyRuntime({ type: "finalization_started", identity: runtimeIdentity });
        // CR119: time this settlement phase by phase. The collector is keyed by Journey because
        // finalization is serialized per Journey; its record is written once, below, after the
        // outcome is known, and a failure to write it is noted but never fails the turn.
        const timing = settlementTimingRegistry.begin({
          journeyId: ownerJourneyId,
          runId: settlementAuthority.runId,
          turnId: settlementAuthority.turnId,
          generation: settlementAuthority.generation,
        });
        const finishingSince = Date.now();
        const unsubscribeTiming = timing.subscribe((phase) => {
          setFinishingPhases((current) => ({ ...current, [ownerJourneyId]: { phase, since: finishingSince } }));
        });
        let settlementOutcome: "settled" | "failed" = "failed";
        // CR121: the reason travels into the timing record. The catch below already computes it for
        // the surface and used to drop it, which left every failed record saying only that something
        // failed somewhere.
        let settlementFailureReason: string | undefined;
        try {
          await turnFinalizationCoordinator.finalizeCompletedTurn({
            authority: settlementAuthority,
            correlation,
            projection: runConversation,
            decorate: (settled) => {
              runRuntimeProjection = reduceRuntimeProjection(runRuntimeProjection, { type: "done" });
              return attachTerminalAgentActionEvidence(
                settled,
                createTerminalAgentActionEvidence({ correlation, projection: runRuntimeProjection }),
              );
            },
          }, finalizationPorts);
          settlementOutcome = "settled";
          setExactSettlementError(settlementAuthority, undefined);
          recordSyncAttempt(ownerJourneyId, { kind: "succeeded", at: new Date().toISOString() });
        } catch (error) {
          settlementFailureReason = error instanceof Error ? error.message : String(error);
          setExactSettlementError(settlementAuthority, settlementFailureReason);
          recordSyncFailureOrDeferral(ownerJourneyId, error);
        } finally {
          unsubscribeTiming();
          setFinishingPhases((current) => {
            if (!(ownerJourneyId in current)) return current;
            const { [ownerJourneyId]: _ended, ...rest } = current;
            return rest;
          });
          const timingRecord = settlementTimingRegistry.end(ownerJourneyId, settlementOutcome, settlementFailureReason);
          if (timingRecord) {
            void appendSettlementTiming(timingRecord, (reason) => {
              console.warn(`settlement timing not recorded for ${ownerJourneyId}: ${reason}`);
            });
          }
          // CR151: the record is the key, not this moment. `end` has already deleted the collector, so
          // if the abandonment act reaches the same Journey afterwards it receives `undefined` and stays
          // silent — one settlement cannot announce itself twice.
          announceSettlement({
            record: timingRecord,
            enabled: turnCompletionSoundRef.current,
            toneId: turnCompletionToneIdRef.current,
            play: playTurnCompletionTone,
          });
          dispatchJourneyRuntime({ type: "finalization_finished", identity: runtimeIdentity });
          await refreshTurnJournalEvidence(ownerJourneyId);
        }
      }
    }
    // A completed answer is ready for attention even when Mirror synchronization remains debt.
    // Failed/cancelled turns retain their existing notices and do not masquerade as Finished.
    if (runTerminal === undefined) {
      dispatchJourneyFinishedAttention({
        type: "run_finished",
        journeyId: ownerJourneyId,
        selected: selectedJourneyRef.current === ownerJourneyId,
        at: Date.now(),
        // The answer is in the conversation the run belonged to, which need not be the Journey's own.
        owner: runAuthority ? journeyWorkOwnerOf(runAuthority) : undefined,
      });
      // CR431: the phrase of what the turn did, from its final answer, in the Journey's language. The shell sends nothing
      // with no key or the setting off; with no phrase the line keeps what it had.
      const turnAt = runAdmittedAt;
      const answer = finalAnswerOf(finalAnswer);
      if (mode === "live" && turnAt && answer) {
        const language = (keptJourneyLanguage(journeyLanguageById, ownerJourneyId) ?? newJourneyDefault).name;
        void requestTurnPhrase(answer, language).then((phrase) => {
          if (!phrase) return;
          setTurnPhrases((current) => recordTurnPhrase(current, ownerJourneyId, phrase, turnAt));
          // The conversation's own line, when the turn was in one that is not the Journey's own.
          const threadId = runAuthority?.threadId;
          if (threadId) setWorkedConversations((current) => recordConversationPhrase(current, { journeyId: ownerJourneyId, threadId }, phrase, turnAt));
        });
      }
    }
    // CR259: a queue still on its way when the turn ends either reached the agent or did not.
    if (queued && compactionQueuesRef.current[queued.key]?.state === "sending") {
      updateCompactionQueues((current) => runReachedAgent
        ? removeQueue(current, queued.key)
        : holdQueue(current, queued.key, "Not sent: the turn ended before the agent took them."));
    }
    if (runStartReservationRef.current === runtimeIdentity) runStartReservationRef.current = undefined;
    setRunStartReservation((current) => current === runtimeIdentity ? undefined : current);
    return true;
  }

  // CV-015.DS-002.US-1: the desk of the persona whose place is open, read again after a setup.
  useEffect(() => {
    if (!runtimeBindingReady || !selectedPersonaId) return;
    const personaId = selectedPersonaId;
    let cancelled = false;
    personaDeskState(personaId)
      .then((state) => { if (!cancelled) setPersonaDesks((current) => ({ ...current, [personaId]: { status: "read", state } })); })
      .catch((error) => {
        if (!cancelled) setPersonaDesks((current) => ({ ...current, [personaId]: { status: "failed", reason: error instanceof Error ? error.message : String(error) } }));
      });
    return () => { cancelled = true; };
  }, [runtimeBindingReady, selectedPersonaId, personaDeskNonce]);

  // CV-015.DS-005: the sidebar needs to know which personas have a desk, so every listed persona's desk is read once
  // (the open persona's is read again after a setup, above).
  useEffect(() => {
    if (!runtimeBindingReady || personaListReading.state !== "ready") return;
    let cancelled = false;
    for (const { id: personaId } of personaListReading.personas) {
      if (personaDesks[personaId]) continue;
      personaDeskState(personaId)
        .then((state) => { if (!cancelled) setPersonaDesks((current) => ({ ...current, [personaId]: { status: "read", state } })); })
        .catch((error) => {
          if (!cancelled) setPersonaDesks((current) => ({ ...current, [personaId]: { status: "failed", reason: error instanceof Error ? error.message : String(error) } }));
        });
    }
    return () => { cancelled = true; };
    // `personaDesks` is read only for what is missing; reading again on each answer would loop.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [runtimeBindingReady, personaListReading]);

  // CV-015.DS-002.US-1: the desk is made. The place opens its conversation there and the setup message waits in
  // the composer, written for the person to read, change and send; it never replaces what they had written.
  async function afterDeskSetUp(personaId: string, personaName: string, desk: string, language: JourneyLanguage) {
    const key = personaSubjectKey(personaId);
    if (!key) return;
    setPersonaDesks((current) => ({ ...current, [personaId]: { status: "read", state: { state: "ready", desk } } }));
    // RS045.CR425: an image or a medal kept on this device means the agent draws no icon.
    const message = deskOpeningMessage({ id: personaId, name: personaName, desk, hasImage: Boolean(personaImages[personaId]) }, language);
    if (journeyThreadState.kind === "ready" && selectedJourneyRef.current === key) {
      if (placeOpeningOver(draftRef.current)) {
        setJourneyComposerDraft(key, message);
        setOpeningPlacement({ journeyId: key });
        showConversation();
        focusComposer();
      }
      return;
    }
    await startSelectedJourney(false, message);
  }

  // US-2: Set up desk again, from the row's menu. The persona's place opens first; once its desk is read, the app's
  // sections are brought up to this version's text, in the language the briefing names, and the same message as
  // Start and set up is placed, never over the person's own words. A desk with none is the setup surface already.
  useEffect(() => {
    if (!personaDeskAgain || selectedPersonaId !== personaDeskAgain || personaDeskGateNow === "wait") return;
    const personaId = personaDeskAgain;
    const read = personaDesks[personaId];
    setPersonaDeskAgain(undefined);
    if (personaDeskGateNow !== "open" || read?.status !== "read" || read.state.state !== "ready") return;
    const desk = read.state.desk;
    const name = selectedJourneyItem.name;
    setPersonaDeskNote(undefined);
    void (async () => {
      if (!placeOpeningOver(draftRef.current)) {
        setPersonaDeskNote({ personaId, message: DESK_AGAIN_COMPOSER_NOTE });
        return;
      }
      try {
        const done = await bringDeskUpToDate({ read: readPersonaBriefing, write: writePersonaBriefing }, { id: personaId, name }, newJourneyDefault);
        if (personaOfSubject(selectedJourneyRef.current) !== personaId || !placeOpeningOver(draftRef.current)) return;
        await afterDeskSetUp(personaId, name, desk, done.language);
      } catch (error) {
        setPersonaDeskNote({ personaId, message: deskAgainWriteFailure(error instanceof Error ? error.message : String(error)) });
      }
    })();
  }, [personaDeskAgain, selectedPersonaId, personaDeskGateNow, personaDesks]);

  // CV-017.DS-004.TS-1: the message of "Start and set up", from the facts the app knows now. The folder is
  // the one read for the Journey's turns, so what the message says is what Pi receives.
  function setupMessageFor(journeyId: string, journeyName: string, description: string | undefined): string {
    const reading = journeyWorkspaceReadingRef.current;
    return openingMessage({
      id: journeyId,
      name: journeyName,
      chain: journeyBreadcrumb(journeyRegistry, journeyId).slice(0, -1),
      description,
      folder: reading?.journeyId === journeyId ? reading.preview.path : undefined,
    }, keptJourneyLanguage(journeyLanguageById, journeyId));
  }

  // CR217: a saved name shows at once in every bubble of this persona, as CR216 keeps it, from the dialog or
  // from the persona's own views (CV-015.DS-004).
  function afterPersonaSaved(saved: Persona) {
    setPersonaNames((current) => namesAfterSave(current, saved));
    // CR221: the row of a saved persona shows its new name at once.
    setPersonaListReading((current) => ({ ...current, personas: personaListAfterSave(current.personas, saved) }));
  }

  // DS-002.US-2: the setup message placed again in the persona's own composer, so its place shows Conversation.
  function setUpPersonaDeskAgain(personaId: string) {
    setPersonaDeskNote(undefined);
    setPersonaDeskAgain(personaId);
    setPersonaDeskNonce((nonce) => nonce + 1);
    showPersonaView(personaId, "chat");
    selectPersonaConversation(personaId);
  }

  // CR375: the app's Language and Working Agreement sections, in this version's text and in the language the
  // Journey already has (the one this device keeps, else the one its Language section names, else the
  // default for new Journeys), written before any setup message that relies on them. A Journey that never
  // had them gets them; one that has them gets this version's; every other line of the briefing stays.
  async function writeSetupSections(journeyId: string) {
    const briefing = await readJourneyBriefing(journeyId);
    const language = checkBriefing(briefing.content, journeyId, keptJourneyLanguage(journeyLanguageById, journeyId)).language ?? newJourneyDefault;
    await writeWorkingAgreement(journeyId, language);
    setJourneyBriefingReadNonce((nonce) => nonce + 1);
  }

  // CV-017.DS-004.US-3 and CR375 (CV-017.DS-006.US-1): the level card's action, Set up again in the
  // Journey's menu and in its briefing. The same message as Start and set up, through the same function,
  // after the app's sections are brought up to date, and, like it, never over text in the composer.
  async function setUpJourneyAgain() {
    if (!placeOpeningOver(draftRef.current)) return;
    const journeyId = selectedJourney;
    const journeyName = selectedJourneyItem.name;
    const description = selectedJourneyItem.description;
    setSetupWriteError(undefined);
    try {
      await writeSetupSections(journeyId);
    } catch (error) {
      setSetupWriteError({ journeyId, message: error instanceof Error ? error.message : String(error) });
      return;
    }
    if (selectedJourneyRef.current !== journeyId || !placeOpeningOver(draftRef.current)) return;
    setJourneyComposerDraft(journeyId, setupMessageFor(journeyId, journeyName, description));
    setOpeningPlacement({ journeyId });
    showConversation();
    focusComposer();
  }

  async function startSelectedJourney(setUp = false, deskMessage?: string, firstMessage?: string) {
    // CR107: provisioning needs a validated binding and a free native slot for this Journey.
    // It deliberately does not require the global absence of runs: work in an unrelated
    // Journey is not a conflict, and treating it as one excluded most Journeys from the app.
    if (!journeyStart.canStart || journeyThreadState.kind !== "absent" || startingJourneyId) return;
    const ownerJourneyId = selectedJourney;
    const ownerJourneyName = selectedJourneyItem.name;
    const ownerJourneyDescription = selectedJourneyItem.description;
    setStartingJourneyId(ownerJourneyId);
    setJourneyStartPhase(setUp ? "writing_briefing" : "reserving_operation");
    setJourneyStartError(undefined);
    try {
      // CR375: the setup message relies on the app's sections, which a Journey the app did not set up lacks
      // and an older one has in an older version; a briefing that cannot be written stops the start.
      if (setUp) await writeSetupSections(ownerJourneyId);
      if (setUp && selectedJourneyRef.current === ownerJourneyId) setJourneyStartPhase("reserving_operation");
      const thread = await provisionNautilusJourneyThread(ownerJourneyId, ownerJourneyName, (phase) => {
        if (selectedJourneyRef.current === ownerJourneyId) setJourneyStartPhase(phase);
      });
      if (selectedJourneyRef.current !== ownerJourneyId) return;
      const classified = classifyNautilusJourneyThread(thread, ownerJourneyId);
      if (classified.kind !== "ready") throw new Error("activation_receipt_invalid");
      const dedicatedConversation = createDedicatedJourneyConversation({ thread, initialMessages: [] });
      conversationRef.current = dedicatedConversation;
      setConversation(dedicatedConversation);
      setJourneyThreadState(classified);
      setPiContextState("not_initialized");
      // CV-017.DS-004.US-1: Start and set up only places the message, written for the person to read,
      // change and send. It never replaces what they had already written, and nothing is sent.
      if (setUp && placeOpeningOver(draftRef.current)) {
        setJourneyComposerDraft(ownerJourneyId, setupMessageFor(ownerJourneyId, ownerJourneyName, ownerJourneyDescription));
        setOpeningPlacement({ journeyId: ownerJourneyId });
        showConversation();
        focusComposer();
      }
      // CV-015.DS-002.US-1: a persona's desk was just set up; its message is placed the same way.
      if (deskMessage !== undefined && placeOpeningOver(draftRef.current)) {
        setJourneyComposerDraft(ownerJourneyId, deskMessage);
        setOpeningPlacement({ journeyId: ownerJourneyId });
        showConversation();
        focusComposer();
      }
      // RS034 CR404: My Mirror's message is placed the same way, and sent once the conversation is ready.
      if (firstMessage !== undefined && placeOpeningOver(draftRef.current)) {
        setJourneyComposerDraft(ownerJourneyId, firstMessage);
        setFirstSend({ journeyId: ownerJourneyId, content: firstMessage });
        showConversation();
      }
    } catch (error) {
      if (selectedJourneyRef.current === ownerJourneyId) {
        setJourneyStartError(error instanceof Error ? error.message : String(error));
      }
    } finally {
      setStartingJourneyId((current) => current === ownerJourneyId ? undefined : current);
      setJourneyStartPhase(undefined);
    }
  }

  // RS034 CR404: My Mirror starts as Start without setting up does, with no folder and no briefing written,
  // and its message is the one start message that is sent.
  async function startMyMirror() {
    const journeyId = selectedJourney;
    const language = keptJourneyLanguage(journeyLanguageById, journeyId) ?? newJourneyDefault;
    // RS034 CR420: the Mirror Guide answers here from the first turn, by the choice the person can change.
    updatePersonaChoices(withMirrorGuide(personaChoicesRef.current, conversationDraftKey(journeyId)));
    await startSelectedJourney(false, undefined, howDoIStartMessage(language));
  }

  // RS034 CR439: Skip starts My Mirror's conversation without a message, the Guide chosen as Start now chooses it.
  async function skipMyMirrorStart() {
    const journeyId = selectedJourney;
    updatePersonaChoices(withMirrorGuide(personaChoicesRef.current, conversationDraftKey(journeyId)));
    await startSelectedJourney();
  }

  // RS034 CR404: How do I Start sends its message when the conversation can take it, once. A message the
  // person changed or emptied before then, or a Journey left meanwhile, is not sent.
  useEffect(() => {
    const pending = firstSend;
    if (!pending || journeyThreadState.kind !== "ready") return;
    if (selectedJourney !== pending.journeyId || draftRef.current.trim() !== pending.content.trim()) {
      setFirstSend(undefined);
      return;
    }
    if (selectedInvocationAdmissionBlocked || runStartReservationRef.current) return;
    setFirstSend(undefined);
    void generatePacket("live");
  }, [firstSend, journeyThreadState, selectedJourney, conversation, selectedInvocationAdmissionBlocked]);

  function beginSyncAttempt(journeyId: string) {
    setSyncLedgers((current) => ({ ...current, [journeyId]: beginSynchronizationAttempt(current[journeyId]) }));
  }

  function recordSyncAttempt(journeyId: string, outcome: SynchronizationAttemptOutcome) {
    setSyncLedgers((current) => ({ ...current, [journeyId]: recordSynchronizationAttempt(current[journeyId], outcome) }));
  }

  function recordSyncFailureOrDeferral(journeyId: string, error: unknown) {
    const reason = error instanceof Error ? error.message : String(error);
    recordSyncAttempt(journeyId, isSilentSynchronizationDeferral(reason)
      ? { kind: "deferred", at: new Date().toISOString() }
      : { kind: "failed", at: new Date().toISOString(), reason });
  }

  function setExactSettlementError(authority: ExactSettlementIdentity, error: string | undefined) {
    setExactSettlementErrors((current) => updateExactSettlementError(current, authority, error));
  }

  async function loadConversationThreadAuthority(journeyId: string, threadId: string) {
    const root = await loadNautilusJourneyThread(journeyId);
    if (root?.threadId === threadId) return root;
    const child = (await loadDesktopConversationCatalog(journeyId))
      .find((entry) => entry.kind === "desktop_conversation" && entry.threadId === threadId);
    if (!child || child.kind !== "desktop_conversation") return undefined;
    return desktopConversationThread(journeyId, child);
  }

  const finalizationPorts = timeFinalizationPorts(createProductionFinalizationPorts({
    loadActiveEvidence: (authority) => loadActiveSettlementEvidence(authority),
    saveProjection: (projection, authority) => saveProjectedTurnLifecycle(projection, authority),
    cleanupLease: (authority) => releaseDurablePiInvocationLease(authority),
  }), settlementTimingRegistry);

  async function loadActiveSettlementEvidence(authority: JourneySettlementAuthority) {
    const [thread, persisted] = await Promise.all([
      loadConversationThreadAuthority(authority.journeyId, authority.threadId),
      // CR184: identity and the turn ledger are all this checks.
      loadDedicatedJourneyConversationMetadata(authority.journeyId, authority.generation, authority.threadId),
    ]);
    const classified = classifyNautilusJourneyThread(thread, authority.journeyId);
    const currentTurn = lastItem(persisted?.reconciliation.turns ?? []);
    if (classified.kind !== "ready" || !persisted || !currentTurn) {
      throw new Error("settlement_pre_frontier_authority_stale");
    }
    const evidence = {
      activeGeneration: classified.activeGeneration.generation,
      currentRunId: currentTurn.runId ?? "",
      currentTurnId: currentTurn.turnId,
    };
    validatePreFrontierSettlement(authority, persisted, evidence);
    return evidence;
  }

  async function saveProjectedTurnLifecycle(
    projection: JourneyConversation,
    authority: JourneySettlementAuthority,
  ): Promise<void> {
    const timed = <T,>(phase: string, operation: () => Promise<T>) => (
      settlementTimingRegistry.time(authority.journeyId, phase, operation)
    );
    await timed("save_durable_projection", () => saveActiveSettlementProjection(projection, authority));
    let catalogMessageCount = projection.messages.length;
    const settledCompaction = Object.values(projection.terminalAgentActionEvidence ?? {}).some((evidence) => (
      evidence.runId === authority.runId
      && evidence.projection.operations.some((operation) => operation.kind === "compaction" && operation.status === "completed")
    ));
    if (projection.liveIdentity.piSessionFile) {
      const segmentAuthority = {
        journeyId: authority.journeyId,
        threadId: authority.threadId,
        generation: authority.generation,
        sessionId: authority.piSessionId,
        sessionFile: projection.liveIdentity.piSessionFile,
      };
      // CR127: a stored manifest this renderer cannot parse is a diagnostic, not a reason to
      // abandon a turn that is already durable. Publication is skipped exactly as it is when no
      // manifest exists, the reason is recorded on the settlement record, and the turn settles.
      // A refresh still throws, because that path just derived the manifest and a compaction's
      // publication is not optional.
      let manifest: ConversationSegmentManifest | undefined;
      if (settledCompaction) {
        manifest = await timed("refresh_segments", () => refreshConversationSegments(segmentAuthority));
      } else {
        const loaded = await timed("load_segments", () => loadConversationSegments(segmentAuthority));
        if (loaded.kind === "unreadable") {
          settlementTimingRegistry.note(
            authority.journeyId,
            "load_segments",
            `conversation_segment_manifest_unreadable: ${loaded.reason}`,
          );
        }
        manifest = loaded.kind === "manifest" ? loaded.manifest : undefined;
      }
      if (manifest) {
        const availableProjections = partitionConversationBySegments(projection, manifest);
        const projectionsToPublish = settledCompaction
          ? availableProjections
          : availableProjections.slice(-1);
        catalogMessageCount = await timed("publish_segments", () => publishConversationSegmentProjections(
          segmentAuthority,
          projectionsToPublish,
        ));
      }
    }
    if (authority.threadId.startsWith("desktop-thread-")) {
      const updatedEntry = await timed("reconcile_catalog", () => reconcileDesktopConversationCatalogEntry({
        journeyId: authority.journeyId,
        threadId: authority.threadId,
        generation: authority.generation,
        updatedAt: lastItem(projection.messages)?.createdAt ?? new Date().toISOString(),
        messageCount: catalogMessageCount,
      }));
      updateConversationCatalogFor(authority.journeyId, (current) => current.map((entry) => (
        entry.kind === "desktop_conversation" && entry.threadId === authority.threadId ? updatedEntry : entry
      )));
    }
  }

  async function saveInterruptedTurnLifecycle(
    projection: JourneyConversation,
    authority: JourneySettlementAuthority,
  ): Promise<void> {
    await saveActiveSettlementProjection(projection, authority);
    const journal = await loadTurnJournal(authority.journeyId);
    if (journal.records.some((record) => record.authority.runId === authority.runId)) {
      await advanceTurnJournal(authority, ["admitted", "running", "terminal_durable"], "interrupted");
    }
  }

  const convergenceDeps = {
    ports: finalizationPorts,
    reconcileDeliveryDebt: (journeyId: string) => reconcilePiBackedMirrorDeliveryDebt(journeyId),
    loadProjectionByCoords: (journeyId: string, generation: number, threadId: string) => (
      loadDedicatedJourneyConversation(journeyId, generation, threadId)
    ),
    deliverPiBackedOutboxItem: (itemId: string, journeyId: string) => (
      deliverPiBackedMirrorOutboxItem(itemId, journeyId)
    ),
    loadThread: (journeyId: string, threadId: string) => loadConversationThreadAuthority(journeyId, threadId),
    inspectTranscript: (
      journeyId: string, threadId: string, generation: number, piSessionId: string, piSessionFile: string,
    ) => inspectDedicatedPiTranscript(journeyId, threadId, generation, piSessionId, piSessionFile, true),
    inspectNativeOccupancy: () => inspectPiInvocations(),
    onExactError: (
      identity: ExactSettlementIdentity | JourneySettlementAuthority,
      message: string | undefined,
    ) => setExactSettlementError(identity, message),
  };

  async function refreshTurnJournalEvidence(ownerJourneyId: string) {
    try {
      const journal = await loadTurnJournal(ownerJourneyId);
      if (selectedJourneyRef.current === ownerJourneyId) {
        setJourneyTurnJournalRecords(journal.records);
      }
    } catch {
      // Presentation evidence refresh only; durable stores stay authoritative.
    }
  }

  async function recoverPostTerminalPersistence(ownerJourneyId: string): Promise<PostTerminalRecoveryOutcome> {
    // CR116: refuse only while Pi is really executing for this Journey. The previous guard used
    // the renderer's active-or-finalizing flag, which a settlement that stopped leaves set
    // forever — so the repair route declined exactly the state it exists to heal, and the
    // Navigator had no way out but quitting. Native occupancy is the authority on whether work
    // is live; a merely `finalizing` lease means the process is gone and bookkeeping is owed.
    // CR138: Journey-grained deliberately. This repair touches the Journey's durable bookkeeping,
    // so any workspace in it that is still executing must hold it off, not only the one that
    // stalled.
    // CR166: the same guards in the same order, each now named, so an exit that is offered and
    // held off says which guard held it instead of doing nothing.
    const refusal = postTerminalRecoveryRefusal({
      inFlight: postTerminalRecoveryRef.current,
      occupancyKnown: piInvocationOccupancy.status === "known",
      nativeExecutionActive: hasActiveNativeExecutionInJourney(piInvocationOccupancy, ownerJourneyId),
      rendererStreaming: selectJourneyRuntimeEntries(journeyRuntimeStateRef.current, ownerJourneyId)
        .some(isJourneyRuntimeStreaming),
    });
    if (refusal) return { kind: "refused", reason: refusal };
    postTerminalRecoveryRef.current = true;
    let outcome: PostTerminalRecoveryOutcome = { kind: "converged" };
    setIsRetryingMirrorCommit(true);
    beginSyncAttempt(ownerJourneyId);
    try {
      // CR115: convergence does not reconcile occupancy here. Its only native mutation is lease
      // cleanup, and that path already reconciles after releasing. Reconciling unconditionally
      // walked occupancy through `reconciling` on every pass, and this routine's own trigger
      // watches that status — an idle Journey re-entered recovery forever, flickering every
      // control gated on occupancy and re-rendering the root between keystrokes.
      await turnFinalizationCoordinator.convergeDelivery(ownerJourneyId, convergenceDeps);
      recordSyncAttempt(ownerJourneyId, { kind: "succeeded", at: new Date().toISOString() });
      setExactSettlementErrors((current) => Object.fromEntries(
        Object.entries(current).filter(([, error]) => error.journeyId !== ownerJourneyId),
      ));
    } catch (error) {
      recordSyncFailureOrDeferral(ownerJourneyId, error);
      outcome = { kind: "failed", message: error instanceof Error ? error.message : String(error) };
    } finally {
      postTerminalRecoveryRef.current = false;
      setIsRetryingMirrorCommit(false);
      await refreshTurnJournalEvidence(ownerJourneyId);
    }
    return outcome;
  }

  function publishSteeringConversation(next: JourneyConversation, identity: JourneyRunIdentity) {
    if (identity.kind !== "live") return;
    steeringEvidenceByRunRef.current[identity.authority.runId] = next.steeringEvidence?.filter(
      (item) => item.runId === identity.authority.runId,
    ) ?? [];
    dispatchJourneyRuntime({ type: "conversation_snapshot", identity, conversation: next });
    if (selectedJourneyRef.current === identity.authority.journeyId
      && conversationRef.current.id === identity.authority.threadId) {
      conversationRef.current = next;
      setConversation(next);
    }
  }

  async function submitActiveSteering() {
    const identity = selectedRuntime.identity;
    const text = draftRef.current.trim();
    if (!selectedCanSteer || identity?.kind !== "live" || !text) return;
    if (pendingFileAttachments.length > 0) {
      setFileAttachmentError("File attachments cannot be added to a Steering message yet.");
      return;
    }
    let staged: JourneyConversation;
    let requestId: string;
    try {
      const result = appendPendingSteering(conversationRef.current, identity.authority, text);
      staged = result.conversation;
      requestId = result.evidence.requestId;
      publishSteeringConversation(staged, identity);
      await saveDedicatedJourneyConversation(staged);
      setJourneyComposerDraft(identity.authority.journeyId, "", true);
    } catch (error) {
      dispatchJourneyRuntime({
        type: "append_warning",
        workspace: identityWorkspace(identity),
        identity,
        message: `Steering was not staged: ${error instanceof Error ? error.message : String(error)}`,
      });
      return;
    }

    // CR187: a correction sent in the first seconds arrives before the native invocation can take
    // it. It stays pending and is asked again until the invocation has written the turn's prompt,
    // instead of being refused. The wait can outlive many stream updates, so its result is written
    // onto the run's freshest conversation, never onto the copy staged before it.
    const runId = identity.authority.runId;
    const runtimeEntry = () => selectJourneyRuntimeEntries(journeyRuntimeStateRef.current, identity.authority.journeyId)
      .find((entry) => sameJourneyRunIdentity(entry.identity, identity));
    const evidence = staged.steeringEvidence?.find((item) => item.requestId === requestId);
    const outcome = evidence
      ? await deliverSteeringWhenReady({
        steer: () => steerLivePiInvocation({
          requestId,
          sequence: evidence.sequence,
          text: evidence.text,
          runAuthority: identity.authority,
        }),
        runStillLive: () => {
          const entry = runtimeEntry();
          return Boolean(entry && isJourneyRuntimeStreaming(entry) && !entry.isFinalizingTurn);
        },
        sleep: (ms) => new Promise((resolve) => window.setTimeout(resolve, ms)),
        now: () => Date.now(),
      })
      : { kind: "rejected" as const, reason: "steering_request_missing" };
    try {
      const freshest = mergeLiveSteeringEvidence(
        runtimeEntry()?.conversationSnapshot ?? staged,
        runId,
        steeringEvidenceByRunRef.current[runId],
      );
      const next = settleSteeringDelivery(freshest, identity.authority, requestId, outcome);
      if (next) {
        publishSteeringConversation(next, identity);
        await saveDedicatedJourneyConversation(next).catch(() => undefined);
      }
    } catch (error) {
      console.warn(`steering outcome not recorded for ${requestId}: ${error instanceof Error ? error.message : String(error)}`);
    }
    if (outcome.kind === "rejected") {
      dispatchJourneyRuntime({
        type: "append_warning",
        workspace: identityWorkspace(identity),
        identity,
        message: `Steering was rejected: ${outcome.reason}`,
      });
    }
  }

  async function cancelActiveRun() {
    if (!navigationPresentation.cancelVisible || !selectedRuntime.identity) {
      return;
    }
    const identity = selectedRuntime.identity;

    try {
      await cancelExactJourneyRun(identity, { cancelInvocation: cancelLivePiInvocation });
      dispatchJourneyRuntime({
        type: "cancel_requested",
        identity,
        message: "Pi invocation cancelled.",
      });
    } catch (error) {
      dispatchJourneyRuntime({
        type: "stream_event",
        identity,
        event: { type: "error", message: error instanceof Error ? error.message : String(error) },
      });
    }
  }

  /**
   * CR132: ends the wait, not the work.
   *
   * It deliberately does not route through `finalizeInterruptedTurn`. The hung settlement's promise
   * may still resolve, and advancing the journal to `interrupted` underneath it would turn a late
   * success into a loud failure. The durable side belongs to `recoverPostTerminalPersistence`,
   * which is built for a settlement that stopped and — because this act is only offered when no
   * native lease is active — is already free to converge.
   */
  async function abandonSettlementWait() {
    const abandoning = selectedRuntime.identity;
    // CR149: evaluated against the clock at the moment of the act rather than against whatever the
    // last render believed. Previously this read a value that could be a full second stale.
    // CR161: no longer bails on a missing runtime identity. The reconciliation source of Finishing
    // has none, and an offered button that does nothing is a label that lies. The flag-clear below
    // needs the identity; the durable convergence does not.
    if (!settlementAbandonmentOffer({ ...abandonSettlementInputs, now: Date.now() }).offered) return;
    const journeyId = selectedJourney;
    setAbandonSettlementConfirmOpen(false);
    const timingRecord = settlementTimingRegistry.end(journeyId, "failed", ABANDONED_SETTLEMENT_REASON);
    if (timingRecord) {
      void appendSettlementTiming(timingRecord, (reason) => {
        console.warn(`settlement timing not recorded for ${journeyId}: ${reason}`);
      });
    }
    // CR151: an abandoned settlement sounds like a failure, because its record says `failed`. No
    // branch of its own, and no risk of doubling with the settlement block for the same reason.
    announceSettlement({
      record: timingRecord,
      enabled: turnCompletionSoundRef.current,
      toneId: turnCompletionToneIdRef.current,
      play: playTurnCompletionTone,
    });
    setFinishingPhases((current) => {
      if (!(journeyId in current)) return current;
      const { [journeyId]: _ended, ...rest } = current;
      return rest;
    });
    if (abandoning) dispatchJourneyRuntime({ type: "finalization_finished", identity: abandoning });
    void recoverPostTerminalPersistence(journeyId);
  }

  // CR145: the Navigator takes the house terminal path for a child the OS reports exited. The
  // native side measures again under its own lock and refuses a running child, so a stale offer
  // cannot kill anything. On success it emits the `done` the renderer has been waiting for; the
  // registry is then re-read so every surface updates from measurement rather than belief.
  async function releaseDeadChild() {
    if (!deadChildRelease.offered || releasingDeadChild) return;
    const { journeyId, runId } = deadChildRelease.entry.authority;
    setReleaseDeadChildConfirmOpen(false);
    setReleasingDeadChild(true);
    try {
      const reap = await reapExitedPiChild(journeyId, runId);
      if (reap.status !== "reaped") {
        console.warn(`dead child release declined for ${journeyId}/${runId}: ${reap.status}`);
      }
    } catch (error) {
      console.warn(`dead child release failed for ${journeyId}/${runId}: ${error instanceof Error ? error.message : String(error)}`);
    } finally {
      await reconcilePiInvocationOccupancy();
      await refreshTurnJournalEvidence(journeyId);
      setReleasingDeadChild(false);
    }
  }

  function requestConversationRestart() {
    if (runtimeBusy || isJourneyReloading || turnRecoveryBusy || journeyThreadState.kind !== "ready" || blockingTurnJournalRecord || dedicatedTurnBlocksNewInvocation(dedicatedTurnState)) return;
    setJourneyMenuOpen(false);
    setRestartConfirmationOpen(true);
    setJourneyReloadStatus(undefined);
  }

  async function confirmConversationRestart() {
    if (runtimeBusy || isJourneyReloading || journeyThreadState.kind !== "ready" || dedicatedTurnBlocksNewInvocation(dedicatedTurnState)) return;
    const ownerJourneyId = selectedJourney;
    const previousGeneration = journeyThreadState.activeGeneration.generation;
    setIsJourneyReloading(true);
    setJourneyReloadStatus("Checking durable turn recovery…");
    try {
      const journal = await loadTurnJournal(ownerJourneyId);
      const blockingRecord = findBlockingTurnJournalRecord(
        journal,
        ownerJourneyId,
        previousGeneration,
        journeyThreadState.thread.threadId,
        selectedActiveNativeLease?.authority.runId,
      );
      if (blockingRecord) {
        setJourneyTurnJournalRecords(journal.records);
        setRestartConfirmationOpen(false);
        throw new Error("Mirror is still preparing the previous message. Try again when the conversation is ready.");
      }
      setJourneyReloadStatus("Reserving next generation…");
      const childEntry = selectedConversationEntry?.kind === "desktop_conversation"
        ? selectedConversationEntry
        : undefined;
      const thread = childEntry
        ? await restartDesktopConversation({ journeyId: ownerJourneyId, conversationId: childEntry.conversationId })
            .then((updated) => {
              updateConversationCatalogFor(ownerJourneyId, (current) => current.map((entry) => entry.conversationId === updated.conversationId ? updated : entry));
              return desktopConversationThread(ownerJourneyId, updated);
            })
        : await restartNautilusJourneyThread(ownerJourneyId, selectedJourneyItem.name, (phase) => {
            if (selectedJourneyRef.current !== ownerJourneyId) return;
            const labels: Record<string, string> = {
              reserving_generation: "Reserving next generation…",
              creating_pi_session: "Creating native Pi session…",
              creating_mirror_conversation: "Creating Mirror conversation…",
              activating_journey_context: "Activating Journey context…",
              verifying_replacement: "Verifying replacement authority…",
              switching_generation: "Switching active generation…",
            };
            setJourneyReloadStatus(labels[phase] ?? "Resetting agent context…");
          });
      if (selectedJourneyRef.current !== ownerJourneyId) return;
      const classified = classifyNautilusJourneyThread(thread, ownerJourneyId);
      if (classified.kind !== "ready" || classified.activeGeneration.generation !== previousGeneration + 1) {
        throw new Error("Restart did not publish the expected next generation.");
      }
      const restartedConversation = createDedicatedJourneyConversation({ thread, initialMessages: [] });
      await saveDedicatedJourneyConversation(restartedConversation);
      conversationRef.current = restartedConversation;
      setConversation(restartedConversation);
      setJourneyThreadState(classified);
      setJourneyComposerDraft(ownerJourneyId, "", true);
      setPendingFileAttachments([]);
      setFileAttachmentMaxFiles(MAX_FILE_ATTACHMENTS);
      setFileAttachmentError(undefined);
      setFileDropActive(false);
      dispatchJourneyRuntime({ type: "reset", workspace: selectedWorkspace });
      setPiContextState("not_initialized");
      setJourneyPreferences((preferences) => markJourneyRecent(preferences, ownerJourneyId));
      setRestartConfirmationOpen(false);
      setJourneyReloadStatus(`Generation ${classified.activeGeneration.generation} is ready. Previous conversation preserved.`);
    } catch (error) {
      const message = error instanceof Error ? error.message : String(error);
      setJourneyReloadStatus(`Restart failed. The current generation remains active. ${message}`);
    } finally {
      setIsJourneyReloading(false);
    }
  }

  async function performRecoveryRoute(route: ConversationRecoveryRouteId) {
    if (activeRecoveryRoute) return;
    if (route === "start_new_conversation") {
      requestBlankDesktopConversation();
      return;
    }
    if (route === "reset_agent_context") {
      requestConversationRestart();
      return;
    }
    setActiveRecoveryRoute(route);
    try {
      if (route === "retry_mirror_sync") {
        await recoverPostTerminalPersistence(selectedJourney);
      }
    } finally {
      setActiveRecoveryRoute(undefined);
    }
  }

  // The store is the authority: state advances only after the write lands, so a failed
  // publish never leaves the surface showing intents that were not saved.
  async function persistModelIntents(next: ModelIntents) {
    setModelIntentsBusy(true);
    setModelIntentsMessage(undefined);
    setModelIntentsError(false);
    try {
      await saveModelIntents(next);
      setModelIntents(next);
    } catch (error) {
      setModelIntentsError(true);
      setModelIntentsMessage(error instanceof Error ? error.message : String(error));
    } finally {
      setModelIntentsBusy(false);
    }
  }

  /**
   * CR158: takes an update rather than a value. A caller cannot hand in a baseline, so a caller
   * cannot hand in a stale one; the update is applied against the writer's own baseline after the
   * queue grants it a turn. The transport, the serialisation and the merge order live in
   * `agentSettingsWriter.ts`; what stays here is the surface state the Navigator sees.
   */
  async function persistAgentSettings(update: AgentSettingsUpdate, successMessage: string) {
    setAgentSettingsState("saving");
    setAgentSettingsMessage(undefined);
    const outcome = await agentSettingsWriterRef.current.enqueue(update);
    if (outcome.status === "failed") {
      setAgentSettingsState("error");
      setAgentSettingsMessage(outcome.error instanceof Error ? outcome.error.message : String(outcome.error));
      return false;
    }
    setAgentSettings(outcome.settings);
    setAgentSettingsState("ready");
    setAgentSettingsMessage(successMessage);
    return true;
  }

  async function saveOnboardingAgentProfile() {
    const selectedModel = onboardingModelOptions.find(
      (model) => modelOptionValue(model) === onboardingModelDraft,
    );
    if (!selectedModel) {
      setAgentSettingsMessage("Choose one of the models available through Pi.");
      return;
    }
    const saved = await persistAgentSettings((current) => ({
      ...current,
      globalProfile: {
        ...current.globalProfile,
        model: selectedModel,
        thinkingLevel: "pi-default",
        invocationMode: "mirror",
      },
    }), "Model saved on this device.");
    if (saved) {
      setProviderInvocationMode("mirror");
      setAgentProfileConfigured(true);
    }
  }

  async function saveGlobalAgentProfile() {
    try {
      const model = modelFromOptionValue(globalModelDraft);
      await persistAgentSettings((current) => ({
        ...current,
        globalProfile: {
          model,
          thinkingLevel: globalThinkingDraft,
          invocationMode: current.globalProfile.invocationMode,
        },
      }), "Global agent defaults saved on this device.");
    } catch (error) {
      setAgentSettingsMessage(error instanceof Error ? error.message : String(error));
    }
  }

  async function saveSelectedJourneyAgentOverride() {
    try {
      const override = {
        model: journeyModelDraft === "inherit" ? undefined : modelFromOptionValue(journeyModelDraft),
        thinkingLevel: journeyThinkingDraft === "inherit" ? undefined : journeyThinkingDraft,
      };
      const saved = await persistAgentSettings(
        (current) => setJourneyAgentOverride(current, selectedJourney, override),
        `Agent profile saved for ${selectedJourneyItem.name}.`,
      );
      if (saved) setJourneyAgentProfileOpen(false);
    } catch (error) {
      setAgentSettingsMessage(error instanceof Error ? error.message : String(error));
    }
  }

  /**
   * CR154: the full selector is opened from inside a conversation, so a pick here is that
   * conversation's own choice — the same grain the intents beside it write. The Journey remains
   * reachable through its own button in the same dialog, because that grain is used.
   */
  async function saveSelectedConversationAgentOverride() {
    try {
      const saved = await persistAgentSettings(
        (current) => setConversationAgentOverride(current, selectedWorkspace, {
          model: journeyModelDraft === "inherit" ? undefined : modelFromOptionValue(journeyModelDraft),
          thinkingLevel: journeyThinkingDraft === "inherit" ? undefined : journeyThinkingDraft,
        }),
        "This conversation now uses its own model.",
      );
      if (saved) setJourneyAgentProfileOpen(false);
    } catch (error) {
      setAgentSettingsMessage(error instanceof Error ? error.message : String(error));
    }
  }

  // CR154: reaching the global default from this dialog has to clear both finer grains, exactly as
  // the menu entry of the same name does, or the label would be false while this conversation's own
  // choice stayed in force.
  async function resetSelectedJourneyAgentOverride() {
    const saved = await persistAgentSettings(
      (current) => setConversationAgentOverride(
        setJourneyAgentOverride(current, selectedJourney, {}),
        selectedWorkspace,
        {},
      ),
      `${selectedJourneyItem.name} now inherits global agent defaults.`,
    );
    if (saved) setJourneyAgentProfileOpen(false);
  }

  /**
   * CR154: this menu sits inside a conversation, so a pick here is the conversation's own choice.
   * It used to write the Journey's override, which is why two conversations in one Journey could not
   * disagree about the model and why returning to one showed the other's pick.
   *
   * The Settings Journey panel still writes the Journey grain. That control is named for the Journey
   * and offers an explicit inherit option; this one is named for nothing but the pick.
   */
  // CR256: the menu resolves which of the intent's providers serves, so the binding arrives with it.
  async function applyModelIntent(intent: ModelIntent, binding: ModelIntentBinding) {
    setModelIntentMenuOpen(false);
    await persistAgentSettings(
      (current) => setConversationAgentOverride(current, selectedWorkspace, {
        model: binding.model,
        thinkingLevel: binding.thinkingLevel,
      }),
      `This conversation now uses “${intent.label}” with ${binding.model.provider}/${binding.model.model}.`,
    );
  }

  // CR154: the precise inverse of the pick above — it gives up this conversation's own choice and
  // leaves the Journey's override standing, which "Use global defaults" deliberately does not.
  async function followJourneyAgentDefaultHere() {
    await persistAgentSettings(
      (current) => setConversationAgentOverride(current, selectedWorkspace, {}),
      `This conversation now follows ${selectedJourneyItem.name}.`,
    );
  }

  /**
   * CR154: reaching the global default from inside a conversation has to clear both finer grains, or
   * the entry's own label would be false — clearing only the Journey's override would leave this
   * conversation's choice in force and the global default unreached.
   */
  async function useGlobalAgentDefaultsHere() {
    await persistAgentSettings(
      (current) => setConversationAgentOverride(
        setJourneyAgentOverride(current, selectedJourney, {}),
        selectedWorkspace,
        {},
      ),
      `${selectedJourneyItem.name} now inherits global agent defaults.`,
    );
  }

  function openJourneyAgentProfileSelector() {
    setAgentSettingsMessage(undefined);
    setJourneyAgentProfileOpen(true);
  }

  async function restoreDefaultAgentSettings() {
    const defaults = createDefaultAgentSettings();
    // CR158: the only update here that ignores `current` on purpose. A command named "restore
    // defaults" means to discard what is there, including anything in flight.
    await persistAgentSettings(() => defaults, "Nautilus agent defaults restored.");
    setProviderInvocationMode(defaults.globalProfile.invocationMode);
  }

  function applyProviderConfiguration() {
    const nextConfig = createProviderConfig({
      command: providerCommand,
      argsText: providerArgsText,
      useStdin: providerUseStdin,
      safeTestMode: providerSafeTestMode,
      invocationMode: agentSettings.globalProfile.invocationMode,
    });
    setProviderConfig(nextConfig);
    setProviderCommand(nextConfig.command);
    setProviderArgsText(providerConfigToArgsText(nextConfig));
    setProviderUseStdin(nextConfig.useStdin);
    setProviderSafeTestMode(nextConfig.safeTestMode);
  }

  function resetProviderConfiguration() {
    setProviderConfig(defaultPiProviderConfig);
    setProviderCommand(defaultPiProviderConfig.command);
    setProviderArgsText(providerConfigToArgsText(defaultPiProviderConfig));
    setProviderUseStdin(defaultPiProviderConfig.useStdin);
    setProviderSafeTestMode(defaultPiProviderConfig.safeTestMode);
  }

  /**
   * CR137: `disclose` defaults to true, so the three callers that mean "open this list" are
   * unchanged and the diff shows only the one caller that opts out.
   *
   * The read-only mode exists because restoring a selection needs this Journey's entries and must
   * not pay for them with the Navigator's disclosure state. The field established that it does:
   * with the group collapsed, the restore reopened it and persisted that, which is CR133's
   * *"reload preserves expansion choices"* failing. Publishing into `conversationCatalogs` is not
   * optional even in read-only mode — `selectedConversationEntry` is derived from it, and without
   * that entry the conversation-load effect falls back to the Journey's root thread, which is the
   * two-surfaces-disagree defect CR137 exists to remove.
   */
  async function expandJourneyConversations(
    ownerJourneyId: string,
    options: { disclose?: boolean } = {},
  ): Promise<ConversationCatalogEntry[] | undefined> {
    if (!ownerJourneyId) return undefined;
    const disclose = options.disclose !== false;
    // CR133: revealing what is inside a Journey is not going there. This used to call
    // selectJourney first, so a disclosure moved the transcript, the Composer target and run
    // ownership for what the Navigator meant as a look. Reading a non-selected Journey's
    // thread is read-only: load_journey_thread reads a file and provisions nothing.
    if (disclose) dispatchConversationExpansion({ type: "expand", journeyId: ownerJourneyId });
    // CR133's rule: a disclosing load is abandoned when its own disclosure closes, never because
    // the Navigator went to another Journey. A read-only load has no disclosure to close, and
    // inventing a second abandonment rule here would contradict that rule rather than extend it —
    // so it always completes, and the caller that asked for it decides whether the answer still
    // matters. CR137's restore already declines on its own Journey guard.
    //
    // An earlier draft of this slice abandoned a read-only load when the selected Journey changed.
    // CR133's own suite caught it, and only narrowly: its guard forbids one comparison direction
    // and the draft happened to use the other. The guard has been re-aimed to forbid reading the
    // selected Journey here at all.
    const stillWanted = () => !disclose || expandedConversationJourneyIdsRef.current.has(ownerJourneyId);
    const requestId = (conversationCatalogRequestRef.current += 1);
    setConversationCatalogs((current) => beginJourneyCatalogLoad(current, ownerJourneyId, requestId));
    setConversationActionMessage(undefined);
    await waitForCatalogLoadingFeedbackPaint();
    try {
      const rootThread = await loadNautilusJourneyThread(ownerJourneyId);
      if (!rootThread) throw new Error("Start this Journey before creating additional conversations.");
      const desktopEntries = await loadDesktopConversationCatalog(ownerJourneyId);
      const managedMirrorConversationIds = [
        ...rootThread.generations.map((generation) => generation.mirrorConversationId),
        ...desktopEntries.flatMap((entry) => entry.kind === "desktop_conversation"
          ? entry.authority.generations.map((generation) => generation.mirrorConversationId)
          : []),
      ];
      // CV-015.DS-005.US-1: a persona has no Mirror history (D4); its list is the app's catalog alone.
      const mirrorEntries = personaOfSubject(ownerJourneyId) ? [] : await loadMirrorConversationCatalog({
        journeyId: ownerJourneyId,
        rootThreadId: rootThread.threadId,
        managedMirrorConversationIds,
        limit: 50,
      });
      if (!stillWanted()) return undefined;
      const entries = [...desktopEntries, ...mirrorEntries]
        .sort((left, right) => Date.parse(right.updatedAt) - Date.parse(left.updatedAt));
      setConversationCatalogs((current) => completeJourneyCatalogLoad(current, ownerJourneyId, requestId, {
        entries,
        rootThreadId: rootThread.threadId,
      }));
      return entries;
    } catch (error) {
      if (!stillWanted()) return undefined;
      setConversationCatalogs((current) => failJourneyCatalogLoad(
        current, ownerJourneyId, requestId, error instanceof Error ? error.message : String(error),
      ));
      return undefined;
    }
  }

  /**
   * CR134: the route from the signal to the work. Because CR133 separated selection from
   * expansion, reaching the owning conversation does not need its list to be visible — which is
   * what makes this work with the sidebar compact, the Journey unexpanded, or the conversation
   * hidden. The owner's thread is resolved to a Desktop conversation through the same read-only
   * catalog path; when it cannot be resolved, landing on the Journey is the honest fallback,
   * because that is where the work is attributed.
   */
  async function navigateToJourneyWorkOwner(owner: Pick<JourneyWorkOwner, "journeyId" | "threadId">) {
    // CV-015.DS-006.US-1: a way into a persona's conversation leaves the persona's screen for its place.
    if (personaOfSubject(owner.journeyId)) setOpenPersonaId(null);
    selectJourney(owner.journeyId, "pointer");
    const loaded = journeyCatalogState(conversationCatalogs, owner.journeyId);
    const rootThreadId = resolveJourneyRootThreadId(journeyRootThreadIds, loaded.rootThreadId, owner.journeyId);
    if (rootThreadId && owner.threadId === rootThreadId) {
      dispatchConversationSelection({ type: "select_root", journeyId: owner.journeyId });
      return;
    }
    const entries = loaded.status === "ready"
      ? loaded.entries
      : await expandJourneyConversations(owner.journeyId);
    const match = entries?.find((entry) => (
      entry.kind === "desktop_conversation" && entry.threadId === owner.threadId
    ));
    if (match) {
      dispatchConversationSelection({
        type: "select_desktop", journeyId: owner.journeyId, conversationId: match.conversationId,
      });
      return;
    }
    dispatchConversationSelection({ type: "select_root", journeyId: owner.journeyId });
  }

  function requestBlankDesktopConversation(journeyId: string = selectedJourney, name?: string) {
    const journeyName = name ?? findJourneyById(journeyRegistry, journeyId)?.name ?? journeyId;
    setConversationCreateDraft(nextDesktopConversationTitle(journeyCatalogState(conversationCatalogs, journeyId).entries));
    setConversationCreateError(undefined);
    setConversationCreateTarget({ journeyId, journeyName });
  }

  async function createBlankDesktopConversation() {
    if (!conversationCreateTarget) return;
    const target = {
      ...conversationCreateTarget,
      entries: journeyCatalogState(conversationCatalogs, conversationCreateTarget.journeyId).entries,
    };
    const title = normalizeConversationTitle(conversationCreateDraft);
    const validationError = validateConversationTitle(target.entries, title);
    if (validationError || conversationActionBusy) {
      setConversationCreateError(validationError);
      return;
    }
    setConversationActionBusy(true);
    setConversationCreateError(undefined);
    setConversationActionMessage("Creating dedicated Desktop authority…");
    try {
      const created = await createDesktopConversation({
        journeyId: target.journeyId,
        journeyName: target.journeyName,
        title,
      });
      updateConversationCatalogFor(target.journeyId, (current) => [created, ...current]);
      // Like choosing a conversation in a group, creating one there goes to it.
      selectJourney(target.journeyId, "pointer");
      dispatchConversationSelection({ type: "select_desktop", journeyId: target.journeyId, conversationId: created.conversationId });
      setConversationCreateTarget(undefined);
      setConversationActionMessage(undefined);
    } catch (error) {
      const message = error instanceof Error ? error.message : String(error);
      setConversationCreateError(message);
      setConversationActionMessage(message);
    } finally {
      setConversationActionBusy(false);
    }
  }

  async function createConversationFromMirrorHistory(entry: Extract<ConversationCatalogEntry, { kind: "mirror_history" }>) {
    if (!MIRROR_HISTORY_SUPPORTED || !availableConversationActions(entry).includes("create_agent_handoff")) return;
    setConversationActionBusy(true);
    setConversationActionMessage("Creating dedicated Desktop authority…");
    try {
      const created = await createDesktopConversation({
        journeyId: selectedJourney,
        journeyName: selectedJourneyItem.name,
        title: nextDesktopConversationTitle(conversationCatalog),
        sourceConversationId: entry.conversationId,
        sourceMessageLimit: 30,
      });
      const prompt = createAgentHandoffPrompt({
        journeyId: selectedJourney,
        sourceConversationId: entry.conversationId,
        messageLimit: 30,
      });
      setConversationCatalog((current) => [created, ...current]);
      updateComposerDrafts((current) => updateComposerDraft(
        current, conversationDraftKey(selectedJourney, created.conversationId), prompt,
      ));
      dispatchConversationSelection({ type: "select_desktop", journeyId: selectedJourney, conversationId: created.conversationId });
      setConversationActionMessage(undefined);
    } catch (error) {
      setConversationActionMessage(error instanceof Error ? error.message : String(error));
    } finally {
      setConversationActionBusy(false);
    }
  }

  async function openSelectedMirrorHistoryInTerminal(entry: Extract<ConversationCatalogEntry, { kind: "mirror_history" }>) {
    if (!availableConversationActions(entry).includes("open_terminal_recall")) return;
    setConversationActionBusy(true);
    setConversationActionMessage("Opening bounded recalled context in Terminal…");
    try {
      await openMirrorConversationInTerminal({ journeyId: selectedJourney, conversationId: entry.conversationId, messageLimit: 30 });
      setConversationActionMessage("Terminal opened with a bounded recalled-context handoff.");
    } catch (error) {
      setConversationActionMessage(error instanceof Error ? error.message : String(error));
    } finally {
      setConversationActionBusy(false);
    }
  }

  // CR135: hiding is never gated on availability or on runtime busyness. It mutates no
  // transcript, no authority and no Mirror record, so there is nothing for it to damage.
  function hideConversationFromList(journeyId: string, entry: ConversationCatalogEntry) {
    setHiddenConversations((current) => hideConversation(current, journeyId, entry));
  }

  function revealConversationInList(journeyId: string, entry: ConversationCatalogEntry) {
    setHiddenConversations((current) => revealConversation(current, journeyId, entry));
  }

  function revealAllConversationsInList(journeyId: string) {
    setHiddenConversations((current) => revealAllConversations(current, journeyId));
  }

  // CR152: the symmetric act `revealAllConversations` has had since CR135. The entries come from
  // the group's own catalog rather than the selected Journey's, because several disclosures can be
  // open at once (CR133) and a bulk act on the wrong Journey is the worst possible version of it.
  function hideEveryOtherConversationInList(journeyId: string, keep: ConversationCatalogEntry) {
    const entries = conversationCatalogs[journeyId]?.entries ?? [];
    const result = hideEveryOtherConversation(hiddenConversations, journeyId, entries, keep);
    setHiddenConversations(result.hidden);
    setConversationActionMessage(result.skippedForCap > 0
      ? `Hid ${result.hiddenCount} conversations. ${result.skippedForCap} could not be hidden because this Journey is at its limit.`
      : result.hiddenCount === 0
        ? "There was nothing else to hide."
        : `Hid ${result.hiddenCount} conversations. Nothing was deleted.`);
  }

  // CR362: whether a Journey's runtime is at work, for the Journey a conversation line belongs to.
  function journeyRuntimeBusyFor(journeyId: string) {
    return isJourneyRuntimeActiveOrFinalizing(selectJourneyRuntime(journeyRuntimeState, journeyWorkspace(journeyId, null)));
  }

  function requestDesktopConversationDeletion(
    entry: Extract<ConversationCatalogEntry, { kind: "desktop_conversation" }>,
    journeyId: string = selectedJourney,
  ) {
    // CR308: deleting is not about one session, so any compaction in the Journey keeps it.
    if (journeyIsCompacting(compactingConversations, journeyId) || journeyRuntimeBusyFor(journeyId) || runStartReservation || conversationActionBusy) return;
    setConversationDeleteError(undefined);
    setConversationDeleteTarget({ journeyId, entry });
  }

  async function confirmDesktopConversationDeletion() {
    if (!conversationDeleteTarget) return;
    const journeyId = conversationDeleteTarget.journeyId;
    const entry = conversationDeleteTarget.entry;
    if (journeyIsCompacting(compactingConversations, journeyId) || journeyRuntimeBusyFor(journeyId) || runStartReservation || conversationActionBusy) return;
    setConversationActionBusy(true);
    setConversationDeleteError(undefined);
    setConversationActionMessage("Deleting Desktop Conversation…");
    try {
      const receipt = await deleteDesktopConversation({ journeyId, conversationId: entry.conversationId });
      updateConversationCatalogFor(journeyId, (current) => current.filter((candidate) => candidate.conversationId !== entry.conversationId));
      updateComposerDrafts((current) => {
        const next = { ...current };
        delete next[conversationDraftKey(journeyId, entry.conversationId)];
        return next;
      }, true);
      // CR135: a deleted conversation must not leave its visibility choice behind, or a later
      // conversation could inherit it through a reused identifier.
      setHiddenConversations((current) => forgetConversationVisibility(current, journeyId, entry));
      // CR137, the same hygiene for the same reason. This is not the correctness barrier — a
      // coordinate naming a conversation the catalog no longer holds is refused as
      // `conversation_missing` on restore — it is about not accumulating dead coordinates on disk.
      setLastConversationSelection((current) => forgetConversationSelection(current, journeyId, entry));
      // A line of the Activity must not outlive the conversation it points at.
      setWorkedConversations((current) => current.filter((worked) => !(worked.journeyId === journeyId && worked.threadId === entry.threadId)));
      // CR363: only the conversation on screen moves the view; deleting another one leaves it be.
      if (deletionMovesTheView(conversationSelectionRef.current, journeyId, entry.conversationId)) {
        dispatchConversationSelection({ type: "select_root", journeyId });
      }
      // The notice names where the backup is, so it stays long enough to read and copy, then leaves the window.
      const notice = conversationDeletionNotice(receipt);
      setConversationActionMessage(notice);
      window.setTimeout(() => setConversationActionMessage((current) => current === notice ? undefined : current), DELETION_NOTICE_MS);
      setConversationDeleteTarget(undefined);
    } catch (error) {
      const message = error instanceof Error ? error.message : String(error);
      setConversationDeleteError(message);
      setConversationActionMessage(message);
    } finally {
      setConversationActionBusy(false);
    }
  }

  function requestConversationRename(entry: ConversationCatalogEntry, journeyId: string = selectedJourney) {
    if (entry.kind === "mirror_history" && !availableConversationActions(entry).includes("rename_in_mirror")) return;
    setMirrorRenameTarget({ journeyId, entry });
    setMirrorRenameDraft(entry.title);
    setMirrorRenameError(undefined);
  }

  async function suggestSelectedConversationTitle() {
    const target = mirrorRenameTarget;
    if (!target || target.entry.kind !== "desktop_conversation" || conversationActionBusy
      || conversationRef.current.id !== target.entry.threadId) return;
    const excerpts = conversationRef.current.messages.slice(-8).map((message) => (
      `${message.role === "user" ? "User" : "Assistant"}: ${message.content.slice(0, 4000)}`
    )).filter((item) => item.trim());
    if (!excerpts.length) {
      setMirrorRenameError("Add at least one message before requesting a title suggestion.");
      return;
    }
    setConversationActionBusy(true);
    setMirrorRenameError(undefined);
    try {
      const suggestion = await suggestDesktopConversationTitle({
        journeyId: target.journeyId,
        conversationId: target.entry.conversationId,
        excerpts,
        config: effectiveProviderConfig,
      });
      setMirrorRenameDraft(suggestion);
      setMirrorRenameError(validateConversationTitle(conversationCatalog, suggestion, {
        kind: target.entry.kind,
        conversationId: target.entry.conversationId,
      }));
    } catch (error) {
      setMirrorRenameError(error instanceof Error ? error.message : String(error));
    } finally {
      setConversationActionBusy(false);
    }
  }

  async function confirmMirrorConversationRename() {
    const target = mirrorRenameTarget;
    if (!target || conversationActionBusy) return;
    const title = normalizeConversationTitle(mirrorRenameDraft);
    const validationError = validateConversationTitle(journeyCatalogState(conversationCatalogs, target.journeyId).entries, title, {
      kind: target.entry.kind,
      conversationId: target.entry.conversationId,
    });
    if (validationError) {
      setMirrorRenameError(validationError);
      return;
    }
    if (title === normalizeConversationTitle(target.entry.title)) return;
    setConversationActionBusy(true);
    setMirrorRenameError(undefined);
    setConversationActionMessage(target.entry.kind === "mirror_history" ? "Renaming in Mirror…" : "Renaming Desktop Conversation…");
    try {
      const renamed = target.entry.kind === "mirror_history"
        ? await renameMirrorConversation({ journeyId: target.journeyId, conversationId: target.entry.conversationId, title })
        : await renameDesktopConversation({ journeyId: target.journeyId, conversationId: target.entry.conversationId, title });
      updateConversationCatalogFor(target.journeyId, (current) => current.map((candidate) => (
        candidate.kind === target.entry.kind && candidate.conversationId === target.entry.conversationId
          ? { ...candidate, title: renamed.title }
          : candidate
      )));
      setConversationActionMessage(target.entry.kind === "mirror_history"
        ? "Canonical Mirror title updated."
        : "Desktop Conversation title updated.");
      setMirrorRenameTarget(undefined);
    } catch (error) {
      const message = error instanceof Error ? error.message : String(error);
      setMirrorRenameError(message);
      setConversationActionMessage(message);
    } finally {
      setConversationActionBusy(false);
    }
  }

  function selectJourney(journeyId: string, intent: JourneyNavigationIntent = "pointer") {
    journeyId = resolveJourneySelection(selectedJourney, journeyId, intent);
    if (journeyId === selectedJourney) return;
    // CR133: going to another Journey no longer collapses the disclosure the Navigator
    // opened, and no longer discards its loaded catalog. Both are per-Journey state now.
    setInactiveNativeAttempt(undefined);

    // CR138: Journey-grained — the target Journey's thread is not resolved yet at this point.
    const runtimeEntry = selectJourneyRuntime(journeyRuntimeState, journeyWorkspace(journeyId, null));
    const runtimeSnapshot = runtimeEntry.conversationSnapshot
      ? selectJourneyRuntimeConversationInJourney(
          journeyRuntimeState,
          journeyId,
          runtimeEntry.conversationSnapshot.liveIdentity.generation,
        )
      : undefined;
    const nextConversation = runtimeSnapshot
      ?? createJourneyConversation({ journeyId, initialMessages });
    conversationRef.current = nextConversation;
    setConversation(nextConversation);
    setConversationLoaded(false);
    setJourneyThreadState({ kind: "loading" });
    setPiContextState("checking");
    setJourneyReloadStatus(undefined);
    selectedJourneyRef.current = journeyId;
    setSelectedJourney(journeyId);
    setVisibleComposerDraft(composerDraftsRef.current[journeyId] ?? "");
    // CV-015.DS-001.US-1: a persona is never kept as the active Journey; the app opens on a Journey.
    if (!personaOfSubject(journeyId)) {
      setJourneyPreferences((preferences) => ({
        ...preferences,
        activeJourneyId: journeyId,
      }));
    }
    setPendingFileAttachments([]);
    setFileAttachmentMaxFiles(MAX_FILE_ATTACHMENTS);
    setFileAttachmentError(undefined);
    setFileDropActive(false);
  }

  // CV-015.DS-001.US-1: a persona's one conversation, selected as a Journey's is, under its key.
  function selectPersonaConversation(personaId: string) {
    const key = personaSubjectKey(personaId);
    if (!key) return;
    setOpenPersonaId(null);
    // CV-015.DS-005.US-1: the row leads to the persona's own conversation, as a Journey's row does (CR301); a way
    // back that means one of its specific conversations selects it after this.
    dispatchConversationSelection({ type: "select_root", journeyId: key });
    selectJourney(key);
  }
  selectPersonaConversationRef.current = selectPersonaConversation;

  function openJourneyTreeMenu(
    button: HTMLButtonElement,
    event: Pick<ReactMouseEvent<HTMLButtonElement> | ReactKeyboardEvent<HTMLButtonElement>, "preventDefault" | "stopPropagation">,
  ) {
    event.preventDefault();
    event.stopPropagation();
    journeyTreeButtonRef.current = button;
    setJourneyTreeMenuOpen(true);
  }

  function openPersonaTabMenu(
    button: HTMLButtonElement,
    event: Pick<ReactMouseEvent<HTMLButtonElement> | ReactKeyboardEvent<HTMLButtonElement>, "preventDefault" | "stopPropagation">,
  ) {
    event.preventDefault();
    event.stopPropagation();
    personaTabButtonRef.current = button;
    setJourneyTreeMenuOpen(false);
    setPersonaTabMenuOpen(true);
  }

  /** CR421: the list of personas read again from Mirror, as the first load reads it; the tab says it is reading. */
  function reloadPersonaList() {
    if (personaListReading.state === "loading") return;
    setPersonaTabMenuOpen(false);
    readPersonaList();
    personaTabButtonRef.current?.focus();
  }

  /** RS034 CR404: the personas read again after a turn; the tab changes only when the list did. */
  async function reloadPersonaListQuietly() {
    if (personaListReading.state === "loading") return;
    try {
      const personas = await loadPersonaList();
      setPersonaListReading((current) => (current.state === "ready" && !personaListChanged(current.personas, personas) ? current : { state: "ready", personas }));
    } catch {
      // Read again after the next turn, or by Reload in the tab's menu, which says it.
    }
  }

  async function reloadJourneyTree() {
    if (!treeOperation("reload_tree").allowed || journeyRegistryRefreshState === "refreshing") return;
    setJourneyTreeMenuOpen(false);
    setJourneyRegistryRefreshState("refreshing");
    setJourneyRegistryRefreshMessage("Reloading Journeys from Mirror…");
    try {
      const refreshedRegistry = await refreshJourneyRegistry();
      if (!applyReloadedJourneyRegistry(refreshedRegistry)) {
        throw new Error("Mirror returned an empty Journey registry.");
      }
      setJourneyRegistryRefreshState("succeeded");
      setJourneyRegistryRefreshMessage("Journey tree reloaded.");
    } catch (error) {
      setJourneyRegistryRefreshState("failed");
      setJourneyRegistryRefreshMessage(journeyAdministrationError(error));
    } finally {
      journeyTreeButtonRef.current?.focus();
    }
  }

  /** The tree just read from Mirror, put in place with what the person kept; false when it is empty. */
  function applyReloadedJourneyRegistry(refreshedRegistry: JourneyRegistry): boolean {
    const reconciled = reconcileReloadedJourneyState(refreshedRegistry, {
      selectedJourneyId: selectedJourney,
      pinnedJourneyIds: journeyPreferences.pinnedJourneyIds,
      recentJourneyIds: journeyPreferences.recentJourneyIds,
      collapsedJourneyIds,
      expandedConversationJourneyIds,
    });
    if (!reconciled) return false;
    const selectionChanged = reconciled.selectedJourneyId !== selectedJourney;
    setLoadedJourneyRegistry(refreshedRegistry);
    setJourneyPreferences((current) => ({
      ...current,
      activeJourneyId: reconciled.selectedJourneyId,
      pinnedJourneyIds: reconciled.pinnedJourneyIds,
      recentJourneyIds: reconciled.recentJourneyIds,
    }));
    if (selectionChanged && !selectedPersonaId) setSelectedJourney(reconciled.selectedJourneyId);
    setCollapsedJourneyIds(reconciled.collapsedJourneyIds);
    dispatchConversationExpansion({ type: "restore", journeyIds: [...reconciled.expandedConversationJourneyIds] });
    return true;
  }

  /**
   * RS034 CR404: the tree read again after a turn, without a word on the surface. A reload the person asked
   * for wins; a failure here is left for the next turn or for Reload Journey tree, which says it.
   */
  async function reloadJourneyTreeQuietly() {
    if (journeyRegistryRefreshState === "refreshing") return;
    try {
      const refreshedRegistry = await refreshJourneyRegistry();
      if (journeyTreeChanged(journeyRegistry, refreshedRegistry)) applyReloadedJourneyRegistry(refreshedRegistry);
    } catch {
      // Read again after the next turn.
    }
  }

  /** CR200: every branch closed at once, keeping the path to the selected Journey open. */
  function collapseAllJourneys() {
    setCollapsedJourneyIds(collapseAllJourneyIds(sidebarJourneys, selectedJourney));
  }

  function expandAllJourneys() {
    setCollapsedJourneyIds(new Set());
  }

  /**
   * CR368: what a Journey's menu offers to fold, only in the tree and only for a Journey whose
   * children the tree shows (CR199 hides the inactive ones).
   */
  function treeDisclosureOf(journeyId: string): "collapse" | "expand" | undefined {
    if (journeyListOrder !== "tree" || journeyCardsShown || journeySearch.trim()) return undefined;
    const journey = visibleSidebarJourneys.find((candidate) => candidate.id === journeyId);
    if (!journey) return undefined;
    const hasChildren = "hasVisibleChildren" in journey
      ? (journey as { hasVisibleChildren: boolean }).hasVisibleChildren
      : (journey.children?.length ?? 0) > 0;
    if (!hasChildren) return undefined;
    return collapsedJourneyIds.has(journeyId) ? "expand" : "collapse";
  }

  /**
   * CR202, after the Navigator: open the folder the line names. RS034 CR404: a Journey with no folder of
   * its own has it made by the click, as its first turn would; a registered folder that is gone is never
   * made, and what cannot be opened comes back as a sentence.
   */
  async function openSelectedJourneyWorkspace() {
    if (!selectedJourney) return;
    try {
      await openJourneyWorkspace(selectedJourney);
    } catch (error) {
      setConversationActionMessage(error instanceof Error ? error.message : String(error));
    }
  }

  /**
   * CR203: the drag, driven by pointer capture. The rows are measured on every move, because the
   * tree may shift under the hand (a message appearing, a parent opening) and a measurement taken
   * once aimed drops at the row above the one under the pointer. Every decision about where the
   * Journey would land is taken by `journeyPointerDrag` and `journeyDropTarget` rather than here.
   */
  function measureJourneyRows(): JourneyRowGeometry[] {
    const list = journeyListRef.current;
    if (!list) return [];
    return [...list.querySelectorAll<HTMLElement>("[data-journey-id]")].map((element) => {
      const rect = element.getBoundingClientRect();
      return { journeyId: element.dataset.journeyId ?? "", top: rect.top, height: rect.height };
    });
  }

  /** CR366: the pinned block of Activity, where the pin order is dragged. */
  function measurePinnedActivityRows(): JourneyRowGeometry[] {
    return [...document.querySelectorAll<HTMLElement>(".journey-activity [data-pinned-journey-id]")].map((element) => {
      const rect = element.getBoundingClientRect();
      return { journeyId: element.dataset.pinnedJourneyId ?? "", top: rect.top, height: rect.height };
    });
  }

  function beginJourneyDrag(event: ReactPointerEvent<HTMLElement>, journeyId: string, pinnedRow = false) {
    // CR366: the pin order is dragged in Activity's pinned block, the tree in the Journeys view.
    const pinnedView = pinnedRow && !journeySearch.trim();
    const begin = shouldBeginJourneyDrag({
      button: event.button,
      treeView: !pinnedRow && journeyListOrder === "tree",
      dragAllowed: treeOperation("drag", journeyId).allowed,
      pinnedView,
      onControl: (event.target as HTMLElement).closest("button") !== null,
      moveInFlight: journeyMoveInFlightRef.current,
    });
    if (!begin) return;
    journeyDragRef.current = {
      journeyId,
      mode: pinnedView ? "pinned" : "tree",
      pointerId: event.pointerId,
      element: event.currentTarget,
      origin: { x: event.clientX, y: event.clientY },
      started: false,
      moved: false,
      abandoned: false,
    };
    // A press that may become a drag must not begin a text selection: WebKit starts it at the press,
    // and refusing selection only once the drag is recognised is too late to stop it growing.
    document.addEventListener("selectstart", refuseSelectionStart);
    event.currentTarget.setPointerCapture(event.pointerId);
  }

  function continueJourneyDrag(event: ReactPointerEvent<HTMLElement>) {
    const drag = journeyDragRef.current;
    if (!drag || drag.pointerId !== event.pointerId || drag.abandoned) return;
    const point = { x: event.clientX, y: event.clientY };
    if (!drag.started) {
      if (!exceedsDragThreshold(drag.origin, point)) return;
      drag.started = true;
      drag.moved = true;
      window.getSelection()?.removeAllRanges();
      document.body.classList.add("is-dragging-journey");
      setPinnedDragActive(drag.mode === "pinned");
      setDraggedJourneyId(drag.journeyId);
      setJourneyDropMessage(undefined);
    }
    event.preventDefault();
    const ghost = journeyDragGhostRef.current;
    if (ghost) {
      ghost.style.left = `${point.x + 14}px`;
      ghost.style.top = `${point.y + 10}px`;
    }
    if (drag.mode === "pinned") {
      const row = measurePinnedActivityRows().find((candidate) => point.y >= candidate.top && point.y < candidate.top + candidate.height);
      setPinnedDropTarget((current) => {
        if (!row) return undefined;
        const position = pinnedDropPosition(point.y - row.top, row.height);
        return current?.journeyId === row.journeyId && current.position === position ? current : { journeyId: row.journeyId, position };
      });
      return;
    }
    const aimed = dropTargetUnderPointer({ point, rows: measureJourneyRows(), rootZone: journeyRootDropZone() });
    if (!aimed) {
      setJourneyDropTarget(undefined);
      return;
    }
    setJourneyDropTarget((current) => {
      if (current && current.journeyId === aimed.journeyId && current.zone === aimed.zone) return current;
      const plan = planJourneyDrop({ draggedJourneyId: drag.journeyId, targetJourneyId: aimed.journeyId, zone: aimed.zone, registry: journeyRegistry });
      return { journeyId: aimed.journeyId, zone: aimed.zone, plan };
    });
  }

  function finishJourneyDrag(event: ReactPointerEvent<HTMLElement>) {
    const drag = journeyDragRef.current;
    if (!drag || drag.pointerId !== event.pointerId) return;
    const dropping = drag.started && !drag.abandoned;
    if (drag.mode === "pinned") {
      const point = { x: event.clientX, y: event.clientY };
      const row = dropping
        ? measurePinnedActivityRows().find((candidate) => point.y >= candidate.top && point.y < candidate.top + candidate.height)
        : undefined;
      releaseJourneyDrag();
      if (!row) return;
      const position = pinnedDropPosition(point.y - row.top, row.height);
      setJourneyPreferences((preferences) => {
        const placed = placePinnedJourney(preferences.pinnedJourneyIds, drag.journeyId, row.journeyId, position);
        return placed === preferences.pinnedJourneyIds ? preferences : { ...preferences, pinnedJourneyIds: placed };
      });
      return;
    }
    const aimed = dropping
      ? dropTargetUnderPointer({ point: { x: event.clientX, y: event.clientY }, rows: measureJourneyRows(), rootZone: journeyRootDropZone() })
      : undefined;
    releaseJourneyDrag();
    if (!dropping || !aimed) return;
    const plan = planJourneyDrop({ draggedJourneyId: drag.journeyId, targetJourneyId: aimed.journeyId, zone: aimed.zone, registry: journeyRegistry });
    if (plan.outcome === "refused") {
      setJourneyDropMessage({ kind: "refused", text: plan.reason });
      return;
    }
    if (plan.outcome === "unchanged") return;
    void moveDroppedJourney(drag.journeyId, plan);
  }

  /**
   * The write takes seconds (the move, then a full reread of the tree), so the drop says "Moving…"
   * under a wait cursor until Mirror answers, then "Moved…" or the refusal. The sentence leaves on
   * its own (CR261), or at the next drag, and the new parent is opened, so a Journey dropped into a collapsed subtree
   * does not look deleted. The parent is opened only after the answer, because the answer restores
   * the collapsed set captured at the drop and would shut it again.
   */
  async function moveDroppedJourney(journeyId: string, plan: Extract<JourneyDropPlan, { outcome: "move" }>) {
    setJourneyDropMessage({ kind: "moving", text: plan.progress });
    journeyMoveInFlightRef.current = true;
    document.body.classList.add("is-moving-journey");
    let refusal: string | undefined;
    try {
      const moved = await executeJourneyMutation(
        "move_journey",
        { journeyId, parentId: plan.parentId, position: plan.position },
        false,
        (message) => { refusal = message; },
      );
      setJourneyDropMessage(dropOutcomeMessage(plan, { moved, refusal }));
      if (moved && plan.parentId !== null) {
        const parentId = plan.parentId;
        setCollapsedJourneyIds((current) => {
          if (!current.has(parentId)) return current;
          const opened = new Set(current);
          opened.delete(parentId);
          return opened;
        });
      }
    } finally {
      journeyMoveInFlightRef.current = false;
      document.body.classList.remove("is-moving-journey");
    }
  }

  /**
   * Escape gives the drag up while the button is still held. The pointer stays captured, so the
   * release that follows still reaches the row and is consumed there without moving anything.
   */
  function abandonJourneyDrag() {
    const drag = journeyDragRef.current;
    if (!drag || !drag.started || drag.abandoned) return;
    drag.abandoned = true;
    document.body.classList.remove("is-dragging-journey");
    setDraggedJourneyId(null);
    setJourneyDropTarget(undefined);
    setPinnedDropTarget(undefined);
    setPinnedDragActive(false);
  }
  abandonJourneyDragRef.current = abandonJourneyDrag;

  /** Ends the gesture however it ended: a release, a cancelled pointer or a lost capture. */
  function releaseJourneyDrag() {
    const drag = journeyDragRef.current;
    journeyDragRef.current = null;
    document.removeEventListener("selectstart", refuseSelectionStart);
    document.body.classList.remove("is-dragging-journey");
    // Only the click that belongs to this release is swallowed; one that never arrives (the
    // release landed outside the row) must not swallow the next real click.
    journeyDragClickRef.current = clickEndsADrag(drag);
    window.setTimeout(() => { journeyDragClickRef.current = false; }, 0);
    if (drag && drag.element.hasPointerCapture(drag.pointerId)) {
      drag.element.releasePointerCapture(drag.pointerId);
    }
    setDraggedJourneyId(null);
    setJourneyDropTarget(undefined);
    setPinnedDropTarget(undefined);
    setPinnedDragActive(false);
  }

  function cancelJourneyDrag(event: ReactPointerEvent<HTMLElement>) {
    if (journeyDragRef.current?.pointerId !== event.pointerId) return;
    releaseJourneyDrag();
  }

  /** The click that ends a drag must not also select the Journey it just moved. */
  function consumeJourneyDragClick(): boolean {
    const dragged = journeyDragClickRef.current;
    journeyDragClickRef.current = false;
    return dragged;
  }

  function journeyRootDropZone(): { top: number; bottom: number } | undefined {
    const rect = journeyRootDropZoneRef.current?.getBoundingClientRect();
    return rect ? { top: rect.top, bottom: rect.bottom } : undefined;
  }

  function toggleCollapsedJourney(journeyId: string) {
    setCollapsedJourneyIds((current) => {
      const next = new Set(current);
      if (next.has(journeyId)) next.delete(journeyId);
      else next.add(journeyId);
      return next;
    });
  }

  /**
   * The conversations of one Journey, as its open disclosure lists them: under a row of the Journeys
   * view and, since CR365, under a row of Activity.
   */
  /** CV-015.DS-006: how this subject's conversations ended, from the lines Activity draws for them. */
  function conversationEndsOf(subject: { id: string; name: string }) {
    const persona = personaOfSubject(subject.id);
    const rows = persona
      ? sidebarActivityInputs([], [{ key: subject.id, name: subject.name }])
      : sidebarActivityInputs(flattenJourneyRegistry(journeyRegistry).filter((journey) => journey.id === subject.id));
    return deriveConversationEnds(rows[0]?.conversations ?? []);
  }

  function renderJourneyConversations(journey: { id: string; name: string }, depth: number) {
    const visual = journeyVisual(journey.id);
    const journeyCatalog = journeyCatalogState(conversationCatalogs, journey.id);
    const journeyIsSelected = journey.id === selectedJourney;
    return (
      <FocusedConversationSidebar
        journeyId={journey.id}
        journeyName={journey.name}
        depth={depth}
        accent={visual.accent}
        selected={journeyIsSelected ? selectedConversationSpace : undefined}
        entries={journeyCatalog.entries}
        status={journeyCatalog.status === "idle" ? "loading" : journeyCatalog.status}
        error={journeyCatalog.error}
        busy={journeyIsSelected && (conversationActionBusy || selectedRuntimeBusy || Boolean(runStartReservation))}
        // CR143: derived from *this group's* Journey, never from the selected one, so a
        // mark cannot land on the wrong group when several disclosures are open (CR133).
        // Called directly rather than memoised: this is drawn inside a list of Journeys,
        // where a hook cannot run, and the scan is bounded by the registry's limit of four
        // live leases.
        work={deriveConversationWork(piInvocationOccupancy, journey.id)}
        ended={conversationEndsOf(journey)}
        phraseOf={(threadId) => conversationPhraseOf(workedConversations, journey.id, threadId)}
        actionMessage={journeyIsSelected ? conversationActionMessage : undefined}
        onCreateConversation={() => requestBlankDesktopConversation(journey.id, journey.name)}
        onSelectEntry={(entry) => {
          // CR133: clicking a conversation is navigation by design, and is the one
          // list gesture that may select a Journey. The disclosure no longer does.
          // CV-015.DS-005.US-1: a persona's conversation leaves the persona's screen for its place.
          if (personaOfSubject(journey.id)) setOpenPersonaId(null);
          if (!journeyIsSelected) selectJourney(journey.id, "pointer");
          dispatchConversationSelection({
            type: entry.kind === "desktop_conversation" ? "select_desktop" : "select_mirror",
            journeyId: journey.id,
            conversationId: entry.conversationId,
          });
        }}
        onContinueMirror={(entry) => void createConversationFromMirrorHistory(entry)}
        onOpenMirrorTerminal={(entry) => void openSelectedMirrorHistoryInTerminal(entry)}
        onRenameConversation={requestConversationRename}
        onDeleteDesktop={requestDesktopConversationDeletion}
        hiddenConversations={hiddenConversations}
        onHideConversation={(entry) => hideConversationFromList(journey.id, entry)}
        onRevealConversation={(entry) => revealConversationInList(journey.id, entry)}
        onRevealAllConversations={() => revealAllConversationsInList(journey.id)}
        // CR152: bound to *this group's* Journey, like the three above and for the same
        // reason — several disclosures can be open at once (CR133).
        onHideEveryOtherConversation={(entry) => hideEveryOtherConversationInList(journey.id, entry)}
        // CR153: one global state, so every open group shows the same toggle in the same
        // position. A deliberate consequence of the grain, not an oversight: the
        // measurement that chose global found the Mirror noise in every Journey.
        hideMirrorHistory={hideMirrorHistory}
        offerMirrorHistoryFilter={MIRROR_HISTORY_SUPPORTED && !personaOfSubject(journey.id)}
        onToggleMirrorHistoryFilter={() => setHideMirrorHistory((current) => !current)}
      />
    );
  }

  function toggleJourneyConversations(journeyId: string) {
    if (expandedConversationJourneyIds.has(journeyId)) {
      dispatchConversationExpansion({ type: "collapse", journeyId });
      setConversationActionMessage(undefined);
    } else {
      void expandJourneyConversations(journeyId);
    }
  }

  function toggleSidebarPresentation() {
    // CR365: the compact sidebar keeps its own list, so the view comes back as it was left.
    setSidebarCompact(!sidebarCompact);
    setJourneyTreeMenuOpen(false);
  }
  // CR258: the keyboard listener reads the latest toggle through this ref.
  toggleSidebarPresentationRef.current = toggleSidebarPresentation;

  function showJourneyTree() {
    chooseSidebarView("journeys");
    setSidebarCompact(false);
    setJourneyTreeMenuOpen(false);
  }

  function togglePinnedJourney(journeyId: string) {
    // Pinning is a local preference, not a Journey mutation; CR081 keeps it available while an
    // agent runs even though administrative menu actions remain disabled.
    // A new pin goes first, where the hand that pinned it will look.
    setJourneyPreferences((preferences) => ({
      ...preferences,
      pinnedJourneyIds: togglePinnedJourneyFirst(preferences.pinnedJourneyIds, journeyId),
    }));
  }

  /** The pin order is the Navigator's; the card's menu moves a pinned Journey within it. */
  function movePinnedJourneyInOrder(journeyId: string, move: PinnedMove) {
    setJourneyPreferences((preferences) => {
      const moved = movePinnedJourney(preferences.pinnedJourneyIds, journeyId, move);
      return moved === preferences.pinnedJourneyIds ? preferences : { ...preferences, pinnedJourneyIds: moved };
    });
  }

  function openJourneyItemMenu(journeyId: string, trigger: HTMLElement, x: number, y: number) {
    journeyItemMenuTriggerRef.current = trigger;
    setActivityConversationMenu(null);
    setJourneyTreeMenuOpen(false);
    setJourneyItemMenu({ journeyId, x, y });
  }

  /** A persona's menu, where its row or its tile was: the Personas tab, Activity or the collapsed rail. */
  function openPersonaRowMenu(personaId: string, trigger: HTMLElement, x: number, y: number) {
    personaMenuTriggerRef.current = trigger;
    setJourneyItemMenu(null);
    setActivityConversationMenu(null);
    setJourneyTreeMenuOpen(false);
    setPersonaMenu({ personaId, x, y });
  }

  // CV-015.DS-006.US-1: a persona's row in Activity opens the persona's menu, as its row in the Personas tab does.
  function openActivityRowMenu(journeyId: string, trigger: HTMLElement, x: number, y: number) {
    const personaId = personaOfSubject(journeyId);
    if (personaId) openPersonaRowMenu(personaId, trigger, x, y);
    else openJourneyItemMenu(journeyId, trigger, x, y);
  }

  /** The name a row of the sidebar is drawn with: a Journey's, or a persona's as Mirror names it. */
  function activityRowName(journeyId: string): string {
    const personaId = personaOfSubject(journeyId);
    if (!personaId) return findJourneyById(journeyRegistry, journeyId)?.name ?? journeyId;
    const persona = personaListReading.personas.find((entry) => entry.id === personaId);
    return persona ? personaListLabel(persona) : personaNames[personaId] ?? personaId;
  }

  // CV-017.DS-001.US-1: the folder the form would create, read as the person types. Read only; a late answer
  // for an earlier slug is dropped.
  useEffect(() => {
    if (journeyAdminDialog?.mode !== "create") return;
    const slug = journeyAdminSlug.trim();
    const chosen = journeyAdminFolderChoice === "existing" ? journeyAdminPath.trim() : "";
    if (!/^[a-z0-9][a-z0-9-]{1,78}[a-z0-9]$/.test(slug) || (journeyAdminFolderChoice === "existing" && !chosen)) {
      setJourneyGroundPreview(null); setJourneyGroundPreviewError(undefined);
      return;
    }
    let cancelled = false;
    const timer = window.setTimeout(() => {
      previewJourneyGround({ slug, parentId: journeyAdminParent || null, ...(chosen ? { folder: chosen } : {}) })
        .then((preview) => { if (!cancelled) { setJourneyGroundPreview(preview); setJourneyGroundPreviewError(undefined); } })
        .catch((error) => { if (!cancelled) { setJourneyGroundPreview(null); setJourneyGroundPreviewError(journeyAdministrationError(error)); } });
    }, 250);
    return () => { cancelled = true; window.clearTimeout(timer); };
  }, [journeyAdminDialog?.mode, journeyAdminSlug, journeyAdminParent, journeyAdminFolderChoice, journeyAdminPath]);

  // CR429 (CR440): whether the Journey being edited has its own icon to offer, asked each time its form opens.
  useEffect(() => {
    setJourneyFolderIcon(null);
    const journeyId = journeyAdminDialog?.mode === "edit" ? journeyAdminDialog.journeyId : undefined;
    if (!journeyId) return;
    let cancelled = false;
    journeyFolderHasIcon(journeyId).then((present) => { if (!cancelled && present) setJourneyFolderIcon(journeyId); }, () => undefined);
    return () => { cancelled = true; };
  }, [journeyAdminDialog?.mode, journeyAdminDialog?.journeyId]);

  function openCreateJourney(parentId = "", prefill?: NewJourneyPrefill) {
    if (!treeOperation("create", parentId || undefined).allowed) return;
    setJourneyAdminDialog({ mode: "create", parentId: parentId || undefined });
    // RS034 CR404: a link in a message may fill the form in; it still makes nothing until Create Journey.
    setJourneyAdminName(prefill?.name ?? ""); setJourneyAdminSlug(prefill?.slug ?? ""); setJourneyAdminDescription(prefill?.description ?? "");
    setJourneyAdminParent(parentId); setJourneyAdminPosition(appendJourneyPosition(journeyRegistry, parentId));
    setJourneyAdminPath(""); setJourneyAdminMessage(undefined); setJourneyAdminState("idle"); setJourneyAdminPendingRequest(null);
    setJourneyAdminFolderChoice("make"); setJourneyGroundPreview(null); setJourneyGroundPreviewError(undefined);
    setJourneyAdminLanguage(newJourneyDefault.code); setJourneyAdminMoreOpen(false);
    setJourneyTreeMenuOpen(false); setJourneyItemMenu(null);
  }

  function openEditJourney(journeyId: string) {
    if (!treeOperation("edit", journeyId).allowed) return;
    const journey = findJourneyById(journeyRegistry, journeyId);
    if (!journey) return;
    setJourneyAdminDialog({ mode: "edit", journeyId });
    setJourneyAdminName(journey.name);
    setJourneyAdminSlug(journey.id);
    setJourneyAdminDescription(journey.description ?? "");
    setJourneyAdminStatus(journey.status ?? "");
    setJourneyAdminPath(journey.projectPath ?? "");
    setJourneyAdminLanguage(keptJourneyLanguage(journeyLanguageById, journeyId)?.code ?? "");
    setJourneyAppearanceMessage(undefined);
    setJourneyAdminMessage(undefined); setJourneyAdminState("idle"); setJourneyAdminPendingRequest(null); setJourneyItemMenu(null);
  }

  async function applyJourneySystemAppearance(journeyId: string, icon?: JourneySystemIconId) {
    if (!treeOperation("appearance", journeyId).allowed || journeyAppearanceBusy) return;
    setJourneyAppearanceBusy(true); setJourneyAppearanceMessage(undefined);
    try {
      await removeJourneyCustomImage(journeyId);
      cacheJourneyCustomImage(journeyId, null);
      setJourneyAppearanceById((current) => {
        const next = { ...current };
        if (icon) next[journeyId] = { kind: "system", icon };
        else delete next[journeyId];
        return next;
      });
      setJourneyAppearanceMessage(icon ? "System icon applied on this device." : "Default Journey appearance restored on this device.");
    } catch (error) {
      setJourneyAppearanceMessage(error instanceof Error ? error.message : String(error));
    } finally {
      setJourneyAppearanceBusy(false);
    }
  }

  async function chooseJourneyCustomAppearance(journeyId: string) {
    if (!treeOperation("appearance", journeyId).allowed || journeyAppearanceBusy) return;
    setJourneyAppearanceBusy(true); setJourneyAppearanceMessage(undefined);
    try {
      const image = await importJourneyCustomImage(journeyId);
      if (!image) return;
      cacheJourneyCustomImage(journeyId, image);
      setJourneyAppearanceById((current) => ({ ...current, [journeyId]: { kind: "custom" } }));
      setJourneyAppearanceMessage("Custom image imported into channel-local Nautilus storage.");
    } catch (error) {
      setJourneyAppearanceMessage(error instanceof Error ? error.message : String(error));
    } finally {
      setJourneyAppearanceBusy(false);
    }
  }

  // CR429 (CR440): the icon at the root of the Journey's folder, taken as its custom image in one step.
  async function takeJourneyFolderIcon(journeyId: string) {
    if (!treeOperation("appearance", journeyId).allowed || journeyAppearanceBusy) return;
    setJourneyAppearanceBusy(true); setJourneyAppearanceMessage(undefined);
    try {
      const image = await takeJourneyIconAsImage(journeyId);
      cacheJourneyCustomImage(journeyId, image);
      setJourneyAppearanceById((current) => ({ ...current, [journeyId]: { kind: "custom" } }));
      setJourneyAppearanceMessage("The Journey's icon is now its image.");
    } catch (error) {
      setJourneyAppearanceMessage(error instanceof Error ? error.message : String(error));
    } finally {
      setJourneyAppearanceBusy(false);
    }
  }

  async function chooseUserAvatar() {
    if (userAvatarBusy) return;
    setUserAvatarBusy(true);
    setUserAvatarMessage(undefined);
    try {
      const avatar = await importUserAvatar();
      if (!avatar) return;
      setUserAvatar(avatar);
      setUserAvatarMessage("User avatar saved in this app channel.");
    } catch (error) {
      setUserAvatarMessage(error instanceof Error ? error.message : String(error));
    } finally {
      setUserAvatarBusy(false);
    }
  }

  async function clearUserAvatar() {
    if (userAvatarBusy || !userAvatar) return;
    setUserAvatarBusy(true);
    setUserAvatarMessage(undefined);
    try {
      await removeUserAvatar();
      setUserAvatar(undefined);
      setUserAvatarMessage("Default user avatar restored.");
    } catch (error) {
      setUserAvatarMessage(error instanceof Error ? error.message : String(error));
    } finally {
      setUserAvatarBusy(false);
    }
  }

  function openMoveJourney(journeyId: string) {
    if (!treeOperation("move", journeyId).allowed) return;
    const journey = findJourneyById(journeyRegistry, journeyId);
    setJourneyAdminDialog({ mode: "move", journeyId });
    setJourneyAdminParent(journey?.parentId ?? ""); setJourneyAdminPosition(journey?.siblingPosition ?? 0);
    setJourneyAdminMessage(undefined); setJourneyAdminState("idle"); setJourneyAdminPendingRequest(null); setJourneyItemMenu(null);
  }

  function openDeleteJourney(journeyId: string) {
    if (!treeOperation("delete", journeyId).allowed) return;
    const journey = findJourneyById(journeyRegistry, journeyId);
    if (!journey || (journey.children?.length ?? 0) > 0) return;
    setJourneyAdminDialog({ mode: "delete", journeyId });
    setJourneyAdminMessage(undefined); setJourneyAdminState("idle"); setJourneyAdminPendingRequest(null); setJourneyItemMenu(null);
    setJourneyDeletionEmptiesFolder(false);
    void loadJourneyDeletionPreview(journeyId);
  }

  /** CR204: ask Mirror and Nautilus what deleting the Journey takes; the confirmation shows only that. */
  async function loadJourneyDeletionPreview(journeyId: string) {
    const request = ++journeyDeletionPreviewRequestRef.current;
    setJourneyDeletionPreview(null); setJourneyDeletionPreviewError(undefined);
    try {
      const preview = await previewJourneyDeletion(journeyId);
      // A list asked for an earlier dialog never reaches this one.
      if (request !== journeyDeletionPreviewRequestRef.current) return;
      if (preview.mirror.journeyId !== journeyId) throw new Error("Mirror listed another Journey than the one being deleted.");
      setJourneyDeletionPreview(preview);
      if (!preview.folder || preview.folder.refusal) setJourneyDeletionEmptiesFolder(false);
    } catch (error) {
      if (request === journeyDeletionPreviewRequestRef.current) setJourneyDeletionPreviewError(journeyAdministrationError(error));
    }
  }

  /**
   * Run one Journey operation; true when Mirror accepted it. Slice 4b: an edit can be two
   * operations, identity then project path, so the first keeps the dialog open for the second,
   * where a failure must still be read.
   */
  async function executeJourneyMutation(operation: "create_journey" | "update_journey" | "set_project_path" | "clear_project_path" | "move_journey" | "delete_journey", payload: Record<string, unknown>, closeOnSuccess = true, onFailure?: (message: string) => void): Promise<boolean> {
    const availability = treeOperation(treeOperationOfMutation(operation), mutationTargetJourneyId(operation, payload));
    if (!availability.allowed) {
      setJourneyAdminMessage(availability.reason);
      setJourneyAdminState("failed");
      if (availability.reason) onFailure?.(availability.reason);
      return false;
    }
    setJourneyAdminState("saving"); setJourneyAdminMessage(availability.note);
    try {
      const request = journeyAdminPendingRequest?.operation === operation && JSON.stringify(journeyAdminPendingRequest.payload) === JSON.stringify(payload)
        ? journeyAdminPendingRequest
        : createMutationRequest(journeyRegistry, operation, payload);
      setJourneyAdminPendingRequest(request);
      const deletedJourneyId = operation === "delete_journey" && typeof payload.journeyId === "string" ? payload.journeyId : undefined;
      const replacementJourneyId = deletedJourneyId === selectedJourney ? replacementJourneyAfterDeletion(journeyRegistry, deletedJourneyId) : undefined;
      if (deletedJourneyId === selectedJourney && !replacementJourneyId) throw new Error("The only remaining Journey cannot be deleted.");
      const selectedAfterMutation = replacementJourneyId ?? selectedJourney;
      const deletedJourneyName = deletedJourneyId ? findJourneyById(journeyRegistry, deletedJourneyId)?.name ?? deletedJourneyId : undefined;
      const result = await mutateJourneyRegistry(selectedJourney, request, replacementJourneyId);
      const reconciled = reconcileReloadedJourneyState(result.registry, {
        selectedJourneyId: selectedAfterMutation, pinnedJourneyIds: journeyPreferences.pinnedJourneyIds,
        recentJourneyIds: journeyPreferences.recentJourneyIds, collapsedJourneyIds, expandedConversationJourneyIds,
      });
      if (!reconciled) throw new Error("Verified Journey authority no longer contains the active Journey.");
      setLoadedJourneyRegistry(result.registry);
      if (deletedJourneyId && journeyAppearanceById[deletedJourneyId]?.kind === "custom") {
        void removeJourneyCustomImage(deletedJourneyId)
          .then(() => cacheJourneyCustomImage(deletedJourneyId, null))
          .catch((error) => console.warn("Deleted Journey custom image could not be cleaned up.", error));
      }
      setJourneyAppearanceById((current) => sanitizeJourneyAppearanceById(current, result.registry));
      setJourneyLanguageById((current) => sanitizeJourneyLanguageById(current, (journeyId) => Boolean(findJourneyById(result.registry, journeyId))));
      if (selectedAfterMutation !== selectedJourney) setSelectedJourney(selectedAfterMutation);
      setJourneyPreferences((current) => ({ ...current, activeJourneyId: selectedAfterMutation, pinnedJourneyIds: reconciled.pinnedJourneyIds, recentJourneyIds: reconciled.recentJourneyIds }));
      setCollapsedJourneyIds(reconciled.collapsedJourneyIds);
      dispatchConversationExpansion({ type: "restore", journeyIds: [...reconciled.expandedConversationJourneyIds] });
      if (closeOnSuccess) setJourneyAdminDialog(null);
      setJourneyAdminState("idle"); setJourneyAdminPendingRequest(null);
      // CR204: a clean deletion says nothing; one that did not finish stays written until read.
      const unfinished = result.deletion && deletedJourneyName ? journeyDeletionOutcome(deletedJourneyName, result.deletion) : undefined;
      if (result.deletion && !unfinished) {
        setJourneyRegistryRefreshState("idle"); setJourneyRegistryRefreshMessage(undefined);
      } else {
        setJourneyRegistryRefreshState(unfinished ? "failed" : "succeeded");
        setJourneyRegistryRefreshMessage(unfinished ?? "Journey structure updated from Mirror.");
      }
      return true;
    } catch (error) {
      if (isStaleSourceError(error)) {
        await rebaseJourneyAdministrationAfterStaleSource(operation, payload);
        return false;
      }
      const message = journeyAdministrationError(error);
      setJourneyAdminState("failed"); setJourneyAdminMessage(message);
      // CR203: a drag has no dialog to read, so it hands in where its own refusal should be said.
      onFailure?.(message);
      return false;
    }
  }

  /**
   * CR110: Mirror refused the mutation because the tree the form was built from is older than
   * Mirror's Journey rows. That used to send the Navigator out of the form to reload the tree and
   * type everything again. The tree is reloaded here instead, inside the form, and the intent is
   * judged against it: a create whose parent still exists and whose id is still free is kept, with
   * its position recomputed, and one more Confirm submits it against current authority under a new
   * request id. A create that no longer fits names what changed. Nothing is retried on its own.
   */
  async function rebaseJourneyAdministrationAfterStaleSource(
    operation: "create_journey" | "update_journey" | "set_project_path" | "clear_project_path" | "move_journey" | "delete_journey",
    payload: Record<string, unknown>,
  ) {
    let refreshedRegistry: JourneyRegistry;
    try {
      refreshedRegistry = await refreshJourneyRegistry();
      const reconciled = reconcileReloadedJourneyState(refreshedRegistry, {
        selectedJourneyId: selectedJourney, pinnedJourneyIds: journeyPreferences.pinnedJourneyIds,
        recentJourneyIds: journeyPreferences.recentJourneyIds, collapsedJourneyIds, expandedConversationJourneyIds,
      });
      if (!reconciled) throw new Error("Mirror returned an empty Journey registry.");
      setLoadedJourneyRegistry(refreshedRegistry);
      setJourneyPreferences((current) => ({ ...current, activeJourneyId: reconciled.selectedJourneyId, pinnedJourneyIds: reconciled.pinnedJourneyIds, recentJourneyIds: reconciled.recentJourneyIds }));
      if (reconciled.selectedJourneyId !== selectedJourney && !selectedPersonaId) setSelectedJourney(reconciled.selectedJourneyId);
      setCollapsedJourneyIds(reconciled.collapsedJourneyIds);
      dispatchConversationExpansion({ type: "restore", journeyIds: [...reconciled.expandedConversationJourneyIds] });
    } catch (refreshError) {
      setJourneyAdminState("failed"); setJourneyAdminPendingRequest(null);
      setJourneyAdminMessage(`Journeys changed in Mirror and could not be reloaded: ${journeyAdministrationError(refreshError)}`);
      return;
    }
    if (operation !== "create_journey") {
      setJourneyAdminState("failed"); setJourneyAdminPendingRequest(null);
      setJourneyAdminMessage("Journeys changed in Mirror. The tree was reloaded; review the form and confirm again.");
      return;
    }
    const slug = typeof payload.slug === "string" ? payload.slug : "";
    const parentId = typeof payload.parentId === "string" && payload.parentId ? payload.parentId : null;
    const rebase = rebaseCreateIntent(refreshedRegistry, { slug, parentId });
    if (rebase.kind === "conflict") {
      if (rebase.parentMissing) setJourneyAdminParent("");
      setJourneyAdminState("failed"); setJourneyAdminPendingRequest(null);
      setJourneyAdminMessage(rebase.reason);
      return;
    }
    setJourneyAdminPendingRequest(createMutationRequest(refreshedRegistry, "create_journey", { ...payload, position: rebase.position }));
    setJourneyAdminState("failed");
    setJourneyAdminMessage(`Journeys changed in Mirror while you were editing. "${slug}" can still be created under ${parentId ?? "Root"}; confirm again to create it.`);
  }

  // CV-017.DS-001.TS-3: reveal a Journey that was just created. It is selected, the branches above it are
  // opened and the tree is scrolled to it, so the focus does not stay on the Journey that was open and a
  // new Journey under a closed branch is not out of sight. It waits until the registry holds the Journey.
  useEffect(() => {
    if (!revealJourneyId) return;
    if (!findJourneyById(journeyRegistry, revealJourneyId)) return;
    setRevealJourneyId(null);
    setCollapsedJourneyIds((current) => withoutAncestorsOf(current, journeyRegistry, revealJourneyId));
    selectJourney(revealJourneyId);
    window.requestAnimationFrame(() => {
      const item = journeyListRef.current?.querySelector<HTMLElement>(`[data-journey-id="${revealJourneyId}"]`);
      item?.scrollIntoView({ block: "nearest", behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" });
    });
  }, [revealJourneyId, journeyRegistry]);

  async function submitJourneyAdministration(event: FormEvent) {
    event.preventDefault();
    if (!journeyAdminDialog) return;
    if (journeyAdminDialog.mode === "create") {
      // CV-017.DS-001.TS-3: Mirror registers only a folder that exists, so the folder is made first, empty, and
      // `create_journey` carries the folder the command answered. The starting files wait for the Core's yes;
      // a refusal gives the empty folder back, so a Journey that is not created leaves nothing on disk.
      const intent = {
        name: journeyAdminName.trim(), slug: journeyAdminSlug.trim(), description: journeyAdminDescription.trim(),
        parentId: journeyAdminParent || null, position: appendJourneyPosition(journeyRegistry, journeyAdminParent),
      };
      if (journeyAdminFolderChoice === "existing" && !journeyAdminPath.trim()) {
        setJourneyAdminState("failed"); setJourneyAdminMessage("Choose the folder to use, or let Nautilus create one.");
        return;
      }
      setJourneyAdminState("saving"); setJourneyAdminMessage(undefined);
      // CR375: marked before the Core registers it, because the Journey is selected then, and until its
      // creation settles, so its surface waits instead of offering Start this Journey alone meanwhile.
      setJourneysBeingSetUp((current) => new Set(current).add(intent.slug));
      try {
        await createJourneyWithGround({
          prepare: prepareJourneyGround,
          register: async (payload, onRefused) => {
            const accepted = await executeJourneyMutation("create_journey", payload, true, onRefused);
            if (accepted) setRevealJourneyId(typeof payload.slug === "string" ? payload.slug : null);
            return accepted;
          },
          isRegistered: async (slug, folder) => registeredWithFolder(findJourneyById(await refreshJourneyRegistry(), slug), folder),
          settle: settleJourneyGround,
          // The Journey is selected as soon as the Core registers it, before the agreement is written, so what
          // the not-started surface read first has none of it; reading again is what makes the offer appear.
          writeAgreement: async (slug, language) => {
            const written = await writeWorkingAgreement(slug, language);
            setJourneyBriefingReadNonce((nonce) => nonce + 1);
            return written;
          },
          keepLanguage: (slug, language) => setJourneyLanguageById((current) => ({ ...current, [slug]: language.code })),
          progress: (message, phase) => { setJourneyRegistryRefreshState(phase === "done" ? "succeeded" : "idle"); setJourneyRegistryRefreshMessage(message); },
          fail: (message) => { setJourneyAdminState("failed"); setJourneyAdminMessage(message); },
          note: (message) => setJourneyAdminMessage((current) => (current ? `${current} ${message}` : message)),
          report: (message) => { setJourneyRegistryRefreshState("failed"); setJourneyRegistryRefreshMessage(message); },
        }, {
          request: groundRequestFor({ ...intent, projectPath: journeyAdminFolderChoice === "existing" ? journeyAdminPath : "" }),
          payload: intent,
          language: journeyLanguageByCode(journeyAdminLanguage) ?? newJourneyDefault,
        });
      } finally {
        setJourneysBeingSetUp((current) => withoutJourney(current, intent.slug));
      }
    } else if (journeyAdminDialog.mode === "edit") {
      /**
       * Slice 4b: name, description and status are one `update_journey`, which Mirror core accepts
       * on the 0.3 line (CV24.DS8); CR130 had kept them read-only because no Mirror did. The project
       * path stays the two operations CR130 wired. Each is sent only when its fields changed, the
       * identity first, so a refused edit leaves the path unsent.
       */
      const journeyId = journeyAdminDialog.journeyId;
      if (!journeyId) return;
      let identity: ReturnType<typeof identityEditIntent>;
      let intent: ProjectPathIntent;
      try {
        identity = identityEditIntent(journeyRegistry, journeyId, { name: journeyAdminName, description: journeyAdminDescription, status: journeyAdminStatus });
        intent = projectPathIntent(journeyRegistry, journeyId, journeyAdminPath);
      } catch (error) {
        setJourneyAdminState("failed");
        setJourneyAdminMessage(journeyAdministrationError(error));
        return;
      }
      // CV-017.DS-003.US-1: a new language is the last step, after the Core's edit and the path, and the
      // dialog closes only once its sections are rewritten; a refusal keeps it open with the old language.
      const language = changedJourneyLanguage(journeyLanguageById, journeyId, journeyAdminLanguage);
      if (identity.kind === "update") {
        const accepted = await executeJourneyMutation("update_journey", identity.payload, intent.kind === "unchanged" && !language);
        if (!accepted || (intent.kind === "unchanged" && !language)) return;
      }
      if (intent.kind !== "unchanged") {
        const moved = intent.kind === "clear"
          ? await executeJourneyMutation("clear_project_path", { journeyId }, !language)
          : await executeJourneyMutation("set_project_path", { journeyId, projectPath: intent.projectPath }, !language);
        if (!moved || !language) return;
      }
      if (language) {
        const name = findJourneyById(journeyRegistry, journeyId)?.name ?? journeyId;
        const from = keptJourneyLanguage(journeyLanguageById, journeyId) ?? language;
        setJourneyAdminState("saving"); setJourneyAdminMessage(undefined);
        await changeJourneyLanguage({
          rewrite: rewriteWorkingAgreement,
          keep: (id, kept) => setJourneyLanguageById((current) => ({ ...current, [id]: kept.code })),
          progress: (message) => { setJourneyRegistryRefreshState("idle"); setJourneyRegistryRefreshMessage(message); },
          fail: (message) => { setJourneyRegistryRefreshMessage(undefined); setJourneyAdminState("failed"); setJourneyAdminMessage(message); },
          done: (message) => {
            setJourneyAdminDialog(null); setJourneyAdminState("idle"); setJourneyAdminPendingRequest(null);
            setJourneyRegistryRefreshState("succeeded"); setJourneyRegistryRefreshMessage(message);
          },
        }, { journeyId, name, from, to: language });
        return;
      }
      setJourneyAdminDialog(null);
      setJourneyAdminState("idle");
      setJourneyAdminMessage(undefined);
      setJourneyAdminPendingRequest(null);
    } else if (journeyAdminDialog.mode === "move") {
      await executeJourneyMutation("move_journey", { journeyId: journeyAdminDialog.journeyId, parentId: journeyAdminParent || null, position: journeyAdminPosition });
    } else {
      const journeyId = journeyAdminDialog.journeyId;
      const preview = journeyDeletionPreview;
      if (!journeyId || !preview || journeyDeletionRefusal(preview, (id) => findJourneyById(journeyRegistry, id)?.name ?? id)) return;
      const emptiesFolder = journeyDeletionEmptiesFolder && Boolean(preview.folder) && !preview.folder?.refusal;
      await executeJourneyMutation("delete_journey", { journeyId, expectedDigest: preview.mirror.digest, deleteProjectFolder: emptiesFolder }, true, (message) => {
        // What the list showed changed in Mirror: show the new list, and the box goes back off.
        if (message === JOURNEY_DELETION_CHANGED) {
          setJourneyDeletionEmptiesFolder(false);
          void loadJourneyDeletionPreview(journeyId);
        }
      });
    }
  }

  const handleChatLocalPath = useCallback(async (path: string) => {
    const ownerJourneyId = selectedJourneyRef.current;
    // CV-015.DS-004.US-2: in a persona's conversation, a desk file opens in its Desk, as a Journey's in its Field.
    const ownerPersonaId = personaOfSubject(ownerJourneyId);
    const ownerBasePath = ownerPersonaId ? personaDeskFolderRef.current : findJourneyById(journeyRegistry, ownerJourneyId)?.projectPath;
    setLocalReferenceError(undefined);
    try {
      const disposition = await classifyChatLocalReference(ownerJourneyId, path);
      if (selectedJourneyRef.current !== ownerJourneyId) return;
      // CV-012.DS-001, CR393: with the Field not shown there is no surface to show it in, so the
      // document opens outside the app like any other local reference.
      if (disposition.kind === "journey_document" && isJourneyChamberViewShown(chambersRef.current, "artifacts")) {
        if (ownerPersonaId) showPersonaView(ownerPersonaId, "artifacts");
        else {
          setSelectedAltitude("operational");
          setSelectedOperationalSurface("artifacts");
        }
        setArtifactNavigationRequest({
          journeyId: ownerJourneyId,
          relativePath: disposition.relativePath,
          requestId: ++artifactNavigationSequenceRef.current,
          expandPreview: true,
        });
        return;
      }
      await openExternalChatLocalReference(path, ownerBasePath);
    } catch (error) {
      if (selectedJourneyRef.current === ownerJourneyId) {
        setLocalReferenceError(error instanceof Error ? error.message : String(error));
      }
    }
  }, [journeyRegistry, showPersonaView]);

  function revealConversationEnd() {
    chatAutoFollowRef.current = nextConversationAutoFollow(
      chatAutoFollowRef.current,
      { type: "explicit_bottom" },
    );
    setConversationAwayFromEnd(false);
    chatEndFollowerRef.current?.reveal();
  }

  // CR321: a file of the Agentic Field's tree, taken to where the message is written. It is attached
  // as a dropped file is, by its whole path, and the Conversation is shown so the person sees it
  // there. The tree's menu has already said when the Composer would refuse it.
  function takeFieldFileToComposer(relativePath: string) {
    const whole = documentationLocation(selectedFieldFolder, relativePath, homeDirectory).full;
    if (!whole) return;
    showConversation();
    void attachDroppedFiles([whole]);
  }

  function showConversation() {
    if (selectedPersonaId) showPersonaView(selectedPersonaId, "chat");
    else {
      setSelectedAltitude("operational");
      setSelectedOperationalSurface("chat");
    }
    revealConversationEnd();
  }

  // The memory panel's route to a memory's conversation of origin: the Desktop conversation whose
  // generation it belongs to, else the Mirror history entry with that id (`memoryConversationTarget`).
  function openJourneyMemoryConversation(target: MemoryConversationTarget) {
    // CV-015.DS-003.US-2: a memory born at a persona's desk opens that persona's place.
    if (target.kind === "persona_conversation") {
      // The way back from a memory leads to the conversation itself, whatever view the place was left on.
      showPersonaView(target.personaId, "chat");
      selectPersonaConversation(target.personaId);
      // CV-015.DS-005.US-3: one of the persona's specific conversations, when that one held the memory.
      const key = personaSubjectKey(target.personaId);
      if (key && target.conversationId) {
        dispatchConversationSelection({ type: "select_desktop", journeyId: key, conversationId: target.conversationId });
        // A specific conversation is shown selected in its list, so the list is open.
        dispatchConversationExpansion({ type: "expand", journeyId: key });
      } else if (key) dispatchConversationSelection({ type: "select_root", journeyId: key });
      // The sidebar follows to where the conversation lives; the saved choice of tab is left as it was (CR290).
      setSidebarView("personas");
      showConversation();
      return;
    }
    if (target.kind === "journey_conversation") {
      void openPersonaMemoryConversation(target);
      return;
    }
    dispatchConversationSelection(target.kind === "desktop_conversation"
      ? { type: "select_desktop", journeyId: selectedJourney, conversationId: target.conversationId }
      : target.kind === "journey_workspace"
        ? { type: "select_root", journeyId: selectedJourney }
        : { type: "select_mirror", journeyId: selectedJourney, conversationId: target.conversationId });
    showConversation();
  }

  /**
   * CV-015.DS-005.US-3: from a persona's Memory, the conversation a memory came from. One of the persona's own
   * opens in its place; a Journey's is found as the Journey's own Memory finds it, through the Journey's thread
   * and catalog read once it is selected, and the Journey's own conversation when it is not found.
   */
  async function openPersonaMemoryConversation(target: MemoryConversationTarget) {
    if (target.kind !== "journey_conversation") {
      openJourneyMemoryConversation(target);
      return;
    }
    const { journeyId, mirrorConversationId } = target;
    selectJourney(journeyId, "pointer");
    setSidebarView("journeys");
    showConversation();
    // Read only, as CR133 reads a Journey it does not disclose: its thread and its own catalog, never its list.
    let found: MemoryConversationTarget | undefined;
    try {
      const [thread, entries] = await Promise.all([loadNautilusJourneyThread(journeyId), loadDesktopConversationCatalog(journeyId)]);
      found = memoryConversationTarget({ conversationId: mirrorConversationId }, entries, thread ? thread.generations.map((generation) => generation.mirrorConversationId) : []);
    } catch {
      // Not found is the Journey's own conversation, the place the memory belongs to.
      found = undefined;
    }
    if (selectedJourneyRef.current !== journeyId) return;
    dispatchConversationSelection(found?.kind === "desktop_conversation"
      ? { type: "select_desktop", journeyId, conversationId: found.conversationId }
      : { type: "select_root", journeyId });
  }

  function updatePersonaCarries(change: (state: PersonaCarryState) => PersonaCarryState) {
    const next = change(personaCarriesRef.current);
    if (next === personaCarriesRef.current) return;
    personaCarriesRef.current = next;
    setPersonaCarries(next);
    savePersonaCarries(next).catch((error: unknown) => console.warn("Could not keep the record of carried conversations.", error));
  }

  /** CV-015.DS-005.US-2 (D5): Carry to a Journey…, for the persona's conversation in view. */
  function openCarryDialog() {
    if (!selectedPersonaId) return;
    const specific = selectedConversationEntry?.kind === "desktop_conversation" ? selectedConversationEntry : undefined;
    const mirrorConversationId = journeyThreadState.kind === "ready" && messages.length > 0
      ? journeyThreadState.activeGeneration.mirrorConversationId
      : undefined;
    const sourceTitle = specific?.title ?? selectedJourneyItem.name;
    setCarryDialog({
      personaId: selectedPersonaId, personaName: selectedJourneyItem.name, sourceConversationId: specific?.conversationId ?? null, sourceTitle,
      mirrorConversationId, query: "", destinations: [], destinationsStatus: "idle", selected: 0,
      title: carriedConversationTitle(selectedJourneyItem.name, sourceTitle), busy: false,
      ...(mirrorConversationId ? {} : { error: CARRY_WORDS.nothingYet }),
    });
  }

  async function selectCarryJourney(journeyId: string) {
    const journey = findJourneyById(journeyRegistry, journeyId);
    if (!journey) return;
    setCarryDialog((current) => current && { ...current, journeyId, destinations: [], destinationsStatus: "loading", selected: 0, ...(current.mirrorConversationId ? { error: undefined } : {}) });
    try {
      // Read only: the Journey's thread and its own catalog, as CR133 reads a Journey it does not disclose.
      const [thread, entries] = await Promise.all([loadNautilusJourneyThread(journeyId), loadDesktopConversationCatalog(journeyId)]);
      setCarryDialog((current) => current?.journeyId === journeyId
        ? { ...current, destinations: carryDestinations({ name: journey.name, started: Boolean(thread) }, entries), destinationsStatus: "ready", selected: 0 }
        : current);
    } catch (error) {
      setCarryDialog((current) => current?.journeyId === journeyId
        ? { ...current, destinationsStatus: "failed", error: error instanceof Error ? error.message : String(error) }
        : current);
    }
  }

  async function performCarry() {
    const dialog = carryDialog;
    const journeyId = dialog?.journeyId;
    const destination = dialog?.destinations[dialog.selected];
    const journey = journeyId ? findJourneyById(journeyRegistry, journeyId) : undefined;
    if (!dialog || dialog.busy || !journeyId || !destination || !journey) return;
    if (!dialog.mirrorConversationId) {
      setCarryDialog({ ...dialog, error: CARRY_WORDS.nothingYet });
      return;
    }
    setCarryDialog({ ...dialog, busy: true, error: undefined });
    const carryId = `carry-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`;
    const source = { conversationId: dialog.sourceConversationId, title: dialog.sourceTitle, mirrorConversationId: dialog.mirrorConversationId };
    try {
      if (destination.into === "new") {
        const created = await createDesktopConversation({
          journeyId,
          journeyName: journey.name,
          title: normalizeConversationTitle(dialog.title),
          sourceConversationId: dialog.mirrorConversationId,
          sourceMessageLimit: CARRY_MESSAGE_LIMIT,
          sourcePersonaId: dialog.personaId,
        });
        const prompt = createPersonaHandoffPrompt({ personaId: dialog.personaId, journeyId, sourceConversationId: dialog.mirrorConversationId, into: "new" });
        updateConversationCatalogFor(journeyId, (current) => [created, ...current]);
        updateComposerDrafts((current) => updateComposerDraft(current, conversationDraftKey(journeyId, created.conversationId), prompt), true);
        updatePersonaCarries((state) => recordPersonaCarry(state, {
          id: carryId, personaId: dialog.personaId, source, createdAt: new Date().toISOString(), passagePending: true, waiting: false,
          target: { journeyId, journeyName: journey.name, into: "new", conversationId: created.conversationId, title: created.title },
        }));
        selectJourney(journeyId, "pointer");
        dispatchConversationSelection({ type: "select_desktop", journeyId, conversationId: created.conversationId });
      } else {
        const draftKey = conversationDraftKey(journeyId, destination.conversationId ?? undefined);
        // The person's words are never overwritten, and a conversation at work is left to its work.
        if ((composerDraftsRef.current[draftKey] ?? "").trim()) throw new Error(CARRY_WORDS.draftHeld);
        if (journeyRuntimeBusyFor(journeyId)) throw new Error(CARRY_WORDS.inMotion);
        await checkCarriedSource(dialog.personaId, dialog.mirrorConversationId);
        const prompt = createPersonaHandoffPrompt({ personaId: dialog.personaId, journeyId, sourceConversationId: dialog.mirrorConversationId, into: "existing" });
        updateComposerDrafts((current) => updateComposerDraft(current, draftKey, prompt), true);
        updatePersonaCarries((state) => recordPersonaCarry(state, {
          id: carryId, personaId: dialog.personaId, source, createdAt: new Date().toISOString(), passagePending: true, waiting: true,
          target: { journeyId, journeyName: journey.name, into: destination.into, conversationId: destination.conversationId, title: destination.into === "own" ? journey.name : destination.label },
        }));
        selectJourney(journeyId, "pointer");
        dispatchConversationSelection(destination.conversationId
          ? { type: "select_desktop", journeyId, conversationId: destination.conversationId }
          : { type: "select_root", journeyId });
      }
      // The thread went to a conversation of a Journey: the sidebar follows it there and shows it selected. The saved
      // choice of tab is left as it was, as a turn's follow is (CR290).
      setSidebarView("journeys");
      dispatchConversationExpansion({ type: "expand", journeyId });
      setCarryDialog(undefined);
      showConversation();
      focusComposer();
    } catch (error) {
      setCarryDialog((current) => current && { ...current, busy: false, error: error instanceof Error ? error.message : String(error) });
    }
  }

  /** The way back from a carried conversation: the persona's place, on the conversation the thread came from. */
  function openCarriedSource(personaId: string, sourceConversationId: string | null) {
    openJourneyMemoryConversation({ kind: "persona_conversation", personaId, ...(sourceConversationId ? { conversationId: sourceConversationId } : {}) });
  }

  function focusComposer() {
    // The composer is hidden until the Conversation surface renders, so the cursor can only be
    // placed after that paint.
    requestAnimationFrame(() => composerInputRef.current?.focus());
  }

  /**
   * CR112: a Canvas gesture writes a draft and nothing more. The composer is hidden on every
   * surface except the Conversation, so pre-filling while the Navigator is still on Canvas
   * changes nothing visible and reads as a button that failed. Moving to the composer and placing
   * the cursor there is the opposite of sending: it is what lets the prompt be read before it is.
   */
  function composeCanvasRequest(message: string) {
    // CR397: the text goes to the key the composer shows and into the composer itself. The helper
    // used before also required the loaded thread to be the selected conversation's, and when it was
    // not (a Journey opened on a conversation that had not loaded) the draft was stored under the
    // right key and never shown, so the button seemed to do nothing until the Journey was left.
    const text = message.slice(0, COMPOSER_DRAFT_MAX_CHARS);
    updateComposerDrafts((current) => updateComposerDraft(current, currentComposerDraftKey(), text), true);
    setVisibleComposerDraft(text);
    showConversation();
    focusComposer();
  }

  const developmentChannel = runtimeChannel?.channel === "development";
  const evaluationChannel = runtimeChannel?.channel === "evaluation";
  // CR169: each build carries its own name where the person looks first.
  const buildName = developmentChannel ? "Nautilus for Mirror Dev" : evaluationChannel ? "Nautilus for Mirror Eval" : "Nautilus for Mirror";
  async function importJourneysAfterBinding() {
    setRuntimeOnboardingState("importing");
    setRuntimeOnboardingMessage(undefined);
    try {
      const refreshedRegistry = await refreshJourneyRegistry();
      const reconciled = reconcileReloadedJourneyState(refreshedRegistry, {
        selectedJourneyId: selectedJourney,
        pinnedJourneyIds: journeyPreferences.pinnedJourneyIds,
        recentJourneyIds: journeyPreferences.recentJourneyIds,
        collapsedJourneyIds,
        expandedConversationJourneyIds,
      });
      if (!reconciled) {
        setLoadedJourneyRegistry(refreshedRegistry);
        setRuntimeOnboardingState("empty");
        setRuntimeOnboardingMessage("Mirror is connected, but no Journeys were found.");
        return false;
      }
      setLoadedJourneyRegistry(refreshedRegistry);
      setSelectedJourney(reconciled.selectedJourneyId);
      setJourneyPreferences((current) => ({
        ...current,
        activeJourneyId: reconciled.selectedJourneyId,
        pinnedJourneyIds: reconciled.pinnedJourneyIds,
        recentJourneyIds: reconciled.recentJourneyIds,
      }));
      setCollapsedJourneyIds(reconciled.collapsedJourneyIds);
      dispatchConversationExpansion({ type: "restore", journeyIds: [...reconciled.expandedConversationJourneyIds] });
      setRuntimeOnboardingState("ready");
      setRuntimeOnboardingEditing(false);
      setRuntimeOnboardingMessage(undefined);
      setSettingsOpen(false);
      return true;
    } catch {
      setRuntimeOnboardingState("error");
      setRuntimeOnboardingMessage("Mirror was connected, but Journeys couldn’t be loaded.");
      return false;
    }
  }

  /** CV-010.DS-005 slice 3a: create a 0.3 home, bind it, then load its Journeys. */
  async function createAndBindMirrorHome(userName: string, folder?: string, typedName?: string) {
    setRuntimeChannelError(undefined);
    setRuntimeBindingState("saving");
    try {
      // RS034 CR404: the Core names the home's first Journey, My Mirror, in the language for new Journeys.
      // RS034 CR435: the name as typed goes with it, so the new Mirror's agent says it.
      const created = await createMirrorHome(userName, folder, newJourneyDefault.code, normalizeDisplayName(typedName));
      // CR190: the name waits for the new home, which claims it after the reload below, by the home's id:
      // the slug typed is not what the app reads back, and a bound home's diagnostic carries no `mirrorUser`.
      rememberOnboardingName(window.localStorage, created.mirrorHome ?? "", typedName ?? "");
      // The tab a previous Mirror left open (Personas, say) would confuse someone who has just arrived.
      saveSidebarView(presentationChannel, "journeys");
      reloadForBoundHome();
    } catch (error) {
      forgetOnboardingName(window.localStorage);
      setRuntimeChannelError(error instanceof Error ? error.message : String(error));
      setRuntimeBindingState("idle");
    }
  }

  /**
   * CV-010.DS-005 slice 3a-2: Desktop's state is per home, and the window holds the previous home's
   * Journeys, threads and Conversation lists in memory. A reload reads them again from the home now
   * bound, and a home with no Journey registry yet imports its Journeys on the way in.
   */
  function reloadForBoundHome() {
    window.location.reload();
  }

  /**
   * RS045 CR423: a persona's id changed under everything the window holds in memory for it (its thread, its
   * conversations, the drafts and preferences that name it), and Nautilus moved those files to the new id. As
   * after binding a home, a reload reads them again; the place that was open opens under the new id.
   */
  function reloadAfterPersonaRename() {
    window.location.reload();
  }

  /** The folder a new home goes in; a refusal is shown, a cancelled choice changes nothing. */
  async function chooseHomeFolder(): Promise<string | undefined> {
    setRuntimeChannelError(undefined);
    setRuntimeHomeChosen(true);
    try {
      return await chooseRuntimeDirectory("homeFolder");
    } catch (error) {
      setRuntimeChannelError(error instanceof Error ? error.message : String(error));
      return undefined;
    }
  }

  /**
   * RS034 CR369: why another Mirror cannot be opened now, or nothing when it can. Only a Mirror that
   * opens can have an agent at work; a first run never meets this.
   */
  function mirrorSwitchRefusal(): string | undefined {
    if (runtimeChannel?.status !== "validated") return undefined;
    const availability = mirrorSwitchAvailability({
      scope: runningJourneys,
      starting: Boolean(runStartReservation),
      nameOf: (journeyId) => {
        const personaId = personaOfSubject(journeyId);
        return personaId ? personaLabelOf(personaId) : findJourneyById(journeyRegistry, journeyId)?.name;
      },
    });
    return availability.allowed ? undefined : availability.reason;
  }

  /** RS034 CR369: the first run's screen over the Mirror that is open, with a Cancel back to it. */
  function addAMirror() {
    const refusal = mirrorSwitchRefusal();
    setHomeAdoption(undefined);
    setWslHome(undefined);
    setRuntimeChannelError(refusal);
    if (refusal) return;
    setRuntimeHomeChosen(false);
    setRuntimeOnboardingEditing(true);
  }

  /** RS034 CR369: back to the Mirror that was open; nothing was bound, so nothing is reloaded. */
  function cancelAddingAMirror() {
    setRuntimeOnboardingEditing(false);
    setHomeAdoption(undefined);
    setWslHome(undefined);
    setRuntimeChannelError(undefined);
    setRuntimeHomeChosen(false);
  }

  /**
   * CV-010.DS-005 slice 2d-1: choose a 0.3 home, bind it, then load its Journeys. Since slice 5a the
   * home is inspected first: one Mirror Desktop TS made binds as before, any other is reviewed.
   */
  async function chooseAndBindMirrorHome() {
    setRuntimeChannelError(undefined);
    setRuntimeHomeChosen(true);
    setHomeAdoption(undefined);
    setWslHome(undefined);
    // RS034 CR369: opening another Mirror reloads the window, which would cut a turn at work.
    const refusal = mirrorSwitchRefusal();
    if (refusal) {
      setRuntimeChannelError(refusal);
      return;
    }
    let homePath: string | undefined;
    try {
      homePath = await chooseRuntimeDirectory("mirrorHome");
    } catch (error) {
      setRuntimeChannelError(error instanceof Error ? error.message : String(error));
      return;
    }
    if (!homePath) return;
    await openMirrorHomeAt(homePath);
  }

  /**
   * RS034 CR370: move to a Mirror of the list in one click. It opens as a chosen folder does, so a
   * home Nautilus did not make is still reviewed before anything changes.
   */
  async function switchToMirror(homePath: string) {
    setRuntimeChannelError(undefined);
    setHomeAdoption(undefined);
    setWslHome(undefined);
    const refusal = mirrorSwitchRefusal();
    if (refusal) {
      setRuntimeChannelError(refusal);
      return;
    }
    await openMirrorHomeAt(homePath);
  }

  /** RS034 CR370: the list of Mirrors, read again; a list that cannot be read shows none. */
  async function readKnownMirrors() {
    try {
      setKnownMirrors(await listKnownMirrors());
    } catch {
      setKnownMirrors([]);
    }
  }

  /** RS034 CR370: take a Mirror whose home is gone out of the list; nothing on disk is removed. */
  async function forgetMirror(homePath: string) {
    setRuntimeChannelError(undefined);
    try {
      await forgetKnownMirror(homePath);
    } catch (error) {
      setRuntimeChannelError(error instanceof Error ? error.message : String(error));
    }
    await readKnownMirrors();
  }

  /** What choosing a folder and RS034 CR370's Switch share: a home Nautilus made binds, any other is reviewed. */
  async function openMirrorHomeAt(homePath: string) {
    // CR364: a home inside WSL is not read across the bridge; the person is offered a copy first.
    const wslLocation = wslHomeLocation(homePath);
    if (wslLocation) {
      setWslHome({ homePath, location: wslLocation });
      return;
    }
    setRuntimeBindingState("saving");
    try {
      const inspection = await inspectHomeForAdoption(homePath);
      if (inspection.marked) {
        await bindMirrorHome(homePath);
        reloadForBoundHome();
        return;
      }
      setHomeAdoption(inspection);
      setRuntimeBindingState("idle");
    } catch (error) {
      setRuntimeChannelError(error instanceof Error ? error.message : String(error));
      setRuntimeBindingState("idle");
    }
  }

  /**
   * CR364: copy the WSL home into the Windows user's Mirror Homes, checked, then review the copy as
   * any chosen home: a copy carries no marker, so it is always reviewed before it opens.
   */
  async function copyWslHomeAndReview() {
    if (!wslHome) return;
    setRuntimeChannelError(undefined);
    setRuntimeBindingState("saving");
    try {
      const copyPath = await copyWslHomeToWindows(wslHome.homePath);
      const inspection = await inspectHomeForAdoption(copyPath);
      setWslHome(undefined);
      if (inspection.marked) {
        await bindMirrorHome(copyPath);
        reloadForBoundHome();
        return;
      }
      setHomeAdoption(inspection);
      setRuntimeBindingState("idle");
    } catch (error) {
      setRuntimeChannelError(error instanceof Error ? error.message : String(error));
      setRuntimeBindingState("idle");
    }
  }

  /** CV-010.DS-005 slice 5a: adopt the reviewed home with exactly the pending list shown, then bind it. */
  async function adoptAndBindMirrorHome(expectedPending: string[]) {
    if (!homeAdoption) return;
    setRuntimeChannelError(undefined);
    setRuntimeBindingState("saving");
    try {
      await adoptMirrorHome(homeAdoption.homePath, expectedPending);
      reloadForBoundHome();
    } catch (error) {
      setRuntimeChannelError(error instanceof Error ? error.message : String(error));
      setRuntimeBindingState("idle");
    }
  }

  const homeAdoptionReview = wslHome ? (
    <WslHomeCopyOffer
      homePath={wslHome.homePath}
      location={wslHome.location}
      copying={runtimeBindingState !== "idle"}
      error={runtimeChannelError}
      onCopy={() => void copyWslHomeAndReview()}
      onCancel={() => { setWslHome(undefined); setRuntimeChannelError(undefined); }}
    />
  ) : homeAdoption ? (
    <MirrorHomeAdoption
      inspection={homeAdoption}
      adopting={runtimeBindingState !== "idle"}
      error={runtimeChannelError}
      onAdopt={(expectedPending) => void adoptAndBindMirrorHome(expectedPending)}
      onCancel={() => { setHomeAdoption(undefined); setRuntimeChannelError(undefined); }}
    />
  ) : null;

  /**
   * CV-010.DS-005 slice 3b: install the app's own Pi. On success the window reloads, as after
   * binding a home, so everything read through Pi (the model catalog first) is read from it.
   */
  async function installAppPi() {
    setPiInstallView({ kind: "installing", done: 0, total: 0 });
    try {
      await installPi((step) => setPiInstallView({ kind: "installing", ...step }));
      reloadForBoundHome();
    } catch (error) {
      setPiInstallView({ kind: "failed", message: error instanceof Error ? error.message : String(error) });
    }
  }

  /**
   * CR173: connect Claude through the app's own Claude Code, from Model providers: install it, then
   * every Pi invocation picks it up from the next one on, so the channel is read again and the model
   * catalog with it.
   */
  async function askClaudeSignIn() {
    setClaudeSignIn("checking");
    try {
      setClaudeSignIn((await inspectClaudeSignIn()).signedIn ? "signed-in" : "signed-out");
    } catch {
      setClaudeSignIn("unknown");
    }
  }

  // CR262: Model providers says whether Claude is signed in, not only that Claude Code is installed.
  useEffect(() => {
    if (settingsOpen && settingsTab === "models" && runtimeChannel?.anthropicInstalled === true) void askClaudeSignIn();
  }, [settingsOpen, settingsTab, runtimeChannel?.anthropicInstalled, claudeSignInAsks]);

  /** CR262: sign in to Claude through the app's Claude Code, shown in the panel Pi's sign-in uses. */
  async function signInToClaude() {
    setPiProvidersMessage(undefined);
    try {
      const session = await startClaudeLogin();
      setPiLogin((current) => current ?? { session, origin: "settings", provider: CLAUDE_CODE, providerName: CLAUDE_CODE_NAME, prompts: [], notes: [] });
    } catch (error) {
      setPiProvidersMessage(error instanceof Error ? error.message : String(error));
    }
  }

  /**
   * CR282: sign out of Claude from Model providers, after the panel's confirmation. Held like a
   * disconnect, so the other buttons wait; Claude Code is then asked again, so the line says what is true.
   */
  async function signOutOfClaude() {
    setPiProvidersMessage(undefined);
    setPiDisconnecting(CLAUDE_CODE);
    try {
      await signOutOfClaudeCode();
      setPiProvidersMessage("Signed out of Claude.");
    } catch (error) {
      setPiProvidersMessage(error instanceof Error ? error.message : String(error));
    } finally {
      setPiDisconnecting(undefined);
      setClaudeSignInAsks((asks) => asks + 1);
    }
  }

  function openModelProviders() {
    setSettingsTab("models");
    setSettingsOpen(true);
  }

  async function connectClaudeCode() {
    setClaudeCodeView({ kind: "installing", done: 0, total: 0 });
    try {
      await installAnthropicProvider((step) => setClaudeCodeView({ kind: "installing", ...step }));
      setRuntimeChannel(await inspectRuntimeChannel());
      setClaudeCodeView({ kind: "idle" });
      setPiModelCatalogState("idle");
    } catch (error) {
      setClaudeCodeView({ kind: "failed", message: error instanceof Error ? error.message : String(error) });
    }
  }

  /**
   * CR275: an update changed the pin of Claude's provider. Bring the earlier install up to it with
   * no click, as Connect would, while Claude stays listed as connected; a failure offers Connect again.
   */
  async function updateClaudeCode() {
    setClaudeCodeView({ kind: "installing", done: 0, total: 0 });
    try {
      await updateAnthropicProvider((step) => setClaudeCodeView({ kind: "installing", ...step }));
      setRuntimeChannel(await inspectRuntimeChannel());
      setClaudeCodeView({ kind: "idle" });
      setPiModelCatalogState("idle");
    } catch (error) {
      setClaudeCodeView({ kind: "failed", message: error instanceof Error ? error.message : String(error) });
    }
  }

  const claudeUpdateAsked = useRef(false);
  useEffect(() => {
    if (runtimeChannel?.anthropicUpdating === true && !claudeUpdateAsked.current) {
      claudeUpdateAsked.current = true;
      void updateClaudeCode();
    }
  }, [runtimeChannel?.anthropicUpdating]);

  useEffect(() => {
    if (!settingsOpen || settingsTab !== "mirror" || runtimeChannel?.status !== "validated") return;
    void readKnownMirrors();
  }, [settingsOpen, settingsTab, runtimeChannel?.status]);

  const runtimeSetupNeedsConnection = Boolean(runtimeChannel)
    && (runtimeChannel?.status !== "validated" || runtimeOnboardingEditing);
  // The app is incomplete, not the Mirror home: a damaged install, or an update that left a file of the
  // previous version. The person installs again; no home is created or opened for that.
  const installationProblem = installationProblemOf(runtimeChannel);
  const runtimeSetupNeedsPi = !runtimeSetupNeedsConnection && runtimeChannel?.piInstalled === false;
  // Slice 3c-1: with Pi installed, a provider must be connected before the model is chosen.
  // CR175: Claude through the app's own Claude Code is a connected provider too, so a person whose
  // only subscription is Claude finishes setup without Pi's own Anthropic sign-in.
  // A person who finished setup before does not wait at launch for Pi to answer.
  const runtimeSetupNeedsProvider = !runtimeSetupNeedsConnection && runtimeChannel?.piInstalled === true
    && providerSetupNeeded({
      stepOpen: providerStepOpen,
      signingInFromSetup: piLogin?.origin === "setup",
      providersRead: piProvidersLoadedOnce,
      anyProviderReady: piProviders.some((provider) => provider.ready),
      claudeCodeInstalled: runtimeChannel?.anthropicInstalled === true || runtimeChannel?.anthropicUpdating === true,
      setupFinishedBefore: agentProfileConfigured === true,
    });
  // Slice 3c-2: then the OpenRouter key for Mirror's context, until one is kept or the person goes on without it.
  const runtimeSetupNeedsOpenRouter = !runtimeSetupNeedsConnection && runtimeChannel?.piInstalled === true && !runtimeSetupNeedsProvider
    && openRouterSetupNeeded({
      skipped: openRouterSkipped,
      keyRead: openRouterKey !== undefined,
      configured: openRouterKey?.configured === true,
      declined: openRouterKey?.declined === true,
      setupFinishedBefore: agentProfileConfigured === true,
    });

  async function signInToProvider(provider: PiProviderStatus, loginType: "oauth" | "api_key", origin: "setup" | "settings") {
    setPiProvidersMessage(undefined);
    try {
      const session = await startPiLogin(provider.id, loginType);
      setPiLogin((current) => current ?? { session, origin, provider: provider.id, providerName: provider.name, prompts: [], notes: [] });
    } catch (error) {
      setPiProvidersMessage(error instanceof Error ? error.message : String(error));
    }
  }

  function answerProviderPrompt(promptId: string, value: string) {
    if (!piLogin) return;
    const session = piLogin.session;
    setPiLogin((current) => (current ? withoutPrompt(current, promptId) : current));
    void (piLogin.provider === CLAUDE_CODE ? answerClaudeLogin(session, promptId, value) : answerPiLogin(session, promptId, value)).catch((error) => setPiProvidersMessage(error instanceof Error ? error.message : String(error)));
  }

  async function disconnectProvider(provider: PiProviderStatus) {
    setPiProvidersMessage(undefined);
    setPiDisconnecting(provider.id);
    try {
      const left = await disconnectPiProvider(provider.id);
      setPiProvidersMessage(left
        ? `Pi forgot its sign-in for ${provider.name}, which is still connected through your environment.`
        : `Disconnected ${provider.name}.`);
      setPiModelCatalogState("idle");
    } catch (error) {
      setPiProvidersMessage(error instanceof Error ? error.message : String(error));
    } finally {
      setPiDisconnecting(undefined);
      setPiProvidersState("idle");
    }
  }

  async function changeOpenRouterKey(change: () => Promise<OpenRouterKeyStatus>, said: (status: OpenRouterKeyStatus) => string | undefined) {
    setOpenRouterBusy(true);
    setOpenRouterMessage(undefined);
    try {
      const status = await change();
      setOpenRouterKey(status);
      setOpenRouterState("ready");
      setOpenRouterMessage(said(status));
    } catch (error) {
      setOpenRouterMessage(error instanceof Error ? error.message : String(error));
    } finally {
      setOpenRouterBusy(false);
    }
  }

  async function changeAppIntelligence(enabled: boolean, model: string) {
    setAppIntelligenceBusy(true);
    setAppIntelligenceMessage(undefined);
    try {
      setAppIntelligence(await saveAppIntelligenceSettings(enabled, model));
    } catch (error) {
      setAppIntelligenceMessage(error instanceof Error ? error.message : String(error));
    } finally {
      setAppIntelligenceBusy(false);
    }
  }

  function declineOpenRouter() {
    setOpenRouterSkipped(true);
    void changeOpenRouterKey(declineOpenRouterKey, () => undefined);
  }

  function continueWithProviders() {
    setProviderStepOpen(false);
    setPiProvidersMessage(undefined);
    // Models a new sign-in made available are read again.
    setPiModelCatalogState("idle");
  }
  const runtimeSetupVisible = !runtimeChannel
    || runtimeSetupNeedsConnection
    || runtimeSetupNeedsPi
    || runtimeSetupNeedsProvider
    || runtimeSetupNeedsOpenRouter
    || agentProfileConfigured !== true
    || runtimeOnboardingState !== "ready"
    || flattenJourneyRegistry(loadedJourneyRegistry).length === 0;

  /**
   * CR149: a stable identity for the one call site that feeds a memoized child.
   *
   * `ConversationTranscript` is wrapped in `memo`, and `onLoadEarlierHistory={() => …}` created a
   * new function on every render — so the shallow compare failed every time and the memo **never
   * prevented a single re-render**. An audit of all 20 props found this and `liveResponseModel` to
   * be the only unstable ones; everything else was already stable, because
   * `deriveJourneyNavigationPresentation` returns *selected* objects and the same `messages` array
   * reference rather than rebuilt ones.
   *
   * It goes through a ref rather than `useCallback` with a dependency list, because
   * `loadCompleteSegmentHistory` closes over `journeyThreadState`, `selectedJourney`,
   * `conversation.id` and `historicalSegmentCount`. A `useCallback([])` would be badly stale, and a
   * complete dependency list would make the callback unstable again — which is the whole defect.
   *
   * **It sits here, far from the function it wraps, because every hook must be declared before the
   * runtime-onboarding early return below.** `appHookOrder.test.ts` pins that, and its comment
   * records why: CR080 shipped a hook after this return and it produced a black window on launch
   * with nothing failing in the suite. Placing these three next to `loadCompleteSegmentHistory`,
   * which is where they read best, is exactly the mistake that guard exists to catch — and it did.
   * The reference works from here because a function declaration is hoisted to the top of its
   * enclosing scope.
   */
  const loadCompleteSegmentHistoryRef = useRef(loadCompleteSegmentHistory);
  useEffect(() => {
    loadCompleteSegmentHistoryRef.current = loadCompleteSegmentHistory;
  });
  const requestEarlierHistory = useCallback(() => {
    void loadCompleteSegmentHistoryRef.current();
  }, []);

  if (runtimeSetupVisible) {
    return (
      <main
        className={`runtime-onboarding-shell channel-${runtimeChannel?.channel ?? "checking"}`}
        data-runtime-channel={runtimeChannel?.channel}
        data-application-theme={applicationTheme}
      >
        <section
          className="runtime-onboarding-card"
          aria-label={!runtimeChannel ? "Prepare Nautilus" : runtimeSetupNeedsConnection && installationProblem ? "Install Nautilus again" : runtimeSetupNeedsConnection ? "Connect your Mirror" : runtimeSetupNeedsPi ? "Install Pi" : runtimeSetupNeedsProvider ? "Connect a model provider" : runtimeSetupNeedsOpenRouter ? "Mirror's context" : agentProfileConfigured !== true ? "Choose your model" : "Prepare Nautilus"}
        >
          <span className="runtime-onboarding-mark" aria-hidden="true"><img src={appIconUrl} alt="" /></span>
          {runtimeSetupNeedsConnection && installationProblem ? <InstallationIncomplete message={installationProblem} />
            : runtimeSetupNeedsConnection && homeAdoptionReview ? homeAdoptionReview : runtimeSetupNeedsConnection ? (
            <MirrorHomeSetup
              binding={runtimeBindingState !== "idle"}
              error={runtimeChannelError}
              brokenHome={runtimeHomeChosen ? undefined : runtimeChannel?.status === "invalid" ? runtimeChannel.message : undefined}
              onCreate={(userName, folder, typedName) => void createAndBindMirrorHome(userName, folder, typedName)}
              onChooseFolder={chooseHomeFolder}
              onChoose={() => void chooseAndBindMirrorHome()}
              onCancel={runtimeChannel?.status === "validated" ? cancelAddingAMirror : undefined}
            />
          ) : !runtimeChannel ? (
            <>
              <p className="eyebrow">Nautilus for Mirror</p>
              <h1>Checking your Mirror connection…</h1>
              <p>{runtimeChannelError ?? "Preparing secure local setup."}</p>
            </>
          ) : runtimeSetupNeedsPi ? (
            <PiInstallStep view={piInstallView} onInstall={() => void installAppPi()} />
          ) : runtimeSetupNeedsProvider ? (
            piProvidersState === "error" ? (
              <>
                <p className="eyebrow">Nautilus for Mirror</p>
                <h1>Connect a model provider</h1>
                <p className="provider-error" role="alert">{piProvidersMessage}</p>
                <div className="provider-actions"><button type="button" onClick={() => { setPiProvidersMessage(undefined); setPiProvidersState("idle"); }}>Try again</button></div>
              </>
            ) : piProvidersState !== "ready" && !piLogin ? (
              <>
                <p className="eyebrow">Nautilus for Mirror</p>
                <h1>Checking your model providers…</h1>
              </>
            ) : (
              <ProviderConnectStep
                providers={piProviders}
                login={piLogin}
                message={piProvidersMessage}
                onSignIn={(provider, loginType) => void signInToProvider(provider, loginType, "setup")}
                onAnswer={answerProviderPrompt}
                onCancel={() => { if (piLogin) void (piLogin.provider === CLAUDE_CODE ? cancelClaudeLogin(piLogin.session) : cancelPiLogin(piLogin.session)); }}
                onOpenAgain={(url) => void openSignInPage(url)}
                onContinue={continueWithProviders}
                claude={claudeConnection(runtimeChannel, claudeCodeView, () => void connectClaudeCode())}
              />
            )
          ) : runtimeSetupNeedsOpenRouter ? (
            <>
              <p className="eyebrow">Nautilus for Mirror</p>
              <OpenRouterKeyPanel
                variant="setup"
                status={openRouterKey}
                message={openRouterMessage}
                busy={openRouterBusy}
                onSave={(key) => void changeOpenRouterKey(() => saveOpenRouterKey(key), () => undefined)}
                onTest={() => undefined}
                onRemove={() => undefined}
                onDecline={declineOpenRouter}
                onReload={() => { setOpenRouterMessage(undefined); setOpenRouterState("idle"); }}
              />
            </>
          ) : runtimeOnboardingState === "error" || runtimeOnboardingState === "empty" ? (
            <>
              <p className="eyebrow">Nautilus for Mirror</p>
              <h1>{runtimeOnboardingMessage}</h1>
              <p>{runtimeOnboardingState === "error" ? "Your connection was saved. Try loading your Journeys again or edit the connection." : "Create a Journey in Mirror, then refresh this screen."}</p>
              <div className="provider-actions">
                <button type="button" onClick={() => void importJourneysAfterBinding()}>Try again</button>
                <button className="secondary-button" type="button" onClick={() => setRuntimeOnboardingEditing(true)}>Edit connection</button>
              </div>
            </>
          ) : agentProfileConfigured !== true ? (
            <>
              <p className="eyebrow">Mirror connected</p>
              <h1>Choose your model</h1>
              <p>Select a model from the providers Pi has connected. Pi keeps the sign-ins; Nautilus keeps none.</p>
              {agentSettingsState === "checking" || piModelCatalogState === "idle" || piModelCatalogState === "loading" ? (
                <p>Loading available models…</p>
              ) : piModelCatalogState === "error" ? (
                <>
                  <p className="provider-error" role="alert">{agentSettingsMessage ?? "The Pi model catalog couldn’t be loaded."}</p>
                  <button type="button" onClick={() => { setAgentSettingsMessage(undefined); setPiModelCatalogState("idle"); }}>Try again</button>
                </>
              ) : onboardingModelOptions.length === 0 ? (
                <>
                  <p className="provider-error" role="alert">Pi did not expose any available models.</p>
                  <button type="button" onClick={() => setPiModelCatalogState("idle")}>Try again</button>
                </>
              ) : (
                <div className="runtime-onboarding-form">
                  <label className="provider-field">Pi model
                    <select value={onboardingModelDraft} onChange={(event) => setOnboardingModelDraft(event.target.value)}>
                      <option value="" disabled>Select a provider and model…</option>
                      {onboardingModelOptions.map((model) => (
                        <option key={modelOptionValue(model)} value={modelOptionValue(model)}>{model.provider} / {model.model}</option>
                      ))}
                    </select>
                  </label>
                  {agentSettingsState === "error" && agentSettingsMessage ? <p className="provider-error" role="alert">{agentSettingsMessage}</p> : null}
                  <div className="provider-actions">
                    <button type="button" disabled={!onboardingModelDraft || agentSettingsState === "saving"} onClick={() => void saveOnboardingAgentProfile()}>
                      {agentSettingsState === "saving" ? "Saving…" : "Save model and continue"}
                    </button>
                    <button className="secondary-button" type="button" onClick={() => setRuntimeOnboardingEditing(true)} disabled={agentSettingsState === "saving"}>Edit connection</button>
                    <button className="secondary-button" type="button" onClick={() => setProviderStepOpen(true)} disabled={agentSettingsState === "saving"}>Connect another provider</button>
                  </div>
                </div>
              )}
            </>
          ) : (
            <>
              <p className="eyebrow">Nautilus for Mirror</p>
              <h1>Loading your Journeys…</h1>
              <p>Mirror is reading your Journey registry through the validated local connection.</p>
            </>
          )}
        </section>
      </main>
    );
  }

  // CR080: close a chapter now. Only while the conversation is idle and sendable — the
  // native command refuses an active lease as well, so this guard is the polite layer, not
  // the authority. On success the surface reprojects from Pi, the Segment manifest is
  // refreshed from the new compaction entry, and the chapter is named by its own Goal.
  async function compactSelectedConversationNow() {
    setContextMenuOpen(false);
    if (journeyThreadState.kind !== "ready" || !journeyThreadState.activeGeneration.piSessionFile) return;
    if (!conversationAvailability.canSend || compactionInFlight) return;
    const authority = {
      journeyId: selectedJourney,
      threadId: journeyThreadState.thread.threadId,
      generation: journeyThreadState.activeGeneration.generation,
      sessionId: journeyThreadState.activeGeneration.piSessionId,
      sessionFile: journeyThreadState.activeGeneration.piSessionFile,
    };
    const selectedConversationId = conversation.id;
    // CR308: the claim, the notice and the queue are this conversation's.
    const compacted = workspaceOfAuthority(authority);
    const queueKey = selectedQueueKey;
    setCompactingConversations((current) => startConversationCompaction(current, compacted));
    recordAdmittedJourneyActivity(authority.journeyId, new Date().toISOString());
    dispatchJourneyFinishedAttention({ type: "run_started", journeyId: authority.journeyId });
    // CR303: closing a chapter is followed where a turn is, and, as with a turn (CR290), the saved
    // choice of view is left as it is.
    setSidebarView("activity");
    setCompactionNotices((current) => putCompactionNotice(current, {
      journeyId: authority.journeyId,
      threadId: authority.threadId,
      operation: {
        id: "manual-compaction",
        kind: "compaction",
        name: "Context compaction",
        status: "running",
        arguments: { reason: "manual" },
      },
    }));
    try {
      const result = await compactJourneySession({
        journeyId: authority.journeyId,
        threadId: authority.threadId,
        config: effectiveProviderConfig,
      });
      const stillSelected = selectedJourneyRef.current === authority.journeyId
        && conversationRef.current.id === selectedConversationId;
      if (stillSelected) {
        const inspection = await inspectDedicatedPiTranscript(
          authority.journeyId,
          authority.threadId,
          authority.generation,
          authority.sessionId,
          authority.sessionFile,
          false,
          loadedHistoryScopeRef.current,
        );
        const reprojected = projectPiBackedConversationSurface(conversationRef.current, inspection);
        setCompactedLeaf({ journeyId: authority.journeyId, threadId: authority.threadId, leafIsCompaction: inspection.leafIsCompaction });
        // The compaction that just closed a chapter moved both of these.
        setPiClosedChapterCount(inspection.compactionCount);
        setHistoricalSegmentCount(inspection.window?.omittedChapterCount ?? 0);
        // CR079: the cached usage described the conversation before the cut, but the compaction
        // reports what it left behind. Spending that estimate keeps a reading on screen at the
        // moment the Navigator just acted on the context, instead of blanking it until the next
        // turn reports usage.
        const estimatedAfter = result.estimatedTokensAfter;
        const next = {
          ...reprojected,
          authoritativeContextStats: estimatedAfter === null ? undefined : {
            piSessionId: reprojected.liveIdentity.piSessionId,
            generation: reprojected.liveIdentity.generation,
            providerModel: providerModelLabel(effectiveProviderConfig),
            capturedAt: new Date().toISOString(),
            usage: { tokens: estimatedAfter, contextWindow: null, percent: null, estimated: true },
          },
        };
        conversationRef.current = next;
        setConversation(next);
        setPiContextState("unknown_after_compaction");
        setContextRefreshEpoch((epoch) => epoch + 1);
      }
      // CR309: Pi has compacted by now. The chapter index is rebuilt from the session afterwards,
      // and a failure of that is reported as what it is, not as a compaction that did not happen.
      let indexFailure: string | undefined;
      try {
        const manifest = await refreshConversationSegments(authority);
        if (manifest && stillSelected) {
          await publishConversationSegmentProjections(
            authority,
            segmentProjectionsTouchedByCompaction(
              partitionConversationBySegments(conversationRef.current, manifest),
            ),
          );
        }
      } catch (error) {
        indexFailure = error instanceof Error ? error.message : String(error);
      }
      setCompactionNotices((current) => putCompactionNotice(current, {
        journeyId: authority.journeyId,
        threadId: authority.threadId,
        operation: {
          id: "manual-compaction",
          kind: "compaction",
          name: "Context compaction",
          status: "completed",
          arguments: { reason: "manual" },
          output: compactionResultOutput(chapterTitleFromSummary(result.summary), indexFailure),
          isError: false,
        },
      }));
      // Triggering a compaction and leaving is the normal case, so its end has to reach the
      // Journey list. Only the successful path announces: a failure keeps its own notice and
      // does not masquerade as Finished, exactly as a failed turn does not.
      dispatchJourneyFinishedAttention({
        type: "run_finished",
        journeyId: authority.journeyId,
        selected: selectedJourneyRef.current === authority.journeyId,
        at: Date.now(),
        owner: journeyWorkOwnerOf({ ...authority, mirrorConversationId: journeyThreadState.activeGeneration.mirrorConversationId }),
      });
    } catch (error) {
      const message = error instanceof Error ? error.message : String(error);
      // CR104: Pi refuses before calling any model when the branch already ends in a
      // compaction. Read the branch now rather than trusting a possibly stale flag, so the
      // refusal is corroborated against the same condition Pi used at the same moment.
      let leafIsCompaction: boolean | undefined;
      try {
        const inspection = await inspectDedicatedPiTranscript(
          authority.journeyId,
          authority.threadId,
          authority.generation,
          authority.sessionId,
          authority.sessionFile,
        );
        leafIsCompaction = inspection.leafIsCompaction;
        setCompactedLeaf({ journeyId: authority.journeyId, threadId: authority.threadId, leafIsCompaction });
      } catch {
        // An unreadable branch cannot confirm anything, so the refusal stays a failure.
      }
      const nothingToDo = classifyCompactionRefusal(message, leafIsCompaction) === "nothing_to_do";
      // CR259: a refusal with nothing to compact leaves the context as it was, so what waits can go.
      // A failure might leave it full, so the Navigator decides. CR308: only this conversation waited.
      if (!nothingToDo && queueKey) {
        updateCompactionQueues((current) => holdWaitingQueue(current, queueKey,
          `The compaction failed, so these were not sent: ${message}`));
      }
      setCompactionNotices((current) => putCompactionNotice(current, {
        journeyId: authority.journeyId,
        threadId: authority.threadId,
        operation: {
          id: "manual-compaction",
          kind: "compaction",
          name: "Context compaction",
          status: "failed",
          arguments: { reason: "manual" },
          output: nothingToDo
            ? "Already compacted. There is nothing new to close into a chapter."
            : message,
          isError: !nothingToDo,
        },
        ...(nothingToDo ? { nothingToDo: true as const } : {}),
      }));
    } finally {
      setCompactingConversations((current) => finishConversationCompaction(current, compacted));
    }
  }

  async function loadCompleteSegmentHistory() {
    if (journeyThreadState.kind !== "ready" || !journeyThreadState.activeGeneration.piSessionFile) return;
    const authority = {
      journeyId: selectedJourney,
      threadId: journeyThreadState.thread.threadId,
      generation: journeyThreadState.activeGeneration.generation,
      sessionId: journeyThreadState.activeGeneration.piSessionId,
      sessionFile: journeyThreadState.activeGeneration.piSessionFile,
    };
    const selectedConversationId = conversation.id;
    const segmentCountBeingLoaded = historicalSegmentCount;
    setHistoricalSegmentState("loading");
    try {
      // CR114: this is now the only reading that asks for the whole branch, which is what the
      // control has always promised. Before the window existed it reinspected exactly what the
      // open had already loaded, so it could never add anything.
      const inspection = await inspectDedicatedPiTranscript(
        authority.journeyId,
        authority.threadId,
        authority.generation,
        authority.sessionId,
        authority.sessionFile,
        false,
        "complete",
      );
      if (selectedJourneyRef.current !== authority.journeyId || conversationRef.current.id !== selectedConversationId) return;
      // CR184: the surface holds only its own messages' evidence; the earlier chapters' is stored.
      const stored = await loadDedicatedJourneyConversation(authority.journeyId, authority.generation, authority.threadId);
      if (selectedJourneyRef.current !== authority.journeyId || conversationRef.current.id !== selectedConversationId) return;
      const withStoredEvidence = {
        ...conversationRef.current,
        terminalAgentActionEvidence: {
          ...stored?.terminalAgentActionEvidence,
          ...conversationRef.current.terminalAgentActionEvidence,
        },
      };
      const complete = projectPiBackedConversationSurface(withStoredEvidence, inspection);
      // The visit keeps the wider extent, so a later reprojection does not take it away again.
      loadedHistoryScopeRef.current = "complete";
      conversationRef.current = complete;
      setConversation(complete);
      setLoadedHistoricalSegmentCount(segmentCountBeingLoaded);
      setHistoricalSegmentCount(0);
      setHistoricalSegmentState("idle");
    } catch {
      setHistoricalSegmentState("error");
    }
  }

  // CR205: the Journey a dialog acts on, by name, for the delete dialog's title.
  const journeyAdminTargetName = journeyAdminDialog?.journeyId
    ? findJourneyById(journeyRegistry, journeyAdminDialog.journeyId)?.name ?? journeyAdminDialog.journeyId
    : undefined;
  // CV-015.DS-004.US-3: once Mirror's list is read, a name whose persona is gone stays a name.
  const personaOpenable = personaListReading.state === "ready"
    ? (personaId: string) => personaListReading.personas.some((persona) => persona.id === personaId)
    : null;
  // CV-015.DS-006.US-1: the personas Activity reads beside the Journeys, filtered by the sidebar's one search.
  const activityPersonas: ActivityPersona[] = filterPersonaList(personaListReading.personas, journeySearch).flatMap((persona) => {
    const key = personaSubjectKey(persona.id);
    return key ? [{ key, name: personaListLabel(persona) }] : [];
  });
  /** CV-015.DS-006 (D2): the one derivation of the sidebar's rows, for the Journeys and the personas a view reads. */
  function sidebarActivityInputs(journeys: readonly FlattenedJourney[], personas: readonly ActivityPersona[] = []) {
    return deriveJourneyActivityInputs({
      journeys,
      personas,
      runtimeState: journeyRuntimeState,
      occupancy: piInvocationOccupancy,
      rootThreadIdOf: (journeyId) => resolveJourneyRootThreadId(
        journeyRootThreadIds, journeyCatalogState(conversationCatalogs, journeyId).rootThreadId, journeyId,
      ),
      finishedAttention: journeyFinishedAttention,
      compactingJourneyIds: compactingJourneyIds(compactingConversations),
      turnOutcomes: journeyTurnOutcomes,
      turnOutcomeOwners: journeyTurnOutcomeOwners,
      waitingCountOf: (journeyId) => waitingMessageCount(compactionQueues, journeyId),
      pinnedJourneyIds: journeyPreferences.pinnedJourneyIds,
      lastWorkedAtByJourneyId,
      conversationTitleOf: (journeyId, threadId) => journeyCatalogState(conversationCatalogs, journeyId).entries
        .find((entry) => entry.kind === "desktop_conversation" && entry.threadId === threadId)?.title,
      turnPhrases,
      workedConversations,
      nowMs: relativeTimeNow,
    });
  }

  // CV-015.DS-006.US-2: every persona's state, from the rows Activity reads, for the Personas tab and its rail.
  const sidebarPersonas: ActivityPersona[] = sidebarView === "personas" || sidebarCompact
    ? personaListReading.personas.flatMap((persona) => {
      const key = personaSubjectKey(persona.id);
      return key ? [{ key, name: personaListLabel(persona) }] : [];
    })
    : [];
  const personaStates = new Map(sidebarActivityInputs([], sidebarPersonas).map((row) => [row.id, row]));
  // The personas on the collapsed rail: those Activity would list, and the open one, with their state.
  const railKeys = sidebarCompact ? personasOnRail([...personaStates.values()], selectedPersonaId ? selectedJourney : undefined, relativeTimeNow) : [];
  const personaRailReading: PersonaListReading = {
    state: "ready",
    personas: railKeys.flatMap((key) => personaListReading.personas.filter((persona) => personaSubjectKey(persona.id) === key)),
  };
  // CR432: the collapsed rail is one column, the pinned Journeys first and then the last turn sent, whatever the kind.
  const railOrder = sidebarCompact
    ? orderRail([
      ...visibleSidebarJourneys.map((journey) => {
        const pinIndex = journeyPreferences.pinnedJourneyIds.indexOf(journey.id);
        return {
          key: journey.id,
          name: journey.name,
          ...(pinIndex >= 0 ? { pinIndex } : {}),
          ...(lastWorkedAtByJourneyId[journey.id] ? { lastWorkedAt: lastWorkedAtByJourneyId[journey.id] } : {}),
        };
      }),
      ...personaRailReading.personas.flatMap((persona) => {
        const key = personaSubjectKey(persona.id);
        return key ? [{ key, name: personaListLabel(persona), ...(lastWorkedAtByJourneyId[key] ? { lastWorkedAt: lastWorkedAtByJourneyId[key] } : {}) }] : [];
      }),
    ])
    : [];
  const railPlaceOf = (key: string | null | undefined) => (key ? Math.max(0, railOrder.indexOf(key)) : 0);
  const railOrderOf = (personaId: string) => railPlaceOf(personaSubjectKey(personaId));
  // CR421: the tab's rows and its search follow the chosen order; the rail keeps Activity's (DS-006.US-3).
  const orderedPersonaListReading: PersonaListReading = {
    ...personaListReading,
    personas: orderPersonaList(personaListReading.personas, personaListSort, lastWorkedAtByJourneyId),
  };
  const personaStateOf = (personaId: string) => {
    const key = personaSubjectKey(personaId);
    const row = key ? personaStates.get(key) : undefined;
    return row ? { status: row.status, inside: row.inside !== undefined } : undefined;
  };

  return (
    <PersonaOpenerContext.Provider value={openPersona}>
    <PersonaOpenableContext.Provider value={personaOpenable}>
    <PersonaImagesContext.Provider value={personaImages}>
    <main
      className={`app-shell altitude-${presentedAltitude} channel-${runtimeChannel?.channel ?? "checking"} ${sidebarCompact ? "sidebar-compact" : ""} ${isJourneyReloading ? "is-busy" : ""}`}
      data-runtime-channel={runtimeChannel?.channel}
      data-application-theme={applicationTheme}
      data-application-layout={applicationLayout}
      data-conversation-width={conversationWidth}
      style={{
        "--focused-sidebar-width": `${focusedSidebarWidth}px`,
        gridTemplateColumns: firstMirrorScreenShown ? "minmax(560px, 1fr)" : `${sidebarCompact ? 72 : focusedSidebarWidth}px minmax(560px, 1fr)`,
      } as CSSProperties}
    >
      <aside className={`journey-sidebar ${sidebarEntering ? "is-entering" : ""}`} aria-label="Journeys" hidden={firstMirrorScreenShown}>
        <div className="brand-block">
          <span className="brand-mark-wrap" aria-hidden="true">
            <img className="brand-mark" src={appIconUrl} alt="" />
            {developmentChannel ? <span className="brand-channel-badge">DEV</span> : evaluationChannel ? <span className="brand-channel-badge is-evaluation">EVAL</span> : null}
          </span>
          <div className="brand-copy">
            <strong>{buildName} {developmentChannel ? <span className="sr-only">Development channel</span> : evaluationChannel ? <span className="sr-only">Evaluation channel</span> : null}</strong>
            <SelfUpdateNotification
              runtimeBusy={runtimeBusy}
              installedReleaseReading={whatsNewState?.installed}
              installedReminder={whatsNewState?.reminder}
              onAcknowledge={() => void acknowledgeInstalledRelease()}
              onReview={(update) => { setReviewedUpdate(update); setSettingsTab("updates"); setSettingsOpen(true); }}
            />
          </div>
          <div className="brand-controls">
            <button
              className="sidebar-toggle-button"
              type="button"
              onClick={toggleSidebarPresentation}
              aria-label={sidebarToggleLabel(sidebarCompact)}
              aria-expanded={!sidebarCompact}
              aria-keyshortcuts={sidebarToggleKeyshortcuts(keyboardPlatform)}
              title={sidebarToggleTooltip(sidebarCompact, keyboardPlatform)}
            >
              <span aria-hidden="true">{sidebarCompact ? "›" : "‹"}</span>
            </button>
          </div>
        </div>

        {/* CR367: the sidebar's one search filters what the view shows. */}
        <JourneySearchControl
          query={journeySearch}
          resultCount={personasShown ? filterPersonaList(personaListReading.personas, journeySearch).length : visibleSidebarJourneys.length}
          {...(personasShown ? { noun: { one: "persona", many: "personas" } } : {})}
          onQueryChange={(query) => dispatchJourneySearch({ type: "query_changed", query })}
          onClear={() => dispatchJourneySearch({ type: "clear_requested" })}
        />

        <div className="journey-order-control has-activity" aria-label="Sidebar view">
          <button
            className={activityShown ? "selected" : ""}
            type="button"
            onClick={() => {
              chooseSidebarView("activity");
              setSidebarCompact(false);
              setJourneyTreeMenuOpen(false);
            }}
            aria-pressed={activityShown}
            aria-label="Show Journey activity"
            title="Activity: what needs you, what is working, what is idle"
          >
            <span className="journey-order-icon" aria-hidden="true">◎</span>
            <span className="journey-order-label">Activity</span>
          </button>
          <button
            ref={journeyTreeButtonRef}
            className={!activityShown && sidebarView === "journeys" ? "selected" : ""}
            type="button"
            onClick={showJourneyTree}
            onContextMenu={(event) => openJourneyTreeMenu(event.currentTarget, event)}
            onKeyDown={(event) => {
              if (event.key === "ContextMenu" || (event.shiftKey && event.key === "F10")) {
                openJourneyTreeMenu(event.currentTarget, event);
              }
            }}
            aria-pressed={!activityShown && sidebarView === "journeys"}
            aria-haspopup="menu"
            aria-expanded={journeyTreeMenuOpen}
            aria-label="Show Journeys"
            title="Journeys: every Journey, as a list or a tree"
          >
            <span className="journey-order-icon" aria-hidden="true">⌘</span>
            <span className="journey-order-label">Journeys <span className="journey-activity-count">{totalJourneyCount}</span></span>
          </button>
          <button
            ref={personaTabButtonRef}
            className={personasShown ? "selected" : ""}
            type="button"
            onClick={() => {
              chooseSidebarView("personas");
              setSidebarCompact(false);
              setJourneyTreeMenuOpen(false);
            }}
            onContextMenu={(event) => openPersonaTabMenu(event.currentTarget, event)}
            onKeyDown={(event) => {
              if (event.key === "ContextMenu" || (event.shiftKey && event.key === "F10")) {
                openPersonaTabMenu(event.currentTarget, event);
              }
            }}
            aria-pressed={personasShown}
            aria-haspopup="menu"
            aria-expanded={personaTabMenuOpen}
            aria-label="Show personas"
            title="Personas: the voices Mirror keeps"
          >
            <span className="journey-order-icon" aria-hidden="true">◇</span>
            <span className="journey-order-label">Personas{personaListReading.state === "ready" ? <> <span className="journey-activity-count">{personaListReading.personas.length}</span></> : null}</span>
          </button>
          {personaTabMenuOpen ? (
            <div className="journey-tree-context-menu persona-tab-context-menu" role="menu" ref={personaTabMenuRef} aria-label="Personas options">
              <button
                type="button"
                role="menuitem"
                disabled={personaListReading.state === "loading"}
                onClick={() => reloadPersonaList()}
              >
                <span aria-hidden="true">↻</span>
                {personaListReading.state === "loading" ? "Reloading…" : "Reload personas"}
              </button>
            </div>
          ) : null}
          {journeyTreeMenuOpen ? (
            <div className="journey-tree-context-menu" role="menu" ref={journeyTreeMenuRef} aria-label="Journey tree options">
              <button type="button" role="menuitem" disabled={!treeOperation("create").allowed} onClick={() => openCreateJourney()}>
                <span aria-hidden="true">＋</span>
                Create Journey…
              </button>
              <button
                type="button"
                role="menuitem"
                disabled={!treeOperation("reload_tree").allowed || journeyRegistryRefreshState === "refreshing"}
                onClick={() => void reloadJourneyTree()}
              >
                <span aria-hidden="true">↻</span>
                {journeyRegistryRefreshState === "refreshing" ? "Reloading…" : "Reload Journey tree"}
              </button>
              {/* CR368: the tree's bulk folding, out of the tools. */}
              <button type="button" role="menuitem" disabled={journeyCardsShown} onClick={() => { collapseAllJourneys(); setJourneyTreeMenuOpen(false); }}>
                <span aria-hidden="true">⊟</span>
                Collapse all
              </button>
              <button type="button" role="menuitem" disabled={journeyCardsShown} onClick={() => { expandAllJourneys(); setJourneyTreeMenuOpen(false); }}>
                <span aria-hidden="true">⊞</span>
                Expand all
              </button>
            </div>
          ) : null}
        </div>
        {treeToolsVisible ? (
          <div className="journey-tree-tools-slot">
          <div className="journey-tree-tools" role="group" aria-label="Journey tree tools">
            {/* CR220: creating a Journey is placing it in the tree, so New Journey is a Tree tool. */}
            <button
              className="journey-tree-create"
              type="button"
              onClick={() => openCreateJourney(defaultNewJourneyParentId(sidebarView, selectedJourney))}
              disabled={!treeOperation("create").allowed}
              aria-label="Create new Journey"
              title="New Journey"
            >
              <span aria-hidden="true">＋</span> New Journey
            </button>
            {/* CR368: the Journeys as a list or a tree; Collapse and Expand moved to the menus. */}
            <div className="journey-tool-switch" role="group" aria-label="Show the Journeys as">
              {(["list", "tree"] as const).map((layout) => (
                <button
                  key={layout}
                  type="button"
                  aria-pressed={journeysLayout === layout}
                  aria-label={JOURNEY_TOOL_LABELS[layout]}
                  title={JOURNEY_TOOL_LABELS[layout]}
                  onClick={() => chooseJourneysLayout(layout)}
                >
                  <JourneyToolIcon name={layout} />
                </button>
              ))}
            </div>
            {journeysLayout === "list" ? (
              <div className="journey-tool-switch" role="group" aria-label="Order the list by">
                {(["recent", "name"] as const).map((sort) => (
                  <button
                    key={sort}
                    type="button"
                    aria-pressed={journeyListSort === sort}
                    aria-label={JOURNEY_TOOL_LABELS[sort]}
                    title={JOURNEY_TOOL_LABELS[sort]}
                    onClick={() => chooseJourneyListSort(sort)}
                  >
                    <JourneyToolIcon name={sort} />
                  </button>
                ))}
              </div>
            ) : null}
            {(activeJourneyTree?.hiddenCount ?? 0) > 0 || !hideInactiveJourneys ? (
              <button
                type="button"
                className="journey-tree-inactive-toggle"
                aria-pressed={!hideInactiveJourneys}
                onClick={() => setHideInactiveJourneys((current) => !current)}
                title={hideInactiveJourneys ? "Show completed, paused and planned Journeys" : "Hide completed, paused and planned Journeys"}
              >
                {hideInactiveJourneys ? `Show ${activeJourneyTree?.hiddenCount ?? 0} inactive` : "Hide inactive"}
              </button>
            ) : null}
          </div>
          {draggedJourneyId ? (
            // Laid over the tools rather than inserted above the tree, so the rows do not move
            // under the hand when the drag begins.
            <div
              ref={journeyRootDropZoneRef}
              className={`journey-root-drop-zone ${journeyDropTarget?.zone === "root" ? "is-aimed" : ""}`}
            >
              Drop here to make it a root Journey
            </div>
          ) : null}
          </div>
        ) : null}
        {journeyRegistryRefreshMessage ? (
          <p className={`journey-tree-refresh-status ${journeyRegistryRefreshState}`} role="status">
            {journeyRegistryRefreshMessage}
          </p>
        ) : null}

        {!draggedJourneyId && journeyDropMessage ? (
          <p
            className={`journey-drop-hint ${journeyDropMessage.kind === "refused" ? "refused" : journeyDropMessage.kind === "moving" ? "moving" : "completed"}`}
            role={journeyDropMessage.kind === "refused" ? "alert" : "status"}
          >
            {journeyDropMessage.text}
          </p>
        ) : null}
        {draggedJourneyId ? (
          <div
            ref={journeyDragGhostRef}
            className={`journey-drag-ghost ${journeyDropTarget?.plan.outcome ?? "none"}`}
            data-pinned-aimed={pinnedDragActive && pinnedDropTarget ? "true" : undefined}
            role="status"
          >
            <strong>{findJourneyById(journeyRegistry, draggedJourneyId)?.name ?? draggedJourneyId}</strong>
            <span>{pinnedDragActive
              ? pinnedDropSentence(journeyPreferences.pinnedJourneyIds, draggedJourneyId, pinnedDropTarget
                ? { ...pinnedDropTarget, name: findJourneyById(journeyRegistry, pinnedDropTarget.journeyId)?.name ?? pinnedDropTarget.journeyId }
                : undefined)
              : dragGhostSentence(journeyDropTarget?.plan)}</span>
          </div>
        ) : null}

        {activityShown || journeyCardsShown ? (
          <JourneyActivityList
            {...(journeyCardsShown ? { listSort: journeyListSort } : {})}
            // CV-015.DS-006.US-1: Activity reads the personas too, and shows those with something to report (D1);
            // the Journeys tab's list reads the Journeys alone.
            journeys={activityRowsShown(sidebarActivityInputs(
              journeySearch.trim()
                ? searchResults
                : journeyCardsShown && hideInactiveJourneys
                  ? flattenJourneyRegistry(journeyRegistry).filter((journey) => !isInactiveJourney(journey))
                  : flattenJourneyRegistry(journeyRegistry),
              activityShown ? activityPersonas : [],
            ), relativeTimeNow)}
            selectedJourneyId={selectedJourney}
            selectedThreadId={selectedThreadId}
            relativeTimeNow={relativeTimeNow}
            renderVisual={(journeyId) => {
              const personaId = personaOfSubject(journeyId);
              return personaId
                ? <PersonaAvatar personaId={personaId} {...(personaImages[personaId] ? { image: personaImages[personaId] } : {})} />
                : <JourneyVisualMark journeyId={journeyId} appearance={journeyAppearanceById[journeyId]} fallbackGlyph={journeyVisual(journeyId).icon} className="journey-icon" />;
            }}
            accentOf={(journeyId) => journeyVisual(journeyId).accent}
            personaHueOf={(journeyId) => {
              const personaId = personaOfSubject(journeyId);
              return personaId ? personaHue(personaId) : undefined;
            }}
            // The mark still says the state is in a conversation; the conversation's own line leads there.
            renderStatus={(journey) => (
              <JourneyAgentStatusIndicator
                journeyName={journey.name}
                status={journey.status}
                placement="sidebar"
                locus={journey.inside ? "inside" : undefined}
                quietEnd={journey.inside !== undefined}
              />
            )}
            renderConversationStatus={(line) => (
              <JourneyAgentStatusIndicator journeyName={line.title ?? "A conversation"} status={line.status} placement="sidebar" />
            )}
            // CR301: a row leads to its Journey's own conversation, whatever its conversations do; each
            // conversation drawn under it has its own line, which leads there through CR134's route.
            onSelect={(journey, intent) => {
              if (consumeJourneyDragClick()) return;
              // CV-015.DS-006.US-1: a persona's row leads to its own conversation, as its row in the Personas tab does.
              const personaId = personaOfSubject(journey.id);
              if (personaId) selectPersonaConversation(personaId);
              else {
                dispatchConversationSelection({ type: "select_root", journeyId: journey.id });
                selectJourney(journey.id, intent);
              }
              dispatchJourneySearch({ type: "journey_selected", intent });
            }}
            onSelectConversation={(line, intent) => {
              void navigateToJourneyWorkOwner(line);
              dispatchJourneySearch({ type: "journey_selected", intent });
            }}
            onOpenMenu={openActivityRowMenu}
            onOpenConversationMenu={(line, trigger, x, y) => {
              activityConversationTriggerRef.current = trigger;
              setJourneyItemMenu(null);
              setActivityConversationMenu({ line, x, y });
            }}
            menuThreadId={activityConversationMenu?.line.threadId}
            menuJourneyId={journeyItemMenu?.journeyId ?? (personaMenu ? personaSubjectKey(personaMenu.personaId) ?? undefined : undefined)}
            pinnedJourneyIds={journeyCardsShown ? [] : journeyPreferences.pinnedJourneyIds}
            onPinnedPointerDown={(event, journeyId) => beginJourneyDrag(event, journeyId, true)}
            onPinnedPointerMove={continueJourneyDrag}
            onPinnedPointerUp={finishJourneyDrag}
            onPinnedPointerCancel={cancelJourneyDrag}
            onPinnedLostPointerCapture={(event) => {
              if (journeyDragRef.current?.pointerId === event.pointerId) releaseJourneyDrag();
            }}
            pinnedDropClassOf={journeyDropClass}
            draggedJourneyId={draggedJourneyId ?? undefined}
            expandedConversationJourneyIds={expandedConversationJourneyIds}
            onToggleConversations={toggleJourneyConversations}
            renderConversations={(journeyId) => renderJourneyConversations({ id: journeyId, name: activityRowName(journeyId) }, 0)}
            // CV-015.DS-005's rule, in Activity too: a persona has conversations beside its own once its desk is set up.
            conversationsUnavailableTitle={(row) => {
              const personaId = personaOfSubject(row.id);
              return personaId && !personaHasDesk(personaDesks[personaId]) ? `Set up ${row.name}'s desk to give it more conversations.` : undefined;
            }}
            emptyTitle={journeySearch.trim() ? "No Journey matches" : "No Journeys yet"}
            emptyHint={journeySearch.trim() ? "Clear the search to see every Journey." : journeyCardsShown ? "Create one with New Journey." : "Create a Journey from the Journeys view."}
          />
        ) : null}
        {personasShown ? (
          <PersonaSidebarSection
            reading={orderedPersonaListReading}
            sort={personaListSort}
            onChooseSort={choosePersonaListSort}
            images={personaImages}
            openPersonaId={selectedPersonaId ?? openPersonaId}
            query={journeySearch}
            onOpenPersona={selectPersonaConversation}
            expandedPersonaIds={expandedPersonaIds}
            canHaveConversations={(personaId) => personaHasDesk(personaDesks[personaId])}
            stateOf={personaStateOf}
            onToggleConversations={(personaId) => { const key = personaSubjectKey(personaId); if (key) toggleJourneyConversations(key); }}
            renderConversations={(personaId, personaName) => {
              const key = personaSubjectKey(personaId);
              return key ? renderJourneyConversations({ id: key, name: personaName }, 0) : null;
            }}
            onRetry={readPersonaList}
            onCreatePersona={() => setCreatingPersona(true)}
            onPersonaMenu={openPersonaRowMenu}
            {...(personaNotice ? { notice: personaNotice } : {})}
          />
        ) : null}
        <div ref={journeyListRef} className={`journey-list ${journeyListOrder === "tree" ? "tree-mode" : "card-mode"} ${activityShown ? "is-replaced-by-activity" : ""} ${personasShown ? "is-replaced-by-personas" : ""} ${journeyCardsShown ? "is-replaced-by-list" : ""}`}>
          {personaRailShown ? (
            <PersonaRail
              reading={personaRailReading}
              images={personaImages}
              openPersonaId={selectedPersonaId ?? openPersonaId}
              query=""
              stateOf={personaStateOf}
              orderOf={railOrderOf}
              onOpenPersona={selectPersonaConversation}
              onPersonaMenu={openPersonaRowMenu}
            />
          ) : null}
          {visibleSidebarJourneys.length === 0 ? (
            <div className="journey-empty-state">
              {(() => {
                const empty = journeyEmptyState({ hasJourneys: journeyRegistry.roots.length > 0, search: journeySearch });
                return (
                  <>
                    <strong>{empty.title}</strong>
                    <small>{empty.hint}</small>
                    {empty.offersCreation ? (
                      <button
                        className="secondary-button"
                        type="button"
                        onClick={() => openCreateJourney()}
                        disabled={!treeOperation("create").allowed}
                      >
                        Create a Journey
                      </button>
                    ) : null}
                  </>
                );
              })()}
            </div>
          ) : null}
          {visibleSidebarJourneys.map((journey) => {
            const visual = journeyVisual(journey.id);
            const appearance = journeyAppearanceById[journey.id];
            // CR199: with inactive Journeys out of the tree, a Journey whose children are all hidden
            // has nothing to disclose; `dimmed` marks an inactive one shown to hold a child.
            const treeFilter = "hasVisibleChildren" in journey ? journey as { hasVisibleChildren: boolean } : undefined;
            const hasChildren = treeFilter ? treeFilter.hasVisibleChildren : (journey.children?.length ?? 0) > 0;
            const journeyDimmed = journeyListOrder === "tree" && isInactiveJourney(journey);
            const collapsed = collapsedJourneyIds.has(journey.id);
            const journeyRuntimePhase = selectJourneyRuntimeOwnerPhase(journeyRuntimeState, journey.id);
            const journeyWork = deriveJourneyWorkLocus({
              occupancy: piInvocationOccupancy,
              journeyId: journey.id,
              journeyRootThreadId: resolveJourneyRootThreadId(
                journeyRootThreadIds, journeyCatalogState(conversationCatalogs, journey.id).rootThreadId, journey.id,
              ),
              runtimePhase: journeyRuntimePhase?.phase,
              runtimeIdentity: journeyRuntimePhase?.identity,
            });
            const journeyWorkOwner = journeyWork?.owner;
            const agentStatus = deriveJourneyAgentStatus({
              runtimePhase: journeyWork?.phase,
              finishedAttention: journeyFinishedAttention[journey.id],
              compacting: journeyIsCompacting(compactingConversations, journey.id),
              turnOutcome: journeyTurnOutcomes[journey.id],
            });
            // CR259: a queue waits for its conversation to be opened, so the row says it is there.
            const waitingCount = waitingMessageCount(compactionQueues, journey.id);
            const journeyStateDescription = [
              agentStatus === "idle" ? undefined : agentStatus === "finished" ? "Agent finished" : `Agent ${agentStatus}`,
              waitingCount ? `${waitingCount} ${waitingCount === 1 ? "message" : "messages"} waiting to be sent` : undefined,
              journey.pinned ? "Pinned" : undefined,
            ].filter(Boolean).join(", ");
            const conversationsExpanded = expandedConversationJourneyIds.has(journey.id);
            const journeyCatalog = journeyCatalogState(conversationCatalogs, journey.id);
            return (
              <Fragment key={journey.id}>
              {!sidebarCompact && recentDividers[journey.id] ? (
                <div className="journey-list-divider" role="separator" aria-label={recentDividers[journey.id]}>
                  <span>{recentDividers[journey.id]}</span>
                </div>
              ) : null}
              <div
                className={`journey-item ${journeyListOrder === "tree" ? "tree-node" : "card-node"} ${journey.depth > 0 ? "is-nested" : "is-root"} accent-${visual.accent} ${appearance?.kind === "custom" ? "has-custom-appearance" : ""} ${journey.id === selectedJourney ? "selected" : ""} ${journey.pinned ? "is-pinned" : ""} ${conversationsExpanded ? "conversations-expanded" : ""} ${journeyDimmed ? "is-inactive" : ""} ${journeyDropClass(journey.id)} ${draggedJourneyId === journey.id ? "is-dragging" : ""}`}
                style={{ "--journey-depth": journeyListOrder === "tree" ? journey.depth : 0, ...(sidebarCompact ? { order: railPlaceOf(journey.id) } : {}) } as CSSProperties & Record<"--journey-depth", number>}
                role="button"
                tabIndex={0}
                title={journeyItemTitle(journey, journeyStateDescription, homeDirectory)}
                aria-label={`${journey.name}${journeyStateDescription ? `, ${journeyStateDescription}` : ""}`}
                aria-haspopup="menu"
                aria-expanded={journeyItemMenu?.journeyId === journey.id}
                data-journey-id={journey.id}
                onPointerDown={(event) => beginJourneyDrag(event, journey.id)}
                onPointerMove={continueJourneyDrag}
                onPointerUp={finishJourneyDrag}
                onPointerCancel={cancelJourneyDrag}
                onLostPointerCapture={(event) => {
                  if (journeyDragRef.current?.pointerId === event.pointerId) releaseJourneyDrag();
                }}
                onContextMenu={(event) => {
                  event.preventDefault(); event.stopPropagation();
                  openJourneyItemMenu(journey.id, event.currentTarget, event.clientX, event.clientY);
                }}
                onClick={() => {
                  if (consumeJourneyDragClick()) return;
                  dispatchConversationSelection({ type: "select_root", journeyId: journey.id });
                  selectJourney(journey.id, "pointer");
                  dispatchJourneySearch({ type: "journey_selected", intent: "pointer" });
                }}
                onKeyDown={(event) => {
                  if (event.key === "ContextMenu" || (event.shiftKey && event.key === "F10")) {
                    event.preventDefault(); event.stopPropagation();
                    const rect = event.currentTarget.getBoundingClientRect();
                    openJourneyItemMenu(journey.id, event.currentTarget, rect.left + 24, rect.top + 24);
                  } else if (event.key === "Enter" || event.key === " ") {
                    event.preventDefault();
                    const intent = event.key === "Enter" ? "keyboard-enter" : "keyboard-space";
                    dispatchConversationSelection({ type: "select_root", journeyId: journey.id });
                    selectJourney(journey.id, intent);
                    dispatchJourneySearch({ type: "journey_selected", intent });
                  }
                }}
              >
                {journeyListOrder === "tree" ? (
                  hasChildren ? (
                    <button
                      className="journey-tree-toggle"
                      type="button"
                      aria-label={`${collapsed ? "Expand" : "Collapse"} ${journey.name}`}
                      aria-expanded={!collapsed}
                      onClick={(event) => {
                        event.stopPropagation();
                        toggleCollapsedJourney(journey.id);
                      }}
                    >
                      {collapsed ? "›" : "▾"}
                    </button>
                  ) : <span className="journey-tree-toggle-placeholder" aria-hidden="true" />
                ) : null}
                {journeyListOrder === "tree" ? (
                  <span className="journey-tree-icon">
                    {appearance ? (
                      <JourneyVisualMark journeyId={journey.id} appearance={appearance} fallbackGlyph={visual.icon} className="tree-appearance" />
                    ) : (
                      <JourneyTreeIcon />
                    )}
                  </span>
                ) : (
                  <JourneyVisualMark journeyId={journey.id} appearance={appearance} fallbackGlyph={visual.icon} className="journey-icon" />
                )}
                <JourneyItemCopy
                  layout={journeyListOrder === "tree" ? "tree" : "card"}
                  journeyName={journey.name}
                  description={sidebarDescription(journey)}
                  agentStatusKind={agentStatus}
                  pinned={journey.pinned}
                  waitingCount={waitingCount}
                />
                <JourneyAgentStatusIndicator
                  journeyName={journey.name}
                  status={agentStatus}
                  placement="sidebar"
                  locus={journeyWork?.locus}
                  onNavigateToOwner={journeyWorkOwner
                    ? () => void navigateToJourneyWorkOwner(journeyWorkOwner)
                    : undefined}
                />
                <button
                  className="journey-conversation-toggle"
                  type="button"
                  onClick={(event) => {
                    event.stopPropagation();
                    toggleJourneyConversations(journey.id);
                  }}
                  onKeyDown={(event) => {
                    // CR133: the row above handles Enter and Space and calls preventDefault,
                    // which both selected the Journey and suppressed this button's own native
                    // activation. Keyboard expansion therefore moved the Navigator and did
                    // not expand. Stopping here is what makes the two separately operable.
                    if (event.key === "Enter" || event.key === " ") event.stopPropagation();
                  }}
                  aria-label={`${conversationsExpanded ? "Collapse" : "Expand"} conversations for ${journey.name}`}
                  aria-expanded={conversationsExpanded}
                  aria-busy={conversationsExpanded && journeyCatalog.status === "loading"}
                  title={`${conversationsExpanded ? "Collapse" : "Expand"} conversations`}
                >
                  <span aria-hidden="true">{conversationsExpanded ? "⌃" : "⌄"}</span>
                </button>
              </div>
              {conversationsExpanded ? renderJourneyConversations(journey, journeyListOrder === "tree" ? journey.depth : 0) : null}
              </Fragment>
            );
          })}
        </div>
        {!sidebarCompact ? (
          <FocusedSidebarResizeHandle
            width={focusedSidebarWidth}
            viewportWidth={window.innerWidth}
            onChange={(width) => setFocusedSidebarWidth(saveFocusedSidebarWidth(
              runtimeChannel?.channel ?? "checking", width, window.innerWidth,
            ))}
          />
        ) : null}
        {journeyItemMenu ? (
          <JourneyItemContextMenu
            journeyId={journeyItemMenu.journeyId}
            x={journeyItemMenu.x}
            y={journeyItemMenu.y}
            pinned={journeyPreferences.pinnedJourneyIds.includes(journeyItemMenu.journeyId)}
            pinnedMoves={pinnedMoveAvailability(journeyPreferences.pinnedJourneyIds, journeyItemMenu.journeyId)}
            onMovePinned={movePinnedJourneyInOrder}
            treeDisclosure={treeDisclosureOf(journeyItemMenu.journeyId)}
            onToggleTreeDisclosure={toggleCollapsedJourney}
            deleteDisabled={(findJourneyById(journeyRegistry, journeyItemMenu.journeyId)?.children?.length ?? 0) > 0 || !treeOperation("delete", journeyItemMenu.journeyId).allowed}
            deleteTitle={childJourneysRefusal((findJourneyById(journeyRegistry, journeyItemMenu.journeyId)?.children ?? []).map((child) => child.name))
              ?? treeOperation("delete", journeyItemMenu.journeyId).reason ?? "Delete this Journey and everything that belongs to it, after a list of what will go."}
            returnFocusTo={journeyItemMenuTriggerRef.current}
            onOpen={(journeyId) => { dispatchConversationSelection({ type: "select_root", journeyId }); selectJourney(journeyId, "pointer"); }}
            onNewConversation={(journeyId) => { setJourneyItemMenu(null); requestBlankDesktopConversation(journeyId); }}
            onTogglePin={togglePinnedJourney}
            onEdit={openEditJourney}
            onCreate={openCreateJourney}
            onMove={openMoveJourney}
            onDelete={openDeleteJourney}
            onDismiss={() => setJourneyItemMenu(null)}
          />
        ) : null}
        {personaMenu ? (
          <PersonaContextMenu
            personaId={personaMenu.personaId}
            label={personaListLabel(personaListReading.personas.find((persona) => persona.id === personaMenu.personaId) ?? { id: personaMenu.personaId, name: personaNames[personaMenu.personaId] ?? null, description: null })}
            x={personaMenu.x}
            y={personaMenu.y}
            returnFocusTo={personaMenuTriggerRef.current}
            onOpen={selectPersonaConversation}
            onEdit={(personaId) => { setPersonaMenu(null); setOpenPersonaId(personaId); }}
            onSetUpDeskAgain={setUpPersonaDeskAgain}
            onDelete={(personaId) => { setPersonaMenu(null); setPersonaDeletionTarget(personaId); }}
            onDismiss={() => setPersonaMenu(null)}
          />
        ) : null}
        {activityConversationMenu ? (() => {
          const { line } = activityConversationMenu;
          const entry = journeyCatalogState(conversationCatalogs, line.journeyId).entries
            .find((candidate): candidate is Extract<ConversationCatalogEntry, { kind: "desktop_conversation" }> => (
              candidate.kind === "desktop_conversation" && candidate.threadId === line.threadId
            ));
          return (
            <ActivityConversationContextMenu
              journeyId={line.journeyId}
              threadId={line.threadId}
              title={line.title ?? "A conversation"}
              x={activityConversationMenu.x}
              y={activityConversationMenu.y}
              inMotion={conversationActivityGroupOf(line) === "working"}
              renameDisabled={!entry}
              unavailableReason={personaOfSubject(line.journeyId) ? "This conversation is not in the persona's loaded list yet. Open the persona once." : "This conversation is not in the Journey's loaded list yet. Open the Journey once."}
              returnFocusTo={activityConversationTriggerRef.current}
              onOpen={() => { void navigateToJourneyWorkOwner(line); }}
              onRename={() => { if (entry) requestConversationRename(entry, line.journeyId); }}
              onDelete={() => { if (entry) requestDesktopConversationDeletion(entry, line.journeyId); }}
              onDismiss={() => setActivityConversationMenu(null)}
            />
          );
        })() : null}
      </aside>

      <section className="chat-shell" aria-label={`${selectedJourneyItem.name} agent chat`}>
        <header className={`chat-header accent-${selectedJourneyVisual.accent}`}>
          <div className="realization-header-copy">
            <div className="journey-title-row">
              <div className="active-journey-title">
                {selectedPersonaId ? (
                  <PersonaPlaceMark personaId={selectedPersonaId} {...(personaImages[selectedPersonaId] ? { image: personaImages[selectedPersonaId] } : {})} />
                ) : (
                  <JourneyVisualMark journeyId={selectedJourneyItem.id} appearance={selectedJourneyAppearance} fallbackGlyph={selectedJourneyVisual.icon} className="active-journey-icon" />
                )}
                <ActiveJourneyHeading
                  journeyName={selectedJourneyItem.name}
                  place={selectedPersonaId ? "persona" : "journey"}
                  conversation={operationalChatSelected && selectedConversationEntry
                    ? { kind: selectedConversationEntry.kind, title: selectedConversationEntry.title }
                    : undefined}
                  status={(
                    <JourneyAgentStatusIndicator
                      journeyName={selectedJourneyItem.name}
                      status={selectedAgentStatus}
                      placement="header"
                      locus={selectedJourneyWork?.locus}
                    />
                  )}
                  folder={workingFolder ? (
                    <p className={`active-journey-folder ${workingFolder.kind}`}>
                      <span className="active-journey-folder-prefix">{workingFolder.prefix}</span>{" "}
                      <button
                        type="button"
                        className="active-journey-folder-path"
                        onClick={() => void openSelectedJourneyWorkspace()}
                        title={workingFolder.detail ? `${workingFolder.detail}\n${workingFolder.action.title}` : workingFolder.action.title}
                      >
                        {workingFolder.action.label}
                      </button>
                      {workingFolder.detail ? <span className="active-journey-folder-note"> · this Journey's folder is unavailable</span> : null}
                    </p>
                  ) : undefined}
                />
              </div>
              <div className="chat-header-actions">
                <button
                  className={`menu-button conversation-search-shortcut ${conversationSearchOpen ? "selected" : ""}`}
                  type="button"
                  onClick={() => {
                    showConversation();
                    setConversationSearchOpen((open) => !open);
                  }}
                  disabled={altitudeSwitchDisabled || messages.length === 0 || selectedConversationSpace.kind === "mirror_history" || journeyThreadState.kind !== "ready"}
                  aria-label="Search active conversation"
                  aria-pressed={conversationSearchOpen}
                  title="Search conversation"
                >
                  <svg viewBox="0 0 24 24" aria-hidden="true">
                    <circle cx="10.5" cy="10.5" r="5.25" />
                    <path d="m14.5 14.5 4.5 4.5" />
                  </svg>
                </button>
                <button
                  className={`menu-button conversation-turn-shortcut ${conversationTurnNavigatorOpen ? "selected" : ""}`}
                  type="button"
                  onClick={() => {
                    showConversation();
                    setConversationTurnNavigatorOpen((open) => !open);
                  }}
                  disabled={altitudeSwitchDisabled || messages.length === 0 || selectedConversationSpace.kind === "mirror_history" || journeyThreadState.kind !== "ready"}
                  aria-label="Navigate active conversation turns"
                  aria-pressed={conversationTurnNavigatorOpen}
                  title="Navigate turns"
                >
                  <svg viewBox="0 0 24 24" aria-hidden="true">
                    <path d="M7 6h10" />
                    <path d="M7 12h10" />
                    <path d="M7 18h10" />
                    <circle cx="4" cy="6" r="1" />
                    <circle cx="4" cy="12" r="1" />
                    <circle cx="4" cy="18" r="1" />
                  </svg>
                </button>
                <div className="journey-menu-wrap" ref={journeyMenuRef}>
                  <button
                    className="menu-button"
                    type="button"
                    onClick={() => setJourneyMenuOpen((open) => !open)}
                    disabled={compactionInFlight || journeyThreadState.kind !== "ready" || selectedConversationSpace.kind === "mirror_history"}
                    aria-label="Journey conversation menu"
                    aria-expanded={journeyMenuOpen}
                    title="Journey menu"
                  >
                    ⋯
                  </button>
                  {journeyMenuOpen ? (
                    <div className={conversationChapters.length === 0 ? "journey-menu has-reason" : "journey-menu"} role="menu">
                      {/* CR190: Chapters moved here from its own header button (Navigator, 2026-11-03). */}
                      <button
                        type="button"
                        role="menuitem"
                        onClick={() => {
                          setJourneyMenuOpen(false);
                          showConversation();
                          setConversationChaptersOpen((open) => !open);
                        }}
                        disabled={compactionInFlight || altitudeSwitchDisabled || conversationChapters.length === 0 || selectedConversationSpace.kind === "mirror_history" || journeyThreadState.kind !== "ready"}
                        aria-label="Navigate conversation chapters"
                        aria-pressed={conversationChaptersOpen}
                      >
                        Chapters…
                        {/* CR080's reason, kept visible: a browser shows no title on a disabled item. */}
                        {conversationChapters.length === 0 ? (
                          <small className="journey-menu-reason">
                            No chapters yet. This Conversation has not been compacted, so it is still one chapter.
                          </small>
                        ) : null}
                      </button>
                      {/* CR375 (CV-017.DS-006.US-1): the setup message again, after the app has changed. */}
                      {/* CV-015.DS-004.US-3: a persona's desk is set up again from the same place. */}
                      {selectedPersonaId ? (
                      <button
                        type="button"
                        role="menuitem"
                        onClick={() => { setJourneyMenuOpen(false); setUpPersonaDeskAgain(selectedPersonaId); }}
                        disabled={!draftBlank || selectedRuntimeBusy}
                      >
                        Set up desk again…
                        {!draftBlank ? (
                          <small className="journey-menu-reason">
                            Empty the composer first: the message is placed there, never over your words.
                          </small>
                        ) : null}
                      </button>
                      ) : null}
                      {/* CV-015.DS-005.US-2: a persona's conversation carried into a Journey (D5). */}
                      {selectedPersonaId ? (
                      <button
                        type="button"
                        role="menuitem"
                        onClick={() => { setJourneyMenuOpen(false); openCarryDialog(); }}
                      >
                        {CARRY_WORDS.menuItem}
                      </button>
                      ) : null}
                      {selectedPersonaId ? null : (
                      <button
                        type="button"
                        role="menuitem"
                        onClick={() => { setJourneyMenuOpen(false); void setUpJourneyAgain(); }}
                        disabled={!draftBlank || selectedRuntimeBusy}
                      >
                        Set up this Journey again…
                        {!draftBlank ? (
                          <small className="journey-menu-reason">
                            Empty the composer first: the message is placed there, never over your words.
                          </small>
                        ) : null}
                      </button>
                      )}
                      {/* CR190: navigating and resetting are different kinds of act (Navigator). */}
                      <div className="journey-menu-separator" role="separator" />
                      <button
                        type="button"
                        role="menuitem"
                        onClick={requestConversationRestart}
                        disabled={compactionInFlight || runtimeBusy || isJourneyReloading || turnRecoveryBusy || Boolean(blockingTurnJournalRecord) || dedicatedTurnBlocksNewInvocation(dedicatedTurnState)}
                        title={blockingTurnJournalRecord ? "Wait until the previous message is ready." : undefined}
                      >
                        Reset agent context…
                      </button>
                    </div>
                  ) : null}
                </div>
                {/* CR440: Settings is about the whole app and left the sidebar for good (the Navigator,
                    2026-12-29), so it is the same near-first thing in every state, with the header's other
                    controls, including on a new Mirror's first screen where the sidebar is hidden. */}
                <button
                  className="menu-button settings-shortcut"
                  type="button"
                  onClick={() => setSettingsOpen(true)}
                  aria-label="Open settings"
                  title="Settings"
                >
                  <span aria-hidden="true">⚙</span>
                </button>
                <div ref={personMenuRef}>
                  <PersonButton
                    person={person}
                    avatar={userAvatar}
                    open={personMenuOpen}
                    onOpenChange={setPersonMenuOpen}
                  />
                </div>
              </div>
            </div>
            <div className="journey-altitude-row">
              {selectedPersonaId ? null : (
              <JourneyAltitudeSwitcher
                value={presentedAltitude}
                onChange={setSelectedAltitude}
                disabled={altitudeSwitchDisabled}
              />
              )}
              {/* CV-015.DS-004, revised: one switcher for both places; a persona's names its positions for a Role. */}
              {presentedAltitude === "operational" ? (
                <OperationalWorkspaceSwitcher
                  place={selectedPersonaId ? "persona" : "journey"}
                  value={presentedOperationalSurface}
                  onChange={(surface) => {
                    if (!selectedPersonaId) setSelectedOperationalSurface(surface);
                    else if (isPersonaSurface(surface)) showPersonaView(selectedPersonaId, surface);
                  }}
                  disabled={altitudeSwitchDisabled}
                  chambers={chambers}
                  compact={applicationLayout === "compact"}
                  deskCanvas={deskHasCanvas}
                />
              ) : null}
            </div>
          </div>
        </header>

        {selectedPersonaId && personaSurface === "canvas" ? (
          <PersonaJournalView
            personaName={selectedJourneyItem.name}
            reading={personaJournalRead.personaId === selectedPersonaId ? personaJournalRead.reading : { status: "loading" }}
            now={new Date()}
            onReload={() => setPersonaJournalNonce((nonce) => nonce + 1)}
            onSetUp={() => showPersonaView(selectedPersonaId, "chat")}
          />
        ) : null}
        {/* RS045.CR419: the desk's Canvas, drawn as a Journey's from the desk's own canvas file. */}
        {selectedPersonaId && personaSurface === "deskCanvas" && personaDeskCanvasRead.answer?.state === "read" ? (
          <JourneyCanvasSurface
            place="persona"
            journeyName={selectedJourneyItem.name}
            canvas={deriveJourneyCanvasView(personaDeskCanvasRead.answer.canvas)}
            applicationTheme={applicationTheme}
            onCompose={() => undefined}
            onReload={() => setPersonaDeskCanvasNonce((nonce) => nonce + 1)}
            onOpenInBrowser={() => {
              const personaKey = personaSubjectKey(selectedPersonaId);
              if (personaKey) void openJourneyCanvasInBrowser(personaKey).catch(() => undefined);
            }}
            onOpenLink={(url) => void openCanvasLink(url).catch(() => undefined)}
            reloading={personaDeskCanvasRead.reloading}
          />
        ) : null}
        {briefingSurfaceSelected ? (
          <section id="operational-briefing-panel" className="journey-briefing-surface" role="tabpanel" aria-label="Journey Briefing">
            <JourneyBriefingPanel
              journeyId={selectedJourneyItem.id}
              briefing={journeyBriefingRead.journeyId === selectedJourneyItem.id ? journeyBriefingRead.content : ""}
              status={journeyBriefingRead.journeyId === selectedJourneyItem.id ? journeyBriefingRead.status : "loading"}
              error={journeyBriefingRead.error}
              language={selectedJourneyLanguage}
              levelLine={panelLevelLine}
              setUpAgain={briefingSetUpAgain}
              onReload={() => setJourneyBriefingReadNonce((nonce) => nonce + 1)}
            />
          </section>
        ) : null}
        {artifactsSurfaceSelected ? (
          <JourneyDocumentationBrowser
            journeyId={selectedJourneyItem.id}
            journeyName={selectedJourneyItem.name}
            workspaceRoot={selectedJourneyItem.projectPath}
            homeDirectory={homeDirectory}
            storageChannel={runtimeChannel?.channel ?? "checking"}
            onTakeToComposer={takeFieldFileToComposer}
            composerRefusal={composerRefusalFor({
              threadReady: journeyThreadState.kind === "ready",
              busy: selectedRuntimeBusy,
              reloading: isJourneyReloading,
            })}
            rememberedView={recallJourneyView(journeyViewMemory, selectedJourneyItem.id)?.field}
            onViewChange={rememberFieldView}
            requestedRelativePath={artifactNavigationRequest?.journeyId === selectedJourneyItem.id
              ? artifactNavigationRequest.relativePath
              : undefined}
            requestId={artifactNavigationRequest?.journeyId === selectedJourneyItem.id
              ? artifactNavigationRequest.requestId
              : undefined}
            expandPreviewOnReveal={artifactNavigationRequest?.journeyId === selectedJourneyItem.id
              ? artifactNavigationRequest.expandPreview
              : false}
            onNavigationRequestSettled={(requestId) => setArtifactNavigationRequest((current) =>
              current?.journeyId === selectedJourneyItem.id && current.requestId === requestId
                ? undefined
                : current)}
          />
        ) : null}
        {/* CV-015.DS-004.US-2: the Desk, the Field's own browser at the desk the Core recorded. */}
        {selectedPersonaId && personaSurface === "artifacts" ? (
          selectedPersonaDesk?.status === "read" && selectedPersonaDesk.state.state !== "ready" ? (
            <PersonaDeskAbsent
              personaName={selectedJourneyItem.name}
              desk={selectedPersonaDesk.state.state === "none" ? { state: "none" } : { state: "gone", desk: selectedPersonaDesk.state.desk }}
              onSetUp={() => showPersonaView(selectedPersonaId, "chat")}
            />
          ) : selectedPersonaDeskFolder ? (
            <JourneyDocumentationBrowser
              key={selectedPersonaId}
              journeyId={selectedJourneyItem.id}
              journeyName={selectedJourneyItem.name}
              rootLabel={`${selectedJourneyItem.name}'s desk`}
              workspaceRoot={selectedPersonaDeskFolder}
              homeDirectory={homeDirectory}
              storageChannel={runtimeChannel?.channel ?? "checking"}
              onTakeToComposer={takeFieldFileToComposer}
              composerRefusal={composerRefusalFor({
                threadReady: journeyThreadState.kind === "ready",
                busy: selectedRuntimeBusy,
                reloading: isJourneyReloading,
              })}
              rememberedView={personaFieldOf(personaPlaceMemory, selectedPersonaId)}
              onViewChange={rememberDeskView}
              requestedRelativePath={artifactNavigationRequest?.journeyId === selectedJourneyItem.id
                ? artifactNavigationRequest.relativePath
                : undefined}
              requestId={artifactNavigationRequest?.journeyId === selectedJourneyItem.id
                ? artifactNavigationRequest.requestId
                : undefined}
              expandPreviewOnReveal={artifactNavigationRequest?.journeyId === selectedJourneyItem.id
                ? artifactNavigationRequest.expandPreview
                : false}
              onNavigationRequestSettled={(requestId) => setArtifactNavigationRequest((current) =>
                current?.journeyId === selectedJourneyItem.id && current.requestId === requestId
                  ? undefined
                  : current)}
            />
          ) : (
            <section className="persona-view-surface" role="tabpanel" aria-label={`${selectedJourneyItem.name} Desk`}>
              <div className="persona-view-column"><p className="persona-view-note">Reading {selectedJourneyItem.name}'s desk…</p></div>
            </section>
          )
        ) : null}
        {selectedPersonaId && personaSurface === "memory" ? (
          <PersonaMemoryView
            personaName={selectedJourneyItem.name}
            status={personaMemoryRead.personaId === selectedPersonaId ? personaMemoryRead.status : "loading"}
            memories={personaMemoryRead.personaId === selectedPersonaId ? personaMemoryRead.memories : []}
            truncated={personaMemoryRead.personaId === selectedPersonaId && personaMemoryRead.truncated}
            {...(personaMemoryRead.personaId === selectedPersonaId && personaMemoryRead.error ? { error: personaMemoryRead.error } : {})}
            own={personaMemoryRead.personaId === selectedPersonaId ? personaMemoryRead.own : { personaId: selectedPersonaId, rootMirrorConversationIds: [], conversations: [] }}
            journeyNameOf={(journeyId) => findJourneyById(journeyRegistry, journeyId)?.name ?? journeyId}
            onOpenConversation={(target) => void openPersonaMemoryConversation(target)}
            onReload={() => setPersonaMemoryNonce((nonce) => nonce + 1)}
          />
        ) : null}
        {selectedPersonaId && personaSurface === "briefing" ? (
          selectedPersonaDesk?.status === "read" && selectedPersonaDesk.state.state !== "ready" ? (
            <PersonaDeskAbsent
              view="Briefing"
              personaName={selectedJourneyItem.name}
              desk={selectedPersonaDesk.state.state === "none" ? { state: "none" } : { state: "gone", desk: selectedPersonaDesk.state.desk }}
              onSetUp={() => showPersonaView(selectedPersonaId, "chat")}
            />
          ) : (
            <PersonaBriefingView
              personaName={selectedJourneyItem.name}
              briefing={personaBriefingRead.personaId === selectedPersonaId ? personaBriefingRead.content : ""}
              status={personaBriefingRead.personaId === selectedPersonaId ? personaBriefingRead.status : "loading"}
              {...(personaBriefingRead.personaId === selectedPersonaId && personaBriefingRead.error ? { error: personaBriefingRead.error } : {})}
              setUpAgain={{
                onSetUpAgain: () => setUpPersonaDeskAgain(selectedPersonaId),
                ...(!draftBlank
                  ? { refusal: "Empty the composer first: the message is placed there, never over your words." }
                  : selectedRuntimeBusy ? { refusal: "Wait until the agent has finished this turn." } : {}),
              }}
              onReload={() => setPersonaBriefingNonce((nonce) => nonce + 1)}
            />
          )
        ) : null}
        {canvasSurfaceSelected ? (
          <JourneyCanvasSurface
            journeyName={selectedJourneyItem.name}
            // Only the language anchor for the composed prompts. It is never rendered here.
            journeyBriefing={selectedJourneyItem.description}
            journeyLanguage={selectedJourneyLanguage}
            canvas={journeyCanvasView}
            applicationTheme={applicationTheme}
            // Pre-fills the composer and goes there. Nothing is sent until the Navigator decides.
            onCompose={composeCanvasRequest}
            onReload={() => setJourneyCanvasReadNonce((nonce) => nonce + 1)}
            onOpenInBrowser={() => void openJourneyCanvasInBrowser(selectedJourney).catch(() => undefined)}
            onOpenLink={(url) => void openCanvasLink(url).catch(() => undefined)}
            reloading={journeyCanvasReloading}
          />
        ) : null}
        {memorySurfaceSelected ? (
          <section id="operational-memory-panel" className="journey-memory-view" role="tabpanel" aria-label="Journey Memory">
            <JourneyMemoryPanel
              journeyName={selectedJourneyItem.name}
              status={journeyMemoryRead.journeyId === selectedJourney ? journeyMemoryRead.status : "loading"}
              memories={journeyMemoryRead.journeyId === selectedJourney ? journeyMemoryRead.memories : []}
              truncated={journeyMemoryRead.journeyId === selectedJourney && journeyMemoryRead.truncated}
              error={journeyMemoryRead.journeyId === selectedJourney ? journeyMemoryRead.error : undefined}
              conversationTargetOf={(memory) => memoryConversationTarget(
                memory,
                journeyCatalogState(conversationCatalogs, selectedJourney).entries,
                journeyThreadState.kind === "ready" ? journeyThreadState.thread.generations.map((generation) => generation.mirrorConversationId) : [],
                memoryPersonaThreads,
              )}
              personaLabelOf={(personaId) => memoryPersonaLabel(personaId, personaListReading.personas.map((persona) => ({ id: persona.id, name: personaListLabel(persona) })))}
              onOpenConversation={(_memory, target) => openJourneyMemoryConversation(target)}
              onReload={() => setJourneyMemoryReadNonce((nonce) => nonce + 1)}
              previousVisitAt={memoryVisitBaseline.journeyId === selectedJourney ? memoryVisitBaseline.at : undefined}
            />
          </section>
        ) : null}
        {presentedAltitude === "operational" && presentedOperationalSurface === "ariad" ? (
          <AriadOperationalObservatory
            journeyId={selectedJourneyItem.id}
            journeyName={selectedJourneyItem.name}
            projection={journeyProjections?.operational}
            loading={projectionLoadStatus === "loading"}
            errors={journeyProjections?.errors}
          />
        ) : null}
        {presentedAltitude === "tactical" ? (
          projectionLoadStatus === "loading" ? (
            <JourneyProjectionLoadingState altitude="tactical" />
          ) : journeyProjections?.tactical ? (
            <TacticalJourneyWorkspace projection={journeyProjections.tactical} stale={journeyProjections.tacticalStale} />
          ) : (
            <>
              {projectionLoadStatus === "error" ? <JourneyProjectionNotice altitude="tactical" kind="error" /> : null}
              <JourneyAltitudeEmptyState altitude="tactical" journeyName={selectedJourneyItem.name} />
            </>
          )
        ) : null}
        {presentedAltitude === "strategic" ? (
          projectionLoadStatus === "loading" ? (
            <JourneyProjectionLoadingState altitude="strategic" />
          ) : journeyProjections?.strategic ? (
            <StrategicJourneyWorkspace projection={journeyProjections.strategic} stale={journeyProjections.strategicStale} />
          ) : (
            <>
              {projectionLoadStatus === "error" ? <JourneyProjectionNotice altitude="strategic" kind="error" /> : null}
              <JourneyAltitudeEmptyState altitude="strategic" journeyName={selectedJourneyItem.name} />
            </>
          )
        ) : null}

        {operationalChatSelected && selectedConversationEntry?.kind === "mirror_history" ? (
          <MirrorHistoryActionSurface
            entry={selectedConversationEntry}
            busy={conversationActionBusy}
            message={conversationActionMessage}
            onCreateHandoff={() => void createConversationFromMirrorHistory(selectedConversationEntry)}
            onOpenTerminal={() => void openSelectedMirrorHistoryInTerminal(selectedConversationEntry)}
          />
        ) : null}
        {operationalChatSelected && selectedConversationSpace.kind !== "mirror_history" && selectedPersonaId && personaDeskGateNow === "setup" ? (
          <PersonaDeskSetup
            key={selectedPersonaId}
            persona={{ id: selectedPersonaId, name: selectedJourneyItem.name }}
            defaultLanguage={newJourneyDefault}
            {...(() => {
              const read = personaDesks[selectedPersonaId];
              return read?.status === "read" && read.state.state === "gone" ? { gone: read.state.desk } : {};
            })()}
            onSetUp={({ desk, language }) => void afterDeskSetUp(selectedPersonaId, selectedJourneyItem.name, desk, language)}
          />
        ) : null}
        {operationalChatSelected && selectedConversationSpace.kind !== "mirror_history" && selectedPersonaId && personaDeskGateNow === "failed" ? (
          <section className="journey-thread-state" role="alert">
            <p className="eyebrow">Nautilus conversation</p>
            <p>{deskReadFailure((() => { const read = personaDesks[selectedPersonaId]; return read?.status === "failed" ? read.reason : "unknown reason"; })())}</p>
            <button type="button" className="journey-thread-start" onClick={() => setPersonaDeskNonce((nonce) => nonce + 1)}>Try again</button>
          </section>
        ) : null}
        {operationalChatSelected && selectedConversationSpace.kind !== "mirror_history" && journeyThreadState.kind !== "ready" && personaDeskGateNow === "open" ? (
          <JourneyThreadState
            journeyName={selectedJourneyItem.name}
            subject={selectedPersonaId ? "persona" : "journey"}
            state={journeyThreadState}
            starting={startingJourneyId === selectedJourney}
            startingPhase={journeyStartPhase}
            openingStep={journeyOpeningStep}
            error={journeyStartError}
            onStart={journeyThreadState.kind === "absent" && journeyStart.canStart ? () => void startSelectedJourney() : undefined}
            startUnavailableReason={journeyThreadState.kind === "absent" ? journeyStart.unavailableReason : undefined}
            firstStart={myMirrorFirstStart && journeyThreadState.kind === "absent"
              ? {
                title: howDoIStartTitle(keptJourneyLanguage(journeyLanguageById, selectedJourney) ?? newJourneyDefault),
                label: howDoIStartLabel(keptJourneyLanguage(journeyLanguageById, selectedJourney) ?? newJourneyDefault),
                intro: howDoIStartIntro(keptJourneyLanguage(journeyLanguageById, selectedJourney) ?? newJourneyDefault),
                onPress: journeyStart.canStart ? () => void startMyMirror() : undefined,
                skip: {
                  label: howDoIStartSkipLabel(keptJourneyLanguage(journeyLanguageById, selectedJourney) ?? newJourneyDefault),
                  line: howDoIStartSkipLine(keptJourneyLanguage(journeyLanguageById, selectedJourney) ?? newJourneyDefault),
                  onPress: journeyStart.canStart ? () => void skipMyMirrorStart() : undefined,
                },
              }
              : undefined}
            setup={!myMirrorFirstStart && journeyThreadState.kind === "absent" && setupOffer !== "plain"
              ? {
                offer: setupOffer,
                onStartAndSetUp: () => void startSelectedJourney(true),
                onStartWithout: () => void startSelectedJourney(),
                language: firstScreenLanguage(selectedJourneyLanguage),
              }
              : undefined}
          />
        ) : null}

        <div className="chat-stream-viewport" hidden={conversationSurfaceHidden}>
          <section
            id="operational-chat-panel"
            className="chat-stream"
            role="tabpanel"
            aria-label="Conversation"
            hidden={conversationSurfaceHidden}
            ref={attachChatStream}
            onScroll={(event) => {
              const container = event.currentTarget;
              const metrics = {
                scrollTop: container.scrollTop,
                clientHeight: container.clientHeight,
                scrollHeight: container.scrollHeight,
              };
              const ownScroll = chatEndFollowerRef.current?.isOwnScroll(container.scrollTop);
              const followingBefore = chatAutoFollowRef.current;
              chatAutoFollowRef.current = nextConversationAutoFollow(
                chatAutoFollowRef.current,
                { type: "scroll", metrics, previousScrollTop: chatLastScrollTopRef.current, ownScroll },
              );
              chatScrollTrace?.({ kind: "scroll", metrics, own: ownScroll === true, followingBefore, followingAfter: chatAutoFollowRef.current });
              chatLastScrollTopRef.current = container.scrollTop;
              // CR125: the reader has just said where they are, which replaces whatever the last
              // settlement recorded.
              chatAnchorRef.current = selectConversationScrollAnchor(measureChatAnchors(container));
              // React bails out when the value is unchanged, so this re-renders only on a flip.
              setConversationAwayFromEnd(!isConversationNearBottom(metrics));
            }}
          >
            {journeyReloadStatus ? <p className="journey-reload-status">{journeyReloadStatus}</p> : null}
            {/* CV-015.DS-005.US-2 (D7): a conversation a persona's thread was carried into leads back to it. */}
            {carriedFrom ? (
              <p className="carry-origin-line">
                {carriedFromLine(personaLabelOf(carriedFrom.personaId), carriedFrom.sourceTitle)}
                <button type="button" className="carry-origin-link" onClick={() => openCarriedSource(carriedFrom.personaId, carriedFrom.sourceConversationId)}>{CARRY_WORDS.open}</button>
              </p>
            ) : null}
            {messages.length > 0 && selectedConversationEntry?.kind === "desktop_conversation" ? (
              <ConversationDetailHeader
                entry={selectedConversationEntry}
                messageCount={messages.length}
                historicalSegmentCount={historicalSegmentCount}
                loadedHistoricalSegmentCount={loadedHistoricalSegmentCount}
              />
            ) : null}
            {messages.length === 0 && journeyThreadState.kind === "ready" && selectedConversationEntry?.kind === "desktop_conversation" ? (
              <EmptyDesktopConversation
                entry={selectedConversationEntry}
                journeyName={selectedJourneyItem.name}
                language={selectedJourneyLanguage}
                historicalSegments={{
                  count: historicalSegmentCount,
                  state: historicalSegmentState,
                  disabled: runtimeBusy,
                  onLoad: requestEarlierHistory,
                }}
                subject={selectedPersonaId ? "persona" : "journey"}
                setUp={journeySetupInvitation}
              />
            ) : null}
            {messages.length === 0 && journeyThreadState.kind === "ready" && selectedConversationSpace.kind === "journey_workspace" ? (
              <JourneyArrivalSurface
                journeyName={selectedJourneyItem.name}
                stage={selectedJourneyItem.stage}
                language={selectedJourneyLanguage}
                subject={selectedPersonaId ? "persona" : "journey"}
                setUp={journeySetupInvitation}
              />
            ) : null}
            {messages.length > 0 && (historicalSegmentCount > 0 || historicalSegmentState === "error") ? (
              <div className="historical-segment-control conversation-history-action" role={historicalSegmentState === "error" ? "alert" : "status"}>
                <strong>Earlier history</strong>
                <span>{historicalSegmentState === "error"
                  ? "Earlier history could not be verified. The current chapter remains available."
                  : `${historicalSegmentCount} earlier ${historicalSegmentCount === 1 ? "chapter" : "chapters"} available.`}</span>
                <button type="button" className="secondary-button" onClick={requestEarlierHistory}
                  disabled={historicalSegmentState === "loading" || runtimeBusy}>
                  {historicalSegmentState === "loading"
                    ? "Loading earlier chapters…"
                    : `Load ${historicalSegmentCount} earlier ${historicalSegmentCount === 1 ? "chapter" : "chapters"}`}
                </button>
              </div>
            ) : null}
            {/* CV-015.DS-007.US-2: a persona's @ is a pill in the conversation, and text everywhere else. */}
            {/* CR426: a persona's conversation is drawn against its desk, where its files are. */}
            <AppActionsContext.Provider value={{ openNewJourney: (prefill) => openCreateJourney("", prefill) }}>
            <DeskLinksContext.Provider value={Boolean(selectedPersonaId)}>
            <PersonaMentionListContext.Provider value={personaListReading.personas}>
            <ConversationTranscript
              messages={messages}
              conversation={presentedConversation}
              personaNames={personaNames}
              liveResponseModel={liveResponseModel}
              importedActivity={importedActivity}
              assistantTurnProximity={assistantTurnProximity}
              runtimeProjection={runtimeProjection}
              runtimeProjectionMessageId={runtimeProjectionMessageId}
              basePath={selectedFieldFolder}
              userAvatar={userAvatar}
              person={person}
              onLocalPathClick={handleChatLocalPath}
              searchOpen={conversationSearchOpen}
              turnNavigatorOpen={conversationTurnNavigatorOpen}
              chaptersOpen={conversationChaptersOpen}
              chapters={conversationChapters}
              onChaptersOpenChange={setConversationChaptersOpen}
              onSearchOpenChange={setConversationSearchOpen}
              onTurnNavigatorOpenChange={setConversationTurnNavigatorOpen}
              earlierSegmentCount={historicalSegmentCount}
              onLoadEarlierHistory={requestEarlierHistory}
              earlierHistoryState={historicalSegmentState}
            />
            </PersonaMentionListContext.Provider>
            </DeskLinksContext.Provider>
            </AppActionsContext.Provider>

            <div className="chat-scroll-anchor" aria-hidden="true" />
          </section>

          {/* CR092: anchored to the viewport rather than the scroller, so it stays put while the
              reader scrolls. Kept mounted so arriving and leaving can be a transition instead of
              a blink, and taken out of the tab order while it has nothing to offer. */}
          <button
            className={`conversation-recenter-floating ${conversationRecenter.visible ? "visible" : ""}`}
            type="button"
            onClick={() => revealConversationEnd()}
            aria-label="Return to the latest turn"
            title="Back to latest"
            aria-hidden={!conversationRecenter.visible}
            tabIndex={conversationRecenter.visible ? undefined : -1}
          >
            <svg viewBox="0 0 24 24" aria-hidden="true">
              <path d="M12 4v10" />
              <path d="m8 10.5 4 4 4-4" />
              <path d="M6 19h12" />
            </svg>
          </button>
        </div>

        <section
          className="composer"
          aria-label="Message composer"
          hidden={!operationalChatSelected || selectedConversationSpace.kind === "mirror_history" || journeyThreadState.kind !== "ready" || personaDeskGateNow !== "open"}
        >
          {/* CV-015.DS-005.US-2 (D7): into a conversation already there, while the prepared message waits. */}
          {waitingCarry && !draftBlank ? (
            <p className="carry-waiting-line">
              {carryingFromLine(personaLabelOf(waitingCarry.personaId), waitingCarry.source.title)}
              <button type="button" className="carry-origin-link" onClick={() => openCarriedSource(waitingCarry.personaId, waitingCarry.source.conversationId)}>{CARRY_WORDS.open}</button>
            </p>
          ) : null}
          <ComposerRuntimeStatus status={composerTurnStatus} finishingPhase={finishingPhases[selectedJourney]} />
          <SettlementAbandonmentNotice
            {...abandonSettlementInputs}
            onStopWaiting={() => setAbandonSettlementConfirmOpen(true)}
          />
          {deadChildReleaseNotice ? (
            <section className="dedicated-turn-notice" role="alert" aria-label="This turn's process has already ended">
              <strong>{deadChildReleaseNotice.title}</strong>
              <p>{deadChildReleaseNotice.sentence}</p>
              <button type="button" disabled={releasingDeadChild} onClick={() => setReleaseDeadChildConfirmOpen(true)}>
                {deadChildReleaseNotice.action}
              </button>
            </section>
          ) : null}
          {!runtimeBindingReady ? <p className="provider-error" role="status">Connect and validate a Mirror installation in Runtime Settings before starting Mirror or Pi actions.</p> : null}
          {localReferenceError ? (
            <section className="dedicated-turn-notice" role="alert">
              <strong>File could not be opened</strong>
              <p>{localReferenceError}</p>
            </section>
          ) : null}
          {unsentDraftNotice ? (
            <section className="dedicated-turn-notice" role="alert">
              <strong>Message was not sent</strong>
              <p>{unsentDraftNotice}</p>
            </section>
          ) : null}
          {showTransientStreamWarning && !unsentDraftNotice ? (
            <section className="dedicated-turn-notice" role="alert">
              <strong>Message was not sent</strong>
              <p>{lastItem(streamWarnings)}</p>
            </section>
          ) : null}
          {agentSettingsState !== "ready" && agentSettingsState !== "saving" ? (
            <section className="dedicated-turn-notice" role="alert">
              <strong>Agent settings require attention</strong>
              <p>{agentSettingsMessage ?? "Agent settings are still being inspected."} Open Settings to restore a valid non-secret profile.</p>
            </section>
          ) : null}
          {turnRecoveryNotice && !blockingTurnJournalRecord && !isStreaming ? (
            <section className="dedicated-turn-notice" role="status">
              <strong>Conversation ready</strong>
              <p>{turnRecoveryNotice}</p>
            </section>
          ) : null}
          {strandedTurnNotice ? (
            <section className="dedicated-turn-notice" role="alert">
              <strong>{strandedTurnNotice.title}</strong>
              <p>{strandedTurnNotice.sentence}</p>
              <button
                type="button"
                onClick={() => {
                  // The recovery that already exists and that a restart runs automatically. It is
                  // offered rather than taken: doing it unasked would be the braver heuristic this
                  // programme has repeatedly declined.
                  const strandedRunId = strandedTurn.stranded ? strandedTurn.record.authority.runId : undefined;
                  void recoverPostTerminalPersistence(selectedJourney).then((outcome) => {
                    if (strandedRunId) setStrandedRecoveryOutcome({ runId: strandedRunId, outcome });
                  });
                  // CR142's third recorded defect: recovery projects the answer and leaves the
                  // prompt sitting in the Composer, one Send away from asking it a second time.
                  updateComposerDrafts((current) => updateComposerDraft(
                    current,
                    conversationDraftKey(
                      selectedJourney,
                      selectedConversationEntry?.kind === "desktop_conversation"
                        ? selectedConversationEntry.conversationId
                        : undefined,
                    ),
                    "",
                  ), true);
                  setVisibleComposerDraft("");
                }}
              >Recover this turn</button>
              {strandedRecoveryMessage ? <p role="status">{strandedRecoveryMessage}</p> : null}
            </section>
          ) : null}
          {showBlockingTurnRecoveryNotice ? (
            <section className="dedicated-turn-notice" role="status">
              <strong>{blockingTurnAwaitingNativeLease
                ? "The agent is still finishing the previous message"
                : "Recovery is not available yet"}</strong>
              <p>The preserved attempt remains unchanged until exact native inactivity is established.</p>
            </section>
          ) : turnRecoveryError && !isStreaming && recoveryRoutes.length === 0 ? (
            <section className="dedicated-turn-notice" role="alert">
              <strong>We couldn’t prepare this conversation</strong>
              <p>{turnRecoveryError}</p>
            </section>
          ) : null}
          {showNativeOccupancyNotice ? (
            <section className="dedicated-turn-notice" role="status">
              <strong>Checking native operation occupancy</strong>
              <p>{piInvocationOccupancy.diagnostic ?? "Operational actions remain blocked until bounded native inspection completes."}</p>
            </section>
          ) : null}
          {admissionRefusal && !selectedRuntimeBusy ? (
            <section className="dedicated-turn-notice" role="status">
              <strong>{admissionRefusal.title}</strong>
              <p>You can keep drafting, but Send remains unavailable. {admissionRefusal.sentence}</p>
            </section>
          ) : null}
          {/* CR159: the journal's detail (CR054's stream-error path) stays first; the transcript leaf is
              the fallback for the refusal that arrived as an assistant entry and never reached the journal. */}
          {showInactiveNativeAttemptNotice ? <InterruptedNativeAttemptNotice providerFailure={interruptedProviderFailure ?? inactiveNativeAttempt?.providerFailure} onOpenModelProviders={openModelProviders} reachedUsageLimit={reachedUsageLimit} /> : null}
          {durableInterruptedTurn && !isStreaming && !showInactiveNativeAttemptNotice ? (
            <section className="dedicated-turn-notice" role="alert">
              <strong>Previous turn was interrupted</strong>
              <p>The durable journal retained the interruption without inventing a response. Your next message can start a new turn.</p>
              {interruptedProviderFailure ? <ProviderFailureLine failure={interruptedProviderFailure} onOpenModelProviders={openModelProviders} reachedUsageLimit={reachedUsageLimit} /> : null}
            </section>
          ) : null}
          {showRetainedLeaseNotice ? (
            <section className="dedicated-turn-notice" role={mirrorCommitError ? "alert" : "status"}>
              <strong>{mirrorCommitError
                ? "Conversation synchronization needs attention"
                : "Finalizing turn…"}</strong>
              <p>The native Pi execution is inactive. Nautilus is completing this exact run from preserved Pi evidence; new messages remain available.</p>
              {mirrorCommitError ? (
                <>
                  {mirrorCommitExplanation ? <p className="sync-attention-cause">{mirrorCommitExplanation}</p> : null}
                  <div className="recovery-actions">
                    <button type="button" onClick={() => void recoverPostTerminalPersistence(selectedJourney)} disabled={isRetryingMirrorCommit || piInvocationOccupancy.status !== "known"}>
                      {isRetryingMirrorCommit ? "Repairing conversation synchronization…" : "Repair synchronization"}
                    </button>
                  </div>
                  <details open>
                    <summary>Details</summary>
                    <code>{mirrorCommitError}</code>
                  </details>
                  <small>No recovery action will run the agent again.</small>
                </>
              ) : null}
            </section>
          ) : null}
          {mirrorCommitError && !showRetainedLeaseNotice && !showConversationRecoveryNotice && !showConversationSyncNotice ? (
            <section className="dedicated-turn-notice" role="alert">
              <strong>Conversation synchronization needs attention</strong>
              <p>The agent is inactive, but Nautilus could not complete the preserved persistence path.</p>
              {mirrorCommitExplanation ? <p className="sync-attention-cause">{mirrorCommitExplanation}</p> : null}
              <div className="recovery-actions">
                <button type="button" onClick={() => void recoverPostTerminalPersistence(selectedJourney)} disabled={isRetryingMirrorCommit || piInvocationOccupancy.status !== "known"}>
                  {isRetryingMirrorCommit ? "Repairing conversation synchronization…" : "Repair synchronization"}
                </button>
              </div>
              <details open>
                <summary>Details</summary>
                <code>{mirrorCommitError}</code>
              </details>
              <small>No recovery action will run the agent again.</small>
            </section>
          ) : null}
          {showConversationRecoveryNotice ? (
            <ConversationRecoveryNotice
              title={legacyMirrorGap ? "Choose how to continue" : "Repair Mirror synchronization"}
              message={legacyMirrorGap
                ? "The exact legacy Mirror payload is unavailable, so synchronization cannot be reconstructed."
                : "The local response is complete. This operation repairs only its secondary Mirror copy."}
              routes={recoveryRoutes}
              activeRoute={activeRecoveryRoute}
              error={turnRecoveryError ?? mirrorCommitError}
              onSelect={(route) => { void performRecoveryRoute(route); }}
            />
          ) : null}
          {fileAttachmentError ? <p className="context-attachment-error" role="alert">{fileAttachmentError}</p> : null}
          {personaDeskNote && personaDeskNote.personaId === selectedPersonaId ? (
            <section className="dedicated-turn-notice" role="alert">{personaDeskNote.message}</section>
          ) : null}
          {setupWriteError?.journeyId === selectedJourney ? (
            <section className="dedicated-turn-notice" role="alert">
              The briefing could not be brought up to date, so the setup message was not placed: {setupWriteError.message}
            </section>
          ) : null}
          {voiceError ? <p className="context-attachment-error voice-error" role="alert">{voiceError}</p> : null}
          {voiceNotice ? <p className="voice-notice" role="status">{voiceNotice}</p> : null}
          {selectedCompactionNotice ? (
            <CompactionNotice
              operation={selectedCompactionNotice.operation}
              nothingToDo={selectedCompactionNotice.nothingToDo}
              onDismiss={() => setCompactionNotices((current) => dropCompactionNotice(current, selectedCompactionNotice))}
            />
          ) : null}
          <VoiceSessionStatus session={voiceSession} elapsedSeconds={voiceElapsedSeconds} microphone={voiceMicrophone} onCancel={cancelVoiceRecording} />
          <PendingFileAttachments
            attachments={pendingFileAttachments}
            disabled={selectedRuntimeBusy || fileAttachmentBusy}
            onRemove={(attachmentId) => {
              setPendingFileAttachments((current) => removeFileAttachment(current, attachmentId));
              setFileAttachmentError(undefined);
            }}
            onClear={() => {
              setPendingFileAttachments([]);
              setFileAttachmentMaxFiles(MAX_FILE_ATTACHMENTS);
              setFileAttachmentError(undefined);
            }}
          />
          <PersonaMentionListContext.Provider value={personaListReading.personas}>
          <WaitingMessages
            queue={selectedQueue}
            canSend={queueCanLeave}
            onRemove={(index) => {
              if (selectedQueueKey) updateCompactionQueues((current) => removeQueuedItem(current, selectedQueueKey, index));
            }}
            onSendNow={() => {
              if (selectedQueueKey && queueCanLeave) releaseCompactionQueue(selectedQueueKey);
            }}
            onReturnToComposer={returnQueueToComposer}
          />
          </PersonaMentionListContext.Provider>
          <PromptCacheNotice

            enabled={promptCacheNotices}

            tokens={authoritativeContextUsage?.tokens ?? null}

            measured={contextMeasuredBySelectedModel && piContextState === "available"}

            lastModelCallAt={lastModelCallAtOf(messages)}

            busy={selectedRuntimeBusy || compactionInFlight || journeyThreadState.kind !== "ready" || selectedConversationSpace.kind === "mirror_history"}

            receipt={promptCacheReceipts[conversation.id]}

            {...manualCompactionAvailability({

              canSend: conversationAvailability.canSend,

              safeTestMode: effectiveProviderConfig.safeTestMode,

              leafIsCompaction: compactedLeaf && sameJourneyWorkspace(compactedLeaf, compactionWorkspace) ? compactedLeaf.leafIsCompaction : undefined,

            })}

            compacting={compactionInFlight}

            onCompactNow={() => { void compactSelectedConversationNow(); }}

            dismissed={promptCacheNoticeDismissed === conversation.id}

            onDismiss={() => setPromptCacheNoticeDismissed(conversation.id)}

          />
          {openingLineVisible({ placement: openingPlacement, selectedJourney, draftBlank, messageCount: messages.length }) ? <OpeningMessageLine subject={selectedPersonaId ? "persona" : "journey"} language={firstScreenLanguage(selectedJourneyLanguage)} /> : null}
          {draftMention && !selectedCanSteer ? (
            <PersonaMentionLine personaId={draftMention} name={personaChoiceName(draftMention)} {...(personaImages[draftMention] ? { image: personaImages[draftMention] } : {})} />
          ) : null}
          {selectedCanSteer && draftMention ? (
            <p className="composer-steer-note" role="note">A steer goes to the persona already answering.</p>
          ) : null}
          <div className={`composer-input-wrap${fileDropActive ? " is-file-drop-active" : ""}`}>
            {fileDropActive ? <div className="file-drop-overlay" role="status">Drop files to attach</div> : null}
            {mentionQuery && mentionAllowed ? (
              <PersonaMentionList
                options={mentionOptions(selectedMentionablePersonas, mentionQuery.query)}
                images={personaImages}
                activeIndex={mentionActive}
                onActive={setMentionActive}
                onChoose={chooseMention}
              />
            ) : null}
            <ComposerDraftInput
              handleRef={composerDraftHandleRef}
              textareaRef={composerInputRef}
              initialText={draftRef.current}
              ariaLabel="Natural-language intention"
              maxLength={COMPOSER_DRAFT_MAX_CHARS}
              onTextChange={(text) => setJourneyComposerDraft(selectedJourney, text, false, "input")}
              onBlur={flushComposerDrafts}
              onPaste={handleComposerPaste}
              onKeyIntercept={interceptMentionKey}
              onCaret={readComposerMention}
              onEnter={(text, event) => {
                event.preventDefault();
                if (selectedCanSteer && text.trim()) {
                  void submitActiveSteering();
                } else if (queueTakesDraft || selectedQueue?.state === "held") {
                  submitComposerMessage();
                } else if (shouldSubmitJourneyDraft(event, navigationPresentation, selectedInvocationAdmissionBlocked)) {
                  sendOrAskForIntent();
                }
              }}
              placeholder={selectedCanSteer
                ? "Send a correction to the active turn"
                : composerPlaceholder({
                    isAgentResponding: isStreaming || agentRun.status === "running",
                    compacting: compactionInFlight,
                  })}
              disabled={isJourneyReloading}
            />
            <div className="composer-input-footer">
              <ComposerRuntimeFooter
                contextUsage={authoritativeContextUsage}
                contextWindow={displayContextWindow}
                contextApproximate={!contextMeasuredBySelectedModel}
                activeMode={conversation.certifiedMirrorMode?.mode ?? undefined}
                contextState={piContextState}
                providerModel={describeComposerModelSelection(effectiveProviderConfig, effectiveAgentProfile.thinkingLevel)}
                modelDisplayName={selectedModelDisplayName}
                thinkingLabel={visibleThinkingLabel(effectiveProviderConfig, effectiveAgentProfile.thinkingLevel)}
                onSelectProviderModel={() => setModelIntentMenuOpen((open) => !open)}
                providerSelectionDisabled={agentSettingsState === "saving"}
                usageLimits={composerUsageLimits}
                selectionScope={modelSelectionScope}
                liveRunProviderModel={liveRunProviderModel}
                liveRunModelDisplayName={liveRunProviderModel
                  ? modelDisplayName(liveRunProviderModel, ambiguousModelNames)
                  : undefined}
                activeIntentLabel={activeModelIntent?.intent.label}
                intentChoiceForm={intentChoiceForm}
                {...(selectedLastTurnLabel ? { lastTurn: selectedLastTurnLabel } : {})}
                providerModelMenuOpen={modelIntentMenuOpen}
                menuWrapRef={modelIntentMenuRef}
                compacting={compactionInFlight}
                onOpenContextMenu={() => setContextMenuOpen((open) => !open)}
                contextMenuOpen={contextMenuOpen}
                contextMenuWrapRef={contextMenuRef}
                contextMenu={contextMenuOpen ? (
                  <ComposerContextMenu
                    {...manualCompactionAvailability({
                      canSend: conversationAvailability.canSend,
                      safeTestMode: effectiveProviderConfig.safeTestMode,
                      leafIsCompaction: compactedLeaf && sameJourneyWorkspace(compactedLeaf, compactionWorkspace)
                        ? compactedLeaf.leafIsCompaction
                        : undefined,
                    })}
                    compacting={compactionInFlight}
                    onCompactNow={() => { void compactSelectedConversationNow(); }}
                  />
                ) : undefined}
                providerModelMenu={modelIntentMenuOpen ? (
                  <ModelIntentMenu
                    intents={modelIntents}
                    catalog={piModelCatalog}
                    activeIntentId={activeModelIntent?.intent.id}
                    activeProvider={activeModelIntent?.binding.model.provider}
                    usingGlobalDefault={usingGlobalAgentDefault}
                    globalModelLabel={`${agentSettings.globalProfile.model.provider}/${agentSettings.globalProfile.model.model}`}
                    currentBinding={describeComposerModelSelection(effectiveProviderConfig, effectiveAgentProfile.thinkingLevel)}
                    conversationOwnsChoice={conversationOwnsAgentChoice}
                    journeyDefaultLabel={`${journeyDefaultAgentProfile.model.provider}/${journeyDefaultAgentProfile.model.model}`}
                    onSelectIntent={(intent, binding) => { void applyModelIntent(intent, binding); }}
                    onFollowJourneyDefault={() => {
                      setModelIntentMenuOpen(false);
                      void followJourneyAgentDefaultHere();
                    }}
                    onUseGlobalDefaults={() => {
                      setModelIntentMenuOpen(false);
                      void useGlobalAgentDefaultsHere();
                    }}
                    onOpenFullSelector={() => {
                      setModelIntentMenuOpen(false);
                      openJourneyAgentProfileSelector();
                    }}
                  />
                ) : undefined}
              />
              <div className="composer-inline-actions">
                {!selectedPersonaId ? (
                  <PersonaChoiceButton
                    personas={orderedPersonaListReading.personas}
                    images={personaImages}
                    {...(selectedPersonaChoice ? { chosen: selectedPersonaChoice } : {})}
                    {...(selectedLastTurnPersona ? { lastTurn: selectedLastTurnPersona } : {})}
                    {...(selectedGonePersonaChoice ? { gone: selectedGonePersonaChoice } : {})}
                    disabled={isJourneyReloading}
                    nameOf={personaChoiceName}
                    onChoose={choosePersonaHere}
                  />
                ) : null}
                <button
                  className="icon-button context-attachment-button"
                  type="button"
                  onClick={() => void chooseFiles()}
                  disabled={selectedRuntimeBusy || isJourneyReloading || fileAttachmentBusy}
                  aria-label="Anexar arquivos"
                  title="Anexar arquivos"
                >
                  📎
                </button>
                <VoiceComposerControl
                  status={voiceStatus}
                  session={voiceSession}
                  installing={voiceInstalling}
                  composerBusy={isJourneyReloading || fileAttachmentBusy}
                  onIntent={handleVoiceIntent}
                />
                {navigationPresentation.cancelVisible ? (
                  <>
                    <button
                      className="icon-button"
                      type="button"
                      onClick={() => void cancelActiveRun()}
                      aria-label="Cancel run"
                      title="Cancel run"
                    >
                      ✕
                    </button>
                    {selectedCanSteer ? (
                      <button
                        className="icon-button send-button"
                        type="button"
                        onClick={() => void submitActiveSteering()}
                        disabled={draftBlank || providerErrors.length > 0 || agentSettingsState !== "ready"}
                        aria-label="Steer active turn"
                        title="Steer active turn"
                      >
                        ↗
                      </button>
                    ) : null}
                  </>
                ) : (
                  <span className="send-intent-anchor">
                    {/* CR433: the list a send opens grows out of the send button, as its extension. */}
                    {sendIntentListOpen ? (() => {
                      const choices = sendIntentChoices(modelIntents, piModelCatalog);
                      const lastTurn = lastTurnIntentOf(conversation);
                      return (
                        <SendIntentList
                          choices={choices}
                          initialIndex={firstSendIntentIndex(choices, lastTurn)}
                          initialBindings={firstSendBindings(choices, lastTurn)}
                          modelNameOf={(providerModel) => modelDisplayName(providerModel, ambiguousModelNames)}
                          onChoose={sendWithIntent}
                          onClose={closeSendIntentList}
                        />
                      );
                    })() : null}
                    <button
                      className="icon-button send-button"
                      type="button"
                      onClick={submitComposerMessage}
                      disabled={queueTakesDraft
                        ? draftBlank
                        : (draftBlank && pendingFileAttachments.length === 0 && selectedQueue?.state !== "held") || selectedInvocationAdmissionBlocked || providerErrors.length > 0 || agentSettingsState !== "ready" || Boolean(fileAttachmentError) || fileAttachmentBusy}
                      aria-label={sendButtonLabel}
                      title={sendButtonLabel}
                    >
                      ↑
                    </button>
                  </span>
                )}
              </div>
            </div>
          </div>
          {usageLimitsShown && (usageLimitsDisplay === "line" || usageLimitsDisplay === "line-near-limit") ? (
            <UsageLimitsTrigger limits={usageLimits} selectedProvider={selectedModelProvider} placement="line">
              <ModelUsageLimits limits={usageLimits[selectedModelProvider]} onlyNearLimit={usageLimitsDisplay === "line-near-limit"} />
            </UsageLimitsTrigger>
          ) : null}
        </section>
      </section>


      {voiceInstallDialogOpen && voiceStatus ? (
        <VoiceInstallDialog
          status={voiceStatus}
          installing={voiceInstalling}
          progress={voiceInstallProgress}
          error={voiceError}
          catalog={voiceCatalog}
          catalogLoading={voiceCatalogLoading}
          modelId={voiceModelId}
          onModelChange={setVoiceModelId}
          onConfirm={() => void installVoice()}
          onClose={() => setVoiceInstallDialogOpen(false)}
        />
      ) : null}

      {closeConfirmationOpen ? (
        <div className="settings-backdrop" role="presentation" onClick={() => !closeConfirmationBusy && dismissQuitConfirmation()}>
          <section
            className="settings-window close-confirmation-dialog danger-dialog"
            role="alertdialog"
            aria-modal="true"
            aria-label="Confirm quitting Nautilus"
            onClick={(event) => event.stopPropagation()}
          >
            <header className="settings-header">
              <div>
                <p className="eyebrow">Active agent work</p>
                <h2>Quit while agents are working?</h2>
                <p className="settings-intro">
                  Nautilus still has {activeCloseWorkCount} active {activeCloseWorkCount === 1 ? "agent operation" : "agent operations"}. Quitting now ends that work before it settles.
                </p>
              </div>
              <button type="button" onClick={dismissQuitConfirmation} disabled={closeConfirmationBusy}>×</button>
            </header>
            <div className="restart-assurances">
              <p>Cancel keeps the app running and leaves active work untouched.</p>
              <p>Quit anyway flushes Composer drafts first, then ends local agent work.</p>
              <p>{closeQuitsApp
                ? "To keep agents working, minimize the window instead of closing it."
                : "Closing the window instead only hides it and never interrupts an agent."}</p>
            </div>
            {closeConfirmationError ? <p className="settings-error" role="alert">{closeConfirmationError}</p> : null}
            <div className="provider-actions">
              <button type="button" className="danger-button" onClick={() => void quitAfterDraftFlush()} disabled={closeConfirmationBusy}>
                {closeConfirmationBusy ? "Quitting…" : "Quit anyway"}
              </button>
              <button className="secondary-button" type="button" onClick={dismissQuitConfirmation} disabled={closeConfirmationBusy}>
                Cancel
              </button>
            </div>
          </section>
        </div>
      ) : null}

      {abandonSettlementConfirmOpen ? (
        <div className="settings-backdrop" role="presentation" onClick={() => setAbandonSettlementConfirmOpen(false)}>
          <section
            className="settings-window"
            role="alertdialog"
            aria-modal="true"
            aria-label="Confirm stopping the wait"
            onClick={(event) => event.stopPropagation()}
          >
            <header className="settings-header">
              <div>
                <p className="eyebrow">Finishing</p>
                <h2>Stop waiting for this turn?</h2>
                <p className="settings-intro">
                  This releases the composer so you can send a new message. It does not undo anything
                  that was already saved, and it does not stop work that is still running.
                </p>
              </div>
            </header>
            <div className="restart-assurances">
              <p>The answer and your message are already stored and stay exactly as they are.</p>
              <p>If this turn still owes Mirror an update, recovery completes it in the background.</p>
              <p>This turn will be recorded as one that did not finish settling, so the delay leaves a trace.</p>
            </div>
            <footer className="settings-footer">
              <button type="button" onClick={() => setAbandonSettlementConfirmOpen(false)}>Keep waiting</button>
              <button className="primary-button" type="button" onClick={() => void abandonSettlementWait()}>Stop waiting</button>
            </footer>
          </section>
        </div>
      ) : null}
      {releaseDeadChildConfirmOpen && deadChildRelease.offered ? (
        <div className="settings-backdrop" role="presentation" onClick={() => setReleaseDeadChildConfirmOpen(false)}>
          <section
            className="settings-window"
            role="alertdialog"
            aria-modal="true"
            aria-label="Confirm releasing this turn"
            onClick={(event) => event.stopPropagation()}
          >
            <header className="settings-header">
              <div>
                <p className="eyebrow">Finishing</p>
                <h2>Release this turn?</h2>
                <p className="settings-intro">
                  Pi has already exited for this conversation. Releasing runs the same finish every
                  turn runs, and then the conversation stops reading as working.
                </p>
              </div>
            </header>
            <div className="restart-assurances">
              <p>The answer and your message stay exactly as they are.</p>
              <p>The app checks again that the process has ended before releasing; a process still running is left alone.</p>
              <p>Nothing running in another conversation is touched.</p>
            </div>
            <footer className="settings-footer">
              <button type="button" onClick={() => setReleaseDeadChildConfirmOpen(false)}>Not now</button>
              <button className="primary-button" type="button" onClick={() => void releaseDeadChild()}>Release this turn</button>
            </footer>
          </section>
        </div>
      ) : null}
      {restartConfirmationOpen && journeyThreadState.kind === "ready" ? (
        <div className="settings-backdrop" role="presentation" onClick={() => !isJourneyReloading && setRestartConfirmationOpen(false)}>
          <section
            className="settings-window restart-conversation-dialog"
            role="alertdialog"
            aria-modal="true"
            aria-label="Confirm agent context reset"
            onClick={(event) => event.stopPropagation()}
          >
            <header className="settings-header">
              <div>
                <p className="eyebrow">Fresh context boundary</p>
                <h2>Reset agent context?</h2>
                <p className="settings-intro">
                  The agent will start with no memory of what was said in this Conversation.
                  Nautilus keeps the Conversation and begins Generation {journeyThreadState.activeGeneration.generation + 1}, with a fresh Pi working context and a new Mirror conversation.
                </p>
                {/* CR190: what is kept and what is not, in plain words. No code path reactivates a
                    past generation; the history below is a record, not a set of choices. */}
                <p className="settings-intro">
                  Generation {journeyThreadState.activeGeneration.generation} and its transcript stay readable, but its messages are not carried into the new context, and it cannot be made active again from the app.
                  The Mirror's memories are not affected.
                </p>
              </div>
              {/* CR190: closes like Settings does (Navigator). */}
              <button className="secondary-button" type="button" onClick={() => setRestartConfirmationOpen(false)} disabled={isJourneyReloading}>
                Close
              </button>
            </header>
            {/* CR190: why a person would do this, and the lighter act when the context is only long. */}
            <div className="restart-reasons">
              <h3>When to reset</h3>
              <ul>
                <li>The agent keeps returning to a wrong idea or direction, and correcting it no longer helps.</li>
                <li>You are starting a different subject and want the agent to begin without the earlier one.</li>
                <li>Turns have become slow or expensive because the context is very large.</li>
              </ul>
              <p>If the context is only long and you want the agent to keep the thread, use <strong>Compact now</strong> instead: it summarizes the context rather than discarding it.</p>
            </div>
            <div className="restart-assurances">
              <p>No model will be called and no synthetic greeting will be created.</p>
              <p>The current generation remains active unless the replacement is fully verified.</p>
            </div>
            <div className="generation-history" aria-label="Generation history">
              {projectGenerationHistory(journeyThreadState.thread).map((item) => (
                <div className="generation-history-row" key={item.generation}>
                  <span><strong>Generation {item.generation}</strong><small>{item.piSessionName ?? "Dedicated Nautilus conversation"}</small></span>
                  <span className={`generation-status ${item.status}`}>{item.status}</span>
                </div>
              ))}
            </div>
            {journeyReloadStatus ? <p className="journey-reload-status" aria-live="polite">{journeyReloadStatus}</p> : null}
            {/* CR190: the safe act is the default and the emphasized one; resetting is deliberate. */}
            <div className="provider-actions">
              <button type="button" autoFocus onClick={() => setRestartConfirmationOpen(false)} disabled={isJourneyReloading}>
                Cancel
              </button>
              <button className="secondary-button" type="button" onClick={() => void confirmConversationRestart()} disabled={isJourneyReloading}>
                {isJourneyReloading ? "Resetting context…" : "Reset agent context"}
              </button>
            </div>
          </section>
        </div>
      ) : null}

      {conversationCreateTarget ? (
        <div className="settings-backdrop" role="presentation">
          <form
            className="settings-window journey-admin-dialog"
            role="dialog"
            aria-modal="true"
            aria-label="Create Desktop Conversation"
            onSubmit={(event) => { event.preventDefault(); void createBlankDesktopConversation(); }}
          >
            <div className="settings-header">
              <div><p className="eyebrow">Desktop Conversation</p><h2>New Conversation in {conversationCreateTarget.journeyName}</h2></div>
              <button type="button" onClick={() => setConversationCreateTarget(undefined)} disabled={conversationActionBusy}>×</button>
            </div>
            <label>
              Conversation title
              <input
                autoFocus
                value={conversationCreateDraft}
                onChange={(event) => { setConversationCreateDraft(event.target.value); setConversationCreateError(undefined); }}
                required
                maxLength={160}
              />
            </label>
            <p className="journey-admin-summary">Edit the suggested unique title or accept it as shown. Creation invokes no model and sends no message.</p>
            {conversationCreateError ? <p className="settings-error" role="alert">{conversationCreateError}</p> : null}
            <div className="settings-actions">
              <button type="button" onClick={() => setConversationCreateTarget(undefined)} disabled={conversationActionBusy}>Cancel</button>
              <button type="submit" disabled={conversationActionBusy || !conversationCreateDraft.trim()}>
                {conversationActionBusy ? "Creating…" : "Create Conversation"}
              </button>
            </div>
          </form>
        </div>
      ) : null}

      {mirrorRenameTarget ? (
        <div className="settings-backdrop" role="presentation">
          <form
            className="settings-window journey-admin-dialog"
            role="dialog"
            aria-modal="true"
            aria-label={mirrorRenameTarget.entry.kind === "mirror_history" ? "Rename Mirror Conversation" : "Rename Desktop Conversation"}
            onSubmit={(event) => { event.preventDefault(); void confirmMirrorConversationRename(); }}
          >
            <div className="settings-header">
              <div>
                <p className="eyebrow">{mirrorRenameTarget.entry.kind === "mirror_history" ? "Mirror Core Conversation" : "Desktop Conversation"}</p>
                <h2>{mirrorRenameTarget.entry.kind === "mirror_history" ? "Rename in Mirror" : "Rename Conversation"}</h2>
              </div>
              <button type="button" onClick={() => setMirrorRenameTarget(undefined)} disabled={conversationActionBusy}>×</button>
            </div>
            <label>
              Conversation title
              <input
                autoFocus
                value={mirrorRenameDraft}
                onChange={(event) => setMirrorRenameDraft(event.target.value)}
                required
                maxLength={160}
              />
            </label>
            <p className="journey-admin-summary">{mirrorRenameTarget.entry.kind === "mirror_history"
              ? "This updates the canonical title in Mirror Core. The conversation identity and content remain unchanged."
              : "This updates the Desktop catalog title. Generation and Mirror Core technical names remain unchanged."}</p>
            {mirrorRenameTarget.entry.kind === "desktop_conversation" ? (
              <button
                className="secondary-button"
                type="button"
                onClick={() => void suggestSelectedConversationTitle()}
                disabled={conversationActionBusy || conversation.id !== mirrorRenameTarget.entry.threadId || messages.length === 0}
              >
                {conversationActionBusy ? "Suggesting…" : "Suggest from recent turns"}
              </button>
            ) : null}
            {mirrorRenameError ? <p className="settings-error" role="alert">{mirrorRenameError}</p> : null}
            <div className="settings-actions">
              <button type="button" onClick={() => setMirrorRenameTarget(undefined)} disabled={conversationActionBusy}>Cancel</button>
              <button type="submit" disabled={conversationActionBusy || !mirrorRenameDraft.trim() || normalizeConversationTitle(mirrorRenameDraft) === normalizeConversationTitle(mirrorRenameTarget.entry.title)}>
                {conversationActionBusy ? "Renaming…" : mirrorRenameTarget.entry.kind === "mirror_history" ? "Rename in Mirror" : "Rename Conversation"}
              </button>
            </div>
          </form>
        </div>
      ) : null}

      {carryDialog ? (
        <CarryToJourneyDialog
          journeys={flattenJourneyRegistry(journeyRegistry).map((journey) => ({ id: journey.id, name: journey.name }))}
          query={carryDialog.query}
          onQuery={(query) => setCarryDialog((current) => current && { ...current, query })}
          selectedJourneyId={carryDialog.journeyId}
          onSelectJourney={(journeyId) => void selectCarryJourney(journeyId)}
          destinations={carryDialog.destinations}
          destinationsStatus={carryDialog.destinationsStatus}
          selectedDestination={carryDialog.selected}
          onSelectDestination={(index) => setCarryDialog((current) => current && { ...current, selected: index, ...(current.mirrorConversationId ? { error: undefined } : {}) })}
          title={carryDialog.title}
          onTitle={(title) => setCarryDialog((current) => current && { ...current, title })}
          {...(carryDialog.error ? { error: carryDialog.error } : {})}
          blocked={!carryDialog.mirrorConversationId}
          busy={carryDialog.busy}
          onCarry={() => void performCarry()}
          onCancel={() => setCarryDialog(undefined)}
        />
      ) : null}
      {conversationDeleteTarget ? (
        <div className="settings-backdrop" role="presentation">
          <form
            className="settings-window journey-admin-dialog danger-dialog"
            role="alertdialog"
            aria-modal="true"
            aria-label="Delete Desktop Conversation"
            onSubmit={(event) => { event.preventDefault(); void confirmDesktopConversationDeletion(); }}
          >
            <div className="settings-header">
              <div><p className="eyebrow">Conversation safety</p><h2>Delete Conversation</h2></div>
              <button type="button" onClick={() => setConversationDeleteTarget(undefined)} disabled={conversationActionBusy}>×</button>
            </div>
            <div className="journey-admin-summary">
              {conversationDeletionPrompt(conversationDeleteTarget.entry.title)}
            </div>
            {conversationDeleteError ? <p className="settings-error" role="alert">{conversationDeleteError}</p> : null}
            <div className="settings-actions">
              <button type="button" onClick={() => setConversationDeleteTarget(undefined)} disabled={conversationActionBusy}>Cancel</button>
              <button className="danger-button" type="submit" disabled={conversationActionBusy || journeyRuntimeBusyFor(conversationDeleteTarget.journeyId) || Boolean(runStartReservation)}>
                {conversationActionBusy ? "Deleting…" : "Delete Conversation"}
              </button>
            </div>
          </form>
        </div>
      ) : null}

      {openPersonaId ? (
        <PersonaScreen
          personaId={openPersonaId}
          {...(personaImages[openPersonaId] ? { image: personaImages[openPersonaId] } : {})}
          onClose={() => setOpenPersonaId(null)}
          onImageChanged={(personaId, image) => setPersonaImages((current) => imagesAfterChange(current, personaId, image))}
          onSaved={afterPersonaSaved}
          onDelete={() => {
            setOpenPersonaId(null);
            setPersonaDeletionTarget(openPersonaId);
          }}
          onChangeId={() => {
            setOpenPersonaId(null);
            setPersonaRenameTarget(openPersonaId);
          }}
        />
      ) : null}

      {personaRenameTarget ? (
        <PersonaRenameDialog
          personaId={personaRenameTarget}
          label={personaListLabel(personaListReading.personas.find((persona) => persona.id === personaRenameTarget) ?? { id: personaRenameTarget, name: personaNames[personaRenameTarget] ?? null, description: null })}
          nameOfJourney={(id) => findJourneyById(journeyRegistry, id)?.name ?? id}
          nameOfPersona={(id) => {
            const persona = personaListReading.personas.find((entry) => entry.id === id);
            return persona ? personaListLabel(persona) : id;
          }}
          beforeRename={() => composerDraftPersistence.flush()}
          onClose={() => setPersonaRenameTarget(null)}
          onRenamed={reloadAfterPersonaRename}
        />
      ) : null}

      {creatingPersona ? (
        <NewPersonaScreen
          onClose={() => setCreatingPersona(false)}
          // CR222: listed and named at once. CR440: then selected, as its row would select it; the image waits for its Edit….
          onCreated={(created) => {
            setCreatingPersona(false);
            setPersonaNames((current) => namesAfterSave(current, created));
            setPersonaListReading((current) => ({ ...current, personas: personaListAfterCreate(current.personas, created) }));
            selectPersonaConversation(created.id);
          }}
        />
      ) : null}

      {personaDeletionTarget ? (
        <PersonaDeletionDialog
          personaId={personaDeletionTarget}
          label={personaListLabel(personaListReading.personas.find((persona) => persona.id === personaDeletionTarget) ?? { id: personaDeletionTarget, name: personaNames[personaDeletionTarget] ?? null, description: null })}
          nameOfJourney={(id) => findJourneyById(journeyRegistry, id)?.name ?? id}
          nameOfPersona={(id) => {
            const persona = personaListReading.personas.find((entry) => entry.id === id);
            return persona ? personaListLabel(persona) : id;
          }}
          onClose={() => setPersonaDeletionTarget(null)}
          // CR223: gone at once from the list, its image and its screen. Its kept name stays, so a
          // bubble it signed still shows it.
          onDeleted={(personaId, problem) => {
            setPersonaDeletionTarget(null);
            setOpenPersonaId((current) => (current === personaId ? null : current));
            setPersonaListReading((current) => ({ ...current, personas: personaListAfterDelete(current.personas, personaId) }));
            setPersonaImages((current) => imagesAfterChange(current, personaId, undefined));
            setPersonaNotice(problem ?? undefined);
          }}
        />
      ) : null}

      {journeyAdminDialog ? (
        <div className="settings-backdrop" role="presentation">
          <form className={`settings-window journey-admin-dialog ${journeyAdminDialog.mode === "delete" ? "danger-dialog" : ""}`} role={journeyAdminDialog.mode === "delete" ? "alertdialog" : "dialog"} aria-modal="true" aria-label="Journey administration" onSubmit={submitJourneyAdministration} onInvalidCapture={() => setJourneyAdminMoreOpen(true)}>
            <div className="settings-header">
              <div>
                <p className="eyebrow">{journeyAdminHeading(journeyAdminDialog.mode, journeyAdminTargetName).eyebrow}</p>
                <h2>{journeyAdminHeading(journeyAdminDialog.mode, journeyAdminTargetName).title}</h2>
              </div>
              <button type="button" onClick={() => setJourneyAdminDialog(null)} disabled={journeyAdminState === "saving" || journeyAppearanceBusy}>×</button>
            </div>
            {journeyAdminDialog.mode === "create" ? (
              <NewJourneyFields
                name={journeyAdminName}
                onName={(next) => {
                  if (!journeyAdminSlug || journeyAdminSlug === suggestJourneySlug(journeyAdminName)) setJourneyAdminSlug(suggestJourneySlug(next));
                  setJourneyAdminName(next);
                }}
                slug={journeyAdminSlug}
                onSlug={setJourneyAdminSlug}
                description={journeyAdminDescription}
                onDescription={setJourneyAdminDescription}
                language={journeyAdminLanguage || undefined}
                onLanguage={setJourneyAdminLanguage}
                parent={journeyAdminParent}
                onParent={(parentId) => {
                  setJourneyAdminParent(parentId);
                  setJourneyAdminPosition(appendJourneyPosition(journeyRegistry, parentId));
                }}
                parents={eligibleParentJourneys(journeyRegistry, undefined, flattenJourneyRegistry(journeyRegistry))}
                ground={
                  <JourneyGroundField
                    choice={journeyAdminFolderChoice}
                    onChoiceChange={setJourneyAdminFolderChoice}
                    path={journeyAdminPath}
                    onPathChange={setJourneyAdminPath}
                    onChoosePath={async () => { const path = await chooseProjectDirectory(); if (path) setJourneyAdminPath(path); }}
                    preview={journeyGroundPreview}
                    previewError={journeyGroundPreviewError}
                    slug={journeyAdminSlug}
                    disabled={journeyAdminState === "saving"}
                  />
                }
                moreOpen={journeyAdminMoreOpen}
                onMoreOpen={setJourneyAdminMoreOpen}
                disabled={journeyAdminState === "saving"}
              />
            ) : null}
            {journeyAdminDialog.mode === "edit" ? (
              <>
                <label>Name<input value={journeyAdminName} onChange={(event) => setJourneyAdminName(event.target.value)} required maxLength={160} /></label>
                <label>Slug<input value={journeyAdminSlug} readOnly aria-describedby="journey-uneditable-canonical" /></label>
                <label>Description<textarea value={journeyAdminDescription} onChange={(event) => setJourneyAdminDescription(event.target.value)} required minLength={20} maxLength={4000} /></label>
                <label>Status<select value={journeyAdminStatus} onChange={(event) => setJourneyAdminStatus(event.target.value)}>
                  {(JOURNEY_STATUSES as readonly string[]).includes(journeyAdminStatus) ? null : <option value={journeyAdminStatus}>{journeyAdminStatus || "Not set"}</option>}
                  {JOURNEY_STATUSES.map((status) => <option key={status} value={status}>{status[0].toUpperCase() + status.slice(1)}</option>)}
                </select></label>
                <small id="journey-uneditable-canonical" className="journey-admin-immutable-note">The slug is this Journey's id in Mirror. Its Conversations, memories and tasks are kept under it, so it cannot be changed here.</small>
                <JourneyLanguageField
                  mode="edit"
                  code={journeyAdminLanguage || undefined}
                  onChange={setJourneyAdminLanguage}
                  disabled={journeyAdminState === "saving"}
                />
              </>
            ) : null}
            {journeyAdminDialog.mode === "edit" && journeyAdminDialog.journeyId ? (
              <fieldset className="journey-appearance-fieldset">
                <legend>Journey appearance</legend>
                <p>Applied immediately on this device. Canonical Mirror metadata remains unchanged.</p>
                <div className="journey-system-icon-grid" role="radiogroup" aria-label="Journey system icon">
                  <button
                    type="button"
                    role="radio"
                    aria-checked={!journeyAppearanceById[journeyAdminDialog.journeyId]}
                    className={!journeyAppearanceById[journeyAdminDialog.journeyId] ? "selected" : ""}
                    disabled={journeyAppearanceBusy || !treeOperation("appearance", journeyAdminDialog.journeyId).allowed}
                    onClick={() => void applyJourneySystemAppearance(journeyAdminDialog.journeyId!)}
                  >
                    <span aria-hidden="true">•</span><small>Default</small>
                  </button>
                  {journeySystemIcons.map((icon) => (
                    <button
                      type="button"
                      role="radio"
                      aria-checked={isJourneySystemIconSelected(journeyAppearanceById, journeyAdminDialog.journeyId!, icon.id)}
                      className={isJourneySystemIconSelected(journeyAppearanceById, journeyAdminDialog.journeyId!, icon.id) ? "selected" : ""}
                      disabled={journeyAppearanceBusy || !treeOperation("appearance", journeyAdminDialog.journeyId).allowed}
                      onClick={() => void applyJourneySystemAppearance(journeyAdminDialog.journeyId!, icon.id)}
                      key={icon.id}
                      aria-label={icon.label}
                      title={icon.label}
                    >
                      <span aria-hidden="true">{icon.glyph}</span><small>{icon.label}</small>
                    </button>
                  ))}
                </div>
                <div className="journey-custom-image-control">
                  <JourneyVisualMark
                    journeyId={journeyAdminDialog.journeyId}
                    appearance={journeyAppearanceById[journeyAdminDialog.journeyId]}
                    fallbackGlyph={journeyVisual(journeyAdminDialog.journeyId).icon}
                    className="journey-appearance-preview"
                  />
                  <button type="button" disabled={journeyAppearanceBusy || !treeOperation("appearance", journeyAdminDialog.journeyId).allowed} onClick={() => void chooseJourneyCustomAppearance(journeyAdminDialog.journeyId!)}>
                    {journeyAppearanceBusy ? "Importing…" : "Choose custom image…"}
                  </button>
                  {journeyFolderIcon === journeyAdminDialog.journeyId ? (
                    <button type="button" className="secondary-button" disabled={journeyAppearanceBusy || !treeOperation("appearance", journeyAdminDialog.journeyId).allowed} onClick={() => void takeJourneyFolderIcon(journeyAdminDialog.journeyId!)}
                      title="The icon the agent drew in the Journey's folder, icon.png">Use the Journey&apos;s icon</button>
                  ) : null}
                  <small>PNG, JPEG or WebP · up to 5 MiB · saved as a private 512px PNG.</small>
                </div>
                {journeyAppearanceMessage ? <p className="journey-appearance-message" role="status">{journeyAppearanceMessage}</p> : null}
              </fieldset>
            ) : null}
            {journeyAdminDialog.mode === "move" ? (
              <div className="settings-grid two-column">
                <label>Parent<select value={journeyAdminParent} onChange={(event) => {
                  const parentId = event.target.value;
                  setJourneyAdminParent(parentId);
                  setJourneyAdminPosition(appendJourneyPosition(journeyRegistry, parentId));
                }}>
                  <option value="">Root</option>
                  {eligibleParentJourneys(journeyRegistry, journeyAdminDialog.journeyId, flattenJourneyRegistry(journeyRegistry)).map((journey) => (
                    <option key={journey.id} value={journey.id}>{"—".repeat(journey.depth)} {journey.name}</option>
                  ))}
                </select></label>
                <label>Sibling position<input type="number" min={0} value={journeyAdminPosition} onChange={(event) => setJourneyAdminPosition(Number(event.target.value))} required /></label>
              </div>
            ) : null}
            {journeyAdminDialog.mode === "edit" ? (
              <label>Project path (clear to remove)
                <span className="journey-path-picker"><input value={journeyAdminPath} onChange={(event) => setJourneyAdminPath(event.target.value)} placeholder="Full path to project folder" /><button type="button" onClick={async () => { const path = await chooseProjectDirectory(); if (path) setJourneyAdminPath(path); }}>Choose…</button></span>
              </label>
            ) : null}
            {journeyAdminDialog.mode === "create" ? null : <div className="journey-admin-summary">
              {journeyAdminDialog.mode === "edit" ? `Save the changes to ${journeyAdminDialog.journeyId} in Mirror. Its id, place in the tree and Conversations remain unchanged.` :
                  journeyAdminDialog.mode === "move" ? `Move ${journeyAdminDialog.journeyId} under ${journeyAdminParent || "Root"} at position ${journeyAdminPosition}.` :
                    `Permanently delete ${findJourneyById(journeyRegistry, journeyAdminDialog.journeyId ?? "")?.name ?? journeyAdminDialog.journeyId} and everything that belongs to it. Mirror takes a backup first.${journeyAdminDialog.journeyId === selectedJourney ? ` The active Journey will change to ${findJourneyById(journeyRegistry, replacementJourneyAfterDeletion(journeyRegistry, journeyAdminDialog.journeyId ?? "") ?? "")?.name ?? "another Journey"}.` : ""}`}
            </div>}
            {journeyAdminDialog.mode === "delete" ? (
              <JourneyDeletionList
                preview={journeyDeletionPreview}
                error={journeyDeletionPreviewError}
                nameOf={(id) => findJourneyById(journeyRegistry, id)?.name ?? id}
                emptiesFolder={journeyDeletionEmptiesFolder}
                onEmptiesFolderChange={setJourneyDeletionEmptiesFolder}
                disabled={journeyAdminState === "saving"}
              />
            ) : null}
            {journeyAdminMessage ? <p className="settings-error" role="alert">{journeyAdminMessage}</p> : null}
            <div className="settings-actions">
              <button type="button" onClick={() => setJourneyAdminDialog(null)} disabled={journeyAdminState === "saving" || journeyAppearanceBusy}>Cancel</button>
              <button className={journeyAdminDialog.mode === "delete" ? "danger-button" : ""} type="submit" disabled={journeyAdminState === "saving" || journeyAppearanceBusy || (journeyAdminDialog.mode === "delete" && (!journeyDeletionPreview || Boolean(journeyDeletionRefusal(journeyDeletionPreview, (id) => findJourneyById(journeyRegistry, id)?.name ?? id))))}>{journeyAdminState === "saving" ? (journeyAdminDialog.mode === "delete" ? "Deleting…" : "Verifying…") : journeyAdminDialog.mode === "delete" ? (journeyDeletionPreview ? deleteJourneyButtonLabel(journeyDeletionPreview) : "Delete Journey") : journeyAdminDialog.mode === "edit" ? "Save changes" : journeyAdminDialog.mode === "create" ? "Create Journey" : "Confirm"}</button>
            </div>
          </form>
        </div>
      ) : null}

      {settingsOpen ? (
        <div className="settings-backdrop" role="presentation" onClick={() => setSettingsOpen(false)}>
          <section
            className="settings-window"
            role="dialog"
            aria-modal="true"
            aria-label="Settings"
            onClick={(event) => event.stopPropagation()}
          >
            <header className="settings-header">
              <div>
                <p className="eyebrow">Settings</p>
                <h2>Application settings</h2>
              </div>
              <button className="secondary-button" type="button" onClick={() => setSettingsOpen(false)}>
                Close
              </button>
            </header>

            <SettingsTabList selected={settingsTab} onSelect={setSettingsTab} tabs={settingsTabsFor({ pocket: pocketAvailable })} />

            {settingsTab === "models" ? (
              <div
                className="settings-tab-panel"
                id="settings-panel-models"
                role="tabpanel"
                aria-labelledby="settings-tab-models"
              >
                <ModelProvidersPanel
                  providers={piProviders}
                  state={piProvidersState}
                  login={piLogin?.origin === "settings" ? piLogin : undefined}
                  message={piProvidersMessage}
                  busy={piDisconnecting ?? (piLogin ? piLogin.provider : undefined)}
                  onSignIn={(provider, loginType) => void signInToProvider(provider, loginType, "settings")}
                  onAnswer={answerProviderPrompt}
                  onCancel={() => { if (piLogin) void (piLogin.provider === CLAUDE_CODE ? cancelClaudeLogin(piLogin.session) : cancelPiLogin(piLogin.session)); }}
                  onOpenAgain={(url) => void openSignInPage(url)}
                  onDisconnect={(provider) => void disconnectProvider(provider)}
                  onReload={() => { setPiProvidersMessage(undefined); setPiProvidersState("idle"); }}
                  claude={claudeConnection(runtimeChannel, claudeCodeView, () => void connectClaudeCode(), {
                    signIn: claudeSignIn, onSignIn: () => void signInToClaude(), onSignOut: () => void signOutOfClaude(),
                  })}
                />
                <section className="settings-section provider-card" aria-label="Global agent defaults">
              <h3>Global defaults</h3>
              <label className="provider-field">
                Pi model
                <select value={globalModelDraft} onChange={(event) => {
                  const next = event.target.value;
                  setGlobalModelDraft(next);
                  if (!modelSupportsThinking(piModelCatalog, next) && !["pi-default", "off"].includes(globalThinkingDraft)) setGlobalThinkingDraft("off");
                }}>
                  {modelOptions.map((model) => {
                    const unavailable = Boolean(unavailableModelReason(piModelCatalog, model));
                    return (
                      <option key={modelOptionValue(model)} value={modelOptionValue(model)} disabled={unavailable}>
                        {model.provider} / {model.model}{unavailable ? " — unavailable" : ""}
                      </option>
                    );
                  })}
                </select>
                {modelKeyUnavailableReason(piModelCatalog, globalModelDraft) ? (
                  <p className="provider-note">{modelKeyUnavailableReason(piModelCatalog, globalModelDraft)}</p>
                ) : null}
              </label>
              <label className="provider-field">
                Thinking level
                <select value={globalThinkingDraft} onChange={(event) => setGlobalThinkingDraft(event.target.value as AgentThinkingLevel)}>
                  {thinkingOptions(piModelCatalog, globalModelDraft, globalThinkingDraft).map((level) => <option key={level} value={level}>{level}</option>)}
                </select>
              </label>
              <div className="provider-actions">
                <button type="button" onClick={() => void saveGlobalAgentProfile()} disabled={agentSettingsState === "saving"}>Save global defaults</button>
                <button className="secondary-button" type="button" onClick={() => void restoreDefaultAgentSettings()} disabled={agentSettingsState === "saving"}>Restore Nautilus defaults</button>
              </div>
              <p className="provider-note">{piModelCatalogState === "loading" ? "Inspecting the local Pi model catalog…" : piModelCatalogState === "error" ? "Local Pi catalog unavailable; retained configured models remain selectable." : `${piModelCatalog.length} locally available Pi models.`}</p>
                </section>
                <ModelIntentsPanel
                  intents={modelIntents}
                  catalog={piModelCatalog}
                  modelOptions={modelOptions}
                  defaultModelKey={globalModelDraft}
                  busy={modelIntentsBusy}
                  message={modelIntentsMessage}
                  error={modelIntentsError}
                  onChange={(next) => { void persistModelIntents(next); }}
                  onExport={() => exportModelIntents(modelIntents)}
                  onReadImport={readModelIntentsFile}
                />
                {/* CR433: where the intent is chosen, a choice of form and not an on/off. */}
                <section className="settings-section" aria-label="Choose the intent">
                  <h3>Choose the intent</h3>
                  <label className="provider-field">
                    Choose the intent
                    <select value={intentChoiceForm} onChange={(event) => chooseIntentChoiceForm(parseIntentChoiceForm(event.target.value) ?? "composer")}>
                      {INTENT_CHOICE_FORMS.map((form) => <option key={form.id} value={form.id}>{form.label}</option>)}
                    </select>
                  </label>
                  <p className="provider-note">
                    Below the composer, the intent shown there is the conversation's and every message uses it. When sending, the send
                    button and Enter open the list of intents, and the one chosen runs that message only: the arrows move through the
                    list, Enter sends and Esc closes it without sending. With one intent the message goes straight with it, and a
                    correction to a running turn or a message waiting in a queue never asks.
                  </p>
                </section>
                {agentSettingsMessage ? <p className={agentSettingsState === "error" ? "settings-error" : "provider-note"} role={agentSettingsState === "error" ? "alert" : "status"}>{agentSettingsMessage}</p> : null}
              </div>
            ) : null}

            {settingsTab === "mirror" ? (
              <div
                className="settings-tab-panel"
                id="settings-panel-mirror"
                role="tabpanel"
                aria-labelledby="settings-tab-mirror"
              >
                {/* CR175: where the Mirror lives, moved here from the runtime channel's diagnostic list. */}
                <section className="settings-section runtime-channel-card" aria-label="Mirror home">
                  <h3>Mirror home</h3>
                  {runtimeChannel?.status === "validated" ? (
                    <dl className="runtime-channel-diagnostic">
                      <div><dt>Mirror home</dt><dd>{runtimeChannel.mirrorHome}</dd></div>
                      <div><dt>Database</dt><dd>{runtimeChannel.dbPath}</dd></div>
                    </dl>
                  ) : <p className="provider-note">{runtimeChannel?.message ?? "Inspecting the bound Mirror home…"}</p>}
              {/* CV-010.DS-005 slice 2d-1: the 0.3 line binds a Mirror home made for it, nothing else. */}
              <div className="runtime-binding-form" aria-label="Mirror home binding">
                {homeAdoptionReview}
                {runtimeChannelError && !homeAdoptionReview ? <p className="provider-error">{runtimeChannelError}</p> : null}
                <div className="settings-actions">
                  <button type="button" disabled={runtimeBindingState !== "idle"} onClick={() => void chooseAndBindMirrorHome()}>
                    {runtimeBindingState === "idle" ? "Choose Mirror home…" : "Opening…"}
                  </button>
                  <button className="secondary-button" type="button" disabled={runtimeBindingState !== "idle"} onClick={addAMirror}>Add a Mirror…</button>
                </div>
                <KnownMirrorsList
                  mirrors={knownMirrors}
                  busy={runtimeBindingState !== "idle"}
                  onSwitch={(homePath) => void switchToMirror(homePath)}
                  onForget={(homePath) => void forgetMirror(homePath)}
                  onDelete={(homePath) => setMirrorDeletionTarget(homePath)}
                />
                {mirrorDeletionNote ? <p className="provider-note" role="status">{mirrorDeletionNote}</p> : null}
                {mirrorDeletionTarget ? (
                  <MirrorDeletionDialog
                    homePath={mirrorDeletionTarget}
                    onClose={() => setMirrorDeletionTarget(null)}
                    onDeleted={(name, receipt) => {
                      setMirrorDeletionTarget(null);
                      setMirrorDeletionNote(mirrorDeletionDoneLine(name, receipt));
                      void readKnownMirrors();
                    }}
                  />
                ) : null}
              </div>
                </section>
                <section className="settings-section provider-card" aria-label="Mirror's context · OpenRouter">
                  <OpenRouterKeyPanel
                    variant="settings"
                    status={openRouterKey}
                    message={openRouterMessage}
                    busy={openRouterBusy}
                    onSave={(key) => void changeOpenRouterKey(() => saveOpenRouterKey(key), () => "OpenRouter accepted the key; it is kept on this computer.")}
                    onTest={() => void changeOpenRouterKey(testOpenRouterKey, () => undefined)}
                    onRemove={() => void changeOpenRouterKey(removeOpenRouterKey, () => "The key was removed from this computer.")}
                    onDecline={() => undefined}
                    onReload={() => { setOpenRouterMessage(undefined); setOpenRouterState("idle"); }}
                  />
                  <p className="provider-note" aria-label="What Mirror learned">{describeLearning(mirrorLearning)}</p>
                </section>
                <section className="settings-section provider-card" aria-label="The app's own model · OpenRouter">
                  <AppIntelligencePanel
                    settings={appIntelligence}
                    keyConfigured={openRouterKey?.configured === true}
                    busy={appIntelligenceBusy}
                    message={appIntelligenceMessage}
                    onSave={(enabled, model) => void changeAppIntelligence(enabled, model)}
                  />
                </section>
              </div>
            ) : null}

            {settingsTab === "you" ? (
              <div
                className="settings-tab-panel"
                id="settings-panel-you"
                role="tabpanel"
                aria-labelledby="settings-tab-you"
              >
                {/* CR175: the person first, then how the app looks (Navigator, 2026-11-03). */}
                <UserNameSettings
                  value={userDisplayName}
                  placeholder={displayNameFromMirrorUser(runtimeChannel?.mirrorUser) ?? "Your name"}
                  onChange={setUserDisplayName}
                />
                <UserAvatarSettings
                  avatar={userAvatar}
                  initial={person.initial}
                  busy={userAvatarBusy}
                  message={userAvatarMessage}
                  onChoose={() => void chooseUserAvatar()}
                  onRemove={() => void clearUserAvatar()}
                />
                <NewJourneyLanguageSettings
                  chosen={newJourneyLanguage}
                  system={systemLanguage}
                  onChange={setNewJourneyLanguage}
                />
                <section className="settings-section appearance-card" aria-label="Application appearance">
              <h3>Appearance</h3>
              <div className="layout-choice" role="radiogroup" aria-label="Application layout">
                <h4>Layout</h4>
                <div className="layout-choice-options">
                  {([
                    { id: "classic", label: "Classic", hint: "Journeys as cards, messages in boxes." },
                    { id: "compact", label: "Compact", hint: "Journeys as lines, the answer as running text." },
                  ] as const).map((layout) => (
                    <button
                      className={`layout-choice-option ${applicationLayout === layout.id ? "selected" : ""}`}
                      type="button"
                      role="radio"
                      aria-checked={applicationLayout === layout.id}
                      onClick={() => chooseApplicationLayout(layout.id)}
                      key={layout.id}
                    >
                      <strong>{layout.label}</strong>
                      <small>{layout.hint}</small>
                    </button>
                  ))}
                </div>
              </div>
              <div className="layout-choice" role="radiogroup" aria-label="Conversation width">
                <h4>Conversation width</h4>
                <div className="layout-choice-options">
                  {CONVERSATION_WIDTHS.map((width) => (
                    <button
                      className={`layout-choice-option ${conversationWidth === width.id ? "selected" : ""}`}
                      type="button"
                      role="radio"
                      aria-checked={conversationWidth === width.id}
                      onClick={() => chooseConversationWidth(width.id)}
                      key={width.id}
                    >
                      <strong>{width.label}</strong>
                      <small>{width.hint}</small>
                    </button>
                  ))}
                </div>
              </div>
              <div className="theme-family-list" role="radiogroup" aria-label="Application color theme">
                {applicationThemeGroups.map((group) => (
                  <section className="theme-family" role="group" aria-label={`${group.label} themes`} key={group.family}>
                    <h4>{group.label}</h4>
                    <div className="theme-choice-grid">
                      {group.themes.map((theme) => (
                        <button
                          className={`theme-choice ${applicationTheme === theme.id ? "selected" : ""}`}
                          type="button"
                          role="radio"
                          aria-checked={applicationTheme === theme.id}
                          onClick={() => setApplicationTheme(theme.id)}
                          key={theme.id}
                        >
                          <span className="theme-swatches" aria-hidden="true">
                            {theme.colors.map((color) => <span key={color} style={{ backgroundColor: color }} />)}
                          </span>
                          <span>{theme.label}</span>
                        </button>
                      ))}
                    </div>
                  </section>
                ))}
              </div>
              <button
                className="secondary-button appearance-reset"
                type="button"
                onClick={() => setApplicationTheme("channel")}
                disabled={applicationTheme === "channel"}
                aria-label="Restore default theme"
              >
                Restore default
              </button>
                </section>
              </div>
            ) : null}

            {settingsTab === "voice" ? (
              <div
                className="settings-tab-panel"
                id="settings-panel-voice"
                role="tabpanel"
                aria-labelledby="settings-tab-voice"
              >
                {/*
                  CR151, after the field: the Navigator asked for these settings to sit beside Voice, with the tab
                  renamed "Sound & Voice". Renaming is not adding — the tab keeps its `voice` id, so every panel
                  id, `aria-controls` and the keyboard navigation order are untouched and only the label moves.
                  That is why the earlier objection to creating a tab does not apply to this change.

                  The state carries TEXT, under CR102's rule: a control whose only state signal is a tinted
                  background does not survive a greyscale display or a reduced-motion preference.
                */}
                <section className="settings-section sound-card" aria-label="Turn completion sound">
                  <h3>Turn completion sound</h3>
                  <p className="settings-sound-hint">
                    A short tone when a turn finishes settling. A settlement that fails always sounds different
                    from one that succeeds, and a turn you cancelled yourself stays silent.
                  </p>
                  <button
                    className={`settings-sound-toggle${turnCompletionSound ? " is-on" : ""}`}
                    type="button"
                    onClick={() => setTurnCompletionSound((current) => !current)}
                    aria-pressed={turnCompletionSound}
                    title={turnCompletionSound
                      ? "Turn the completion sound off"
                      : "Turn the completion sound on"}
                  >
                    <span aria-hidden="true">{turnCompletionSound ? "◆" : "◇"}</span>
                    <span>{turnCompletionSound ? "Sound on" : "Sound off"}</span>
                  </button>
                  {/*
                    Selecting an option plays it, because choosing a sound you cannot hear is the same defect that
                    sent the first tone to the field to be corrected. The preview is gated on the switch so that
                    "off means no audio code runs" holds for this trigger too; the choice can still be made
                    silently while the sound is off.

                    `radiogroup` rather than a new idiom, because the theme chooser two panels away already poses
                    this exact question and the Navigator already reads that shape.
                  */}
                  <div className="settings-tone-choices" role="radiogroup" aria-label="Success tone">
                    {TURN_COMPLETION_TONE_IDS.map((toneId) => {
                      const tone = TURN_COMPLETION_SUCCESS_TONES[toneId];
                      const selected = turnCompletionToneId === toneId;
                      return (
                        <button
                          className={`settings-tone-choice ${selected ? "selected" : ""}`}
                          type="button"
                          role="radio"
                          aria-checked={selected}
                          onClick={() => {
                            setTurnCompletionToneId(toneId);
                            previewTurnCompletionTone({
                              toneId,
                              enabled: turnCompletionSound,
                              play: playTurnCompletionTone,
                            });
                          }}
                          key={toneId}
                        >
                          <span className="settings-tone-choice-label">{tone.label}</span>
                          <span className="settings-tone-choice-note">{tone.description}</span>
                        </button>
                      );
                    })}
                  </div>
                  <p className="settings-sound-hint settings-tone-preview-note">
                    {turnCompletionSound
                      ? "Choosing a tone plays it."
                      : "Turn the sound on to hear a tone while choosing."}
                  </p>
                </section>
                <VoiceSettingsPanel
                  status={voiceStatus}
                  installing={voiceInstalling}
                  removing={voiceRemoving}
                  progress={voiceInstallProgress}
                  error={voiceError}
                  sessionActive={voiceSession.kind !== "idle"}
                  catalog={voiceCatalog}
                  catalogLoading={voiceCatalogLoading}
                  modelId={voiceModelId}
                  language={voiceLanguage}
                  inputDeviceId={voiceInputDeviceId}
                  onModelChange={setVoiceModelId}
                  onLanguageChange={setVoiceLanguage}
                  onInputDeviceChange={setVoiceInputDeviceId}
                  onInstall={() => void installVoice()}
                  onRemove={() => void removeVoice()}
                />
              </div>
            ) : null}
            {settingsTab === "chambers" ? (
              <div
                className="settings-tab-panel"
                id="settings-panel-chambers"
                role="tabpanel"
                aria-labelledby="settings-tab-chambers"
              >
                <ChambersSettings value={chambers} onChange={setChambers} />
              </div>
            ) : null}

            {settingsTab === "pocket" ? (
              <div
                className="settings-tab-panel"
                id="settings-panel-pocket"
                role="tabpanel"
                aria-labelledby="settings-tab-pocket"
              >
                <PocketSettings />
              </div>
            ) : null}

            {settingsTab === "updates" ? (
              <div
                className="settings-tab-panel"
                id="settings-panel-updates"
                role="tabpanel"
                aria-labelledby="settings-tab-updates"
              >
                <SelfUpdatePanel runtimeBusy={runtimeBusy} selfUpdates={!developmentChannel && !evaluationChannel} buildName={buildName} reviewedUpdate={reviewedUpdate} installedReleaseReading={whatsNewState?.installed} />
              </div>
            ) : null}

            {settingsTab === "advanced" ? (
              <div
                className="settings-tab-panel"
                id="settings-panel-advanced"
                role="tabpanel"
                aria-labelledby="settings-tab-advanced"
              >
                {/* CR291: advanced readings, each off until asked for, so the app says nothing a person did not ask to hear. */}
                <section className="settings-section advanced-card" aria-label="Advanced">
                  <h3>Advanced</h3>
                  <label className="provider-check">
                    <input type="checkbox" checked={promptCacheNotices} onChange={(event) => choosePromptCacheNotices(event.target.checked)} />
                    Prompt cache notices
                  </label>
                  <p className="provider-note">
                    Above the composer of a long conversation: when the next message is likely to re-read all of it, because the model's
                    prompt cache lasts about five minutes after its last answer, with the option to compact before a pause; and after a
                    turn, what the model's usage says it did. Off by default; it never compacts by itself.
                  </p>
                  <label className="provider-field">
                    Usage limits
                    <select value={usageLimitsDisplay} onChange={(event) => chooseUsageLimitsDisplay(parseUsageLimitsDisplay(event.target.value))}>
                      {USAGE_LIMITS_DISPLAYS.map((display) => <option key={display.id} value={display.id}>{display.label}</option>)}
                    </select>
                  </label>
                  <p className="provider-note">
                    How much of the selected model's subscription is used, and when it resets, as its provider's last answer said.
                    Shown for Claude and ChatGPT sign-ins; a model whose provider says nothing of usage shows nothing. None by default.
                  </p>
                  {agentSettingsState === "error" && agentSettingsMessage ? <p className="settings-error" role="alert">{agentSettingsMessage}</p> : null}
                </section>
              </div>
            ) : null}

            {settingsTab === "diagnostics" ? (
              <div
                className="settings-tab-panel"
                id="settings-panel-diagnostics"
                role="tabpanel"
                aria-labelledby="settings-tab-diagnostics"
              >
                <section className="settings-section runtime-channel-card" aria-label="Runtime channel">
              <h3>Runtime channel {developmentChannel ? <span className="development-badge">{DEVELOPMENT_BADGE_LABEL}</span> : evaluationChannel ? <span className="evaluation-badge">{EVALUATION_BADGE_LABEL}</span> : null}</h3>
              {runtimeChannel ? (
                <dl className="runtime-channel-diagnostic">
                  <div><dt>Channel</dt><dd>{runtimeChannel.channel}</dd></div>
                  <div><dt>Bundle</dt><dd>{runtimeChannel.bundleIdentifier}</dd></div>
                  <div><dt>App data</dt><dd>{runtimeChannel.appDataRoot}</dd></div>
                  <div><dt>Status</dt><dd>{runtimeChannel.status}</dd></div>
                  {runtimeChannel.message ? <div><dt>Correction</dt><dd>{runtimeChannel.message}</dd></div> : null}
                </dl>
              ) : <p className="provider-note">{runtimeChannelError ?? "Inspecting the native runtime channel…"}</p>}
            </section>

            <section className="settings-section provider-card" aria-label="Current session invocation controls">
              <h3>Current session controls</h3>
              <p className="provider-note"><strong>Effective model:</strong> {describeEffectiveAgentProfile(effectiveAgentProfile)}</p>
              <label className="provider-field">Command<input value={providerCommand} onChange={(event) => setProviderCommand(event.target.value)} disabled={providerSafeTestMode} /></label>
              <label className="provider-field">Arguments<input value={providerArgsText} onChange={(event) => setProviderArgsText(event.target.value)} disabled={providerSafeTestMode} /></label>
              {profileOwnedArgumentFlags(providerArgsText).length > 0 ? (
                <p className="provider-note">{profileOwnedArgumentFlags(providerArgsText).join(", ")} typed here will be replaced at send time by the effective model above.</p>
              ) : null}
              <label className="provider-check"><input type="checkbox" checked={providerUseStdin} onChange={(event) => setProviderUseStdin(event.target.checked)} disabled={providerSafeTestMode} />Send prompt through stdin</label>
              <label className="provider-check"><input type="checkbox" checked={providerSafeTestMode} onChange={(event) => setProviderSafeTestMode(event.target.checked)} />Safe test mode (cat)</label>
              {providerErrors.length > 0 ? <p className="provider-error">{providerErrors.join(" ")}</p> : null}
              <div className="provider-actions">
                <button type="button" onClick={applyProviderConfiguration} disabled={runtimeBusy}>Apply for this session</button>
                <button className="secondary-button" type="button" onClick={resetProviderConfiguration} disabled={runtimeBusy}>Reset session controls</button>
              </div>
              <p className="provider-note">Command, arguments, stdin and test mode are never persisted. Provider, model and thinking are owned by the agent profile in Models and applied at send time; use this field for other invocation arguments.</p>
                </section>
              </div>
            ) : null}
          </section>
        </div>
      ) : null}

      {journeyAgentProfileOpen ? (
        <div className="settings-backdrop" role="presentation" onClick={() => agentSettingsState !== "saving" && setJourneyAgentProfileOpen(false)}>
          <section
            className="settings-window journey-agent-profile-dialog"
            role="dialog"
            aria-modal="true"
            aria-label="Choose agent profile"
            onClick={(event) => event.stopPropagation()}
          >
            <header className="settings-header">
              <div>
                <p className="eyebrow">{selectedJourneyItem.name}</p>
                <h2>Choose model and thinking</h2>
                <p className="settings-intro">Save it for this conversation alone, or for every conversation in this Journey that has not chosen its own.</p>
              </div>
              <button className="secondary-button" type="button" onClick={() => setJourneyAgentProfileOpen(false)} disabled={agentSettingsState === "saving"}>Close</button>
            </header>
            <section className="settings-section provider-card">
              <label className="provider-field">
                Provider and model
                <select value={journeyModelDraft} onChange={(event) => {
                  const next = event.target.value;
                  setJourneyModelDraft(next);
                  const resolvedModel = next === "inherit" ? modelOptionValue(agentSettings.globalProfile.model) : next;
                  if (!modelSupportsThinking(piModelCatalog, resolvedModel) && journeyThinkingDraft !== "inherit" && !["pi-default", "off"].includes(journeyThinkingDraft)) setJourneyThinkingDraft("off");
                }}>
                  {/* CR154: with three grains, "inherit" lands on the Journey for a conversation and
                      on the global for a Journey, so naming one of them here would be a label that
                      can lie. Both are named in the note below instead. */}
                  <option value="inherit">Inherit · do not set here</option>
                  {modelOptions.map((model) => {
                    const unavailable = Boolean(unavailableModelReason(piModelCatalog, model));
                    return (
                      <option key={modelOptionValue(model)} value={modelOptionValue(model)} disabled={unavailable}>
                        {model.provider} / {model.model}{unavailable ? " — unavailable" : ""}
                      </option>
                    );
                  })}
                </select>
                {modelKeyUnavailableReason(
                  piModelCatalog,
                  journeyModelDraft === "inherit" ? modelOptionValue(agentSettings.globalProfile.model) : journeyModelDraft,
                ) ? (
                  <p className="provider-note">{modelKeyUnavailableReason(
                    piModelCatalog,
                    journeyModelDraft === "inherit" ? modelOptionValue(agentSettings.globalProfile.model) : journeyModelDraft,
                  )}</p>
                ) : null}
              </label>
              <label className="provider-field">
                Thinking level
                <select value={journeyThinkingDraft} onChange={(event) => setJourneyThinkingDraft(event.target.value as AgentThinkingLevel | "inherit")}>
                  <option value="inherit">Inherit · do not set here</option>
                  {thinkingOptions(
                    piModelCatalog,
                    journeyModelDraft === "inherit" ? modelOptionValue(agentSettings.globalProfile.model) : journeyModelDraft,
                    journeyThinkingDraft === "inherit" ? undefined : journeyThinkingDraft,
                  ).map((level) => <option key={level} value={level}>{level}</option>)}
                </select>
              </label>
              <p className="provider-note">
                Journey default · {journeyDefaultAgentProfile.model.provider}/{journeyDefaultAgentProfile.model.model} · {journeyDefaultAgentProfile.thinkingLevel}
                {" · "}Global default · {agentSettings.globalProfile.model.provider}/{agentSettings.globalProfile.model.model} · {agentSettings.globalProfile.thinkingLevel}
              </p>
              <p className="provider-note">Changes affect only the next explicit invocation. The current conversation and generation remain unchanged.</p>
              {agentSettingsMessage ? <p className={agentSettingsState === "error" ? "settings-error" : "provider-note"} role={agentSettingsState === "error" ? "alert" : "status"}>{agentSettingsMessage}</p> : null}
              <div className="provider-actions journey-agent-profile-actions">
                <button type="button" onClick={() => void saveSelectedConversationAgentOverride()} disabled={agentSettingsState === "saving"}>Use model for this conversation</button>
                <button className="secondary-button" type="button" onClick={() => void saveSelectedJourneyAgentOverride()} disabled={agentSettingsState === "saving"}>Use model for this Journey</button>
                <button className="secondary-button" type="button" onClick={() => void resetSelectedJourneyAgentOverride()} disabled={agentSettingsState === "saving"}>Use global defaults</button>
                <button className="secondary-button" type="button" onClick={() => setJourneyAgentProfileOpen(false)} disabled={agentSettingsState === "saving"}>Cancel</button>
              </div>
              <p className="provider-note">{piModelCatalogState === "loading" ? "Inspecting the local Pi model catalog…" : piModelCatalogState === "error" ? "Local Pi catalog unavailable; retained configured models remain selectable." : `${piModelCatalog.length} locally available Pi models.`}</p>
            </section>
          </section>
        </div>
      ) : null}
    </main>
    </PersonaImagesContext.Provider>
    </PersonaOpenableContext.Provider>
    </PersonaOpenerContext.Provider>
  );
}

function lastItem<T>(items: readonly T[]): T | undefined {
  return items[items.length - 1];
}

function formatDateTime(value: string): string {
  return new Intl.DateTimeFormat(undefined, {
    dateStyle: "medium",
    timeStyle: "short",
  }).format(new Date(value));
}
