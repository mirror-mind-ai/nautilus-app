[< Parent](../index.md)

# CV-016.DS-001.TS-4 - The Frontend Meets WebKitGTK

**Status:** ✅ Done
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

## Record

### Engine checks (E6), 2026-12-05, 13:58 on the VM clock, web inspector console of the dev app

Source: a screenshot of the console, read by the agent.

| Check | Result |
|-------|--------|
| `/(?<=a)b/.test("ab")` | `true` |
| `[1].at(0) === 1` | `true` |
| `CSS.supports("color", "color-mix(in srgb, red, blue)")` | `true` |
| `navigator.userAgent` | `Mozilla/5.0 (X11; Ubuntu; Linux x86_64) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/60.5 Safari/605.1.15` |

**E6 is confirmed.** The three features that WebKit 15 refused on the macOS floor all work on the bench, so the engine
raises none of the floor's old failures. The user agent does not name the WebKitGTK version (605.1.15 is the frozen
string WebKit reports); 2.52.6 comes from `pkg-config` (TS-1 and TS-2).

### Rust tests (E9), same session, `cargo test` in `src-tauri`

Only the last 30 lines were pasted. Result: **671 passed, 5 failed, 14 ignored**, in 34 s. **E9 is confirmed**
(it expected a few failures, count unknown).

| Test | Cause | Owner |
|------|-------|-------|
| `mirror_host_bridge::a_damaged_or_foreign_bundled_runtime_is_refused_not_replaced` | `this_platform()` (`mirror_host_bridge.rs:642`) calls `runtime_platform("x86_64").unwrap()`, and `platform::runtime_platform` (`platform.rs:75`) returns `None` for Linux | DS-002 |
| `mirror_host_bridge::a_node_the_receipt_does_not_name_is_refused_in_its_own_words` | same | DS-002 |
| `mirror_host_bridge::a_packaged_app_runs_the_runtime_it_carries_on_every_channel` | same | DS-002 |
| `mirror_host_bridge::without_a_bundled_runtime_only_the_development_channel_falls_back_to_the_repository` | same | DS-002 |
| `journey_deletion::a_project_folder_may_be_emptied_only_when_it_holds_nothing_it_must_not` | Panic at `journey_deletion.rs:346`: the assertion refuses `/Volumes` with "volume or system". On Linux `/Volumes` does not exist, so `project_folder_refusal` answers "does not exist" first (line 138). The folder is still refused; the test assumes a macOS path | The suite (DS-003 or a small CR) |

The four bridge failures share one root: the Rust shell, like the pin script, has no name for `linux-x64`. That is
the same gap as TS-3's `materialize` failure, seen from the native side, and it also bears on E7 (whether the app can
find a host at all).

### Still to observe

### The first-run screen (E1 to E5), reported by the Navigator

The Navigator looked at fonts, colours, layout, the text fields, the menu and the keys and reported them all fine.
That is his word in one line, with no per-item detail: E1 to E5 are **confirmed**, and what he saw is not described
beyond "ok".

### `Create my Mirror` (E7)

The Navigator filled the form and clicked. The screen answered: "The Mirror host could not start: No Mirror host
runtime is pinned for linux x86_64." **E7 is confirmed**: it does not finish, the screen names the missing runtime
and nothing crashes. It is the same gap as the pin script and the four bridge tests, now seen by the person using
the app. Owner: DS-002.

### The surfaces behind a home (E8): not reached

The four themes, the composer, a Markdown message with a link in bold and an attached image need a Mirror home, and a
home needs the host. They were **not reached**, which is not a pass. They wait for DS-002, and then for a rerun of this
check on the bench.

### Summary

| Result | Items |
|--------|-------|
| Confirmed | E1 to E5, E6, E7, E9 |
| Not reached | E8 (blocked by the missing host) |
| Failures with a cause | 4 Rust bridge tests and `materialize` and `Create my Mirror`: no name for `linux-x64` (DS-002); 1 Rust test and 1 `tar zip` test and 1 clone test: macOS assumptions in the suite |
| Engine | WebKitGTK 2.52.6 passes the checks the macOS floor taught |
