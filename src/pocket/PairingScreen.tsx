import type { FormEvent } from "react";

// CV-021.DS-003 slice 3: the phone's first screen until it holds a token.
export type PairingForm = {
  code: string;
  deviceName: string;
  busy: boolean;
  error: string | null;
  notice: string | null;
};

type Props = {
  form: PairingForm;
  onChange: (change: Partial<Pick<PairingForm, "code" | "deviceName">>) => void;
  onSubmit: () => void;
};

export function PairingScreen({ form, onChange, onSubmit }: Props) {
  const submit = (event: FormEvent) => {
    event.preventDefault();
    onSubmit();
  };
  return (
    <form className="pocket-pairing" onSubmit={submit}>
      <h2>Pair this phone</h2>
      {form.notice ? <p className="pocket-notice">{form.notice}</p> : null}
      <p className="pocket-hint">
        On the computer, open Nautilus, Settings › Pocket, turn the Door on and choose Get a code. Type the
        code here within five minutes.
      </p>
      <label className="pocket-field">
        <span>Code</span>
        <input
          name="code"
          value={form.code}
          onChange={(event) => onChange({ code: event.target.value })}
          autoComplete="one-time-code"
          autoCapitalize="characters"
          autoCorrect="off"
          spellCheck={false}
          maxLength={16}
          required
        />
      </label>
      <label className="pocket-field">
        <span>This phone's name</span>
        <input
          name="deviceName"
          value={form.deviceName}
          onChange={(event) => onChange({ deviceName: event.target.value })}
          placeholder="My phone"
          maxLength={60}
          required
        />
      </label>
      {form.error ? <p className="pocket-error" role="alert">{form.error}</p> : null}
      <button type="submit" disabled={form.busy}>{form.busy ? "Pairing…" : "Pair"}</button>
    </form>
  );
}
