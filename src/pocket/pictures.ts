import type { SubjectList } from "./subjectList";
import type { DoorRequest } from "./subjectList";

// CV-021.DS-008: the pictures the window shows, fetched with the token (an image element cannot send
// it) and kept by the tag the list carries, so a picture is fetched again only when it changed.

export type PictureOwner = { kind: "me" } | { kind: "journey" | "persona"; id: string };

export function picturePath(owner: PictureOwner): string {
  return owner.kind === "me" ? "/pocket/api/v1/pictures/me" : `/pocket/api/v1/pictures/${owner.kind}/${encodeURIComponent(owner.id)}`;
}

/** Every picture the list names, with its tag. */
export function picturesOf(list: SubjectList): { owner: PictureOwner; tag: string }[] {
  const subjects = (kind: "journey" | "persona", subjects: SubjectList["journeys"]) =>
    subjects.flatMap((subject) => (subject.picture ? [{ owner: { kind, id: subject.id }, tag: subject.picture }] : []));
  return [
    ...(list.me ? [{ owner: { kind: "me" } as PictureOwner, tag: list.me }] : []),
    ...subjects("journey", list.journeys),
    ...subjects("persona", list.personas),
  ];
}

export type PictureStore = {
  /** The picture already fetched under this tag, or nothing. */
  shown: (owner: PictureOwner, tag: string) => string | undefined;
  /** Fetches the picture when it is not kept under this tag; nothing when the computer keeps none or did not answer. */
  load: (token: string, owner: PictureOwner, tag: string) => Promise<string | undefined>;
};

export function createPictureStore(
  request: DoorRequest = fetch,
  toUrl: (blob: Blob) => string = (blob) => URL.createObjectURL(blob),
  release: (url: string) => void = (url) => URL.revokeObjectURL(url),
): PictureStore {
  const kept = new Map<string, { tag: string; url: string }>();
  const shown = (owner: PictureOwner, tag: string) => {
    const picture = kept.get(picturePath(owner));
    return picture?.tag === tag ? picture.url : undefined;
  };
  const load = async (token: string, owner: PictureOwner, tag: string) => {
    const already = shown(owner, tag);
    if (already) return already;
    const path = picturePath(owner);
    try {
      const response = await request(path, { headers: { Authorization: `Bearer ${token}` } });
      if (!response.ok) return undefined;
      const url = toUrl(await response.blob());
      const previous = kept.get(path);
      kept.set(path, { tag, url });
      if (previous) release(previous.url);
      return url;
    } catch {
      return undefined;
    }
  };
  return { shown, load };
}
