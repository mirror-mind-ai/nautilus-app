[< Parent](../index.md)

# CV-016.DS-001.TS-4 - The Frontend Meets WebKitGTK

**Status:** 🟡 Candidate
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
