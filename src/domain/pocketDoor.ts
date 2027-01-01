import { z } from "zod";

// CV-021.DS-003 slice 2: what Settings › Pocket reads from the app's Door (`pocket_control.rs`) and
// what each of its gestures does. Kept apart from the panel so every gesture is tested without a
// window: the panel only shows a state and sends actions.

const permissionSchema = z.enum(["read", "write"]);

const deviceSchema = z
  .object({
    id: z.string(),
    name: z.string(),
    createdAt: z.number(),
    lastUsedAt: z.number().nullable(),
    expiresAt: z.number(),
    permission: permissionSchema,
  })
  .strict();

const statusSchema = z
  .object({
    available: z.boolean(),
    open: z.boolean(),
    address: z.string().nullable(),
    privateName: z.string().nullable(),
    autoOffMinutes: z.number().int().nullable(),
    closesAt: z.number().nullable(),
    devices: z.array(deviceSchema),
    devicesError: z.string().nullable(),
  })
  .strict();

const issuedCodeSchema = z.object({ code: z.string(), expiresAt: z.number() }).strict();

const requestRecordSchema = z
  .object({ at: z.number(), deviceId: z.string().nullable(), method: z.string(), route: z.string(), status: z.number() })
  .strict();

export type Permission = z.infer<typeof permissionSchema>;
export type PocketDevice = z.infer<typeof deviceSchema>;
export type PocketStatus = z.infer<typeof statusSchema>;
export type IssuedCode = z.infer<typeof issuedCodeSchema>;
export type RequestRecord = z.infer<typeof requestRecordSchema>;

export const parsePocketStatus = (value: unknown): PocketStatus => statusSchema.parse(value);
export const parseIssuedCode = (value: unknown): IssuedCode => issuedCodeSchema.parse(value);
export const parseRequestRecords = (value: unknown): RequestRecord[] => z.array(requestRecordSchema).parse(value);

/** The timer's choices, the app's `AUTO_OFF_CHOICES` with Off first, which is the default. */
export const AUTO_OFF_CHOICES: ReadonlyArray<{ minutes: number | null; label: string }> = [
  { minutes: null, label: "Off" },
  { minutes: 15, label: "After 15 minutes" },
  { minutes: 60, label: "After 1 hour" },
  { minutes: 240, label: "After 4 hours" },
];

export type PocketApi = {
  status(): Promise<PocketStatus>;
  setOpen(open: boolean): Promise<PocketStatus>;
  issueCode(): Promise<IssuedCode>;
  saveSettings(privateName: string, autoOffMinutes: number | null): Promise<PocketStatus>;
  revoke(deviceId: string): Promise<PocketStatus>;
  setPermission(deviceId: string, permission: Permission): Promise<PocketStatus>;
  requests(): Promise<RequestRecord[]>;
};

export type PocketState = {
  status: PocketStatus | null;
  requests: RequestRecord[];
  code: IssuedCode | null;
  nameDraft: string;
  timerDraft: number | null;
  /** The device whose promotion to write waits for the person's confirmation. */
  confirmingWrite: string | null;
  error: string | null;
};

export const initialPocketState: PocketState = {
  status: null,
  requests: [],
  code: null,
  nameDraft: "",
  timerDraft: null,
  confirmingWrite: null,
  error: null,
};

export type PocketAction =
  | { type: "load" }
  | { type: "refresh" }
  | { type: "toggle" }
  | { type: "issueCode" }
  | { type: "setNameDraft"; value: string }
  | { type: "setTimerDraft"; minutes: number | null }
  | { type: "saveSettings" }
  | { type: "askWrite"; deviceId: string }
  | { type: "cancelWrite" }
  | { type: "confirmWrite" }
  | { type: "makeReadOnly"; deviceId: string }
  | { type: "revoke"; deviceId: string };

function messageOf(error: unknown): string {
  if (typeof error === "string") return error;
  if (error instanceof Error) return error.message;
  return "The app did not answer.";
}

/** A status read back: a closed Door shows no code. */
function withStatus(state: PocketState, status: PocketStatus): PocketState {
  return { ...state, status, code: status.open ? state.code : null, error: null };
}

export async function pocketAction(api: PocketApi, state: PocketState, action: PocketAction): Promise<PocketState> {
  switch (action.type) {
    case "setNameDraft":
      return { ...state, nameDraft: action.value };
    case "setTimerDraft":
      return { ...state, timerDraft: action.minutes };
    case "askWrite":
      return { ...state, confirmingWrite: action.deviceId };
    case "cancelWrite":
      return { ...state, confirmingWrite: null };
    default:
      break;
  }
  try {
    switch (action.type) {
      case "load": {
        const [status, requests] = await Promise.all([api.status(), api.requests()]);
        return { ...withStatus(state, status), requests, nameDraft: status.privateName ?? "", timerDraft: status.autoOffMinutes };
      }
      case "refresh": {
        const [status, requests] = await Promise.all([api.status(), api.requests()]);
        return { ...withStatus(state, status), requests, error: state.error };
      }
      case "toggle": {
        const status = await api.setOpen(!(state.status?.open ?? false));
        return { ...withStatus(state, status), code: null };
      }
      case "issueCode":
        return { ...state, code: await api.issueCode(), error: null };
      case "saveSettings": {
        const status = await api.saveSettings(state.nameDraft, state.timerDraft);
        return { ...withStatus(state, status), nameDraft: status.privateName ?? "", timerDraft: status.autoOffMinutes };
      }
      case "confirmWrite": {
        if (!state.confirmingWrite) return state;
        const status = await api.setPermission(state.confirmingWrite, "write");
        return { ...withStatus(state, status), confirmingWrite: null };
      }
      case "makeReadOnly":
        return withStatus(state, await api.setPermission(action.deviceId, "read"));
      case "revoke":
        return { ...withStatus(state, await api.revoke(action.deviceId)), confirmingWrite: null };
    }
  } catch (error) {
    return { ...state, error: messageOf(error) };
  }
}

export function requestDeviceName(record: RequestRecord, devices: PocketDevice[]): string {
  if (record.deviceId === null) return "No device";
  return devices.find((device) => device.id === record.deviceId)?.name ?? "A removed device";
}

/** The address the phone opens, when the person has given the computer's name. */
export function phoneAddress(privateName: string | null): string | null {
  return privateName ? `https://${privateName}/pocket/` : null;
}
