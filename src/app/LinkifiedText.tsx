import { invoke } from "@tauri-apps/api/core";
import { useContext, useEffect, useMemo, useState, type ReactNode } from "react";
import { highlightConversationText } from "./conversationHighlight";
import { PersonaMentionText } from "./PersonaMentionText";
import { DeskLinksContext } from "./deskLinksContext";
import { AppActionsContext } from "./appActionsContext";
import { isNewJourneyLink, newJourneyLinkPrefill } from "../domain/appActionLink";

export { highlightConversationText };

export type LinkifiedTextPart =
  | { type: "text"; text: string }
  | { type: "url"; text: string; href: string }
  | { type: "local_path_candidate"; text: string; longer?: string[] }
  | { type: "local_path"; text: string };

// A Windows path keeps its drive (`C:/…` or `C:\…`); without it only `/…` became the link, and
// the click was refused as a path relative to the Journey. A network share (`\\server\share\…`) is a full path too.
const linkPattern = /(https?:\/\/[^\s<>()]+|[A-Za-z]:[\\/][^\s<>()]*|\\\\[\w.$-]+\\[\w$.-][^\s<>()]*|~[^\s<>()]+|\/[\w .@~+-][^\s<>()]*|(?:\.\.?\/)?(?:docs|src|scripts|src-tauri|agentic-method|agentic-protocol|mirror-extension|harness|artifacts)\/[^\s<>()]+|(?:[\w.@~+-]+\/)+[\w .@~+-]+\.[A-Za-z0-9]+|[\w.@~+-]+\.(?:md|yml|yaml|html|json|ts|tsx|py|rs|toml|css))/g;
const trailingPunctuationPattern = /[.,;:!?\]]+$/;

// CR344: a bare path is cut at its first space, but the Journey folders are named with spaces
// (`Mirror Journeys`), so the words that follow on the same line may belong to it. They are offered as longer
// candidates and the disk decides; the work is bounded by a few words and the end of the line.
export const BARE_PATH_EXTRA_WORDS = 4;
const nextWordPattern = /^ ([^\s<>()]+)/;

function absolutePathStart(match: string): boolean {
  return match.startsWith("/") || match.startsWith("~/") || /^[A-Za-z]:[\\/]/.test(match) || match.startsWith("\\\\");
}

function longerReadings(text: string, shortPath: string, end: number): string[] {
  const readings: string[] = [];
  let reading = shortPath;
  let rest = text.slice(end);
  while (readings.length < BARE_PATH_EXTRA_WORDS) {
    const word = nextWordPattern.exec(rest);
    if (!word) break;
    reading += ` ${word[1]}`;
    rest = rest.slice(word[0].length);
    const trimmed = reading.replace(trailingPunctuationPattern, "");
    if (trimmed !== reading) {
      if (trimmed.length > shortPath.length) readings.push(trimmed);
      break;
    }
    readings.push(reading);
  }
  return readings;
}

// CR426: at a desk, a bare name with any extension (`icon.png`, `draft.txt`) is a candidate too; the usual reading takes a
// bare name only with a known extension. The extension holds a letter, so a number is not read, and the work is bounded.
export const BARE_FILE_NAMES_PER_TEXT = 16;
const bareFileNamePattern = /[\w+-][\w.+-]*\.(?=[A-Za-z0-9]*[A-Za-z])[A-Za-z0-9]{1,8}(?![\w/\\@])/g;

function withBareFileNames(parts: LinkifiedTextPart[]): LinkifiedTextPart[] {
  let offered = 0;
  return parts.flatMap((part): LinkifiedTextPart[] => {
    if (part.type !== "text" || offered >= BARE_FILE_NAMES_PER_TEXT) return [part];
    const split: LinkifiedTextPart[] = [];
    let cursor = 0;
    let match: RegExpExecArray | null;
    bareFileNamePattern.lastIndex = 0;
    while (offered < BARE_FILE_NAMES_PER_TEXT && (match = bareFileNamePattern.exec(part.text)) !== null) {
      // No lookbehind (legacy WebKit): a name glued to a word, an address or a path is not a name of its own.
      if (match.index > 0 && /[\w@./~\\-]/.test(part.text[match.index - 1])) continue;
      if (match.index > cursor) split.push({ type: "text", text: part.text.slice(cursor, match.index) });
      split.push({ type: "local_path_candidate", text: match[0] });
      offered += 1;
      cursor = match.index + match[0].length;
    }
    if (cursor === 0) return [part];
    if (cursor < part.text.length) split.push({ type: "text", text: part.text.slice(cursor) });
    return split;
  });
}

/**
 * CR426: the candidates the native side may be asked about. At a desk with no desk known, a relative name has nothing to
 * be found against, so only a full path (`/…`, `~/…`, `C:\…`) is checked.
 */
export function checkableLocalPaths(paths: readonly string[], scope: { desk: boolean; basePath?: string }): string[] {
  if (!scope.desk || scope.basePath?.trim()) return [...paths];
  return paths.filter(absolutePathStart);
}

function startsInsideWord(text: string, index: number): boolean {
  return index > 0 && /\w/.test(text[index - 1]);
}

export function parseLinkifiedText(text: string, options: { bareFileNames?: boolean } = {}): LinkifiedTextPart[] {
  const parts: LinkifiedTextPart[] = [];
  let cursor = 0;
  let match: RegExpExecArray | null;

  while ((match = linkPattern.exec(text)) !== null) {
    const rawMatch = match[0];
    if ((rawMatch.startsWith("/") || /^[A-Za-z]:/.test(rawMatch)) && startsInsideWord(text, match.index)) continue;

    const trimmedMatch = rawMatch.replace(trailingPunctuationPattern, "");
    const trailing = rawMatch.slice(trimmedMatch.length);

    if (match.index > cursor) {
      parts.push({ type: "text", text: text.slice(cursor, match.index) });
    }

    if (trimmedMatch.startsWith("http://") || trimmedMatch.startsWith("https://")) {
      parts.push({ type: "url", text: trimmedMatch, href: trimmedMatch });
    } else if (trimmedMatch.startsWith("~") && !trimmedMatch.startsWith("~/")) {
      parts.push({ type: "text", text: trimmedMatch });
    } else {
      const longer = !trailing && absolutePathStart(trimmedMatch)
        ? longerReadings(text, trimmedMatch, match.index + rawMatch.length)
        : [];
      parts.push(longer.length > 0
        ? { type: "local_path_candidate", text: trimmedMatch, longer }
        : { type: "local_path_candidate", text: trimmedMatch });
    }

    if (trailing) {
      parts.push({ type: "text", text: trailing });
    }

    cursor = match.index + rawMatch.length;
  }

  if (cursor < text.length) {
    parts.push({ type: "text", text: text.slice(cursor) });
  }

  const read: LinkifiedTextPart[] = parts.length > 0 ? parts : [{ type: "text", text }];
  return options.bareFileNames ? withBareFileNames(read) : read;
}

export function applyVerifiedLocalPaths(
  parts: LinkifiedTextPart[],
  verifiedPaths: ReadonlySet<string>,
): LinkifiedTextPart[] {
  const result: LinkifiedTextPart[] = [];
  // What a longer reading took from the parts after its candidate, still to be dropped from them.
  let consumed = 0;
  for (const part of parts) {
    if (consumed > 0) {
      if (part.text.length <= consumed) {
        consumed -= part.text.length;
        continue;
      }
      result.push({ type: "text", text: part.text.slice(consumed) });
      consumed = 0;
      continue;
    }
    if (part.type !== "local_path_candidate") {
      result.push(part);
      continue;
    }
    const confirmed = [...(part.longer ?? [])].reverse().find((reading) => verifiedPaths.has(reading));
    if (confirmed) {
      result.push({ type: "local_path", text: confirmed });
      consumed = confirmed.length - part.text.length;
    } else {
      result.push(verifiedPaths.has(part.text)
        ? { type: "local_path", text: part.text }
        : { type: "text", text: part.text });
    }
  }
  return result;
}

export function LinkifiedText({
  text,
  basePath,
  onLocalPathClick,
  highlightQuery,
}: {
  text: string;
  basePath?: string;
  onLocalPathClick?: (path: string) => void;
  highlightQuery?: string;
}) {
  const desk = useContext(DeskLinksContext);
  const parsedParts = useMemo(() => parseLinkifiedText(text, { bareFileNames: desk }), [text, desk]);
  const candidates = useMemo(() => checkableLocalPaths([...new Set(parsedParts
    .filter((part): part is Extract<LinkifiedTextPart, { type: "local_path_candidate" }> => part.type === "local_path_candidate")
    .flatMap((part) => [part.text, ...(part.longer ?? [])]))], { desk, basePath }), [parsedParts, desk, basePath]);
  const [verifiedPaths, setVerifiedPaths] = useState<ReadonlySet<string>>(new Set());

  useEffect(() => {
    let cancelled = false;
    setVerifiedPaths(new Set());
    if (candidates.length === 0) return () => { cancelled = true; };

    void invoke<string[]>("inspect_local_references", { paths: candidates, basePath })
      .then((paths) => {
        if (!cancelled) setVerifiedPaths(new Set(paths));
      })
      .catch(() => {
        if (!cancelled) setVerifiedPaths(new Set());
      });

    return () => { cancelled = true; };
  }, [basePath, candidates]);

  return <>{renderLinkifiedText(applyVerifiedLocalPaths(parsedParts, verifiedPaths), basePath, onLocalPathClick, highlightQuery)}</>;
}

export type MarkdownLinkTarget = { kind: "url" | "local" | "app" | "none" };

/**
 * What a Markdown link's destination may open. Only web links and local paths: any other scheme
 * (`javascript:`, `file:`, `mailto:`) and in-page anchors stay text. The one exception is the app's own
 * link that opens Create Journey filled in (RS034 CR404).
 */
export function markdownLinkTarget(href: string): MarkdownLinkTarget {
  const target = href.trim();
  if (isNewJourneyLink(target)) return { kind: "app" };
  if (/^https?:\/\//i.test(target)) return { kind: "url" };
  if (!target || target.startsWith("#")) return { kind: "none" };
  if (/^[A-Za-z]:[\\/]/.test(target)) return { kind: "local" };
  if (/^[A-Za-z][A-Za-z0-9+.-]*:/.test(target)) return { kind: "none" };
  return { kind: "local" };
}

function MarkdownLinkLabel({ label, highlightQuery }: { label: string; highlightQuery?: string }) {
  const code = label.match(/^`([^`]+)`$/);
  return code
    ? <code>{highlightConversationText(code[1], highlightQuery)}</code>
    : <>{highlightConversationText(label, highlightQuery)}</>;
}

/**
 * `[label](destination)`. A web link opens outside the app; a local path becomes a link only once
 * the native side confirms the file, like a bare path. Until then, or when it is not a file, the
 * label is followed by the destination as text, so nothing the agent wrote is hidden.
 */
export function MarkdownLink({
  label,
  href,
  basePath,
  onLocalPathClick,
  highlightQuery,
}: {
  label: string;
  href: string;
  basePath?: string;
  onLocalPathClick?: (path: string) => void;
  highlightQuery?: string;
}) {
  const desk = useContext(DeskLinksContext);
  const appActions = useContext(AppActionsContext);
  const target = markdownLinkTarget(href).kind;
  const checkable = target === "local" && checkableLocalPaths([href], { desk, basePath }).length > 0;
  const [verified, setVerified] = useState(false);

  useEffect(() => {
    let cancelled = false;
    setVerified(false);
    if (!checkable) return () => { cancelled = true; };
    void invoke<string[]>("inspect_local_references", { paths: [href], basePath })
      .then((paths) => { if (!cancelled) setVerified(paths.includes(href)); })
      .catch(() => { if (!cancelled) setVerified(false); });
    return () => { cancelled = true; };
  }, [basePath, href, checkable]);

  const prefill = target === "app" ? newJourneyLinkPrefill(href) : undefined;
  if (prefill && appActions) {
    return (
      <a
        href="#"
        className="inline-link"
        title="Opens Create Journey with these fields filled in. Nothing is made until you confirm."
        onClick={(event) => {
          event.preventDefault();
          appActions.openNewJourney(prefill);
        }}
      >
        <MarkdownLinkLabel label={label} highlightQuery={highlightQuery} />
      </a>
    );
  }
  if (target === "url") {
    return (
      <a
        href={href}
        className="inline-link"
        title={href}
        onClick={(event) => {
          event.preventDefault();
          void invoke("open_external_url", { url: href });
        }}
      >
        <MarkdownLinkLabel label={label} highlightQuery={highlightQuery} />
      </a>
    );
  }
  if (target === "local" && verified) {
    return (
      <a
        href="#"
        className="inline-link inline-local-path"
        title={href}
        onClick={(event) => {
          event.preventDefault();
          if (onLocalPathClick) onLocalPathClick(href);
          else void invoke("open_local_reference", { path: href, basePath });
        }}
      >
        <MarkdownLinkLabel label={label} highlightQuery={highlightQuery} />
      </a>
    );
  }
  return (
    <>
      <MarkdownLinkLabel label={label} highlightQuery={highlightQuery} />
      {" ("}{highlightConversationText(href, highlightQuery)}{")"}
    </>
  );
}

/**
 * An inline code span whose whole text could be a file: a path (with `/` or `\`), `~/…`, or a
 * name with an extension. The backticks bound it, so spaces and any extension are kept; whether it
 * is a file is still the native side's decision.
 */
export function wholePathCandidate(code: string): string | undefined {
  const path = code.trim();
  if (!path || path.length > 4096 || /[\r\n\t]/.test(path) || /^[A-Za-z][A-Za-z0-9+.-]*:\/\//.test(path)) return undefined;
  if (/[\\/]/.test(path) || /\.[A-Za-z0-9]{1,8}$/.test(path)) return path;
  return undefined;
}

function localPathAnchor(
  path: string,
  basePath: string | undefined,
  onLocalPathClick: ((path: string) => void) | undefined,
  highlightQuery: string | undefined,
  key?: number,
  chip = false,
) {
  return (
    <a
      key={key}
      href="#"
      className={chip ? "inline-link inline-local-path inline-local-path-chip" : "inline-link inline-local-path"}
      onClick={(event) => {
        event.preventDefault();
        if (onLocalPathClick) onLocalPathClick(path);
        else void invoke("open_local_reference", { path, basePath });
      }}
      title="Open local path"
    >
      {highlightConversationText(path, highlightQuery)}
    </a>
  );
}

/**
 * The text of an inline code span. When the whole span is a file the native side confirms, the
 * whole span is the link; otherwise it reads as any other text, path by path.
 */
export function InlineCodeText({
  text,
  basePath,
  onLocalPathClick,
  highlightQuery,
}: {
  text: string;
  basePath?: string;
  onLocalPathClick?: (path: string) => void;
  highlightQuery?: string;
}) {
  const desk = useContext(DeskLinksContext);
  const candidate = useMemo(() => {
    const whole = wholePathCandidate(text);
    return whole && checkableLocalPaths([whole], { desk, basePath }).length > 0 ? whole : undefined;
  }, [text, desk, basePath]);
  const [verified, setVerified] = useState(false);

  useEffect(() => {
    let cancelled = false;
    setVerified(false);
    if (!candidate) return () => { cancelled = true; };
    void invoke<string[]>("inspect_local_references", { paths: [candidate], basePath })
      .then((paths) => { if (!cancelled) setVerified(paths.includes(candidate)); })
      .catch(() => { if (!cancelled) setVerified(false); });
    return () => { cancelled = true; };
  }, [basePath, candidate]);

  if (candidate && verified) return localPathAnchor(candidate, basePath, onLocalPathClick, highlightQuery);
  return <LinkifiedText text={text} basePath={basePath} onLocalPathClick={onLocalPathClick} highlightQuery={highlightQuery} />;
}


export function renderLinkifiedText(
  parts: LinkifiedTextPart[],
  basePath?: string,
  onLocalPathClick?: (path: string) => void,
  highlightQuery?: string,
): ReactNode[] {
  return parts.map((part, index) => {
    if (part.type === "url") {
      return (
        <a
          key={index}
          href={part.href}
          className="inline-link"
          onClick={(event) => {
            event.preventDefault();
            void invoke("open_external_url", { url: part.href });
          }}
          title="Open external URL"
        >
          {highlightConversationText(part.text, highlightQuery)}
        </a>
      );
    }

    if (part.type === "local_path") {
      // CR426: written bare, a file link takes the chip a path in backticks gets from its code span.
      return localPathAnchor(part.text, basePath, onLocalPathClick, highlightQuery, index, true);
    }

    // CV-015.DS-007.US-2: a persona's @ in the text is drawn as a pill where the transcript provides the personas.
    return highlightQuery?.trim()
      ? <span key={index}><PersonaMentionText text={part.text} highlightQuery={highlightQuery} /></span>
      : <PersonaMentionText key={index} text={part.text} />;
  });
}
