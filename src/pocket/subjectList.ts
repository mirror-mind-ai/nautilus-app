import { z } from "zod";

// CV-021.DS-002: the Door serves the Pocket on its own origin, so the route needs no host.
export const SUBJECTS_PATH = "/pocket/api/v1/subjects";

const subjectSchema = z.object({
  id: z.string(),
  name: z.string(),
  running: z.boolean(),
  // CV-021.DS-008: how the subject looks, each absent when the computer keeps nothing for it.
  lastTurnAt: z.string().optional(),
  phrase: z.string().optional(),
  /** The tag of the subject's picture, fetched from its route. */
  picture: z.string().optional(),
  /** A Journey's system icon, by the id the window keeps. */
  icon: z.string().optional(),
});

const subjectListSchema = z.object({
  journeys: z.array(subjectSchema),
  personas: z.array(subjectSchema),
  /** CV-021.DS-008: the tag of the person's own photo. */
  me: z.string().optional(),
});

const doorErrorSchema = z.object({ error: z.string(), message: z.string() });

export type Subject = z.infer<typeof subjectSchema>;
export type SubjectList = z.infer<typeof subjectListSchema>;
export type DoorRequest = (path: string, init?: RequestInit) => Promise<Response>;

export const DOOR_UNREACHABLE =
  "The computer did not answer. Check that Nautilus is open and the computer is awake.";

// CV-021.DS-003 slice 3: the Door no longer knows this phone (revoked, expired, another Mirror
// bound), so the only way forward is a new pairing.
export class UnpairedError extends Error {
  constructor() {
    super("This phone is not paired with the computer.");
    this.name = "UnpairedError";
  }
}

// CV-021.DS-003 slice 3: with the Door closed, the private network's proxy answers in its place
// (502 to 504, with no Door body). For the person that is the computer not answering.
export function doorRefusalMessage(response: Response, body: unknown): string {
  const refusal = doorErrorSchema.safeParse(body);
  if (refusal.success) return refusal.data.message;
  return response.status >= 502 && response.status <= 504 ? DOOR_UNREACHABLE : `The Door answered ${response.status}.`;
}

export function parseSubjectList(value: unknown): SubjectList {
  return subjectListSchema.parse(value);
}

export async function loadSubjects(token: string, request: DoorRequest = fetch): Promise<SubjectList> {
  let response: Response;
  try {
    response = await request(SUBJECTS_PATH, { headers: { Authorization: `Bearer ${token}` } });
  } catch {
    throw new Error(DOOR_UNREACHABLE);
  }
  if (response.status === 401) throw new UnpairedError();
  const body: unknown = await response.json().catch(() => null);
  if (!response.ok) throw new Error(doorRefusalMessage(response, body));
  return parseSubjectList(body);
}
