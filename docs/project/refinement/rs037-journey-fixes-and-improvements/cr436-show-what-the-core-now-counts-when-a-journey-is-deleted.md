[< RS037](index.md)

# CR436: Show What the Core Now Counts When a Journey Is Deleted

**Status:** captured 2026-12-29; nothing built
**Difficulty (estimated):** small to medium: two counts in an existing list and, if the Navigator wants it, where the backup of the deletion lies; the Navigator corrects it
**Driver:** Navigator
**Delivery:** none yet
**Requested:** by the Navigator on 2026-12-29, from the Core's answer to RS034's request C14, which brought another contributor's change to the deletion calls (the Core's PR #88) in `mirror-mind@0.45.0-next.4`: "capture a tela de exclusão de Journey como uma CR na RS037".
**Manual:** the page that says what deleting a Journey removes and keeps, and its Portuguese pair, in the same commit as the build, if what the person sees changes.

## Friction

The Core's `previewJourneyDeletion` answers what a deletion would remove and keep, and the app's deletion list draws it (`JourneyDeletionList.tsx`, `src/domain/journeyDeletion.ts`). From `0.45.0-next.4` the preview carries two counts the app does not draw, inside the digest the confirmation takes back: `contents.consolidations` and `kept.consolidation_changes`. A deletion screen that leaves them out deletes while saying less than the Core knows; the digest covers them, so the person confirms a list that is shorter than the Core's.

## Read in the Core's Answer (2026-12-29), Not Run

- `previewJourneyDeletion` has `contents.consolidations` and `kept.consolidation_changes`, both inside the digest.
- `readJourneyDeletionCopies(dbPath, { journeyId })` answers `{ folder, outsideHome, archives }`: the folder of the deletion's backup, whether it lies outside the Mirror home, and how many files hold the Journey. The receipt of `deleteJourneyWithRecords` carries the same as `copies`.
- The app's list today says that the Journey's files are deleted, not moved to the Trash, and that the Mirror's backup does not hold them.
- Neither call was read in the app's code or run against the new Core for this CR; the app pins `0.45.0-next.4` from RS034's Turn 4.

## What Is Wanted

The deletion screen draws the two new counts beside the ones it draws, in the words it already uses. Not decided: whether it also says where the deletion's backup lies and how many files hold the Journey (`readJourneyDeletionCopies`), and whether it warns when that folder is outside the home, which is a statement about where a person's data stays.

## Verify Before Building

- What `consolidations` and `consolidation_changes` are, in the Core's words, so the app does not name them wrongly. Ask the Core for a sentence each if its release note does not give one.
- That nothing in the app depends on the old shape of the preview (a test on the list's rows).
- If the backup's location is shown: `docs/privacy.md` and the manual page "what stays on my machine" say where a backup is kept; a folder outside the home changes that statement.

## Acceptance

To be written once the words are chosen. Tests first. At least: the list draws both counts when they are present and nothing when they are zero; a preview without them draws as today.

## Falsifier

A Journey is deleted with a count in the Core's preview that the screen never showed.

## Not Done

- Everything: nothing is built.
