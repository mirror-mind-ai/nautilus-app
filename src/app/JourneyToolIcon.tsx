/**
 * CR368: the Journeys tab's choices drawn as small icons; their words are the hint and the
 * accessible name, so the tools stay on one line at the sidebar's narrowest width.
 */
export type JourneyToolIconName = "list" | "tree" | "recent" | "name";

export const JOURNEY_TOOL_LABELS: Record<JourneyToolIconName, string> = {
  list: "List",
  tree: "Tree",
  recent: "Recent",
  name: "A–Z",
};

const PATHS: Record<JourneyToolIconName, string> = {
  // Three rows, each with its card's mark.
  list: "M2.5 3.5h1M6 3.5h7.5M2.5 8h1M6 8h7.5M2.5 12.5h1M6 12.5h7.5",
  // A parent row, and two rows hanging from it, indented, the last on an elbow.
  tree: "M2.5 3h7M4.5 5v5.5a1.5 1.5 0 0 0 1.5 1.5h1.5M4.5 8h3M10 8h3.5M10 12h3.5",
  // A clock.
  recent: "M8 2.5a5.5 5.5 0 1 1 0 11a5.5 5.5 0 0 1 0-11M8 5v3l2 1.5",
  // An A over a Z, and the arrow of the order.
  name: "M2.5 7l2-4.5 2 4.5M3.2 5.5h2.6M2.5 9.5h4l-4 4h4M11.5 2.5v11M9.5 11.5l2 2 2-2",
};

export function JourneyToolIcon({ name }: { name: JourneyToolIconName }) {
  return (
    <svg
      aria-hidden="true"
      className="journey-tool-icon"
      viewBox="0 0 16 16"
      width="14"
      height="14"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.4"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d={PATHS[name]} />
    </svg>
  );
}
