import type { ReactNode } from "react";
import { JourneyLanguageField } from "./JourneyLanguageField";

export type NewJourneyParentOption = { id: string; name: string; depth: number };

/**
 * CR440 (findings 2 and 3): the fields of the New Journey form. The person decides a name and a
 * description; the slug (proposed from the name, as a persona's id is), the language, the parent and the
 * folder come already chosen and wait under More options, closed until the person opens it or a field
 * inside it is not valid.
 */
export function NewJourneyFields(props: {
  name: string;
  onName: (name: string) => void;
  slug: string;
  onSlug: (slug: string) => void;
  description: string;
  onDescription: (description: string) => void;
  language: string | undefined;
  onLanguage: (code: string) => void;
  parent: string;
  onParent: (parentId: string) => void;
  parents: NewJourneyParentOption[];
  /** The folder choice, `JourneyGroundField`, built by the dialog that owns its preview. */
  ground: ReactNode;
  moreOpen: boolean;
  onMoreOpen: (open: boolean) => void;
  disabled?: boolean;
}) {
  return (
    <>
      <label>Name<input value={props.name} onChange={(event) => props.onName(event.target.value)} required maxLength={160} autoFocus /></label>
      <label>Description<textarea value={props.description} onChange={(event) => props.onDescription(event.target.value)} required minLength={20} maxLength={4000} /></label>
      <details className="journey-admin-more" open={props.moreOpen} onToggle={(event) => props.onMoreOpen(event.currentTarget.open)}>
        <summary>More options</summary>
        <div className="journey-admin-more-fields">
          <label>Slug<input value={props.slug} onChange={(event) => props.onSlug(event.target.value)} required pattern="[a-z0-9][a-z0-9-]{1,78}[a-z0-9]" /></label>
          <JourneyLanguageField mode="create" code={props.language} onChange={props.onLanguage} disabled={props.disabled ?? false} />
          <label>Parent<select value={props.parent} onChange={(event) => props.onParent(event.target.value)}>
            <option value="">Root</option>
            {props.parents.map((journey) => (
              <option key={journey.id} value={journey.id}>{"—".repeat(journey.depth)} {journey.name}</option>
            ))}
          </select></label>
          {props.ground}
        </div>
      </details>
    </>
  );
}
