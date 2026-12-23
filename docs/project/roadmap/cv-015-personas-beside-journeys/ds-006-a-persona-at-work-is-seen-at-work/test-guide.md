[< Story](index.md)

# Test Guide - CV-015.DS-006 A Persona at Work Is Seen at Work

## Automated Validation

```bash
(cd ~/.cache/nautilus-cv015 && T=$(mktemp -d) && env -i PATH="/usr/local/bin:/usr/bin:/bin:/usr/sbin:/sbin" HOME="$T" TMPDIR="$T" npx vitest run)
```

The cargo suite and the real-host tests, in the clean environment the machine policy names, when TS-1 touches them.

## Navigator Validation

One validation at the end, in the dev app from the worktree that holds the work, bound to the rehearsal home (the
command is given when the work is ready). One step at a time:

1. In the Personas tab, open a persona with a desk (Strategist or Coach) and send a message. Move to Activity. The persona is
   under Working, with the running animation and what it does now, among the Journeys.
2. While it runs, open the Personas tab: its row shows the same animated mark.
3. When the turn ends and you are elsewhere, Activity shows the persona as Ready; open its answer and the mark clears.
4. Send a turn in one of its specific conversations. Its line sits under the persona's row in Activity and opens it.
5. Interrupt a turn, or make one fail if you can: the row says so, as a Journey's does.
6. Choose the persona's row in Activity: its place opens on the continuous conversation.
7. A persona with nothing running and nothing worked today is not in Activity.
8. Relaunch the app: a persona worked today still has its conversations under its row.
9. Collapse the sidebar with the Personas tab open: each persona's icon is on the rail, with its mark; a click opens it.
10. Collapse it on the Activity or Journeys tab: the Journey tiles, as before.
11. In a Journey, run a turn, create, rename and delete a conversation: Activity and the Journey's marks as before.

Pass when each step shows what it says. Fail when a persona's state differs from a Journey's for the same situation, or a
Journey's row changes.

## Validation Evidence

Not run yet.
