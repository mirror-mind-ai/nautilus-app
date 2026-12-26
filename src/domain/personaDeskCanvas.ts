import { normalizeJourneyCanvas, type JourneyCanvas } from "./journeyCanvas";

/**
 * RS045.CR419: the canvas a persona's desk keeps of its projects in progress, read by the native side from the desk
 * the Core recorded with the same reader as a Journey's canvas. No desk, a desk that is gone, or a canvas not drawn
 * shows no Canvas; one that is there shows it, readable or with the reason it is not.
 */
export type PersonaDeskCanvas =
  | { state: "none" }
  | { state: "gone" }
  | { state: "read"; canvas: JourneyCanvas };

export function normalizePersonaDeskCanvas(payload: unknown): PersonaDeskCanvas {
  if (!payload || typeof payload !== "object" || Array.isArray(payload)) throw new Error("The desk's canvas answer is invalid.");
  const raw = payload as Record<string, unknown>;
  if (raw.state === "none") return { state: "none" };
  if (raw.state === "gone") return { state: "gone" };
  if (raw.state === "read") return { state: "read", canvas: normalizeJourneyCanvas(raw.canvas) };
  throw new Error("The desk's canvas answer is invalid.");
}

export function personaDeskCanvasShown(answer: PersonaDeskCanvas | undefined): boolean {
  return answer?.state === "read" && answer.canvas.status !== "undrawn";
}
