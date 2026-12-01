[< RS016](index.md)

# CR313: Admit One Enter per Send Until Its Run Is Reserved

**Status:** done 2026-11-30, validated by the Navigator (`08ab712e`, in alpha.32); earlier: built on branch `cr312-cr313-ariad-fence-and-double-enter` (`c3ba3d3a`), cut from `origin/main` (`985de12c`); published in alpha.32 on macOS and Windows (2026-11-30, as `08ab712e`), awaiting the Navigator's validation in use
**Driver:** Navigator
**Requested:** on 2026-11-30, as a defect: "typing the command in the composer and pressing Enter twice gives an error; it looks as if the command is sent twice."

## Cause

Read from the code, not reproduced in the app.

`generatePacket` (`src/app/App.tsx`) checks that it may start, then awaits `loadDedicatedJourneyConversation` and `inspectDedicatedPiTranscript`, and only after them sets `runStartReservationRef` and clears the draft. The composer reads its value from the element, with no state (`ComposerDraftInput`). A second Enter inside that stretch found the same draft, no reservation and the same open guards, and started the message a second time; the second start is refused further on, which is the error.

## What Changed

`createSendAdmissionGate` (`src/domain/sendAdmissionGate.ts`): `enter()` returns the way out for that send, or nothing while another send holds the gate. `generatePacket` is now the gate around `startPacket` (the former body), and the gate is freed right after the run is reserved, from where `runStartReservationRef` guards, and in a `finally`. Each way out frees only its own hold, so a send that ends long after another has entered cannot free that one, which matters because Journeys run in parallel.

Tests, written first and seen failing (the module did not exist), in `src/tests/cr313SendAdmissionGate.test.ts`: the gate, leaving twice, a late leave not freeing a later hold, and the wiring in `App.tsx`. `npm test` in a clean environment: 406 files, 3,430 passed, 5 skipped; `tsc --noEmit` clean.

## Not Done

- The window itself is not driven in the running app: the guard is proven by the gate and by the pins on the wiring. The Navigator's falsifier below is the proof in use.
- "Command" was read as the message typed in the composer. If it meant something else (a slash command, another surface), tell me which, because that path was not looked at.
- The error text was not seen.

## Falsifier

Type a message and press Enter twice quickly: one turn starts, no error. If a second start or an error appears, this CR reopens.
