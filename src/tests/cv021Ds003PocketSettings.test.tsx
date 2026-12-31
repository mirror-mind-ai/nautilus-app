import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import {
  AUTO_OFF_CHOICES,
  initialPocketState,
  parsePocketStatus,
  pocketAction,
  requestDeviceName,
  type PocketApi,
  type PocketState,
  type PocketStatus,
} from "../domain/pocketDoor";
import { PocketSettingsView } from "../app/PocketSettings";
import { nextSettingsTab, settingsTabs, settingsTabsFor, SettingsTabList } from "../app/SettingsTabList";
import appSource from "../app/App.tsx?raw";

// CV-021.DS-003 slice 2: Settings › Pocket, on the Development channel only. The person turns the
// Door on and off, gives the computer's name in the private network, gets a one-time code, sees the
// paired devices of this Mirror, promotes one to write only after confirming, revokes one, and reads
// the request log.

const closed: PocketStatus = {
  available: true,
  open: false,
  address: "127.0.0.1:47615",
  privateName: null,
  autoOffMinutes: null,
  closesAt: null,
  devices: [],
  devicesError: null,
};

const phone = {
  id: "dev-1",
  name: "My phone",
  createdAt: 1_798_675_200_000,
  lastUsedAt: null,
  expiresAt: 1_801_267_200_000,
  permission: "read" as const,
};

function fakeApi(overrides: Partial<PocketApi> = {}): PocketApi & { calls: string[] } {
  const calls: string[] = [];
  let status = closed;
  const api: PocketApi & { calls: string[] } = {
    calls,
    status: async () => (calls.push("status"), status),
    setOpen: async (open) => (calls.push(`setOpen:${open}`), (status = { ...status, open })),
    issueCode: async () => (calls.push("issueCode"), { code: "ABCD2345", expiresAt: 1_798_675_500_000 }),
    saveSettings: async (name, minutes) => (
      calls.push(`saveSettings:${name}:${minutes}`), (status = { ...status, privateName: name || null, autoOffMinutes: minutes })
    ),
    revoke: async (id) => (calls.push(`revoke:${id}`), (status = { ...status, devices: [] })),
    setPermission: async (id, permission) => (
      calls.push(`setPermission:${id}:${permission}`),
      (status = { ...status, devices: status.devices.map((device) => (device.id === id ? { ...device, permission } : device)) })
    ),
    requests: async () => (calls.push("requests"), []),
    ...overrides,
  };
  return api;
}

const ready = (status: PocketStatus, extra: Partial<PocketState> = {}): PocketState => ({ ...initialPocketState, status, ...extra });

describe("CV-021.DS-003 the Pocket tab", () => {
  it("appears after Chambers only where the Door exists, and arrow keys walk the tabs shown", () => {
    expect(settingsTabsFor({ pocket: false })).toEqual(settingsTabs);
    const withPocket = settingsTabsFor({ pocket: true }).map((tab) => tab.id);
    expect(withPocket).toEqual(["models", "mirror", "you", "voice", "chambers", "pocket", "updates", "advanced", "diagnostics"]);
    expect(nextSettingsTab("chambers", "ArrowRight", settingsTabsFor({ pocket: true }))).toBe("pocket");
    expect(nextSettingsTab("chambers", "ArrowRight")).toBe("updates");
    const html = renderToStaticMarkup(<SettingsTabList selected="pocket" onSelect={() => undefined} tabs={settingsTabsFor({ pocket: true })} />);
    expect(html).toContain('aria-controls="settings-panel-pocket"');
    expect(html).toContain(">Pocket<");
  });

  it("is wired into Settings on the Development channel", () => {
    expect(appSource).toContain('settingsTab === "pocket"');
    expect(appSource).toContain('id="settings-panel-pocket"');
    expect(appSource).toContain("settingsTabsFor({ pocket: developmentChannel })");
  });

  it("reads the app's status strictly", () => {
    expect(parsePocketStatus({ ...closed, devices: [phone] })).toEqual({ ...closed, devices: [phone] });
    expect(() => parsePocketStatus({ ...closed, open: "yes" })).toThrow();
    expect(() => parsePocketStatus({ ...closed, devices: [{ ...phone, permission: "admin" }] })).toThrow();
  });

  it("offers the timer off by default, then fifteen minutes, an hour and four hours", () => {
    expect(AUTO_OFF_CHOICES.map((choice) => [choice.minutes, choice.label])).toEqual([
      [null, "Off"],
      [15, "After 15 minutes"],
      [60, "After 1 hour"],
      [240, "After 4 hours"],
    ]);
  });
});

describe("CV-021.DS-003 the Pocket actions", () => {
  it("loads the status, the request log and the name into the field", async () => {
    const api = fakeApi({ status: async () => ({ ...closed, privateName: "computer.example-net.ts.net" }) });
    const state = await pocketAction(api, initialPocketState, { type: "load" });
    expect(state.status?.privateName).toBe("computer.example-net.ts.net");
    expect(state.nameDraft).toBe("computer.example-net.ts.net");
    expect(state.requests).toEqual([]);
  });

  it("turns the Door on and off, and turning it off drops the code on screen", async () => {
    const api = fakeApi();
    let state = await pocketAction(api, ready(closed), { type: "toggle" });
    expect(api.calls).toContain("setOpen:true");
    expect(state.status?.open).toBe(true);
    state = await pocketAction(api, state, { type: "issueCode" });
    expect(state.code).toEqual({ code: "ABCD2345", expiresAt: 1_798_675_500_000 });
    state = await pocketAction(api, state, { type: "toggle" });
    expect(api.calls).toContain("setOpen:false");
    expect(state.code).toBeNull();
  });

  it("saves the name as typed and the timer as chosen, and shows a refusal without losing the draft", async () => {
    const api = fakeApi();
    let state = await pocketAction(api, ready(closed, { nameDraft: "https://computer.example-net.ts.net/", timerDraft: 60 }), { type: "saveSettings" });
    expect(api.calls).toContain("saveSettings:https://computer.example-net.ts.net/:60");
    expect(state.error).toBeNull();
    const refusing = fakeApi({ saveSettings: async () => Promise.reject("Paste the computer's name in your private network.") });
    state = await pocketAction(refusing, ready(closed, { nameDraft: "two words" }), { type: "saveSettings" });
    expect(state.error).toBe("Paste the computer's name in your private network.");
    expect(state.nameDraft).toBe("two words");
  });

  it("promotes a device to write only after the person confirms", async () => {
    const api = fakeApi({ status: async () => ({ ...closed, devices: [phone] }) });
    let state = await pocketAction(api, ready({ ...closed, devices: [phone] }), { type: "askWrite", deviceId: "dev-1" });
    expect(state.confirmingWrite).toBe("dev-1");
    expect(api.calls.some((call) => call.startsWith("setPermission"))).toBe(false);
    state = await pocketAction(api, state, { type: "cancelWrite" });
    expect(state.confirmingWrite).toBeNull();
    state = await pocketAction(api, ready({ ...closed, devices: [phone] }, { confirmingWrite: "dev-1" }), { type: "confirmWrite" });
    expect(api.calls).toContain("setPermission:dev-1:write");
    expect(state.confirmingWrite).toBeNull();
    state = await pocketAction(api, state, { type: "makeReadOnly", deviceId: "dev-1" });
    expect(api.calls).toContain("setPermission:dev-1:read");
  });

  it("revokes a device at once", async () => {
    const api = fakeApi();
    const state = await pocketAction(api, ready({ ...closed, devices: [phone] }), { type: "revoke", deviceId: "dev-1" });
    expect(api.calls).toContain("revoke:dev-1");
    expect(state.status?.devices).toEqual([]);
  });

  it("names a request's device, or says there was none", () => {
    expect(requestDeviceName({ at: 0, deviceId: "dev-1", method: "GET", route: "/x", status: 200 }, [phone])).toBe("My phone");
    expect(requestDeviceName({ at: 0, deviceId: "gone", method: "GET", route: "/x", status: 200 }, [phone])).toBe("A removed device");
    expect(requestDeviceName({ at: 0, deviceId: null, method: "GET", route: "/x", status: 401 }, [phone])).toBe("No device");
  });
});

const noop = () => undefined;

function view(state: PocketState) {
  return renderToStaticMarkup(<PocketSettingsView state={state} dispatch={noop} />);
}

describe("CV-021.DS-003 the Pocket panel", () => {
  it("says the Door is off, offers no code, and names the switch", () => {
    const html = view(ready(closed));
    expect(html).toContain("Allow access from the phone");
    expect(html).toContain('aria-pressed="false"');
    expect(html).toMatch(/<button[^>]*disabled=""[^>]*>Get a code<\/button>/);
    expect(html).toContain("No phone is paired with this Mirror.");
    expect(html).toContain("No requests yet.");
  });

  it("shows where the Door listens, when it turns off, and the code with its expiry", () => {
    const html = view(ready({ ...closed, open: true, closesAt: 1_798_678_800_000, privateName: "computer.example-net.ts.net" }, {
      code: { code: "ABCD2345", expiresAt: 1_798_675_500_000 },
    }));
    expect(html).toContain('aria-pressed="true"');
    expect(html).toContain("127.0.0.1:47615");
    expect(html).toContain("Turns off at");
    expect(html).toContain("ABCD2345");
    expect(html).toContain("https://computer.example-net.ts.net/pocket/");
  });

  it("lists each device with what it may do, and asks before letting one write", () => {
    const writer = { ...phone, id: "dev-2", name: "Tablet", permission: "write" as const, lastUsedAt: 1_798_675_300_000 };
    let html = view(ready({ ...closed, devices: [phone, writer] }));
    expect(html).toContain("My phone");
    expect(html).toContain("Reads only");
    expect(html).toContain("Allow writing…");
    expect(html).toContain("Reads and writes");
    expect(html).toContain("Make read-only");
    expect(html.match(/>Revoke</g)).toHaveLength(2);
    expect(html).toContain("Never used");

    html = view(ready({ ...closed, devices: [phone] }, { confirmingWrite: "dev-1" }));
    expect(html).toContain("Allow My phone to send messages to the agent on this computer?");
    expect(html).toContain(">Allow writing<");
    expect(html).toContain(">Cancel<");
  });

  it("shows the requests without their content, and a home it cannot read", () => {
    const html = view(ready({ ...closed, devices: [phone], devicesError: "No Mirror home is bound." }, {
      requests: [{ at: 1_798_675_300_000, deviceId: "dev-1", method: "GET", route: "/pocket/api/v1/subjects", status: 200 }],
    }));
    expect(html).toContain("/pocket/api/v1/subjects");
    expect(html).toContain("200");
    expect(html).toContain("My phone");
    expect(html).toContain("No Mirror home is bound.");
  });

  it("says so where the build has no Door", () => {
    const html = view(ready({ ...closed, available: false, address: null }));
    expect(html).toContain("The Mirror Pocket is not available in this build.");
    expect(html).not.toContain("Get a code");
  });

  it("shows an error the app returned", () => {
    expect(view(ready(closed, { error: "The Door could not listen on port 47615." }))).toContain('role="alert"');
  });
});
