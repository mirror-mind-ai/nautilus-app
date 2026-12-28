[< RS034](index.md)

# CR370: Remember the Mirrors Opened and Switch Between Them

**Status:** done 2026-12-28, merged as `f89b2424` (RS034 Turn 1), validated by the Navigator in the dev build (steps 2 and 3); follows CR369
**Difficulty (estimated):** medium, from the unknowns and the work each CR names; the Navigator corrects it
**Driver:** —
**Requested:** on 2026-12-15, in this Journey: "Será que isso não poderia virar uma CR para o próprio app ter uma funcionalidade para alternar entre diferentes mirrors?" The alternation was being done by renaming saved copies of the binding file in the app's data folder.

## Friction

The app remembers one home, the one it is bound to. To go back to the Mirror it just left, the person picks its folder again in the system dialog, and nothing tells them which folders they used. The person who has a production Mirror and a rehearsal one keeps the list in their head, or in renamed files.

## What Is Wanted

The section "Mirror home" of Settings lists the Mirrors the app has opened, marks the one that is open, and offers **Switch** on each. It is a list of places, not a second store of anything: the Mirror's data stays where it is.

- When a home is bound, the app records its path, the name to show and when it was last used, in a small file of the channel's data folder.
- **Switch** reuses what choosing a folder does today: a home that carries the marker is bound at once; one that does not goes through the adoption review. No Mirror is adopted without that screen.
- A home that is no longer on the disk is shown as unavailable, with a way to take it out of the list. Taking it out of the list never deletes a home.
- A path inside WSL is never recorded, because the app does not open a home across that bridge (CR364). The copy it makes is a normal Windows folder and is recorded like any other.
- The list belongs to the channel, as the data folder already does. The development app therefore never lists the production home, which keeps the rule that a development build does not bind it.
- The name shown is the Mirror's user name. Editing it is not in this CR.

## Depends On

CR369: the list is where "Add a Mirror…" and "Switch" live together, and the first has to exist for the second to have something to list beyond the home the app is bound to.

## Verify Before Building

- What switching does to a turn in flight (the same question as CR369; settle it once for both).
- Whether the list should be written when the home is bound, when it is first opened, or on every start, so a Mirror bound before this CR appears on its own.
- Where the file lives so that a data folder moved aside whole (as people do by hand today) takes its list with it, and a fresh one starts empty.

## Acceptance

A person with two Mirrors can move from one to the other in Settings without opening the folder dialog, and the one they left is as it was. A Mirror that was moved or deleted outside the app is shown as unavailable and is not opened. The list holds no WSL path.

## Falsifier

Switching changes the Mirror that is left or the one that is opened beyond what opening it already does; or the list shows a home of another channel; or removing an entry from the list removes anything from the disk. Any of these reopens this CR.

## Not Done, and Not Captured

**Profiles:** a whole data folder per setup, each with its own Pi, providers, keys, model and avatar, so that two people (or a demonstration and a real use) share nothing on one computer. It is a capability and not an adjustment: it touches secrets, the updater and what the app takes an installation to be, and it needs more than one day of demonstration to justify it. It is a candidate for its own Delivery Story, to be decided when the need shows beyond the person who has several Mirrors. Until then, the two setups can be kept by renaming the data folder, with the app closed.

## Raised by CV-015.DS-002 (2026-12-22)

A persona's desk is proposed in `~/Mirror Personas/<id>`, one folder per machine, and the Core's check that a desk is not another persona's runs inside one home only. With several Mirrors on one computer, which this CR and CR370 make ordinary, the same persona id (`coach`, `strategist`, which every home seeds) proposes the same folder in each, so two Mirrors would share a desk without warning. The Navigator left the default as it is and gave the question to these CRs. One shape that costs nothing on the device: `~/Mirror Personas/<the Mirror home's folder name>/<id>`, which the app can read today, with CR370's list closing the case of two homes with the same folder name.

## Built in RS034 Turn 1 (2026-12-28) and Validated

Branch `rs034-turn-1`, worktree `~/.cache/nautilus-rs034-t1`, after CR369 on the same branch. The Navigator's decisions of 2026-12-28 are in the [RS034 index](index.md).

- **The list** is `mirrors.v1.json` in the channel's data folder (`src-tauri/src/known_mirrors.rs`): each entry a home's path, the name shown and when it was last used, at most 64, the most recent first. A data folder moved aside whole takes its list with it, and a fresh one starts empty. A list that cannot be read reads as empty and the next record starts it again: it is a list of places, and losing it loses no Mirror.
- **When it is written:** in `bind_marked_home`, after the binding is saved, which covers choosing, creating and adopting a home; and on every start, in the app's setup hook, so a Mirror bound before this CR appears by itself. A failure to write the list never undoes a binding. A path inside WSL is never recorded.
- **The name shown** is the home's folder name, not the Mirror's user name: the 0.3 line's channel diagnostic does not carry the user name (see CR369's note on `mirrorUser`), and for a home the app creates the folder is named after the user name. A deviation from "What Is Wanted", to be revisited if the user name reaches the app.
- **Settings** lists the Mirrors under **Mirrors opened in this app** once there is more than the open one: **Open now** on the open one, **Switch** on another, **Not found on this computer** and **Remove from list** on one whose folder is gone or holds no marked home. Switch goes through the same steps as **Choose Mirror home…** (a marked home binds at once, any other is reviewed, a WSL path is offered a copy) and the same refusal while an agent works. Removing an entry is refused for the open Mirror and touches only the list.
- **Manual and privacy:** `guide/what-stays-on-my-machine.md` (the list in "Can I have more than one Mirror?" and the file in "Where are my Journeys' Conversations on disk?") with its Portuguese pair, and `docs/privacy.md` ("Where your data lives").
