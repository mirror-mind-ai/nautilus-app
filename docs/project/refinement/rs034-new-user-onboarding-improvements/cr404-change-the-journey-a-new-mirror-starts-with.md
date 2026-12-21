[< RS034](index.md)

# CR404: Change the Journey a New Mirror Starts With

**Status:** captured 2026-12-21; nothing built
**Difficulty (estimated):** medium, from the unknowns and the work each CR names; the Navigator corrects it
**Driver:** Navigator
**Delivery:** none yet
**Requested:** on 2026-12-21, when the Navigator reshaped RS034 around the first experience of a new person: "mudar a jornada que é criada por default".

## Friction

A person who creates their Mirror from the first-run screen opens the app on a Journey they did not ask for. The app asks the embedded Core to create the home (`desktop.createHome` in `mirror-host/host.mjs`), and the Core seeds it from its own template tree.

## Read in the Code (2026-12-21), Not Run

- `createHome` in the Core (`ts/src/init/createHome.ts`) copies the identity templates with the person's name and seeds identity, personas and Journeys from that tree, all or nothing.
- The only Journey template in the Core's tree is `templates/identity/journeys/personal-growth.yaml`, "Generic starter journey for reflection, self-knowledge, and intentional change". That is the Journey a new Mirror starts with.
- The app passes `homePath` and `userName` and nothing about which Journeys to seed. The choice is therefore not the app's today.

## What Is Wanted

Not decided. The Navigator named the change, not the Journey. What the first Journey should be, whether there is one at all, or whether the person chooses, is for him to say.

## Verify Before Building

- Whether the change belongs in the Core's template (a Core change, which needs its own authorization and its own release) or in an app-side step after `createHome` (the app creating or choosing the Journey itself).
- What the persona and identity templates assume about `personal-growth` being there.
- What an existing Mirror does: this changes only homes created from now on.

## Acceptance

To be written once the Navigator says which first Journey, or none, a new Mirror should have. Tests first.

## Falsifier

A new Mirror still opens on the Journey this CR replaces, or an existing Mirror's Journeys change.

## Not Done

- Everything: nothing is built.
