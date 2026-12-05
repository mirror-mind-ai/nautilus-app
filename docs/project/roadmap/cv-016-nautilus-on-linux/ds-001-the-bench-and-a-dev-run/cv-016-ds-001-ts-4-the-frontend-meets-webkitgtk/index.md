[< Parent](../index.md)

# CV-016.DS-001.TS-4 - The Frontend Meets WebKitGTK

**Status:** 🔵 In progress
**Type:** Technical Story

---

## Technical Story

In order to know whether the engine on Linux renders what the app draws,
As the engineering team,
I want the suites and the engine checks that set the macOS floor run against the bench's WebKitGTK,
So that every failure is listed before anyone starts to fix one.

## Outcome

A list of what failed and what did not, by surface, with the engine feature behind each failure.

## Acceptance Behavior

```text
Given the dev app opens on the bench, or only the suites can run if it does not
When the suites run in a clean environment, and, in the open app, the checks below are made
Then every suite result and every check is recorded as passing or failing,
  and each failure names the surface and the browser feature behind it
```

The checks the macOS floor taught (WebKit 15 refused them):

- a regular expression with lookbehind, and `Array.prototype.at()`, in the frontend code paths;
- every `color-mix()` preceded by a plain declaration;
- the four themes, with the light ones read by eye;
- the composer, a Markdown message with a link in bold, and an attached image.

The bench's WebKitGTK is probably newer than Safari 15, which would make most of these pass. That is
a guess until TS-1 gives the version and this run gives the result.

## Scope

- `npm test`, and the Rust tests that can run without the host runtime.
- The checks above, in the open app.

## Out Of Scope

- Fixing a failure.
- Wayland: the bench is X11.
- The voice and the microphone, which are DS-006.

## Validation

The Navigator reads the list and can open any failing surface on the bench to see it.

## Expectations Written Before the Run (2026-12-05)

Bench: Mint 22.3 Xfce, X11, WebKitGTK 2.52.6, no GPU acceleration (libEGL warnings in TS-3). The dev app opens on
its first-run screen; the screens behind a Mirror home are reachable only if `Create my Mirror` works without a
host runtime, which TS-3 left unobserved. Each line below is a guess, to be confirmed or refuted.

| # | Surface | Expected |
|---|---------|----------|
| E1 | Fonts | UI text in a system sans that Mint ships, not San Francisco; the heading and the buttons do not clip; the monospace line (`~/Mirror Homes/...`) in DejaVu Sans Mono or Liberation Mono |
| E2 | Colors | The dark theme as on the Mac: accent glow behind the card, purple primary button; no panel without a background, because WebKitGTK 2.52 supports `color-mix()` |
| E3 | Layout | The card stays centred; maximised and narrowed to about 900 px nothing overlaps or is cut |
| E4 | Text fields | Typing, caret, selection, Ctrl+V paste and accents (`ç`, `ã`, `é`) work in both fields, with no lag |
| E5 | Menu and keys | The native GTK menu (`Edit`, `Window`, `Help`) is present; Ctrl+C, Ctrl+V and Ctrl+A act on the focused field; Tab shows a visible focus ring |
| E6 | Engine checks | In the web inspector console, lookbehind, `Array.prototype.at()` and `CSS.supports("color","color-mix(in srgb, red, blue)")` all return `true`; the user agent names AppleWebKit 6xx |
| E7 | `Create my Mirror` | Cannot finish: the host runtime for `linux-x64` is missing and the screen names it, without a crash; if it does finish, a home appears under `~/Mirror Homes/` |
| E8 | Themes, composer, Markdown link in bold, attached image | Reachable only after E7 finishes; if E7 stops, they are recorded as not reached, which is not a pass |
| E9 | Rust tests | `cargo test` in `src-tauri` compiles on Linux; a few tests that assume macOS (paths, keychain, `/usr/bin`) fail, count unknown |
| E10 | `npm test` | Already run in TS-2: 3754 passed, 2 failed, neither a rendering test (host pin zip, carry clone). It does not measure the engine: the lookbehind and `color-mix()` suites scan source, so E6 is the engine check |
