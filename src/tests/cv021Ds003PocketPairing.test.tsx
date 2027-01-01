import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { PairingScreen } from "../pocket/PairingScreen";
import { PAIR_PATH, submitPairing, suggestDeviceName } from "../pocket/pairing";
import { TOKEN_KEY, createTokenStore } from "../pocket/pocketToken";
import { UNPAIRED_NOTICE, openingScreen, screenAfterLoadFailure } from "../pocket/pocketSession";
import { SUBJECTS_PATH, UnpairedError, loadSubjects } from "../pocket/subjectList";

// CV-021.DS-003 slice 3: the phone's side. A phone with no token sees the pairing screen; it trades
// the computer's one-time code for a token, keeps the token on the phone, sends it as a bearer on
// every read, and goes back to pairing when the Door answers 401.

type Call = { path: string; init?: RequestInit };

function door(status: number, body: unknown, headers: Record<string, string> = {}) {
  const calls: Call[] = [];
  const request = async (path: string, init?: RequestInit) => {
    calls.push({ path, init });
    return new Response(JSON.stringify(body), { status, headers: { "content-type": "application/json", ...headers } });
  };
  return { calls, request };
}

function memoryStorage() {
  const values = new Map<string, string>();
  return {
    values,
    getItem: (key: string) => values.get(key) ?? null,
    setItem: (key: string, value: string) => void values.set(key, value),
    removeItem: (key: string) => void values.delete(key),
  };
}

const failingStorage = {
  getItem: () => { throw new Error("denied"); },
  setItem: () => { throw new Error("denied"); },
  removeItem: () => { throw new Error("denied"); },
};

const paired = {
  token: "t".repeat(43),
  device: { id: "dev1", name: "iPhone", createdAt: 1, lastUsedAt: null, expiresAt: 2, permission: "read" },
};

function headerOf(call: Call, name: string): string | null {
  return new Headers(call.init?.headers).get(name);
}

describe("CV-021.DS-003 slice 3: the token kept on the phone", () => {
  it("keeps, reads and forgets the token under one key", () => {
    const storage = memoryStorage();
    const tokens = createTokenStore(storage);
    expect(tokens.read()).toBeNull();
    tokens.save("abc");
    expect(storage.values.get(TOKEN_KEY)).toBe("abc");
    expect(createTokenStore(storage).read()).toBe("abc");
    tokens.forget();
    expect(storage.values.has(TOKEN_KEY)).toBe(false);
    expect(tokens.read()).toBeNull();
  });

  it("keeps the token for the session when the phone refuses storage", () => {
    for (const storage of [failingStorage, null]) {
      const tokens = createTokenStore(storage);
      expect(tokens.read()).toBeNull();
      tokens.save("abc");
      expect(tokens.read()).toBe("abc");
      tokens.forget();
      expect(tokens.read()).toBeNull();
    }
  });
});

describe("CV-021.DS-003 slice 3: trading the code for a token", () => {
  it("posts the code and the name to the pairing route and returns the token", async () => {
    const { calls, request } = door(200, paired);
    await expect(submitPairing({ code: "  abcd-efgh ", deviceName: " iPhone " }, request))
      .resolves.toEqual({ ok: true, token: paired.token });
    expect(PAIR_PATH).toBe("/pocket/api/v1/pair");
    expect(calls).toHaveLength(1);
    expect(calls[0].path).toBe(PAIR_PATH);
    expect(calls[0].init?.method).toBe("POST");
    expect(headerOf(calls[0], "content-type")).toBe("application/json");
    expect(JSON.parse(String(calls[0].init?.body))).toEqual({ code: "abcd-efgh", deviceName: "iPhone" });
  });

  it("asks for the code and the name before calling the computer", async () => {
    const { calls, request } = door(200, paired);
    await expect(submitPairing({ code: " ", deviceName: "iPhone" }, request))
      .resolves.toEqual({ ok: false, message: "Type the code the computer shows." });
    await expect(submitPairing({ code: "ABCDEFGH", deviceName: "  " }, request))
      .resolves.toEqual({ ok: false, message: "Give this phone a name." });
    expect(calls).toHaveLength(0);
  });

  it("says the Door's reason when the code is refused", async () => {
    const { request } = door(401, { error: "code_refused", message: "The code is not valid. Ask the computer for a new one." });
    await expect(submitPairing({ code: "WRONGXXX", deviceName: "iPhone" }, request))
      .resolves.toEqual({ ok: false, message: "The code is not valid. Ask the computer for a new one." });
  });

  it("says how long to wait after too many wrong attempts", async () => {
    const message = "Too many wrong attempts. Try again later.";
    const minutes = door(429, { error: "locked_out", message }, { "retry-after": "840" });
    await expect(submitPairing({ code: "WRONGXXX", deviceName: "iPhone" }, minutes.request))
      .resolves.toEqual({ ok: false, message: "Too many wrong attempts. Try again in 14 minutes." });
    const oneMinute = door(429, { error: "locked_out", message }, { "retry-after": "30" });
    await expect(submitPairing({ code: "WRONGXXX", deviceName: "iPhone" }, oneMinute.request))
      .resolves.toEqual({ ok: false, message: "Too many wrong attempts. Try again in 1 minute." });
    const unknown = door(429, { error: "locked_out", message });
    await expect(submitPairing({ code: "WRONGXXX", deviceName: "iPhone" }, unknown.request))
      .resolves.toEqual({ ok: false, message });
  });

  it("says when the computer does not answer or answers something else", async () => {
    await expect(submitPairing({ code: "ABCDEFGH", deviceName: "iPhone" }, async () => { throw new TypeError("offline"); }))
      .resolves.toEqual({ ok: false, message: "The computer did not answer. Check that Nautilus is open and the computer is awake." });
    const { request } = door(200, { device: paired.device });
    await expect(submitPairing({ code: "ABCDEFGH", deviceName: "iPhone" }, request))
      .resolves.toEqual({ ok: false, message: "The computer's answer was not a pairing." });
  });

  it("suggests a name from the kind of phone", () => {
    const iphone = "Mozilla/5.0 (iPhone; CPU iPhone OS 18_2 like Mac OS X) AppleWebKit/605.1.15";
    const ipad = "Mozilla/5.0 (iPad; CPU OS 18_2 like Mac OS X) AppleWebKit/605.1.15";
    const android = "Mozilla/5.0 (Linux; Android 15; Pixel 9) AppleWebKit/537.36";
    expect(suggestDeviceName(iphone)).toBe("iPhone");
    expect(suggestDeviceName(ipad)).toBe("iPad");
    expect(suggestDeviceName(android)).toBe("Android phone");
    expect(suggestDeviceName("Mozilla/5.0 (X11; Linux x86_64)")).toBe("");
  });
});

describe("CV-021.DS-003 slice 3: the token as a bearer, and a 401 back to pairing", () => {
  it("sends the token as a bearer and never in the address", async () => {
    const { calls, request } = door(200, { journeys: [], personas: [] });
    await loadSubjects("secret-token", request);
    expect(calls[0].path).toBe(SUBJECTS_PATH);
    expect(calls[0].path).not.toContain("secret-token");
    expect(headerOf(calls[0], "authorization")).toBe("Bearer secret-token");
  });

  it("tells a 401 apart from any other refusal", async () => {
    const unauthenticated = door(401, { error: "unauthenticated", message: "This device is not paired with the computer." });
    await expect(loadSubjects("old", unauthenticated.request)).rejects.toBeInstanceOf(UnpairedError);
    const other = door(503, { error: "subjects_unavailable", message: "Mirror did not answer." });
    const failure = await loadSubjects("live", other.request).catch((error: unknown) => error);
    expect(failure).not.toBeInstanceOf(UnpairedError);
    expect((failure as Error).message).toBe("Mirror did not answer.");
  });

  it("says the computer did not answer when the private network answers in its place", async () => {
    const unreachable = "The computer did not answer. Check that Nautilus is open and the computer is awake.";
    for (const status of [502, 503, 504]) {
      const gateway = async () => new Response("Bad Gateway", { status });
      await expect(loadSubjects("live", gateway)).rejects.toThrow(unreachable);
      await expect(submitPairing({ code: "ABCDEFGH", deviceName: "iPhone" }, gateway))
        .resolves.toEqual({ ok: false, message: unreachable });
    }
    const odd = async () => new Response("teapot", { status: 418 });
    await expect(loadSubjects("live", odd)).rejects.toThrow("The Door answered 418.");
  });

  it("opens on pairing without a token and on the list with one", () => {
    expect(openingScreen(null)).toEqual({ screen: "pairing", notice: null });
    expect(openingScreen("abc")).toEqual({ screen: "list" });
  });

  it("goes back to pairing on a 401 and stays on the list for any other failure", () => {
    expect(screenAfterLoadFailure(new UnpairedError())).toEqual({ screen: "pairing", notice: UNPAIRED_NOTICE });
    expect(UNPAIRED_NOTICE).toBe("This phone is no longer paired with the computer. Ask the computer for a new code.");
    expect(screenAfterLoadFailure(new Error("Mirror did not answer."))).toEqual({ screen: "list" });
  });
});

describe("CV-021.DS-003 slice 3: the pairing screen", () => {
  const idle = { code: "", deviceName: "iPhone", busy: false, error: null, notice: null };

  it("says where the code comes from and asks for it and for a name", () => {
    const html = renderToStaticMarkup(<PairingScreen form={idle} onChange={() => {}} onSubmit={() => {}} />);
    expect(html).toContain("Pair this phone");
    expect(html).toContain("Settings › Pocket");
    expect(html).toContain(">Code<");
    expect(html).toContain(">This phone&#x27;s name<");
    expect(html).toContain('value="iPhone"');
    expect(html).toContain('autoComplete="one-time-code"');
    expect(html).toContain('autoCapitalize="characters"');
    expect(html).toContain('maxLength="60"');
    expect(html).toMatch(/<button[^>]*type="submit"[^>]*>Pair<\/button>/);
  });

  it("shows the notice, the refusal and the wait while pairing", () => {
    const html = renderToStaticMarkup(
      <PairingScreen
        form={{ ...idle, notice: UNPAIRED_NOTICE, error: "The code is not valid." }}
        onChange={() => {}}
        onSubmit={() => {}}
      />,
    );
    expect(html).toContain(UNPAIRED_NOTICE);
    expect(html).toMatch(/role="alert"[^>]*>The code is not valid\.</);
    const busy = renderToStaticMarkup(<PairingScreen form={{ ...idle, busy: true }} onChange={() => {}} onSubmit={() => {}} />);
    expect(busy).toMatch(/<button[^>]*disabled=""[^>]*>Pairing…<\/button>/);
  });
});
