[< Parent](../index.md)

# CV-016.DS-001.US-1 - See the App Open on the Bench

**Status:** ✅ Done
**Type:** User Story

---

## User Story

As the Navigator,
I want to see Nautilus for Mirror open in the Mint window, with its sidebar, its Journey tree and its composer,
So that I know what Linux looks like before anything is built for it.

## Outcome

The Navigator has looked at the app on the bench and said, in their own words, what looks wrong and
what looks right.

## Acceptance Behavior

```text
Given the dev run of TS-3 opened a window
When the Navigator opens the VM in UTM and looks at the app
Then the sidebar, the tree and the composer are visible,
  and what the Navigator finds wrong is written in this file as they said it
```

If TS-3 stopped before a window opened, this story cannot be validated, and that is stated here with a
pointer to the failure. It is an answer, not a gap.

## Scope

- A look at the window, the themes, resizing, the window controls and closing.
- Screenshots taken inside the VM, kept outside the repository unless the Navigator asks otherwise,
  because the Mac is short of disk.

## Out Of Scope

- Using the app for real work: the bench has no Mirror and no Journeys of the Navigator's.
- Fixing what looks wrong.

## Validation

The Navigator's own look, on the bench, and the list they dictate.

## Record

2026-12-05. The Navigator looked at the window of the dev app on the bench, in UTM, and said, in these words:

> "não achei nada de estranho."

That is the whole of what the Navigator said about it.

What the window was, stated by the agent and not by the Navigator: TS-3 opened the first-run screen (`Create your
Mirror`), and `Create my Mirror` answered that no host runtime is pinned for `linux x86_64`. The sidebar, the Journey
tree and the composer were therefore **not on screen**, and this story could not show them. As the story says, that
is an answer, not a gap: it waits for DS-002, after which the look can be repeated. No screenshot is kept in the
repository.
