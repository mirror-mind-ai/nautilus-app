import { useMemo } from "react";

import { ArtifactMarkdown } from "./ArtifactMarkdown";
import { JourneyCanvasHtmlFrame } from "./JourneyCanvasHtmlFrame";
import type { ApplicationTheme } from "../domain/applicationTheme";
import type { JourneyCanvasViewState } from "../domain/journeyCanvas";
import { canvasThemeFor, type CanvasTheme } from "../domain/journeyCanvasHtml";
import {
  composeCanvasRedrawPrompt,
  composeCanvasTeachingPrompt,
} from "../domain/journeyCanvasPrompts";
import type { JourneyLanguage } from "../domain/journeyLanguages";

/**
 * CR112: hosts the drawing a Journey's agent keeps. The app supplies the slot, when it was drawn,
 * and honest absence. It supplies no shape and names no genre, which is the whole finding of the
 * pivot: naming the genre is what made a truthful panel look wrong.
 *
 * Both controls only pre-fill the composer, the house boundary measured on
 * `JourneyArrivalSurface`: composing a message is permitted, running the agent is not.
 */
type JourneyCanvasSurfaceProps = {
  journeyName: string;
  /**
   * The Journey's own description, used only as the language anchor for the composed prompts.
   * CR105 measured that the briefing never reaches a Desktop turn, so the agent cannot read it
   * and the app has to carry it in. It is never displayed here.
   */
  journeyBriefing?: string;
  /** CV-017.DS-003.TS-3: the language the app keeps for this Journey; named in the prompts in place of the excerpt. */
  journeyLanguage?: JourneyLanguage;
  canvas: JourneyCanvasViewState;
  /** CR396: the HTML canvas follows it, and the prompts name it to the agent. */
  applicationTheme?: ApplicationTheme;
  onCompose: (message: string) => void;
  onReload: () => void;
  /** CR396: opens `canvas.html` itself outside the app, where printing and sharing already exist. */
  onOpenInBrowser?: () => void;
  /** CR396: a link in the HTML canvas opens in the browser, never in the frame. */
  onOpenLink?: (url: string) => void;
  reloading: boolean;
  /**
   * RS045.CR419: a persona's desk draws its canvas here too. Its agreement says when to redraw, so the desk's
   * Canvas shows the drawing, when it was drawn, View in Browser and reload, and nothing that teaches a Journey's agent.
   */
  place?: "journey" | "persona";
};

type CanvasBodyProps = JourneyCanvasSurfaceProps & { theme: CanvasTheme };

/**
 * Why each reason is worth naming: an empty frame teaches nothing, while the specific reason is
 * usually enough for the Navigator to see what to repair.
 */
function unavailableHeadline(reason: string): string {
  switch (reason) {
    case "symlink":
      return "The canvas file is a symbolic link";
    case "oversized":
      return "The canvas file is larger than this app will render";
    case "invalid_utf8":
      return "The canvas file is not valid UTF-8 text";
    case "unsupported_type":
      return "The canvas path is not a readable text document";
    case "unreadable":
      return "The canvas file could not be opened";
    default:
      return "The canvas cannot be shown";
  }
}

function ComposeNotice() {
  return (
    <p className="journey-canvas-compose-notice">
      The request is written into the Conversation composer. Nothing is sent until you decide.
    </p>
  );
}

function drawnAtLabel(drawnAt?: number): string {
  if (drawnAt === undefined) return "Drawn at an unknown time";
  return `Drawn ${new Date(drawnAt).toLocaleString()}`;
}

export function JourneyCanvasSurface(props: JourneyCanvasSurfaceProps) {
  const theme = useMemo(() => canvasThemeFor(props.applicationTheme ?? "channel"), [props.applicationTheme]);
  return (
    <section
      id={props.place === "persona" ? "operational-deskCanvas-panel" : "operational-canvas-panel"}
      className="journey-canvas"
      role="tabpanel"
      aria-label="Canvas"
    >
      {canvasBody({ ...props, theme })}
    </section>
  );
}

function TeachingAction({ journeyName, journeyBriefing, journeyLanguage, onCompose, theme, again = false }: Pick<CanvasBodyProps, "journeyName" | "journeyBriefing" | "journeyLanguage" | "onCompose" | "theme"> & { again?: boolean }) {
  return (
    <button
      type="button"
      className="secondary-button"
      onClick={() => onCompose(composeCanvasTeachingPrompt(journeyName, journeyBriefing, journeyLanguage, { theme }))}
    >
      {again ? "Teach the agent again…" : "Teach the agent to draw on the canvas"}
    </button>
  );
}

function canvasBody(props: CanvasBodyProps) {
  const { journeyName, journeyBriefing, journeyLanguage, canvas, onCompose, onReload, onOpenInBrowser, onOpenLink, reloading, theme } = props;
  const persona = props.place === "persona";

  if (canvas.status === "loading") {
    return <p className="journey-canvas-state" role="status">Reading the canvas…</p>;
  }

  if (canvas.status === "error") {
    return (
      <div className="journey-canvas-state">
        <strong>The canvas could not be read</strong>
        <p>{canvas.message}</p>
      </div>
    );
  }

  if (canvas.status === "undrawn" && persona) {
    return <p className="journey-canvas-state">This desk keeps no canvas: no project is in progress.</p>;
  }

  if (canvas.status === "undrawn") {
    return (
      <>
        <div className="journey-canvas-state">
          <strong>This Journey's agent has not drawn a canvas</strong>
          <p>
            The canvas is the agent's drawing area: a durable view of what is happening in this
            Journey, kept in a file named <code>{canvas.relativePath}</code> at the Journey root.
            This app renders whatever is there and decides nothing about its shape.
          </p>
          <p>
            The request below asks this Journey's agent what belongs on the canvas, draws a first
            version, and records the practice in <code>{canvas.instructionsRelativePath}</code> so
            it survives the session.
          </p>
        </div>
        <div className="journey-canvas-actions">
          <TeachingAction journeyName={journeyName} journeyBriefing={journeyBriefing} journeyLanguage={journeyLanguage} onCompose={onCompose} theme={theme} />
        </div>
        <ComposeNotice />
      </>
    );
  }

  if (canvas.status === "unavailable") {
    return (
      <div className="journey-canvas-state">
        <strong>{unavailableHeadline(canvas.reason)}</strong>
        <p>
          Nothing is rendered in its place, because a substitute written by this app would not be
          the drawing {persona ? "this desk" : "this Journey"} keeps. The file is <code>{canvas.relativePath}</code>.
        </p>
      </div>
    );
  }

  return (
    <>
      <header className="journey-canvas-header">
        {/*
          The only temporal fact on this surface. With no declared sources the app cannot know
          whether the drawing is current, so it says when it was made and implies nothing further.
        */}
        <p className="journey-canvas-subject">{drawnAtLabel(canvas.drawnAt)}</p>
        <div className="journey-canvas-header-actions">
          {/* CR396: printing and sharing live in the browser, so the app offers the way there. */}
          {canvas.format === "html" && onOpenInBrowser ? (
            <button type="button" className="journey-canvas-browser" onClick={onOpenInBrowser}>
              View in Browser
            </button>
          ) : null}
          <button
            type="button"
            className="journey-canvas-reload"
            onClick={onReload}
            disabled={reloading}
            aria-label="Reload the canvas"
            title="Reload the canvas"
          >
            <span aria-hidden="true">↻</span>
          </button>
        </div>
      </header>

      {reloading ? <p className="journey-canvas-reloading" role="status">Re-reading the canvas…</p> : null}

      <div className="journey-canvas-view">
        {canvas.format === "html" ? (
          <JourneyCanvasHtmlFrame content={canvas.content} theme={theme} onOpenLink={onOpenLink ?? (() => undefined)} />
        ) : (
          <ArtifactMarkdown content={canvas.content} />
        )}
      </div>

      {persona ? null : <JourneyCanvasActions {...props} />}
    </>
  );
}

function JourneyCanvasActions({ journeyName, journeyBriefing, journeyLanguage, canvas, onCompose, theme }: CanvasBodyProps) {
  if (canvas.status !== "drawn") return null;
  return (
    <>
      {/*
        A drawing without standing instructions is a drawing that will not be kept, so the
        teaching gesture stays available beside the redraw gesture rather than replacing it.
      */}
      {!canvas.instructionsPresent ? (
        <div className="journey-canvas-state">
          <strong>This canvas has no standing instructions</strong>
          <p>
            Without <code>{canvas.instructionsRelativePath}</code> the agent has nothing durable to
            follow, so the next session will not know what to redraw or when.
          </p>
        </div>
      ) : null}

      <div className="journey-canvas-actions">
        <button
          type="button"
          className="secondary-button"
          onClick={() => onCompose(composeCanvasRedrawPrompt(journeyName, journeyBriefing, journeyLanguage, { theme, drawnFile: canvas.relativePath }))}
        >
          Ask the agent to redraw the canvas
        </button>
        {/* CR397: the message is safe to send again, so the gesture stays once the canvas is taught. */}
        <TeachingAction journeyName={journeyName} journeyBriefing={journeyBriefing} journeyLanguage={journeyLanguage} onCompose={onCompose} theme={theme} again={canvas.instructionsPresent} />
      </div>
      <ComposeNotice />
    </>
  );
}
