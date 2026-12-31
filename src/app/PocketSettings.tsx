import { invoke } from "@tauri-apps/api/core";
import { useCallback, useEffect, useRef, useState } from "react";
import {
  AUTO_OFF_CHOICES,
  initialPocketState,
  parseIssuedCode,
  parsePocketStatus,
  parseRequestRecords,
  phoneAddress,
  pocketAction,
  requestDeviceName,
  type PocketAction,
  type PocketApi,
  type PocketDevice,
  type PocketState,
} from "../domain/pocketDoor";

/**
 * CV-021.DS-003 slice 2: Settings › Pocket. The Door the Mirror Pocket reads through: its switch,
 * off at every launch; the computer's name in the private network and the optional timer; the
 * one-time code; this Mirror's paired devices; and the log of requests, without their content.
 */

const REFRESH_MS = 5000;

export const tauriPocketApi: PocketApi = {
  status: async () => parsePocketStatus(await invoke("pocket_status")),
  setOpen: async (open) => parsePocketStatus(await invoke("pocket_set_open", { open })),
  issueCode: async () => parseIssuedCode(await invoke("pocket_issue_code")),
  saveSettings: async (privateName, autoOffMinutes) =>
    parsePocketStatus(await invoke("pocket_save_settings", { privateName, autoOffMinutes })),
  revoke: async (deviceId) => parsePocketStatus(await invoke("pocket_revoke_device", { deviceId })),
  setPermission: async (deviceId, permission) =>
    parsePocketStatus(await invoke("pocket_set_device_permission", { deviceId, permission })),
  requests: async () => parseRequestRecords(await invoke("pocket_requests")),
};

export function PocketSettings({ api = tauriPocketApi }: { api?: PocketApi }) {
  const [state, setState] = useState<PocketState>(initialPocketState);
  const latest = useRef(state);
  const queue = useRef<Promise<void>>(Promise.resolve());

  // One gesture at a time, each from the state the last one left, so a refresh never undoes a click.
  const dispatch = useCallback(
    (action: PocketAction) => {
      queue.current = queue.current.then(async () => {
        const next = await pocketAction(api, latest.current, action);
        latest.current = next;
        setState(next);
      });
    },
    [api],
  );

  useEffect(() => {
    dispatch({ type: "load" });
    const timer = window.setInterval(() => dispatch({ type: "refresh" }), REFRESH_MS);
    return () => window.clearInterval(timer);
  }, [dispatch]);

  return <PocketSettingsView state={state} dispatch={dispatch} />;
}

function clockTime(ms: number): string {
  return new Date(ms).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
}

function dayAndTime(ms: number): string {
  return new Date(ms).toLocaleString([], { dateStyle: "medium", timeStyle: "short" });
}

export function PocketSettingsView({ state, dispatch }: { state: PocketState; dispatch: (action: PocketAction) => void }) {
  const status = state.status;
  const error = state.error ? <p className="settings-error" role="alert">{state.error}</p> : null;
  if (!status) {
    return (
      <section className="settings-section" aria-label="Mirror Pocket">
        <h3>Mirror Pocket</h3>
        <p className="provider-note">Reading the Door…</p>
        {error}
      </section>
    );
  }
  if (!status.available) {
    return (
      <section className="settings-section" aria-label="Mirror Pocket">
        <h3>Mirror Pocket</h3>
        <p className="provider-note">The Mirror Pocket is not available in this build.</p>
      </section>
    );
  }
  const address = phoneAddress(status.privateName);
  return (
    <>
      <section className="settings-section pocket-switch" aria-label="Mirror Pocket">
        <h3>Mirror Pocket</h3>
        <p className="provider-note">
          Read this Mirror's Journeys and personas from your phone, through your own private network. A preview, in
          development builds only. Off at every launch.
        </p>
        <button
          className={`settings-sound-toggle${status.open ? " is-on" : ""}`}
          type="button"
          onClick={() => dispatch({ type: "toggle" })}
          aria-pressed={status.open}
          title={status.open ? "Close the Door to the phone" : "Open the Door to the phone"}
        >
          <span aria-hidden="true">{status.open ? "◆" : "◇"}</span>
          <span>Allow access from the phone: {status.open ? "On" : "Off"}</span>
        </button>
        {status.open ? (
          <p className="provider-note">
            Listening on {status.address} on this computer only.
            {status.closesAt !== null ? ` Turns off at ${clockTime(status.closesAt)}.` : null}
          </p>
        ) : null}
        {error}
      </section>

      <section className="settings-section" aria-label="Name in your private network">
        <h3>Name in your private network</h3>
        <label className="provider-field">
          Computer's name
          <input
            type="text"
            value={state.nameDraft}
            placeholder="https://name/"
            spellCheck={false}
            autoCapitalize="off"
            onChange={(event) => dispatch({ type: "setNameDraft", value: event.target.value })}
          />
        </label>
        <p className="provider-note">
          Paste the address your private network printed when you shared this computer's Door with it. The Door
          answers only under that name and this computer's own address.
        </p>
        <label className="provider-field">
          Turn off by itself
          <select
            value={state.timerDraft === null ? "" : String(state.timerDraft)}
            onChange={(event) => dispatch({ type: "setTimerDraft", minutes: event.target.value === "" ? null : Number(event.target.value) })}
          >
            {AUTO_OFF_CHOICES.map((choice) => (
              <option key={choice.label} value={choice.minutes === null ? "" : String(choice.minutes)}>
                {choice.label}
              </option>
            ))}
          </select>
        </label>
        <p className="provider-note">The timer applies the next time you turn the Door on.</p>
        <button className="secondary-button" type="button" onClick={() => dispatch({ type: "saveSettings" })}>
          Save
        </button>
      </section>

      <section className="settings-section" aria-label="Pair a phone">
        <h3>Pair a phone</h3>
        <button className="secondary-button" type="button" disabled={!status.open} onClick={() => dispatch({ type: "issueCode" })}>Get a code</button>
        {state.code ? (
          <div className="pocket-code">
            <p className="pocket-code-value" aria-label="One-time code">{state.code.code}</p>
            <p className="provider-note">Valid until {clockTime(state.code.expiresAt)}, once.</p>
          </div>
        ) : null}
        <p className="provider-note">
          {address
            ? `On the phone, open ${address} and type the code. The phone starts reading only.`
            : "Give the computer's name above to see the address the phone opens."}
        </p>
      </section>

      <section className="settings-section" aria-label="Paired devices">
        <h3>Paired devices</h3>
        {status.devicesError ? <p className="settings-error" role="alert">{status.devicesError}</p> : null}
        {status.devices.length === 0 ? (
          <p className="provider-note">No phone is paired with this Mirror.</p>
        ) : (
          <ul className="pocket-devices">
            {status.devices.map((device) => (
              <DeviceRow key={device.id} device={device} confirming={state.confirmingWrite === device.id} dispatch={dispatch} />
            ))}
          </ul>
        )}
      </section>

      <section className="settings-section" aria-label="Requests">
        <h3>Requests</h3>
        <p className="provider-note">The last requests the Door answered while the app has been open: never what they carried.</p>
        {state.requests.length === 0 ? (
          <p className="provider-note">No requests yet.</p>
        ) : (
          <table className="pocket-requests">
            <thead>
              <tr><th>Time</th><th>Device</th><th>Request</th><th>Answer</th></tr>
            </thead>
            <tbody>
              {state.requests.map((record, index) => (
                <tr key={`${record.at}-${index}`}>
                  <td>{clockTime(record.at)}</td>
                  <td>{requestDeviceName(record, status.devices)}</td>
                  <td><code>{record.method} {record.route}</code></td>
                  <td>{record.status}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </section>
    </>
  );
}

function DeviceRow({ device, confirming, dispatch }: { device: PocketDevice; confirming: boolean; dispatch: (action: PocketAction) => void }) {
  const writes = device.permission === "write";
  return (
    <li className="pocket-device">
      <div>
        <strong>{device.name}</strong>
        <span className="provider-note"> {writes ? "Reads and writes" : "Reads only"}</span>
      </div>
      <p className="provider-note">
        {device.lastUsedAt === null ? "Never used" : `Last used ${dayAndTime(device.lastUsedAt)}`} · Paired until{" "}
        {dayAndTime(device.expiresAt)}
      </p>
      {confirming ? (
        <div className="pocket-confirm" role="group" aria-label="Confirm writing">
          <p>Allow {device.name} to send messages to the agent on this computer?</p>
          <button className="secondary-button" type="button" onClick={() => dispatch({ type: "confirmWrite" })}>Allow writing</button>
          <button className="secondary-button" type="button" onClick={() => dispatch({ type: "cancelWrite" })}>Cancel</button>
        </div>
      ) : (
        <div className="pocket-device-actions">
          {writes ? (
            <button className="secondary-button" type="button" onClick={() => dispatch({ type: "makeReadOnly", deviceId: device.id })}>Make read-only</button>
          ) : (
            <button className="secondary-button" type="button" onClick={() => dispatch({ type: "askWrite", deviceId: device.id })}>Allow writing…</button>
          )}
          <button className="secondary-button" type="button" onClick={() => dispatch({ type: "revoke", deviceId: device.id })}>Revoke</button>
        </div>
      )}
    </li>
  );
}
