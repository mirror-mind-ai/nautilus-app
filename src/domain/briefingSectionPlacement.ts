import { briefingSections } from "./journeyBriefing";

/**
 * CV-015.DS-002.TS-4: how the app puts the sections it owns into a briefing, shared by a Journey's
 * (CV-017.DS-002) and a persona's desk. A section with the same heading is replaced where it is; a missing
 * one goes before the `before` heading when the briefing has it, or at the end. Every other line stays as
 * it was, and so do the line endings. An empty briefing becomes the owned sections, in order. Taken out of
 * `journeyWorkingAgreement.ts` unchanged; TS-6's fixture holds a Journey's output to what it was.
 */
export type OwnedSection = readonly [heading: string, text: string];

const blank = (line: string) => line.trim() === "";

export function withOwnedSections(content: string, owned: readonly OwnedSection[], before?: string): string {
  const windows = content.includes("\r\n");
  const placed = placeOwnedSections(windows ? content.replace(/\r\n/g, "\n") : content, owned, before);
  return windows ? placed.replace(/\n/g, "\r\n") : placed;
}

function placeOwnedSections(content: string, owned: readonly OwnedSection[], before: string | undefined): string {
  if (blank(content)) return owned.map(([, text]) => text).join("\n\n");
  let lines = content.split("\n");
  const missing: string[] = [];
  for (const [heading, text] of owned) {
    const section = briefingSections(lines.join("\n")).find((each) => each.heading === heading);
    if (!section) {
      missing.push(text);
      continue;
    }
    // The blank lines before the next heading are the separation, not the section.
    let end = section.end;
    while (end > section.start + 1 && blank(lines[end - 1])) end -= 1;
    lines = [...lines.slice(0, section.start), ...text.split("\n"), ...lines.slice(end)];
  }
  if (missing.length === 0) return lines.join("\n");

  const block = missing.join("\n\n").split("\n");
  const anchor = before === undefined ? undefined : briefingSections(lines.join("\n")).find((each) => each.heading === before);
  if (anchor) {
    const above = lines.slice(0, anchor.start);
    const gap = above.length > 0 && !blank(above[above.length - 1]) ? [""] : [];
    return [...above, ...gap, ...block, "", ...lines.slice(anchor.start)].join("\n");
  }
  const endsWithNewline = content.endsWith("\n");
  if (endsWithNewline) lines = lines.slice(0, -1);
  const gap = lines.length > 0 && !blank(lines[lines.length - 1]) ? [""] : [];
  return [...lines, ...gap, ...block, ...(endsWithNewline ? [""] : [])].join("\n");
}
