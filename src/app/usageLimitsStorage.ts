import { parseStoredUsageLimits, type UsageLimitsByProvider } from "../domain/usageLimits";

const USAGE_LIMITS_KEY = "mirror-desktop:usage-limits:v1";

/** The limits read while the app was last open: an account's windows outlive the app's process. */
export function loadUsageLimits(): UsageLimitsByProvider {
  try {
    return parseStoredUsageLimits(window.localStorage.getItem(USAGE_LIMITS_KEY));
  } catch {
    return {};
  }
}

export function saveUsageLimits(limits: UsageLimitsByProvider): void {
  try {
    window.localStorage.setItem(USAGE_LIMITS_KEY, JSON.stringify(limits));
  } catch {
    // The readings in memory remain usable when persistence is unavailable.
  }
}
