import { journeyAdministrationError } from "./journeyMutation";
import { ENGLISH, type JourneyLanguage } from "./journeyLanguages";

/**
 * CV-017.DS-001.TS-3: the create path of a Journey. Mirror's Core registers only a folder that
 * exists, so the folder is made first, empty, and `create_journey` is sent after it with the folder
 * the native command answered. Only when the Core accepts the Journey does the folder get its three
 * folders and five starting files. A Journey the Core refuses leaves nothing on disk: the native side
 * takes the empty folder back, and only an empty one, so nothing with content in it can be lost.
 */
export type JourneyGroundRequest = {
  slug: string;
  name: string;
  description: string;
  parentId: string | null;
  /** A folder the person chose; absent when the tree plans it. */
  folder?: string;
};

/** What the native command made ready before the Core was asked. */
export type PreparedGround = {
  folder: string;
  /** The folders this call made: empty when the folder was already there. */
  foldersCreated: string[];
};

/** What settling the folder did, once the Core had answered. */
export type SettledGround = {
  folder: string;
  foldersCreated: string[];
  created: string[];
  leftAlone: string[];
  /** Folders a refusal could not remove because something is in them. */
  kept: string[];
};

export type GroundOutcome = "registered" | "refused";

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

function folderKey(path: string): string {
  const slashed = path.trim().replace(/\\/g, "/").replace(/\/+$/, "");
  return /^[a-z]:\//i.test(slashed) ? slashed.toLowerCase() : slashed;
}

/** Whether a registered Journey is the one created for this folder: the same folder, not only the same id. */
export function registeredWithFolder(journey: { projectPath?: string } | undefined, folder: string): boolean {
  const path = journey?.projectPath;
  return Boolean(path) && folderKey(path as string) === folderKey(folder);
}

/** What the dialog says once a refused Journey's folder has been given back. */
export function refusedGroundMessage(reason: string | undefined, kept: string[]): string | undefined {
  if (kept.length > 0) {
    const stays = `The folder ${kept[kept.length - 1]} stays, because something is in it.`;
    return reason ? `${reason} ${stays}` : stays;
  }
  return reason ? `${reason} Nothing was created.` : undefined;
}

export type CreateWithGroundDeps = {
  prepare: (request: JourneyGroundRequest) => Promise<PreparedGround>;
  /** Sends `create_journey`; calls `onRefused` with the words of a refusal it shows in the dialog. */
  register: (payload: Record<string, unknown>, onRefused: (message: string) => void) => Promise<boolean>;
  /**
   * Whether Mirror holds this Journey now, read fresh: the id and the folder that was made for it. An id alone
   * would take an older Journey with the same id for the new one. Null when that could not be read.
   */
  isRegistered: (slug: string, folder: string) => Promise<boolean | null>;
  /** CV-017.DS-003.TS-3: `language` is the Journey's language code; the starting files are written in it. */
  settle: (input: { folder: string; name: string; description: string; outcome: GroundOutcome; language: string }) => Promise<SettledGround>;
  /** CV-017.DS-002.TS-2: writes the app's two sections into the new Journey's briefing, in its language (DS-003). */
  writeAgreement: (slug: string, language: JourneyLanguage) => Promise<unknown>;
  /** CV-017.DS-003.US-1: keeps the Journey's language (TS-2), once Mirror holds the Journey. */
  keepLanguage: (slug: string, language: JourneyLanguage) => void;
  /** A passing line while the briefing is written, and one once it is. */
  progress: (message: string, phase: "working" | "done") => void;
  /** The dialog is open: a message shown with the form. */
  fail: (message: string) => void;
  note: (message: string) => void;
  /** The dialog has closed on a success: a message the tree shows. */
  report: (message: string) => void;
};

function asSentence(text: string): string {
  return /[.!?]$/.test(text.trim()) ? text.trim() : `${text.trim()}.`;
}

/**
 * CV-017.DS-002.TS-2: the fourth step, after the folder. Each write copies the whole Mirror database
 * first, so the tree says it is writing; the words of a failure come back for the caller to place.
 */
async function writeAgreementOf(deps: CreateWithGroundDeps, request: JourneyGroundRequest, language: JourneyLanguage): Promise<string | undefined> {
  deps.progress(`Writing the working agreement into the briefing of ${request.name}…`, "working");
  try {
    await deps.writeAgreement(request.slug, language);
  } catch (error) {
    return journeyAdministrationError(error);
  }
  deps.progress(`The working agreement is in the briefing of ${request.name}.`, "done");
  return undefined;
}

/** Make the folder, register, then fill it or give it back. True only when the Journey was registered. */
export async function createJourneyWithGround(
  deps: CreateWithGroundDeps,
  input: { request: JourneyGroundRequest; payload: Record<string, unknown>; language?: JourneyLanguage },
): Promise<boolean> {
  const { request } = input;
  const language = input.language ?? ENGLISH;
  const settleInput = { name: request.name, description: request.description, language: language.code };
  let prepared: PreparedGround;
  try {
    prepared = await deps.prepare(request);
  } catch (error) {
    deps.fail(journeyAdministrationError(error));
    return false;
  }
  const folder = prepared.folder;
  let reason: string | undefined;
  const registered = await deps.register({ ...input.payload, projectPath: folder }, (said) => { reason = said; });
  if (registered) {
    deps.keepLanguage(request.slug, language);
    let filesProblem: string | undefined;
    try {
      await deps.settle({ folder, ...settleInput, outcome: "registered" });
    } catch (error) {
      filesProblem = `The Journey was created in ${folder}, but its starting files could not all be made: ${journeyAdministrationError(error)}`;
    }
    const agreementProblem = await writeAgreementOf(deps, request, language);
    if (filesProblem && agreementProblem) {
      deps.report(`${asSentence(filesProblem)} Its working agreement could not be written into its briefing either: ${agreementProblem}`);
    } else if (filesProblem) {
      deps.report(filesProblem);
    } else if (agreementProblem) {
      deps.report(`The Journey was created in ${folder}, but its working agreement could not be written into its briefing: ${agreementProblem}`);
    }
    return true;
  }

  // Not registered as far as the form knows. The Core is asked again before a folder is given back, so a
  // Journey Mirror did create is never left with its folder taken away.
  const held = await deps.isRegistered(request.slug, folder).catch(() => null);
  if (held === null) {
    deps.note(`Nautilus could not confirm whether Mirror created the Journey, so ${folder} was left as it is.`);
    return false;
  }
  if (held) {
    deps.keepLanguage(request.slug, language);
    try {
      await deps.settle({ folder, ...settleInput, outcome: "registered" });
      deps.note("Mirror did create this Journey after all, so its folder was kept and its starting files were made.");
    } catch (error) {
      deps.note(`Mirror did create this Journey after all, but its starting files could not all be made in ${folder}: ${journeyAdministrationError(error)}`);
    }
    const agreementProblem = await writeAgreementOf(deps, request, language);
    if (agreementProblem) deps.note(`Its working agreement could not be written into its briefing: ${agreementProblem}`);
    return false;
  }
  try {
    const given = await deps.settle({ folder, ...settleInput, outcome: "refused" });
    const message = refusedGroundMessage(reason, given.kept);
    if (message) deps.fail(message);
  } catch (error) {
    deps.fail(`${reason ? `${reason} ` : ""}The folder ${folder} could not be given back: ${journeyAdministrationError(error)}`);
  }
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

/**
 * What is at the folder now and what the create would do about it, as sentences for the form. What will be
 * made and what is already there are two lines that do not mix (the Navigator's validation, 2026-11-30).
 */
export function describeGroundPreview(preview: JourneyGroundPreview, choice: JourneyGroundChoice): string[] {
  if (preview.existing === "link") return ["That path is a link, and a Journey's folder is not made through a link."];
  if (preview.existing === "not_a_folder") return ["That path is a file, not a folder."];
  if (preview.existing === "folder_with_files" && choice === "make") {
    return [
      "That folder already exists and holds files.",
      "The Journey is not created there unless you choose it with Use an existing folder.",
    ];
  }
  if (preview.existing === "nothing") return ["A new folder, with the five starting files."];
  if (preview.existing === "empty_folder") return ["The folder exists and is empty. It gets the five starting files."];
  if (preview.wouldAdd.length === 0) return ["Everything is already there. Nothing will be added."];
  const lines = [`Will add: ${preview.wouldAdd.join(", ")}.`];
  if (preview.alreadyThere.length > 0) lines.push(`Already there, kept: ${preview.alreadyThere.join(", ")}.`);
  return lines;
}
