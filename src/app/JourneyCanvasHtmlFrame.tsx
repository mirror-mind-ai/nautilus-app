import { useEffect, useMemo, useRef, useState } from "react";

import { canvasLinkIndexOf, prepareCanvasDocument, type CanvasTheme } from "../domain/journeyCanvasHtml";

type JourneyCanvasHtmlFrameProps = {
  content: string;
  theme: CanvasTheme;
  onOpenLink: (url: string) => void;
};

/** A fragment no element carries, so returning to it scrolls nothing. */
const IDLE_FRAGMENT = "canvas-idle";
const WATCH_INTERVAL_MS = 250;

/**
 * CR396: the HTML canvas in a frame where nothing runs. `allow-same-origin` alone, with no
 * scripts flag, lets the app, not the drawing, read the document: its height, so the view keeps
 * one scrolling surface, and its fragment, so a link opens in the browser. Granting scripts beside
 * same-origin would let the drawing reach the app, so the scripts flag is never added.
 *
 * A link click is answered twice over, because a sandboxed document may not call a listener the
 * app hangs on it: the listener opens the address and keeps the fragment still; when it does not
 * run, the fragment the click left (`#canvas-link-N`) is read on the next watch.
 */
export function JourneyCanvasHtmlFrame({ content, theme, onOpenLink }: JourneyCanvasHtmlFrameProps) {
  const frameRef = useRef<HTMLIFrameElement>(null);
  const [generation, setGeneration] = useState(0);
  const prepared = useMemo(() => prepareCanvasDocument(content, theme), [content, theme]);
  const openLinkRef = useRef(onOpenLink);
  openLinkRef.current = onOpenLink;

  useEffect(() => {
    const frame = frameRef.current;
    if (!frame) return undefined;
    let watched: Document | null = null;

    const open = (index: number | undefined) => {
      const url = index === undefined ? null : prepared.links[index];
      if (url) openLinkRef.current(url);
    };

    const onClick = (event: Event) => {
      const target = event.target as { closest?: (selector: string) => Element | null; parentElement?: Element | null } | null;
      const anchor = target?.closest?.("a[href], area[href]") ?? target?.parentElement?.closest("a[href], area[href]") ?? null;
      const index = canvasLinkIndexOf(anchor?.getAttribute("href") ?? "");
      if (index === undefined) return;
      event.preventDefault();
      open(index);
    };

    const watch = () => {
      const doc = frame.contentDocument;
      if (!doc || !doc.URL.startsWith("about:srcdoc") || !doc.documentElement) return;
      if (watched !== doc) {
        watched?.removeEventListener("click", onClick);
        doc.addEventListener("click", onClick);
        watched = doc;
      }
      const height = `${doc.documentElement.scrollHeight}px`;
      if (frame.style.height !== height) frame.style.height = height;
      const index = canvasLinkIndexOf(doc.location.hash);
      if (index !== undefined) {
        doc.location.hash = IDLE_FRAGMENT;
        open(index);
      }
    };

    watch();
    const timer = window.setInterval(watch, WATCH_INTERVAL_MS);
    return () => {
      window.clearInterval(timer);
      watched?.removeEventListener("click", onClick);
    };
  }, [prepared, generation]);

  // Links cannot navigate the frame, but if anything ever does, the drawing is put back.
  const onLoad = () => {
    const doc = frameRef.current?.contentDocument;
    if (!doc || !doc.URL.startsWith("about:srcdoc")) setGeneration((value) => value + 1);
  };

  return (
    <iframe
      key={generation}
      ref={frameRef}
      className="journey-canvas-frame"
      title="Canvas"
      sandbox="allow-same-origin"
      referrerPolicy="no-referrer"
      srcDoc={prepared.document}
      onLoad={onLoad}
    />
  );
}
