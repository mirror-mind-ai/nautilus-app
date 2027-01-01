import { z } from "zod";
import { DOOR_UNREACHABLE, type DoorRequest, doorRefusalMessage } from "./subjectList";

// CV-021.DS-003 slice 3: the phone trades the computer's one-time code for a token. The Door reads
// the code without case, spaces or dashes, so the phone sends what the person typed, trimmed.
export const PAIR_PATH = "/pocket/api/v1/pair";

const pairingSchema = z.object({ token: z.string().min(1) });

export type PairingInput = { code: string; deviceName: string };
export type PairingResult = { ok: true; token: string } | { ok: false; message: string };

function lockoutMessage(response: Response): string | null {
  const seconds = Number(response.headers.get("retry-after"));
  if (!Number.isFinite(seconds) || seconds <= 0) return null;
  const minutes = Math.ceil(seconds / 60);
  return `Too many wrong attempts. Try again in ${minutes} ${minutes === 1 ? "minute" : "minutes"}.`;
}

export async function submitPairing(input: PairingInput, request: DoorRequest = fetch): Promise<PairingResult> {
  const code = input.code.trim();
  const deviceName = input.deviceName.trim();
  if (!code) return { ok: false, message: "Type the code the computer shows." };
  if (!deviceName) return { ok: false, message: "Give this phone a name." };
  let response: Response;
  try {
    response = await request(PAIR_PATH, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ code, deviceName }),
    });
  } catch {
    return { ok: false, message: DOOR_UNREACHABLE };
  }
  const body: unknown = await response.json().catch(() => null);
  if (!response.ok) {
    const waited = response.status === 429 ? lockoutMessage(response) : null;
    return { ok: false, message: waited ?? doorRefusalMessage(response, body) };
  }
  const pairing = pairingSchema.safeParse(body);
  return pairing.success
    ? { ok: true, token: pairing.data.token }
    : { ok: false, message: "The computer's answer was not a pairing." };
}

// A name the person can keep or change; the computer lists the phone by it.
export function suggestDeviceName(userAgent: string): string {
  if (/iPhone/.test(userAgent)) return "iPhone";
  if (/iPad/.test(userAgent)) return "iPad";
  if (/Android/.test(userAgent)) return "Android phone";
  return "";
}
