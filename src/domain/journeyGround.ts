import { journeyAdministrationError } from "./journeyMutation";

/**
 * CV-017.DS-001.TS-3: the create path of a Journey. Mirror's Core registers only a folder that
 * exists, so the folder and the five starting files are made first and `create_journey` is sent
 * after, with the folder the native command answered. A registration that is refused leaves the
 * folder where it is; nothing is ever removed.
 */
export type JourneyGroundRequest = {
  slug: string;
  name: string;
  description: string;
  parentId: string | null;
  /** A folder the person chose; absent when the tree plans it. */
  folder?: string;
};

/** What the native command made and what it found already there. */
export type JourneyGround = {
  folder: string;
  foldersCreated: string[];
  created: string[];
  leftAlone: string[];
};

/** The ground a refused attempt made, kept so a second attempt does not make it again. */
export type RememberedGround = { key: string; ground: JourneyGround };

export function groundRequestFor(form: { slug: string; name: string; description: string; parentId: string | null; projectPath: string }): JourneyGroundRequest {
  const folder = form.projectPath.trim();
  return {
    slug: form.slug.trim(),
    name: form.name.trim(),
    description: form.description.trim(),
    parentId: form.parentId,
    ...(folder ? { folder } : {}),
  };
}

/** Two requests with the same key would make the same folder. */
export function groundKey(request: JourneyGroundRequest): string {
  return JSON.stringify([request.slug, request.parentId, request.folder ?? null]);
}

export function keptGroundMessage(folder: string, reason?: string, ground?: JourneyGround): string {
  const nothingMade = ground !== undefined && ground.foldersCreated.length === 0 && ground.created.length === 0;
  const where = nothingMade ? `The folder ${folder} already held everything and stays as it is.` : `The folder ${folder} was made and stays there.`;
  return reason ? `${where} Mirror did not create the Journey: ${reason} Nothing was removed.` : `${where} Nothing was removed.`;
}

export type CreateWithGroundDeps = {
  makeGround: (request: JourneyGroundRequest) => Promise<JourneyGround>;
  /** Sends `create_journey`; calls `onRefused` with the words of a refusal it shows in the dialog. */
  register: (payload: Record<string, unknown>, onRefused: (message: string) => void) => Promise<boolean>;
  remember: (ground: RememberedGround | null) => void;
  fail: (message: string) => void;
  note: (message: string) => void;
};

/** Plan and make the ground, then register. True only when the Journey was registered. */
export async function createJourneyWithGround(
  deps: CreateWithGroundDeps,
  input: { request: JourneyGroundRequest; payload: Record<string, unknown>; remembered: RememberedGround | null },
): Promise<boolean> {
  const key = groundKey(input.request);
  let ground: JourneyGround;
  if (input.remembered?.key === key) {
    ground = input.remembered.ground;
  } else {
    try {
      ground = await deps.makeGround(input.request);
    } catch (error) {
      deps.fail(journeyAdministrationError(error));
      return false;
    }
    deps.remember({ key, ground });
  }
  let said = false;
  const registered = await deps.register({ ...input.payload, projectPath: ground.folder }, (reason) => {
    said = true;
    deps.fail(keptGroundMessage(ground.folder, reason, ground));
  });
  if (registered) {
    deps.remember(null);
    return true;
  }
  if (!said) deps.note(keptGroundMessage(ground.folder, undefined, ground));
  return false;
}

/** CV-017.DS-001.US-1: what the form reads before it creates anything. */
export type JourneyGroundPreview = {
  folder: string;
  source: "inside_parent" | "shared_root" | "default_root" | "chosen";
  existing: "nothing" | "empty_folder" | "folder_with_files" | "not_a_folder" | "link";
  /** The starting files the folder lacks, as paths inside it. */
  wouldAdd: string[];
  /** The starting files already there, which stay as they are. */
  alreadyThere: string[];
};

export type JourneyGroundChoice = "make" | "existing";

export function groundSourceLine(source: JourneyGroundPreview["source"]): string {
  switch (source) {
    case "inside_parent": return "Inside its parent's folder.";
    case "shared_root": return "Next to your other root Journeys.";
    case "default_root": return "Under Mirror Journeys, where a Journey with no other home lives.";
    case "chosen": return "The folder you chose.";
  }
}

/** What is at the folder now and what the create would do about it, as sentences for the form. */
export function describeGroundPreview(preview: JourneyGroundPreview, choice: JourneyGroundChoice): string[] {
  if (preview.existing === "link") return ["That path is a link, and a Journey's folder is not made through a link."];
  if (preview.existing === "not_a_folder") return ["That path is a file, not a folder."];
  if (preview.existing === "folder_with_files" && choice === "make") {
    return [
      "That folder already exists and holds files.",
      "The Journey is not created there unless you choose it with Use an existing folder.",
    ];
  }
  const lines: string[] = [];
  if (preview.existing === "nothing") lines.push("Nothing is there yet.");
  if (preview.existing === "empty_folder") lines.push("The folder exists and is empty.");
  if (preview.wouldAdd.length > 0) lines.push(`These starting files will be added: ${preview.wouldAdd.join(", ")}.`);
  else lines.push("Everything is already there.");
  if (preview.alreadyThere.length > 0 && preview.wouldAdd.length > 0) lines.push(`Already there, left as it is: ${preview.alreadyThere.join(", ")}.`);
  if (choice === "existing") lines.push("Nothing in the folder will change.");
  return lines;
}
