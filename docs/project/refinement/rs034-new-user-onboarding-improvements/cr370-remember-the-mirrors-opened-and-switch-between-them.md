[< RS034](index.md)

# CR370: Remember the Mirrors Opened and Switch Between Them

**Status:** captured 2026-12-15, waiting for selection, Driver and Delivery decisions; follows CR369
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
