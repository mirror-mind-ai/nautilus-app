[< RS016](index.md)

# CR375: Set Up Any Journey, and Set It Up Again

**Status:** captured 2026-12-16; read against the code, nothing built
**Driver:** Navigator
**Requested:** on 2026-12-16, in this Journey, for the next release: fill the gaps in setting up a Journey. A new Journey shows "Start this Journey" alone for a few seconds before "Start and set up" appears, long enough to press the wrong one; the Journeys of a Mirror the app connects to can only be started, never set up; and no Journey already in use can be set up again when the setup changes in a new version of the app, which needs a message that can be run more than once and does only the difference.

## Friction

**Read from the code (2026-12-16), not measured in the dev app.**

1. **The wrong button first.** `submitJourneyAdministration` (`src/app/App.tsx`) selects the new Journey as soon as the Core registers it, then prepares its ground and only then writes the Language and Working Agreement sections into its briefing. The not-started surface reads the briefing in between, finds no agreement, and `journeySetupOffer` (`src/app/journeySetupOffer.ts`) answers `plain`: "Start this Journey" alone. When the agreement is written the briefing is read again (`journeyBriefingReadNonce`) and the offer turns to `offered`. The code says so in a comment beside `writeAgreement`. The `waiting` state exists, but it covers only the read itself, not the app's own writing that follows.
2. **Existing Journeys can only start.** `journeySetupOffer` offers Start and set up only when `setUpByTheApp(check)`, that is when the briefing already carries the app's Working Agreement. Every Journey of a Mirror the app connects to, and every Journey created before CV-017, is `plain` by design: DS-004 kept them from a setup "they cannot reach the end of", and left them to CV-017.DS-006 (candidate).
3. **No way to set up again.** The setup message (`openingMessage`, `src/domain/journeyOpeningMessage.ts`) is offered only on a Journey not yet started, and it is written for a first time: "where the app has already written the starting files", "write it whole". When a new version of the app changes the Working Agreement or the message, a Journey already in use cannot take the change: its agreement stays the old text (the app rewrites it only when the Journey's language changes, `rewriteWorkingAgreement`) and nothing offers the message again.

**What a person loses.** A new Journey invites the wrong first click. A person who connects their Mirror finds none of their Journeys can be set up the way a new one can. A person who updates the app keeps every Journey under yesterday's agreement, with no gesture to bring it forward.

## Relation to CV-017.DS-006

Items 2 and 3 are the outcome of CV-017.DS-006 "Existing Journeys Under the Same Agreement" (candidate, not selected): its US-1 is a review gesture "that fills the composer, as Start and set up does, and can be run again", its TS-1 is a message that maps the Journey onto its existing files and moves nothing. **Decision for the Navigator (D1):** this CR takes DS-006.US-1 and DS-006.TS-1 (recommended, to reach the next release), recorded in CV-017 as delivered by this CR; DS-006 keeps TS-2 and US-2 (noticing and deciding on folder drift), which this CR does not touch.

## Design Direction

- **One message for every case, written to be idempotent.** Not a first-time message and a review message, but one description of the end state a set-up Journey has, with the rule of how to reach it from wherever the Journey is: read what is there first; leave untouched what already meets the definition; create what is missing; change only the part that differs, keeping the person's own words; never move or delete a file; and say at the end what was done and what was already in place. Run on a new Journey it does everything; on an existing one it maps the definitions onto its files; run again it finds nothing, or only what a new version added. Idempotence by inspection, not by a version number the agent would have to interpret.
- **The app's own sections are brought up to date by the app, not by the agent.** Before placing the message, the app writes its Language and Working Agreement sections into the briefing (`withFixedSections` already replaces them where they are and leaves every other line), so a new version's agreement reaches the Journey whatever the agent does.
- **The same words for the same intent.** A Journey not started is offered Start and set up whether the app created it or not (**D2**, recommended); a started Journey is offered Set up again. Both place the message in the composer, only where the person has written nothing (`placeOpeningOver`), and send nothing.
- **Where Set up again lives (D3):** in the Journey's menu, where its other actions are, and in the Journey Briefing panel beside its level line, as DS-006 planned. Recommended: both, the panel's being the one that explains.
- **The language written into an existing Journey (D4):** the language this device keeps for it, otherwise the default for new Journeys; the person changes it afterwards in the Journey's form, which rewrites the sections (DS-003). Recommended as is.

## What would be planned

Four slices, each validated in the dev app before the next; slice 1 can ship alone.

**Slice 1: no wrong button while the app sets up a new Journey.**

1. **Tests first:** a Journey the app is creating is `waiting` from its registration until the agreement is written (`journeySetupOffer` gets whether the app is still setting it up); a written agreement turns it to `offered`; a failed write turns it to `plain` and keeps the failure's note; the waiting surface of a Journey being created says the app is setting it up, not that it is reading.
2. **Build:** an in-memory set of Journeys being set up, filled at registration and emptied when `writeAgreement` settles; passed to `journeySetupOffer` and to the waiting surface.
3. **Validate:** create a Journey; only the waiting surface, then Start and set up, never Start this Journey alone.

**Slice 2: the idempotent message (DS-006.TS-1).**

1. **Tests first,** on the pure composer, in English and Brazilian Portuguese: the message describes the end state and the rule (read first, leave what meets it, create what is missing, change only the difference, keep the person's words, move and delete nothing, report done and already in place, change nothing when nothing is missing); the sentence about starting files appears only when the app has just written them; the facts (name, chain, description, folder, language) as today.
2. **Build:** `openingMessage` rewritten from the Navigator's text of 2026-12-01, every part of that text kept as a definition of the end state (briefing written whole with its sections, Description in prose, folder listed when it holds more than the starting files, `project/readme.md`, `icon.svg` and `icon.png`, children only named, the turn's end).
3. **Validate (the idempotence probe):** set up a new Journey, then send the same message again on it: the second answer must say nothing is missing and change nothing, or name only a real gap.

**Slice 3: Start and set up for every Journey not started (DS-006.US-1, first part).**

1. **Tests first:** a Journey not started whose briefing can be read is `offered` whether or not it carries the agreement, unless it is complete; pressing Start and set up on a Journey without the agreement writes the app's sections first, then starts it and places the message; a briefing that cannot be read still never keeps a Journey from starting.
2. **Build:** `journeySetupOffer` and `levelCardVisible` without the `setUpByTheApp` condition where it only meant "created by the app"; the write of the sections before the start.
3. **Validate** on a Journey of a connected Mirror (a rehearsal home): Start and set up, the briefing gains the two sections with every other line kept, the agent maps the Journey onto its files and moves nothing.

**Slice 4: Set up again for a Journey in use (DS-006.US-1, second part).**

1. **Tests first:** the Journey's menu and the Journey Briefing panel offer Set up again on a started Journey; it writes the app's sections in the current version, then places the message only into an empty composer, and otherwise says why it did not; it sends nothing.
2. **Build** the gesture on the route Start and set up already uses (`placeOpeningOver`, the opening line of DS-004.US-2).
3. **Validate** on a Journey with a conversation in progress: Set up again, send, read the delta; then again: nothing to change.

**In every slice:** `npm run build`, the clean-environment suite, one commit per slice on the branch `cr375-set-up-any-journey`, and the exact dev command for the Navigator.

## Not Done

Nothing built. Out of scope: noticing or repairing folder drift (DS-006.TS-2 and US-2), the canvas of day one (DS-005), the icon checked by the app (DS-007), and any change to how a Journey is created besides the order of its offer.

## Falsifier

If the idempotence probe of slice 2 fails, that is the second run of the same message on the same Journey rewrites parts that already met the definition, the message is not idempotent enough to be offered as Set up again: slices 3 and 4 wait while the text is revised, and slice 1 ships alone.
