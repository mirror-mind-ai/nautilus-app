// CV-021.DS-003 slice 3: the phone keeps the token the computer gave it, on this origin only, so
// the person pairs once and not at every visit. The token never goes in an address.
export const TOKEN_KEY = "mirror-pocket.token.v1";

type TokenStorage = Pick<Storage, "getItem" | "setItem" | "removeItem">;

export type TokenStore = {
  read(): string | null;
  save(token: string): void;
  forget(): void;
};

// A phone may refuse storage (a private tab, a full disk). The token then lives for this visit
// only, and the next visit asks for a new code instead of failing.
export function createTokenStore(storage: TokenStorage | null): TokenStore {
  let kept: string | null = null;
  let loaded = false;
  return {
    read() {
      if (!loaded) {
        loaded = true;
        try {
          kept = storage?.getItem(TOKEN_KEY) || null;
        } catch {
          kept = null;
        }
      }
      return kept;
    },
    save(token) {
      kept = token;
      loaded = true;
      try {
        storage?.setItem(TOKEN_KEY, token);
      } catch {
        // Kept in memory for this visit.
      }
    },
    forget() {
      kept = null;
      loaded = true;
      try {
        storage?.removeItem(TOKEN_KEY);
      } catch {
        // Nothing more can be done; the memory copy is gone.
      }
    },
  };
}

export function browserStorage(): TokenStorage | null {
  try {
    return window.localStorage;
  } catch {
    return null;
  }
}
