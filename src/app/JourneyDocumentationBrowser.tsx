import {
  useEffect,
  useRef,
  useState,
  type CSSProperties,
  type KeyboardEvent as ReactKeyboardEvent,
  type MouseEvent as ReactMouseEvent,
  type ReactNode,
} from "react";
import {
  documentationAncestorPaths,
  documentationLocation,
  documentationRootNode,
  findDocumentationNode,
  loadedDocumentationPaths,
  replaceDocumentationNodeChildren,
  resolveDocumentationPlace,
  toggleExpandedDocumentationPath,
  type DocumentationContentViewState,
  type DocumentationNode,
  type DocumentationTreeViewState,
} from "../domain/journeyDocumentation";
import { briefingBodyOf, type BriefingReadStatus } from "../domain/journeyBriefing";
import { briefingCheckLines, checkBriefing } from "../domain/journeyBriefingCheck";
import type { JourneyLanguage } from "../domain/journeyLanguages";
import {
  BRIEFING_PLACE,
  canGoBackInField,
  canGoForwardInField,
  currentFieldPlace,
  fieldHistoryBack,
  fieldHistoryForward,
  startFieldHistory,
  visitFieldPlace,
  type FieldHistory,
} from "../domain/fieldHistory";
import {
  listJourneyDocumentation,
  openJourneyFolder,
  readJourneyDocument,
  revealJourneyArtifact,
} from "./journeyDocumentationStorage";
import { openJourneyDocument } from "./chatLocalReferenceNavigation";
import { AgenticFieldDivider } from "./AgenticFieldDivider";
import { loadFieldTreeShare, saveFieldTreeShare } from "./agenticFieldDividerStorage";
import { DEFAULT_FIELD_TREE_SHARE } from "../domain/fieldDivider";
import { ArtifactTypeIcon, artifactIconKind } from "./ArtifactTypeIcon";
import { ArtifactContextMenu } from "./ArtifactContextMenu";
import { ArtifactMarkdown } from "./ArtifactMarkdown";
import { copyPathRefusalFor, parentFolderPath } from "../domain/fieldFileActions";
import { copyArtifactPath } from "./artifactPathCopy";
import { foldersToReadForFieldView, type RememberedFieldView } from "../domain/journeyViewMemory";

type JourneyDocumentationBrowserProps = {
  journeyId: string;
  journeyName: string;
  requestedRelativePath?: string;
  requestId?: number;
  expandPreviewOnReveal?: boolean;
  onNavigationRequestSettled?: (requestId: number) => void;
  /** CR263: the Journey's content whole, as Mirror keeps it; the panel decides what of it to show. */
  journeyBriefing?: string;
  briefingStatus?: BriefingReadStatus;
  briefingError?: string;
  /** CV-017.DS-003.TS-3: the language the app keeps for this Journey, which the briefing check compares with. */
  journeyLanguage?: JourneyLanguage;
  /** CV-017.DS-004.US-3: one line saying the Journey's level, for a Journey the app set up. */
  briefingLevelLine?: string;
  /** CR375: sets the Journey up again from its briefing; `refusal` says why not now, when it cannot. */
  setUpAgain?: BriefingSetUpAgain;
  /** The Journey's registered folder and the person's home folder, for the path bar only. */
  workspaceRoot?: string;
  homeDirectory?: string;
  /** The runtime channel the remembered tree width is kept under. */
  storageChannel?: string;
  /** Reads the Journey's content from Mirror again. */
  onReloadBriefing?: () => void;
  /** CR321: takes a file of the tree to the Composer; the field only says which file; the App does the rest. */
  onTakeToComposer?: (relativePath: string) => void;
  /** CR321: why the Composer cannot take a file now, when it cannot. */
  composerRefusal?: string;
  /** CR320: where the person left this Journey's field, put back when its tree is first read. */
  rememberedView?: RememberedFieldView;
  /** CR320: tells the app where the field is, so that it can be put back after the person has been away. */
  onViewChange?: (journeyId: string, view: RememberedFieldView) => void;
};

export type ArtifactNavigationIntent = {
  relativePath: string;
  expandPreview: boolean;
};

export type ArtifactNavigationResolution =
  | {
      kind: "resolved";
      node: DocumentationNode;
      ancestorPaths: string[];
      shouldExpandPreview: boolean;
    }
  | { kind: "rejected"; shouldExpandPreview: false };

export function resolveArtifactNavigationIntent(
  items: DocumentationNode[],
  intent: ArtifactNavigationIntent,
): ArtifactNavigationResolution {
  const match = findDocumentationNode(items, intent.relativePath);
  if (!match || match.node.kind !== "file") {
    return { kind: "rejected", shouldExpandPreview: false };
  }
  return {
    kind: "resolved",
    node: match.node,
    ancestorPaths: match.ancestorPaths,
    shouldExpandPreview: intent.expandPreview,
  };
}

type JourneyDocumentationSurfaceProps = {
  /** CV-017.DS-002.US-1: the Journey whose briefing the check compares with the app's text. */
  journeyId?: string;
  tree: DocumentationTreeViewState;
  /** The briefing, the ground of the field, opens in the viewer in place of a selected artifact. */
  briefingSelected?: boolean;
  onSelectBriefing?: () => void;
  journeyBriefing?: string;
  briefingStatus?: BriefingReadStatus;
  briefingError?: string;
  /** CV-017.DS-003.TS-3: the language the app keeps for this Journey, which the briefing check compares with. */
  journeyLanguage?: JourneyLanguage;
  /** CV-017.DS-004.US-3: one line saying the Journey's level, for a Journey the app set up. */
  briefingLevelLine?: string;
  setUpAgain?: BriefingSetUpAgain;
  expandedPaths: ReadonlySet<string>;
  selectedNode?: DocumentationNode;
  content: DocumentationContentViewState;
  onToggle: (path: string) => void;
  onSelect: (node: DocumentationNode) => void;
  onOpen?: (node: DocumentationNode) => void;
  onOpenFolder?: (node: DocumentationNode) => void;
  /** CR321: opens the folder a shown file lives in. */
  onOpenContainingFolder?: (node: DocumentationNode) => void;
  onOpenContextMenu?: (
    node: DocumentationNode,
    x: number,
    y: number,
    returnFocusTo: HTMLElement,
  ) => void;
  routingError?: string;
  openError?: string;
  artifactActionError?: string;
  treeActionError?: string;
  treeReloading?: boolean;
  loadingPaths?: ReadonlySet<string>;
  onReload?: () => void;
  previewExpanded?: boolean;
  onPreviewExpandedChange?: (expanded: boolean) => void;
  canGoBack?: boolean;
  canGoForward?: boolean;
  onBack?: () => void;
  onForward?: () => void;
  workspaceRoot?: string;
  homeDirectory?: string;
  treeShare?: number;
  onTreeShareChange?: (share: number) => void;
};

type ArtifactMenuState = {
  node: DocumentationNode;
  x: number;
  y: number;
  returnFocusTo: HTMLElement;
};

const unavailableReasons: Record<string, string> = {
  unsupported_type: "Unsupported document type: this file is neither text nor an image the viewer draws.",
  oversized: "This file is larger than the viewer shows: 1 MiB for text, 20 MiB for an image.",
  invalid_utf8: "This document is not valid UTF-8 text.",
};

export function JourneyDocumentationBrowser({
  journeyId,
  journeyName,
  requestedRelativePath,
  requestId,
  expandPreviewOnReveal = false,
  onNavigationRequestSettled = () => undefined,
  journeyBriefing,
  briefingStatus,
  briefingError,
  journeyLanguage,
  briefingLevelLine,
  setUpAgain,
  workspaceRoot,
  homeDirectory,
  storageChannel = "checking",
  onReloadBriefing = () => undefined,
  rememberedView,
  onViewChange = () => undefined,
  onTakeToComposer = () => undefined,
  composerRefusal,
}: JourneyDocumentationBrowserProps) {
  const [tree, setTree] = useState<DocumentationTreeViewState>({ status: "loading" });
  // CR156 iteration 3: the briefing is the ground of the field, so the surface opens on it.
  const [briefingSelected, setBriefingSelected] = useState(true);
  const [expandedPaths, setExpandedPaths] = useState<Set<string>>(new Set());
  const [selectedNode, setSelectedNode] = useState<DocumentationNode>();
  const [content, setContent] = useState<DocumentationContentViewState>({ status: "idle" });
  const [routingError, setRoutingError] = useState<string>();
  const [openError, setOpenError] = useState<string>();
  const [artifactActionError, setArtifactActionError] = useState<string>();
  const [treeActionError, setTreeActionError] = useState<string>();
  const [treeReloading, setTreeReloading] = useState(false);
  const [loadingPaths, setLoadingPaths] = useState<Set<string>>(new Set());
  const [artifactMenu, setArtifactMenu] = useState<ArtifactMenuState>();
  const [previewExpanded, setPreviewExpanded] = useState(false);
  const [history, setHistory] = useState<FieldHistory>(startFieldHistory);
  const [treeShare, setTreeShare] = useState(() => loadFieldTreeShare(storageChannel));

  // The runtime channel arrives after the first render, so the remembered split is read again then.
  useEffect(() => setTreeShare(loadFieldTreeShare(storageChannel)), [storageChannel]);
  const treeRequestRef = useRef(0);
  const folderRequestSequenceRef = useRef(0);
  const folderRequestsRef = useRef<Map<string, number>>(new Map());
  const contentRequestRef = useRef(0);
  const artifactActionRequestRef = useRef(0);
  // CR320: the Journey the state above belongs to. It is unset while the tree is read again, so the
  // starting values of a Journey just opened are never taken for where the person was.
  const viewOwnerRef = useRef<string | undefined>(undefined);

  async function loadTree(preserveView: boolean) {
    const request = ++treeRequestRef.current;
    folderRequestsRef.current.clear();
    contentRequestRef.current += 1;
    artifactActionRequestRef.current += 1;
    setLoadingPaths(new Set());
    setTreeActionError(undefined);
    if (preserveView) {
      setTreeReloading(true);
    } else {
      viewOwnerRef.current = undefined;
      setPreviewExpanded(rememberedView?.previewExpanded ?? false);
      setExpandedPaths(new Set());
      setSelectedNode(undefined);
      setBriefingSelected(true);
      setHistory(startFieldHistory());
      setContent({ status: "idle" });
      setRoutingError(undefined);
      setOpenError(undefined);
      setArtifactActionError(undefined);
      setArtifactMenu(undefined);
      setTree({ status: "loading" });
    }

    try {
      const root = await listJourneyDocumentation(journeyId);
      if (treeRequestRef.current !== request) return;
      let items = root.items;
      if (preserveView) {
        // The shown place's folders are read again with the expanded ones: a file opened from a
        // folder's listing is under a folder the tree does not expand.
        const shownAncestors = selectedNode ? documentationAncestorPaths(selectedNode.relativePath) : [];
        const paths = [...new Set([...expandedPaths, ...shownAncestors])]
          .sort((left, right) => left.split("/").length - right.split("/").length);
        for (const path of paths) {
          if (treeRequestRef.current !== request) return;
          const match = findDocumentationNode(items, path);
          if (!match || match.node.kind !== "folder") continue;
          const children = await listJourneyDocumentation(journeyId, path);
          if (treeRequestRef.current !== request) return;
          items = replaceDocumentationNodeChildren(items, path, children.items);
        }
      }
      if (!preserveView && rememberedView) {
        for (const path of foldersToReadForFieldView(rememberedView)) {
          if (treeRequestRef.current !== request) return;
          const match = findDocumentationNode(items, path);
          if (!match || match.node.kind !== "folder") continue;
          const children = await listJourneyDocumentation(journeyId, path);
          if (treeRequestRef.current !== request) return;
          items = replaceDocumentationNodeChildren(items, path, children.items);
        }
      }
      const nextTree = { ...root, items };
      setTree(nextTree);
      const availablePaths = loadedDocumentationPaths(items);
      if (!preserveView && rememberedView) {
        setExpandedPaths(new Set(rememberedView.expandedPaths.filter((path) => availablePaths.has(path))));
        if (rememberedView.place.kind === "node") {
          const remembered = rememberedView.place.relativePath === ""
            ? documentationRootNode(root.rootLabel, items)
            : findDocumentationNode(items, rememberedView.place.relativePath)?.node;
          if (remembered) {
            setHistory((current) => visitFieldPlace(current, { kind: "node", relativePath: remembered.relativePath }));
            showNode(remembered);
          } else {
            setTreeActionError("That place is no longer in the Journey workspace.");
          }
        }
      } else {
        setExpandedPaths((current) => new Set([...current].filter((path) => availablePaths.has(path))));
      }
      if (!preserveView) viewOwnerRef.current = journeyId;
      if (preserveView && selectedNode) {
        const refreshed = selectedNode.relativePath === ""
          ? documentationRootNode(root.rootLabel, items)
          : findDocumentationNode(items, selectedNode.relativePath)?.node;
        if (refreshed) showNode(refreshed);
        else {
          setSelectedNode(undefined);
          setContent({ status: "idle" });
          setTreeActionError("The previously selected artifact is no longer present.");
        }
      }
    } catch {
      if (treeRequestRef.current !== request) return;
      if (preserveView) {
        setTreeActionError("The Journey workspace could not be reloaded. The last successful tree is still shown.");
      } else {
        setTree({ status: "error", message: `${journeyName}'s bounded workspace read could not be completed.` });
      }
    } finally {
      if (treeRequestRef.current === request) setTreeReloading(false);
    }
  }

  useEffect(() => {
    void loadTree(false);
  }, [journeyId, journeyName]);

  // CR320: the field's place goes to the app each time it changes, once the tree is the Journey's own.
  useEffect(() => {
    if (tree.status !== "ready" || viewOwnerRef.current !== journeyId) return;
    if (briefingSelected) onViewChange(journeyId, { expandedPaths: [...expandedPaths], place: BRIEFING_PLACE, previewExpanded });
    else if (selectedNode) {
      onViewChange(journeyId, {
        expandedPaths: [...expandedPaths],
        place: { kind: "node", relativePath: selectedNode.relativePath },
        previewExpanded,
      });
    }
  }, [expandedPaths, selectedNode, briefingSelected, previewExpanded]);

  // CR260 iteration 5: one reload for both panels. The tree is read again and the place shown with
  // it; the briefing is not a workspace file, so Mirror is asked for it again (CR263).
  function reloadField() {
    if (briefingSelected) onReloadBriefing();
    void loadTree(true);
  }

  function selectBriefing() {
    setHistory((current) => visitFieldPlace(current, BRIEFING_PLACE));
    showBriefing();
  }

  function selectNode(node: DocumentationNode) {
    setHistory((current) => visitFieldPlace(current, { kind: "node", relativePath: node.relativePath }));
    showNode(node);
  }

  // CR260 iteration 2: back and forward replay a place without recording it again. The place is a
  // path, resolved against the tree as it is now; one that left the workspace says so.
  function goTo(next: FieldHistory) {
    if (next === history) return;
    setHistory(next);
    const place = currentFieldPlace(next);
    if (place.kind === "briefing") {
      showBriefing();
      return;
    }
    if (tree.status !== "ready") return;
    const reveal = (match: { node: DocumentationNode; ancestorPaths: string[] }) => {
      setTreeActionError(undefined);
      setExpandedPaths((current) => new Set([...current, ...match.ancestorPaths]));
      showNode(match.node);
    };
    const known = place.relativePath === ""
      ? { node: documentationRootNode(tree.rootLabel, tree.items), ancestorPaths: [] }
      : findDocumentationNode(tree.items, place.relativePath);
    if (known) {
      reveal(known);
      return;
    }
    // A file opened from a folder's listing is under a folder the tree never loaded. Read the
    // folders on the way before saying the place is gone.
    const request = ++contentRequestRef.current;
    const treeRequest = treeRequestRef.current;
    const relativePath = place.relativePath;
    setSelectedNode(undefined);
    setBriefingSelected(false);
    setContent({ status: "loading", relativePath });
    void resolveDocumentationPlace(tree.items, relativePath, async (path) => (await listJourneyDocumentation(journeyId, path)).items)
      .then((resolved) => {
        if (contentRequestRef.current !== request || treeRequestRef.current !== treeRequest) return;
        setTree((current) => current.status === "ready" ? { ...current, items: resolved.items } : current);
        if (resolved.match) {
          reveal(resolved.match);
          return;
        }
        setContent({ status: "idle" });
        setTreeActionError("That place is no longer in the Journey workspace.");
      })
      .catch(() => {
        if (contentRequestRef.current !== request || treeRequestRef.current !== treeRequest) return;
        setContent({ status: "error", relativePath, message: "This place could not be read within the bounded workspace." });
      });
  }

  function showBriefing() {
    // Showing the briefing supersedes a place still being read.
    contentRequestRef.current += 1;
    setSelectedNode(undefined);
    setBriefingSelected(true);
    setContent({ status: "idle" });
    setRoutingError(undefined);
    setOpenError(undefined);
  }

  function showNode(node: DocumentationNode) {
    setSelectedNode(node);
    setBriefingSelected(false);
    setRoutingError(undefined);
    setOpenError(undefined);
    const request = ++contentRequestRef.current;
    if (node.kind === "folder") {
      // A folder opens as a listing of its contents. Its children are already sorted by
      // normalization; load them first when the tree has not expanded this folder yet.
      if (node.childrenLoaded !== false) {
        setContent({ status: "folder", relativePath: node.relativePath, entries: node.children, sizeBytes: node.sizeBytes, modifiedAt: node.modifiedAt });
        return;
      }
      setContent({ status: "loading", relativePath: node.relativePath });
      void listJourneyDocumentation(journeyId, node.relativePath)
        .then((children) => {
          if (contentRequestRef.current === request) {
            setContent({ status: "folder", relativePath: node.relativePath, entries: children.items, sizeBytes: node.sizeBytes, modifiedAt: node.modifiedAt });
          }
        })
        .catch(() => {
          if (contentRequestRef.current === request) {
            setContent({ status: "error", relativePath: node.relativePath, message: "This folder could not be read within the bounded workspace." });
          }
        });
      return;
    }
    // CR322: every file is read, because what it is is decided by looking at it, not by its extension.
    setContent({ status: "loading", relativePath: node.relativePath });
    void readJourneyDocument(journeyId, node.relativePath)
      .then((nextContent) => {
        if (contentRequestRef.current === request) setContent(nextContent);
      })
      .catch(() => {
        if (contentRequestRef.current === request) {
          setContent({
            status: "error",
            relativePath: node.relativePath,
            message: "This document could not be read within the bounded workspace.",
          });
        }
      });
  }

  async function toggleFolder(node: DocumentationNode) {
    if (expandedPaths.has(node.relativePath)) {
      setExpandedPaths((current) => toggleExpandedDocumentationPath(current, node.relativePath));
      return;
    }
    setExpandedPaths((current) => new Set(current).add(node.relativePath));
    if (node.childrenLoaded !== false) return;

    const request = ++folderRequestSequenceRef.current;
    const treeRequest = treeRequestRef.current;
    folderRequestsRef.current.set(node.relativePath, request);
    setLoadingPaths((current) => new Set(current).add(node.relativePath));
    setTreeActionError(undefined);
    try {
      const children = await listJourneyDocumentation(journeyId, node.relativePath);
      if (treeRequestRef.current !== treeRequest || folderRequestsRef.current.get(node.relativePath) !== request) return;
      setTree((current) => current.status === "ready"
        ? { ...current, items: replaceDocumentationNodeChildren(current.items, node.relativePath, children.items) }
        : current);
    } catch {
      if (treeRequestRef.current === treeRequest && folderRequestsRef.current.get(node.relativePath) === request) {
        setTreeActionError(`Could not load ${node.relativePath}. Already loaded artifacts remain available.`);
      }
    } finally {
      if (folderRequestsRef.current.get(node.relativePath) === request) {
        folderRequestsRef.current.delete(node.relativePath);
        setLoadingPaths((current) => {
          const next = new Set(current);
          next.delete(node.relativePath);
          return next;
        });
      }
    }
  }

  useEffect(() => {
    if (!requestedRelativePath || requestId === undefined || tree.status !== "ready") return;
    const treeRequest = treeRequestRef.current;
    let cancelled = false;
    void (async () => {
      let items = tree.items;
      const components = requestedRelativePath.split("/");
      const ancestorPaths = components.slice(0, -1).map((_, index) => components.slice(0, index + 1).join("/"));
      try {
        for (const path of ancestorPaths) {
          const match = findDocumentationNode(items, path);
          if (!match || match.node.kind !== "folder") break;
          if (match.node.childrenLoaded === false) {
            const children = await listJourneyDocumentation(journeyId, path);
            if (cancelled || treeRequestRef.current !== treeRequest) return;
            items = replaceDocumentationNodeChildren(items, path, children.items);
          }
        }
        if (cancelled || treeRequestRef.current !== treeRequest) return;
        setTree((current) => current.status === "ready" ? { ...current, items } : current);
        const resolution = resolveArtifactNavigationIntent(items, {
          relativePath: requestedRelativePath,
          expandPreview: expandPreviewOnReveal,
        });
        if (resolution.kind === "rejected") {
          setRoutingError("The linked Journey document is not visible in the bounded Artifacts workspace.");
        } else {
          setExpandedPaths((current) => new Set([...current, ...resolution.ancestorPaths]));
          if (resolution.shouldExpandPreview) setPreviewExpanded(true);
          selectNode(resolution.node);
        }
      } catch {
        if (!cancelled) setRoutingError("The linked Journey document could not be loaded within the bounded Artifacts workspace.");
      } finally {
        if (!cancelled) onNavigationRequestSettled(requestId);
      }
    })();
    return () => { cancelled = true; };
  }, [requestedRelativePath, requestId, tree.status, expandPreviewOnReveal]);

  function openArtifactContextMenu(
    node: DocumentationNode,
    x: number,
    y: number,
    returnFocusTo: HTMLElement,
  ) {
    setArtifactActionError(undefined);
    setArtifactMenu({ node, x, y, returnFocusTo });
  }

  async function revealArtifact(node: DocumentationNode) {
    const request = ++artifactActionRequestRef.current;
    setArtifactMenu(undefined);
    setArtifactActionError(undefined);
    try {
      await revealJourneyArtifact(journeyId, node.relativePath);
    } catch (error) {
      if (artifactActionRequestRef.current === request) {
        setArtifactActionError(error instanceof Error ? error.message : String(error));
      }
    }
  }

  async function openSelectedNode(node: DocumentationNode) {
    if (node.kind !== "file") return;
    setOpenError(undefined);
    try {
      await openJourneyDocument(journeyId, node.relativePath);
    } catch (error) {
      setOpenError(error instanceof Error ? error.message : String(error));
    }
  }

  async function openSelectedFolder(node: DocumentationNode) {
    if (node.kind !== "folder") return;
    setOpenError(undefined);
    try {
      await openJourneyFolder(journeyId, node.relativePath);
    } catch (error) {
      setOpenError(error instanceof Error ? error.message : String(error));
    }
  }

  // CR323: the item's whole path, for the person who wants to point the agent at it. A success is
  // silent, as in a file manager; a clipboard that refuses is said.
  async function copyFullPath(node: DocumentationNode) {
    setArtifactMenu(undefined);
    setArtifactActionError(undefined);
    const result = await copyArtifactPath(documentationLocation(workspaceRoot, node.relativePath, homeDirectory).full);
    if (result === "failed") setArtifactActionError("The path could not be copied.");
  }

  // CR321: the folder a file lives in, which the viewer's own folder button cannot name.
  async function openContainingFolder(node: DocumentationNode) {
    setOpenError(undefined);
    try {
      await openJourneyFolder(journeyId, parentFolderPath(node.relativePath));
    } catch (error) {
      setOpenError(error instanceof Error ? error.message : String(error));
    }
  }

  return (
    <>
      <JourneyDocumentationSurface
        journeyId={journeyId}
        tree={tree}
        briefingSelected={briefingSelected}
        onSelectBriefing={selectBriefing}
        journeyBriefing={journeyBriefing}
        briefingStatus={briefingStatus}
        briefingError={briefingError}
        journeyLanguage={journeyLanguage}
        briefingLevelLine={briefingLevelLine}
        setUpAgain={setUpAgain}
        expandedPaths={expandedPaths}
        selectedNode={selectedNode}
        content={content}
        onToggle={(path) => {
          if (tree.status !== "ready") return;
          const node = findDocumentationNode(tree.items, path)?.node;
          if (node?.kind === "folder") void toggleFolder(node);
        }}
        onSelect={selectNode}
        onOpen={(node) => void openSelectedNode(node)}
        onOpenFolder={(node) => void openSelectedFolder(node)}
        onOpenContainingFolder={(node) => void openContainingFolder(node)}
        onOpenContextMenu={openArtifactContextMenu}
        routingError={routingError}
        openError={openError}
        artifactActionError={artifactActionError}
        treeActionError={treeActionError}
        treeReloading={treeReloading}
        loadingPaths={loadingPaths}
        onReload={reloadField}
        previewExpanded={previewExpanded}
        onPreviewExpandedChange={setPreviewExpanded}
        canGoBack={canGoBackInField(history)}
        canGoForward={canGoForwardInField(history)}
        onBack={() => goTo(fieldHistoryBack(history))}
        onForward={() => goTo(fieldHistoryForward(history))}
        workspaceRoot={workspaceRoot}
        homeDirectory={homeDirectory}
        treeShare={treeShare}
        onTreeShareChange={(share) => {
          setTreeShare(share);
          saveFieldTreeShare(storageChannel, share);
        }}
      />
      {artifactMenu ? (
        <ArtifactContextMenu
          node={artifactMenu.node}
          x={artifactMenu.x}
          y={artifactMenu.y}
          returnFocusTo={artifactMenu.returnFocusTo}
          composerRefusal={composerRefusal}
          pathRefusal={copyPathRefusalFor(documentationLocation(workspaceRoot, artifactMenu.node.relativePath, homeDirectory).full)}
          onCopyPath={(node) => void copyFullPath(node)}
          onOpen={(node) => void (node.kind === "folder" ? openSelectedFolder(node) : openSelectedNode(node))}
          onTakeToComposer={(node) => onTakeToComposer(node.relativePath)}
          onReveal={(node) => void revealArtifact(node)}
          onDismiss={() => setArtifactMenu(undefined)}
        />
      ) : null}
    </>
  );
}

export function JourneyDocumentationSurface({
  journeyId,
  tree,
  briefingSelected = false,
  onSelectBriefing = () => undefined,
  journeyBriefing,
  briefingStatus = "ready",
  briefingError,
  journeyLanguage,
  briefingLevelLine,
  setUpAgain,
  expandedPaths,
  selectedNode,
  content,
  onToggle,
  onSelect,
  onOpen = () => undefined,
  onOpenFolder = () => undefined,
  onOpenContainingFolder = () => undefined,
  onOpenContextMenu = () => undefined,
  routingError,
  openError,
  artifactActionError,
  treeActionError,
  treeReloading = false,
  loadingPaths = new Set(),
  onReload = () => undefined,
  previewExpanded = false,
  onPreviewExpandedChange = () => undefined,
  canGoBack = false,
  canGoForward = false,
  onBack = () => undefined,
  onForward = () => undefined,
  workspaceRoot,
  homeDirectory,
  treeShare = DEFAULT_FIELD_TREE_SHARE,
  onTreeShareChange = () => undefined,
}: JourneyDocumentationSurfaceProps) {
  const place = briefingSelected ? undefined : selectedNode;
  const location = documentationLocation(workspaceRoot, place?.relativePath ?? "", homeDirectory);
  // The path opens what it names; with nothing selected it names, and opens, the Journey's folder.
  const located = place ?? (tree.status === "ready" ? documentationRootNode(tree.rootLabel, tree.items) : undefined);
  return (
    <section
      id="operational-artifacts-panel"
      className="operational-artifacts-workspace"
      role="tabpanel"
      aria-label="Journey workspace browser"
    >
      {routingError ? <p className="journey-documentation-routing-error" role="alert">{routingError}</p> : null}
      {artifactActionError ? <p className="journey-documentation-routing-error" role="alert">{artifactActionError}</p> : null}
      {openError ? <p className="journey-documentation-routing-error" role="alert">{openError}</p> : null}
      <div
        className={`operational-artifacts-layout${previewExpanded ? " is-preview-expanded" : ""}`}
        style={{ "--agentic-field-tree-share": `${Math.round(treeShare * 1000) / 10}%` } as CSSProperties}
      >
        {/* CR260 iteration 2: one bar across the surface, as a file manager has: where you can go,
            where you are, and what you can do with it. */}
        <div className="agentic-field-toolbar" role="toolbar" aria-label="Agentic Field">
          <div className="agentic-field-nav">
            {/* CR358: the tree's own control leads the bar, at the tree's side, the same in both states,
                so the way back is where the way out was. It is a glyph: the bar's room is for the place. */}
            <button
              type="button"
              className="agentic-field-nav-button agentic-field-tree-toggle"
              aria-label={previewExpanded ? "Show the tree" : "Hide the tree"}
              title={previewExpanded ? "Show the tree" : "Hide the tree"}
              aria-controls="journey-artifact-workspace-tree"
              aria-expanded={!previewExpanded}
              onClick={() => onPreviewExpandedChange(!previewExpanded)}
            >
              <svg viewBox="0 0 16 16" width="14" height="14" aria-hidden="true" focusable="false">
                <rect x="1.5" y="2.5" width="13" height="11" rx="2" fill="none" stroke="currentColor" strokeWidth="1.3" />
                <path d="M6 2.5v11" stroke="currentColor" strokeWidth="1.3" />
                {previewExpanded ? null : <rect x="2.2" y="3.2" width="3.1" height="9.6" rx="1" fill="currentColor" opacity="0.55" />}
              </svg>
            </button>
            <button type="button" className="agentic-field-nav-button" aria-label="Back" title="Back" disabled={!canGoBack} onClick={onBack}>
              <span aria-hidden="true">‹</span>
            </button>
            <button type="button" className="agentic-field-nav-button" aria-label="Forward" title="Forward" disabled={!canGoForward} onClick={onForward}>
              <span aria-hidden="true">›</span>
            </button>
            <button
              type="button"
              className="agentic-field-nav-button"
              aria-label="Reload"
              title="Reload the tree and the viewer"
              disabled={treeReloading || tree.status === "loading"}
              onClick={onReload}
            >
              <span aria-hidden="true">↻</span>
            </button>
            {/* CR260 iteration 5: the briefing is the field's home, so it sits with the navigation
                rather than in the tree, where it read as one more file. */}
            <button
              type="button"
              className="agentic-field-nav-button agentic-field-briefing-button"
              aria-label="Journey Briefing"
              title="Journey Briefing"
              aria-pressed={briefingSelected}
              onClick={onSelectBriefing}
            >
              <span className="agent-field-briefing-glyph" aria-hidden="true">◈</span>
            </button>
          </div>
          <div className="agentic-field-place">
            {/* The pressed briefing button already says where you are; the viewer titles it. */}
            {place ? (
              <><ArtifactTypeIcon kind={artifactIconKind(place.relativePath, place.kind)} open={place.kind === "folder"} /><h2>{place.name}</h2></>
            ) : null}
          </div>
          <div className="agentic-field-actions">
            {place ? (
              <span className="journey-documentation-open-action">
                {place.kind === "folder"
                  ? <button type="button" onClick={() => onOpenFolder(place)}>Open folder</button>
                  : (
                    <>
                      <button type="button" onClick={() => onOpen(place)}>Open file</button>
                      <button type="button" onClick={() => onOpenContainingFolder(place)}>Open containing folder</button>
                    </>
                  )}
              </span>
            ) : null}
          </div>
        </div>
        <div id="journey-artifact-workspace-tree" className="operational-artifacts-browser">
          <p className="operational-artifacts-section-label">Workspace structure</p>
          {treeActionError ? <p className="journey-documentation-routing-error" role="alert">{treeActionError}</p> : null}
          {treeReloading ? <p className="artifact-tree-reloading" role="status">Reloading workspace…</p> : null}
          {renderTreeState(tree, expandedPaths, selectedNode, onToggle, onSelect, onOpenContextMenu, loadingPaths, onOpen)}
        </div>
        {previewExpanded ? null : <AgenticFieldDivider share={treeShare} onChange={onTreeShareChange} onCollapse={() => onPreviewExpandedChange(true)} />}
        <div className="operational-artifact-document-viewer">
          {briefingSelected
            ? <BriefingDocument journeyId={journeyId} briefing={journeyBriefing} status={briefingStatus} error={briefingError} language={journeyLanguage} levelLine={briefingLevelLine} setUpAgain={setUpAgain} />
            : renderViewer(selectedNode, content, onSelect)}
        </div>
        {/* CR260 iteration 3: where the place is, at the foot, as a file manager's path bar. The
            briefing is not a workspace file, so the bar says where it is kept instead. */}
        <footer className="agentic-field-pathbar" aria-label="Location">
          {briefingSelected
            ? <span className="agentic-field-path is-briefing">Journey Briefing · kept by Mirror for this Journey, not a workspace file</span>
            : located ? (
              <button
                type="button"
                className="agentic-field-path"
                title={`${location.full ?? location.shown}\n${located.kind === "folder" ? "Open this folder" : "Open this file"}`}
                onClick={() => (located.kind === "folder" ? onOpenFolder(located) : onOpen(located))}
              >
                {location.shown}
              </button>
            ) : <span className="agentic-field-path is-briefing">{location.shown}</span>}
        </footer>
      </div>
    </section>
  );
}

function renderTreeState(
  tree: DocumentationTreeViewState,
  expandedPaths: ReadonlySet<string>,
  selectedNode: DocumentationNode | undefined,
  onToggle: (path: string) => void,
  onSelect: (node: DocumentationNode) => void,
  onOpenContextMenu: JourneyDocumentationSurfaceProps["onOpenContextMenu"],
  loadingPaths: ReadonlySet<string>,
  onOpen: (node: DocumentationNode) => void,
): ReactNode {
  if (tree.status === "loading") return <BrowserState title="Reading Journey workspace" detail="Loading the bounded Journey hierarchy…" />;
  if (tree.status === "error") return <BrowserState title="Workspace unavailable" detail={tree.message} />;
  if (tree.status === "empty") return <BrowserState title="This Journey workspace is empty" detail="Artifacts will appear here when the Journey has material to project." />;

  const rootNode = documentationRootNode(tree.rootLabel, tree.items);
  return (
    <div className="journey-documentation-tree-wrap">
      <button
        type="button"
        className={`journey-documentation-root${selectedNode?.relativePath === "" ? " is-selected" : ""}`}
        aria-pressed={selectedNode?.relativePath === ""}
        aria-haspopup="menu"
        onClick={() => onSelect(rootNode)}
        onContextMenu={contextMenuOpeners(rootNode, onOpenContextMenu).fromPointer}
        onKeyDown={contextMenuOpeners(rootNode, onOpenContextMenu).fromKeyboard}
      >
        <ArtifactTypeIcon kind="folder" open /><strong>{tree.rootLabel}</strong>
      </button>
      <ul className="journey-documentation-tree" role="tree" aria-label="Journey workspace">
        {tree.items.map((node) => renderTreeNode(node, 0, expandedPaths, selectedNode, onToggle, onSelect, onOpenContextMenu, loadingPaths, onOpen))}
      </ul>
    </div>
  );
}

// The context menu opens from a right click or the keyboard's menu key, for the root and every node.
function contextMenuOpeners(
  node: DocumentationNode,
  onOpenContextMenu: JourneyDocumentationSurfaceProps["onOpenContextMenu"],
) {
  return {
    fromPointer(event: ReactMouseEvent<HTMLButtonElement>) {
      event.preventDefault();
      onOpenContextMenu?.(node, event.clientX, event.clientY, event.currentTarget);
    },
    fromKeyboard(event: ReactKeyboardEvent<HTMLButtonElement>) {
      if (event.key !== "ContextMenu" && !(event.shiftKey && event.key === "F10")) return;
      event.preventDefault();
      const bounds = event.currentTarget.getBoundingClientRect();
      onOpenContextMenu?.(node, bounds.left + 12, bounds.bottom + 4, event.currentTarget);
    },
  };
}

/** CR327: a double-click on a file opens it, as the Open file button does; a folder is left to its single click. */
export function openOnDoubleClick(node: DocumentationNode, onOpen: (node: DocumentationNode) => void): void {
  if (node.kind === "file") onOpen(node);
}

function renderTreeNode(
  node: DocumentationNode,
  depth: number,
  expandedPaths: ReadonlySet<string>,
  selectedNode: DocumentationNode | undefined,
  onToggle: (path: string) => void,
  onSelect: (node: DocumentationNode) => void,
  onOpenContextMenu: JourneyDocumentationSurfaceProps["onOpenContextMenu"],
  loadingPaths: ReadonlySet<string>,
  onOpen: (node: DocumentationNode) => void,
): ReactNode {
  const expanded = node.kind === "folder" && expandedPaths.has(node.relativePath);
  const selected = selectedNode?.relativePath === node.relativePath;
  const { fromPointer: openFromPointer, fromKeyboard: openFromKeyboard } = contextMenuOpeners(node, onOpenContextMenu);

  return (
    <li
      key={node.relativePath}
      role="treeitem"
      aria-expanded={node.kind === "folder" ? expanded : undefined}
      aria-selected={selected}
      className={`journey-documentation-node ${selected ? "selected" : ""}`}
    >
      <div className="journey-documentation-node-row" style={{ "--documentation-depth": depth } as CSSProperties}>
        {node.kind === "folder" ? (
          <button
            type="button"
            className="journey-documentation-toggle"
            aria-label={`${expanded ? "Collapse" : "Expand"} ${node.name}`}
            onClick={() => onToggle(node.relativePath)}
          >
            {expanded ? "▾" : "›"}
          </button>
        ) : <span className="journey-documentation-file-mark" aria-hidden="true" />}
        <button
          type="button"
          className="journey-documentation-select"
          onClick={() => onSelect(node)}
          onDoubleClick={() => openOnDoubleClick(node, onOpen)}
          onContextMenu={openFromPointer}
          onKeyDown={openFromKeyboard}
          aria-haspopup="menu"
          title={node.relativePath}
        >
          <ArtifactTypeIcon
            kind={artifactIconKind(node.relativePath, node.kind)}
            open={node.kind === "folder" && expanded}
          />
          <span>{node.name}</span>
        </button>
      </div>
      {node.kind === "folder" && expanded && loadingPaths.has(node.relativePath) ? (
        <p className="artifact-tree-folder-loading" role="status">Loading {node.name}…</p>
      ) : null}
      {node.kind === "folder" && expanded && node.children.length > 0 ? (
        <ul role="group">
          {node.children.map((child) => renderTreeNode(child, depth + 1, expandedPaths, selectedNode, onToggle, onSelect, onOpenContextMenu, loadingPaths, onOpen))}
        </ul>
      ) : null}
    </li>
  );
}

// What the viewer calls a file: the kind its content turned out to be, when it has been read.
function kindLabel(previewKind: DocumentationNode["previewKind"]): string {
  return previewKind === "markdown" ? "Markdown" : previewKind === "text" ? "Text" : previewKind === "image" ? "Image" : "File";
}

function renderViewer(
  selectedNode: DocumentationNode | undefined,
  content: DocumentationContentViewState,
  onSelect: (node: DocumentationNode) => void,
): ReactNode {
  if (!selectedNode || content.status === "idle") {
    return <ViewerEmpty title="Select an artifact" detail="Content, details, and metadata will appear here." />;
  }
  if (content.status === "loading") {
    return <ViewerEmpty title="Reading artifact" detail={content.relativePath} />;
  }
  if (content.status === "error") {
    return <ViewerEmpty title="Artifact unavailable" detail={content.message} />;
  }

  const metadata = (
    <div className="journey-documentation-metadata" aria-label="Artifact metadata">
      <span><strong>Kind</strong>{selectedNode.kind === "folder" ? "Folder" : kindLabel(content.status === "ready" ? content.previewKind : selectedNode.previewKind)}</span>
      {content.sizeBytes !== undefined ? <span><strong>Size</strong>{formatBytes(content.sizeBytes)}</span> : null}
      {content.modifiedAt !== undefined ? <span><strong>Modified</strong>{new Date(content.modifiedAt).toLocaleString()}</span> : null}
    </div>
  );

  if (content.status === "folder") {
    return (
      <div className="journey-documentation-detail">
        {metadata}
        <FolderListing entries={content.entries} onSelect={onSelect} />
      </div>
    );
  }

  if (content.status === "unavailable") {
    return (
      <div className="journey-documentation-detail">
        {metadata}
        <div className="journey-documentation-unavailable">
          <strong>Preview unavailable</strong>
          <p>{unavailableReasons[content.reason] ?? "This item does not expose textual preview content."}</p>
        </div>
      </div>
    );
  }

  return (
    <article className="journey-documentation-content">
      {metadata}
      <div className={`journey-documentation-body content-${content.previewKind}`}>
        {content.previewKind === "markdown"
          ? <ArtifactMarkdown content={content.content} />
          : content.previewKind === "image"
            ? <img src={content.content} alt={selectedNode?.name ?? "Image"} />
            : <pre>{content.content}</pre>}
      </div>
    </article>
  );
}

function FolderListing({ entries, onSelect }: { entries: DocumentationNode[]; onSelect: (node: DocumentationNode) => void }) {
  if (entries.length === 0) {
    return <p className="journey-documentation-folder-empty">This folder is empty.</p>;
  }
  return (
    <ul className="journey-documentation-folder-listing">
      {entries.map((entry) => (
        <li key={entry.relativePath}>
          <button
            type="button"
            className="journey-documentation-folder-entry"
            onClick={() => onSelect(entry)}
            title={entry.relativePath}
          >
            <ArtifactTypeIcon kind={artifactIconKind(entry.relativePath, entry.kind)} open={false} />
            <span>{entry.name}</span>
          </button>
        </li>
      ))}
    </ul>
  );
}

// CR156 iteration 3: the briefing rendered in the same viewer as a file, as markdown, with no
// presence marker and none of the old admitted-context notes. Its content lives in the Journey
// registry, not in a workspace file, so it is selected from its own entry rather than the tree.
function BriefingDocument({ journeyId, briefing, status, error, language, levelLine, setUpAgain }: { journeyId?: string; briefing?: string; status: BriefingReadStatus; error?: string; language?: JourneyLanguage; levelLine?: string; setUpAgain?: BriefingSetUpAgain }) {
  // CR263: the whole content, minus the title, Status and Stage the app shows elsewhere.
  const body = briefing ? briefingBodyOf(briefing) : "";
  return (
    <article className="journey-documentation-content journey-documentation-briefing">
      <h2 className="journey-documentation-briefing-title">Journey Briefing</h2>
      {status === "ready" && briefing && body && journeyId ? <BriefingCheckFindings lines={[...briefingCheckLines(checkBriefing(briefing, journeyId, language)), ...(levelLine ? [levelLine] : [])]} /> : null}
      {status === "ready" && setUpAgain ? <BriefingSetUpAgainAction {...setUpAgain} /> : null}
      <div className="journey-documentation-body content-markdown">
        {status === "loading"
          ? <p className="journey-documentation-briefing-empty" role="status">Reading the briefing from Mirror…</p>
          : status === "failed"
            ? <p className="journey-documentation-briefing-empty" role="alert">Mirror could not give this briefing. {error ?? "Use Reload to try again."}</p>
            : body
              ? <ArtifactMarkdown content={body} />
              : <p className="journey-documentation-briefing-empty">This Journey records no briefing text yet.</p>}
      </div>
    </article>
  );
}

/** CR375: setting the Journey up again from its briefing, and why it cannot now, when it cannot. */
export type BriefingSetUpAgain = { onSetUpAgain: () => void; refusal?: string };

// CR375 (CV-017.DS-006.US-1): what the gesture does, said before the click, like Start and set up.
function BriefingSetUpAgainAction({ onSetUpAgain, refusal }: BriefingSetUpAgain) {
  return (
    <section className="journey-briefing-setup-again" aria-label="Set up this Journey again">
      <p>
        Places the setup message in the composer, brought up to date with this version of Nautilus, for you to read,
        change and send. The agent compares it with what this Journey already has and changes only what differs.
      </p>
      <button type="button" className="secondary-button" disabled={Boolean(refusal)} onClick={onSetUpAgain}>Set up this Journey again</button>
      {refusal ? <p className="journey-briefing-setup-again-refusal" role="status">{refusal}</p> : null}
    </section>
  );
}

// CV-017.DS-002.US-1: what the briefing check found, as quiet sentences under the title. Findings only:
// nothing here approves, fixes or asks.
function BriefingCheckFindings({ lines }: { lines: string[] }) {
  return (
    <section className="journey-briefing-check" aria-label="What the check found">
      {lines.map((line) => <p key={line}>{line}</p>)}
    </section>
  );
}

function BrowserState({ title, detail }: { title: string; detail: string }) {
  return <div className="journey-documentation-state"><strong>{title}</strong><p>{detail}</p></div>;
}

function ViewerEmpty({ title, detail }: { title: string; detail: string }) {
  return <div className="operational-artifact-detail-preview"><span className="operational-artifact-detail-symbol" aria-hidden="true">□</span><h3>{title}</h3><p>{detail}</p></div>;
}

function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${Math.round(bytes / 1024)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}
