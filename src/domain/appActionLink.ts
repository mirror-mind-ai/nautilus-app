/**
 * RS034 CR404, found in the Navigator's validation on 2026-12-29: the Create Journey form covers the chat, so a
 * person who was told what to type could not copy it from the conversation. The agent writes a link instead,
 * `[Create this Journey](<nautilus:new-journey?name=…&slug=…&description=…>)`, and the app opens the form with
 * those fields filled in. It is the only link of its kind: it fills in a form, makes nothing, and the person
 * still presses Confirm.
 */

export type NewJourneyPrefill = { name: string; slug: string; description: string };

const SCHEME = "nautilus:new-journey?";
/** The form's own limits, so a long field is cut as it would be typed. */
const MAX_NAME = 160;
const MAX_DESCRIPTION = 4000;
const MAX_SLUG = 80;

export function isNewJourneyLink(href: string): boolean {
  return newJourneyLinkPrefill(href) !== undefined;
}

/** What the link fills in, or `undefined` when it is not this link. Spaces and accents may be written as they are. */
export function newJourneyLinkPrefill(href: string): NewJourneyPrefill | undefined {
  const target = href.trim();
  if (!target.toLowerCase().startsWith(SCHEME)) return undefined;
  const fields = new Map<string, string>();
  for (const part of target.slice(SCHEME.length).split("&")) {
    const at = part.indexOf("=");
    if (at < 1) continue;
    fields.set(part.slice(0, at), decode(part.slice(at + 1)));
  }
  if (!fields.has("name") && !fields.has("slug") && !fields.has("description")) return undefined;
  return {
    name: (fields.get("name") ?? "").slice(0, MAX_NAME),
    slug: (fields.get("slug") ?? "").slice(0, MAX_SLUG),
    description: (fields.get("description") ?? "").slice(0, MAX_DESCRIPTION),
  };
}

export function newJourneyLink(prefill: NewJourneyPrefill): string {
  const field = (key: string, value: string) => `${key}=${encodeURIComponent(value)}`;
  return SCHEME + [field("name", prefill.name), field("slug", prefill.slug), field("description", prefill.description)].join("&");
}

function decode(text: string): string {
  try {
    return decodeURIComponent(text).trim();
  } catch {
    return text.trim();
  }
}
