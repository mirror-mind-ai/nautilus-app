[< RS034](index.md)

# CR435: One Name for the Person, in the First Run and in Settings

**Status:** captured 2026-12-28; nothing built
**Difficulty (estimated):** small to medium, from what is read below; the Navigator corrects it
**Driver:** Navigator
**Delivery:** none yet
**Requested:** by the Navigator on 2026-12-28: "No settings temos o campo 'Name' na aba 'You' que o usuário preenche com o seu nome. Mas o app também pergunta para o usuário o nome que quer ser chamado na hora de criar um mirror home. São dois lugares que não se comunicam."
**Manual:** the page for Settings (`guide/settings.md`) and the first-run page if one names the question, with their pt-BR pairs, in the commit that builds it.

## Friction

A person is asked their name twice, in two places that look unrelated: at the first run ("What should your Mirror call you?", then "Your Mirror name", which is the home's folder name) and in Settings, **You**, **Name**. A new person cannot tell whether the two are the same name, which one the agent uses, or whether changing one changes the other.

## Read in the Code (2026-12-28), Not Run

- The first run asks two things: the name the person wants to be called (`name`) and "Your Mirror name" (`userName`, a slug such as `alisson-vale`, derived from the first and editable). Only the slug goes to the Core's `createHome`, which uses it to make the home and its user identity (`MirrorHomeSetup.tsx`, `host.mjs`).
- Settings, **You**, **Name** is the app's own preference `userDisplayName` (`App.tsx`). It is shown on the person's turns and in the header's person button, with the Mirror's user name as the placeholder (`displayNameFromMirrorUser`).
- There is already a bridge, from CR190 (`onboardingNameHandoff.ts`): the typed name waits in the app's local storage, tagged with the slug, and the new home claims it once, if its `mirrorUser` equals that slug and no name is written yet. So the two are connected in one direction, once.
- The typed name never goes to the Mirror. The agent knows the person by what their user identity says, which the Core made from the slug, not from the name typed.

## Walk (to be run on a rehearsal home, with the CR405 walk)

Run on a new home made with **Add a Mirror…** (never the production home), and note what is seen at each step:

1. At the first run, type a name in "What should your Mirror call you?" and leave "Your Mirror name" as it is. Note what the second field asks and whether it is clear what it is for.
2. Create the Mirror. Note whether the app opens with the name already set anywhere.
3. Open **Settings**, the **You** tab, and read **Name**. Is it the name typed in step 1, or empty, or the slug?
4. Look at the header's person button and at the person's turns in a conversation. Is the name the one typed?
5. Ask the agent, in a conversation, "how do you call me?". Note the answer, without correcting it.
6. Change the name in Settings, then repeat steps 4 and 5. Note whether the change shows everywhere.
7. Reload the app and check the name again.

Each note is an observation, not a judgment: what was seen, and what was expected.

## Not Verified

- That the bridge works in practice. Whether the 0.3 channel fills `mirrorUser` was in doubt in an earlier turn (Turn 1 of RS034): if it is empty, `claimOnboardingName` returns nothing and the typed name is lost, so Settings would be empty after a first run. To be checked on a rehearsal home before anything is decided.
- What the agent calls the person after a first run, and after a change of the name in Settings.

## What Is Wanted

Not decided. The shape the Navigator asked for is that the two places stop being strangers: one name, asked once, shown the same everywhere.

## Verify Before Building

- Run the first run on a rehearsal home and read what Settings, the header and the agent say afterwards.
- Whether the Mirror's user identity can take the name through what the host already uses to write identity (a write needs the person's word, as every identity write does), or only through a Core call.
- What an existing Mirror does: its Settings name is the person's own and is never overwritten.

## Acceptance

To be written once the shape is chosen. Tests first. At least: the name typed at first run is the one Settings shows; a change in Settings is the one the app shows; an existing name is never overwritten.

## Falsifier

A person types their name at first run and finds Settings empty, or changes it in Settings and the app keeps showing the old one.

## Not Done

- Everything: nothing is built.
