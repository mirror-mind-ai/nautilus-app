import { invoke } from "@tauri-apps/api/core";
import { useEffect, useMemo, useState, type ReactNode } from "react";

export type LinkifiedTextPart =
  | { type: "text"; text: string }
  | { type: "url"; text: string; href: string }
  | { type: "local_path_candidate"; text: string; longer?: string[] }
  | { type: "local_path"; text: string };

// A Windows path keeps its drive (`C:/…` or `C:\…`); without it only `/…` became the link, and
// the click was refused as a path relative to the Journey.
const linkPattern = /(https?:\/\/[^\s<>()]+|[A-Za-z]:[\\/][^\s<>()]*|~[^\s<>()]+|\/[\w .@~+-][^\s<>()]*|(?:\.\.?\/)?(?:docs|src|scripts|src-tauri|agentic-method|agentic-protocol|mirror-extension|harness|artifacts)\/[^\s<>()]+|(?:[\w.@~+-]+\/)+[\w .@~+-]+\.[A-Za-z0-9]+|[\w.@~+-]+\.(?:md|yml|yaml|html|json|ts|tsx|py|rs|toml|css))/g;
const trailingPunctuationPattern = /[.,;:!?\]]+$/;

// CR344: a bare path is cut at its first space, but the Journey folders are named with spaces
// (`Mirror Journeys`), so the words that follow on the same line may belong to it. They are offered as longer
// candidates and the disk decides; the work is bounded by a few words and the end of the line.
export const BARE_PATH_EXTRA_WORDS = 4;
const nextWordPattern = /^ ([^\s<>()]+)/;

function absolutePathStart(match: string): boolean {
  return match.startsWith("/") || match.startsWith("~/") || /^[A-Za-z]:[\\/]/.test(match);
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

function startsInsideWord(text: string, index: number): boolean {
  return index > 0 && /\w/.test(text[index - 1]);
}

export function parseLinkifiedText(text: string): LinkifiedTextPart[] {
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

  return parts.length > 0 ? parts : [{ type: "text", text }];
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
  const parsedParts = useMemo(() => parseLinkifiedText(text), [text]);
  const candidates = useMemo(() => [...new Set(parsedParts
    .filter((part): part is Extract<LinkifiedTextPart, { type: "local_path_candidate" }> => part.type === "local_path_candidate")
    .flatMap((part) => [part.text, ...(part.longer ?? [])]))], [parsedParts]);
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

export type MarkdownLinkTarget = { kind: "url" | "local" | "none" };

/**
 * What a Markdown link's destination may open. Only web links and local paths: any other scheme
 * (`javascript:`, `file:`, `mailto:`) and in-page anchors stay text.
 */
export function markdownLinkTarget(href: string): MarkdownLinkTarget {
  const target = href.trim();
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
  const target = markdownLinkTarget(href).kind;
  const [verified, setVerified] = useState(false);

  useEffect(() => {
    let cancelled = false;
    setVerified(false);
    if (target !== "local") return () => { cancelled = true; };
    void invoke<string[]>("inspect_local_references", { paths: [href], basePath })
      .then((paths) => { if (!cancelled) setVerified(paths.includes(href)); })
      .catch(() => { if (!cancelled) setVerified(false); });
    return () => { cancelled = true; };
  }, [basePath, href, target]);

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
) {
  return (
    <a
      key={key}
      href="#"
      className="inline-link inline-local-path"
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
  const candidate = useMemo(() => wholePathCandidate(text), [text]);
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

export function highlightConversationText(text: string, query?: string): ReactNode {
  const normalizedQuery = query?.trim();
  if (!normalizedQuery) return text;
  const escapedQuery = normalizedQuery.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  const matcher = new RegExp(`(${escapedQuery})`, "gi");
  return text.split(matcher).map((part, index) => (
    part.toLocaleLowerCase() === normalizedQuery.toLocaleLowerCase()
      ? <mark className="conversation-search-highlight" key={index}>{part}</mark>
      : part
  ));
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
      return localPathAnchor(part.text, basePath, onLocalPathClick, highlightQuery, index);
    }

    return highlightQuery?.trim()
      ? <span key={index}>{highlightConversationText(part.text, highlightQuery)}</span>
      : part.text;
  });
}
