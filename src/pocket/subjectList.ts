import { z } from "zod";

// CV-021.DS-002: the Door serves the Pocket on its own origin, so the route needs no host.
export const SUBJECTS_PATH = "/pocket/api/v1/subjects";

const subjectSchema = z.object({ id: z.string(), name: z.string(), running: z.boolean() });

const subjectListSchema = z.object({
  journeys: z.array(subjectSchema),
  personas: z.array(subjectSchema),
});

const doorErrorSchema = z.object({ error: z.string(), message: z.string() });

export type Subject = z.infer<typeof subjectSchema>;
export type SubjectList = z.infer<typeof subjectListSchema>;

export const DOOR_UNREACHABLE =
  "The computer did not answer. Check that Nautilus is open and the computer is awake.";

export function parseSubjectList(value: unknown): SubjectList {
  return subjectListSchema.parse(value);
}

export async function loadSubjects(request: (path: string) => Promise<Response> = fetch): Promise<SubjectList> {
  let response: Response;
  try {
    response = await request(SUBJECTS_PATH);
  } catch {
    throw new Error(DOOR_UNREACHABLE);
  }
  const body: unknown = await response.json().catch(() => null);
  if (!response.ok) {
    const refusal = doorErrorSchema.safeParse(body);
    throw new Error(refusal.success ? refusal.data.message : `The Door answered ${response.status}.`);
  }
  return parseSubjectList(body);
}
