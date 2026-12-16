[< RS016](index.md)

# CR375: Set Up Any Journey, and Set It Up Again

**Status:** done 2026-12-16 (Navigator: "pode fechar a CR375"); merged into `main` as `ac5e9195` (code `dfadd37e`); delivers CV-017.DS-006.US-1 and TS-1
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

## Decided

On 2026-12-16 the Navigator accepted D1 to D4 as recommended, asked for one validation at the end instead of one per slice, and redrew slice 1: not a waiting rule for a new Journey only, but a loading animation for the opening of every Journey, which also answers a second friction, a long Journey that opened in silence for as long as its history took to read.

D4 came out a little better than written: the language of the app's sections is the one this device keeps for the Journey, else the one its own `## Language` section already names (the briefing check reads it), and only then the default for new Journeys, so a Journey whose briefing is in Portuguese is never rewritten in English.

## Built

All four slices on the branch `cr375-set-up-any-journey`, in one commit, tests written first and seen failing in each.

**Slice 1, the opening of a Journey.**
- `src/app/JourneyThreadState.tsx`: `JourneyOpening`, one surface for every wait before a Journey can be used: "Opening <name>", the step (Reading the conversation…, Reading the conversation's history…, Reading the Journey's briefing…, Setting up the Journey…) and the moving bar of starting a Journey, `aria-busy`. It replaces "Checking Journey conversation…" and "Reading the Journey's briefing from Mirror…".
- `src/app/App.tsx`: `journeyOpeningStep` follows the reading (`conversation`, then `history` before the Pi transcript is read, the long part of a long Journey); `journeysBeingSetUp` marks a Journey from before the Core registers it until its creation settles, failed or not.
- `src/app/journeySetupOffer.ts`: a Journey being set up is `waiting`, whatever its briefing said before the agreement was written; `withoutJourney`.
- `src/styles/app.css`: the surface arrives after 0.28 s, so a quick opening shows nothing but the conversation; no motion when the system asks for less.

**Slice 2, the idempotent message (DS-006.TS-1).**
- `src/domain/journeyOpeningMessage.ts`: one message for every case. After the facts, a rule: it can be sent more than once; read the briefing and list the folder first; compare with each point; leave what meets it, add what is missing, change only what differs, keeping the person's words; move, rename and delete nothing; if everything meets it, change nothing and say so. Then the 2026-12-01 text as points of the end state, and a new one: where the folder keeps what the Working Agreement lists in files of its own, create none of the named files and say in the Agentic Field which file holds each. The folder is no longer said to hold the starting files. The turn ends saying what changed and what was already in place. Under 400 words in each language, as before (390 to 397).

**Slice 3, Start and set up for every Journey not started (DS-006.US-1).**
- `journeySetupOffer` and `levelCardVisible` no longer ask whether the app set the Journey up; only a complete Journey keeps the single action, and a Journey without the app's sections can never be complete.
- `writeSetupSections` (`App.tsx`): reads the briefing, writes the app's Language and Working Agreement sections in this version's text and in the Journey's language (D4), every other line kept, and reads the briefing again. Start and set up runs it before anything else ("Writing the Journey's briefing…"); a briefing that cannot be written stops the start and says why.

**Slice 4, Set up again (DS-006.US-1).**
- `setUpJourneyAgain` (`App.tsx`): brings the app's sections up to date, then places the message, only into an empty composer, and sends nothing; when the briefing cannot be written, a notice over the composer says the message was not placed and why. The level card uses it too.
- Offered as "Set up this Journey again…" in the Journey's conversation menu (with its reason when the composer holds text) and in the Journey Briefing panel, which says before the click what it does, with the reason when it cannot (not started, composer not empty, a turn running).

**Tests.** New: `cr375JourneyOpening.test.tsx`, `cr375IdempotentSetupMessage.test.ts`, `cr375SetUpAnyJourney.test.tsx` (20 tests). Changed, each with the reason in a comment: the exact texts of `cv017Ds004Ts1OpeningMessage.test.ts`; the rule for existing Journeys in `cv017Ds004Us1StartAndSetUp.test.tsx` and `cv017Ds004Us3LevelCard.test.tsx`; the loading text in `journeyThreadState.test.tsx`; the restart sequence in `journeyRuntimeIntegration.test.ts`. Suite 474 files, 4096 tests, 11 skipped; build green.

## Validated

By the Navigator in the dev app, in one pass at the end, on a rehearsal home, on 2026-12-16:
- A Journey created in the app: the surface that waits, then Start and set up and Start without setting up, never Start this Journey alone.
- A Journey with its agreement taken out of the briefing, as one from a connected Mirror: Start and set up offered; pressing it wrote the Language and Working Agreement sections back (the briefing read back with all four sections) and placed the message in the composer.
- The idempotence probe: the message sent on the Journey, then Set up this Journey again from the menu and the message sent again. The first answer created what was missing (the two Agentic Field and Trails sections, the icon, the records); the second said nothing was missing and changed nothing, and the folder (dates and sizes of the icons, line counts of the five records) and the briefing were identical before and after.
- Set up this Journey again from the Journey's menu, with the composer empty.

The loading surface was not seen: a local reading of a briefing ends before its 0.28 s delay, by design, and no long Journey was at hand. The Journey Briefing panel's Set up again block and the menu item's refusal with text in the composer were not reported. The probe covered a Journey the agent had just set up, not an old one with files of its own. Two things to watch in use: the agent wrote, on its own, an agreement about resending the message into `process/agreements.md` (the message does not ask for it), and the first setup of a Journey that already has files of its own is the case this CR has least evidence for.

## Not Done

The idempotence probe has run on a model only once, on one Journey. The Working Agreement's text still names the triad files; a Journey with files of its own is mapped onto them in its Agentic Field, the agreement itself is not reworded. Out of scope: noticing or repairing folder drift (DS-006.TS-2 and US-2), the canvas of day one (DS-005), the icon checked by the app (DS-007), and any change to how a Journey is created besides the order of its offer.

## Falsifier

If the idempotence probe of slice 2 fails, that is the second run of the same message on the same Journey rewrites parts that already met the definition, the message is not idempotent enough to be offered as Set up again: slices 3 and 4 wait while the text is revised, and slice 1 ships alone.
