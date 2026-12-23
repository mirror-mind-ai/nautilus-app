[< Story](index.md)

# Test Guide - CV-015.DS-006 A Persona at Work Is Seen at Work

## Automated Validation

```bash
(cd ~/.cache/nautilus-cv015 && T=$(mktemp -d) && env -i PATH="/usr/local/bin:/usr/bin:/bin:/usr/sbin:/sbin" HOME="$T" TMPDIR="$T" npx vitest run)
```

No Rust file changes in this Delivery Story, so the cargo suite and the real-host tests are not part of it.

| Story | What its tests hold |
|---|---|
| TS-1 | Written first and green before any change: a Journey's Activity row in each state, exactly; its groups; its row's and its conversation line's markup; its last work and worked conversations across a relaunch; its recency; the Journeys' rail on Activity and Journeys. The send path keeps a turn's state under its owner's key with no persona guard and moves the sidebar to Activity |
| US-1 | The one derivation gives a persona a row in each state, and a line for its specific conversation; a Journey's row is the same object with personas read beside it; D1's rule (shown when at work, waiting, failed, interrupted, holding a message or worked in the last day); a persona mixed among Journeys by state; the row's `is-persona` mark, its `Persona` line and its disclosure shut without a desk; the wiring to the persona's conversation and menu |
| US-2 | The Personas tab's row draws each state, the quiet ring for an end in another conversation, and rest when nothing is known; the sanitizer keeps a persona's last work and worked conversations and still drops an unknown Journey's; a persona Mirror no longer keeps is forgotten; a persona never enters the Journeys' recency |
| US-3 | The rail's tiles in the tab's order, with mark, state, open persona and search; the tile is a transparent button the light themes leave unfilled; the Journeys' rail stays on the other tabs |

Run on 2026-12-23 at `b73345fe` (the head of the branch after the Navigator's validation steps 1 to 12 found five things, each
built test first on top of US-3: the header says Active Persona, a persona without a conversation says so in its own words,
the full list of an open row marks Ready, Failed and Interrupted, a persona's interrupted or failed turn is read from its
journal, and the collapsed rail is one on every tab): 540 files, 4715 tests passed (11 skipped); `tsc` clean.

## Navigator Validation

The dev app runs from the worktree that holds the work:

```bash
cd ~/.cache/nautilus-cv015 && npm run tauri:dev
```

It is bound to `~/Mirror Homes/cv017-ds002`, the home DS-005 was validated in: Coach and Strategist have desks, the Writer
has none. Nothing is prepared beyond that. One step at a time, each waiting for the one before it:

| Step | The Navigator does | Pass | Fail |
|---|---|---|---|
| 1 | Opens Activity before anything else | No persona is there, only the Journeys (no persona has a turn yet under this build) | A persona at rest in Activity |
| 2 | In the Personas tab, opens the Strategist and sends a message | The sidebar moves to Activity and the Strategist is under Working, with its image or ◇, the running mark, what it does and its clock, among the Journeys | No Strategist row, or a row at rest |
| 3 | While it runs, opens the Personas tab | The Strategist's row shows the same running mark | A mark at rest |
| 4 | Opens a Journey and waits for the Strategist's turn to end | The Strategist is under Need you with Ready and "Finished. Open it to read the answer" | It stays Working, or leaves Activity |
| 5 | Chooses the Strategist's row in Activity | Its place opens on the continuous conversation with the answer, and the Ready mark clears | Another conversation opens, or Ready stays |
| 6 | Opens one of the Strategist's other conversations (or creates one) and sends a message, then looks at Activity | A line for that conversation under the Strategist's row, running; choosing it opens that conversation | The turn shown as the continuous conversation's, or no line |
| 7 | Right-clicks the Strategist's row in Activity | The persona's menu (Edit…, Set up desk again…), not a Journey's | A Journey's menu |
| 8 | Sends a message to the Coach and presses Stop while it runs | The Coach's row says the last turn was interrupted, as a Journey's does | No Coach row, or Ready |
| 9 | Looks for the Writer in Activity | It is not there; it is in the Personas tab | The Writer at rest in Activity |
| 10 | Quits the app and opens it again with the command above, then opens Activity | The Strategist is still there, worked today, with its other conversation under it | The Strategist gone after the relaunch |
| 11 | Opens the Personas tab and collapses the sidebar | The narrow column shows the personas that are alive (the Strategist and the Coach, worked today, and the one open) first, each with its image or ◇ and its mark, then the Journeys' tiles; a click opens the persona, a right-click its menu | Every persona of the home, or no Journey tiles |
| 12 | Expands, chooses Activity, collapses again, then does the same on Journeys | The same column as in step 11, whichever tab it was collapsed from | A column that changes with the tab, or no tiles at all (if so, a screenshot of it, which is what the agent still needs to find why the Journeys' tiles did not show on Activity) |
| 13 | In a Journey, sends a message, then opens Activity | The Journey's row and its marks as before | Anything of a Journey's row changed |

Pass when each step shows what it says. Fail when a persona's state differs from a Journey's for the same situation, or a
Journey's row changes. If a step fails, the steps after it that depend on it (4 and 5 on 2, 10 on 2 and 6) are not run.

## Validation Evidence

Not run yet.
