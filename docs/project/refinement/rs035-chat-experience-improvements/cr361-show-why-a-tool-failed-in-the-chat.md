[< RS035](index.md)

# CR361: Show Why a Tool Failed in the Chat

**Status:** captured 2026-12-08; read against the code, nothing built
**Difficulty (estimated):** medium, from the unknowns and the work each CR names; the Navigator corrects it
**Driver:** Navigator
**Requested:** on 2026-12-08, in this Journey, while validating CV-020.DS-003: "Create a CR outside this scope for the visual treatment of tools that fail in the chat."

## Friction

**Seen in two screenshots of the dev app (the Navigator's, 2026-12-08, 11:11 and 11:20).** A turn whose only action was a failed `MCP` notice showed the action open: `FAILED`, the label `ERROR` and the reason (`broken: failed: spawn … ENOENT`). A turn with the same failed notice beside the agent's own actions (a `Thinking` group of four tools) showed the same `MCP` item **closed**: its title and `FAILED` were visible, the reason was not until opened. The notice is an action the app built itself (CV-020.DS-003), but it is drawn by the same code as any tool, so any tool that fails beside other actions would look the same.

**Read from the code (2026-12-08), not observed beyond the two screenshots.**

- `src/app/actionDisclosureState.ts`: an action is open while it is active or after the person opened it (`resolveActionOpen`: `active || manuallyOpen`). A failed action that is no longer active is closed.
- `src/app/AgentTurn.tsx`: a **turn** that ended badly opens by itself (CR212: `historicalDetailOpen = toggled ?? Boolean(endedBadly)`), where `endedBadly` reads the run's own status. A tool that fails inside a turn that ends well, as the agent carries on, is not a failed turn and gets no such treatment.
- So the first screenshot's open item may come from the turn rule (the turn had one action and no answer of its own to speak for it) and not from the action's own state. That is a reading of the code, not something checked.

**What a person loses.** The agent's answer can say it worked (it did, in the second screenshot) while a tool of the same turn failed and says so only behind a click. With one failed tool the title `MCP FAILED` is enough; with several, or with a tool whose title does not say what it was for, it is not.

## What would be planned

1. **Decide what the treatment is, with the Navigator, before building:** open by itself, open only when its reason is short, a mark on the turn's line ("1 action failed"), or colour only. This is a design choice and the CR does not make it.
2. **Measure what exists:** how the app draws a failed tool today in the live view, in the finished turn and in the Activity, for `bash`, a tool with no output and a tool the app builds itself.
3. **Tests first** on the disclosure rule and on the turn's line, one per case chosen.
4. **Validate in the dev app** with a tool that fails beside others; CV-020's broken test server is a ready way to make one.

## Not Done

Nothing built. Out of scope here: the content of the `MCP` notice (CV-020.DS-003), the turn-level rule of CR212, and a surface of its own for MCP use (decided out of CV-020).

## Falsifier

If a failed tool beside other actions is already open in the finished turn, and the second screenshot was a state the app leaves only while the turn is running, the friction is smaller than read here and the CR becomes a check, not a change.
