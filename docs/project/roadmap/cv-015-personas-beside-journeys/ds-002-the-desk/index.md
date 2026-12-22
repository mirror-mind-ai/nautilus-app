[< CV-015](../index.md)

# CV-015.DS-002 - The Desk

**Status:** ✅ Done on 2026-12-22. The Navigator validated it in the dev app and said to close it; the app merged into `main` as `81f4d57c` (with DS-001's code, which had waited on the branch), and the Core's RS013 (CR238, CR239) merged into the Core's `main` as `9c852ddc`. Neither is pushed or released; the dev pin follows the Core branch tarball until the Core is released. Implemented on 2026-12-22, validated by the Navigator in the dev app

Pulled on 2026-12-21 at the Navigator's word ("puxe a DS-002 e planeje em detalhes"), after DS-001's
two parts were validated and its Core branch merged into the Core's `main` (`18db7eb5`, not released).
Planned in [the plan](plan.md), with [its test guide](test-guide.md) and the
[request to the Core](core-request-c5-c6.md). The Navigator approved the plan, the eleven decisions and the
appendix's words on 2026-12-21 ("Plano aprovado. onze decisões e textos aprovados. Implemente."). The
app's pure stories were built the same day on the branch `cv-015-ds-002-the-desk`; the Core part (TS-1)
was authorized in the Journey `mirror-core` and built there the same day (RS013, branch `rs013-persona-desks`, `ed5aaf5b`), and TS-2 pinned it for the dev app. US-1 and US-2, the surfaces, were built on 2026-12-21 and 2026-12-22, and the dev app is bound to the rehearsal home for the Navigator to validate.

---

## Outcome

A persona works at a desk of its own. The first time a persona is opened with no desk, its place
offers Start and set up: it shows the folder the desk will be made in, the rule that chose it and what
is there now, and the desk's language. Pressing it makes the folder, records its path in the Core,
writes the starting files (`agreements.md`, `journal.md`, `dossier.md`, `work/`) without overwriting
anything, writes the app's fixed sections into the persona's briefing in the Core, and places one
idempotent setup message in the composer. Sent, the agent writes the briefing's own parts and fills the
desk. From then on every turn of that persona runs at its desk, and the Mirror delivers the persona's
briefing with its prompt, only in that persona's own conversation. Set up again brings a desk under a
newer agreement and changes nothing when nothing is missing. Deleting a persona says its desk stays.
A Journey conversation, and a persona routed inside one, behave exactly as before.

## Candidate Stories

| Code | Story | Type | Outcome | Status |
|------|-------|------|---------|--------|
| [CV-015.DS-002.TS-1](cv-015-ds-002-ts-1-the-core-keeps-a-desk-and-its-briefing/index.md) | The Core Keeps a Desk and Its Briefing | Technical Story (Core) | A persona has a briefing layer, read and written by calls and delivered only on a turn that holds that persona, and a recorded desk path set by a call; both go with the persona when it is deleted (C5, C6) | 🟠 Implemented in the Core (`ed5aaf5b`, branch `rs013-persona-desks`, not merged) |
| [CV-015.DS-002.TS-2](cv-015-ds-002-ts-2-the-dev-pin-follows-the-cores-desk-branch/index.md) | The Dev Pin Follows the Core's Desk Branch | Technical Story | The worktree embeds the Core branch of TS-1 through the dev pin, and every suite and DS-001's real-host tests pass on it unchanged | 🟠 Implemented (`f0e06b4c`) |
| [CV-015.DS-002.TS-3](cv-015-ds-002-ts-3-the-desks-ground/index.md) | The Desk's Ground | Technical Story | A desk's folder is planned without writing, made outside the Mirror home, recorded in the Core and given its starting files without overwriting; every persona turn runs at the recorded desk or is refused, and DS-001's desk inside the home is gone | 🟠 Implemented (`0cc031f7`, `cdafe6c6`), proven on the real Core |
| [CV-015.DS-002.TS-4](cv-015-ds-002-ts-4-the-desks-briefing/index.md) | The Desk's Briefing | Technical Story | The app composes the desk's Language and Working Agreement sections in English and Brazilian Portuguese and writes them into the persona's briefing through the Core, keeping every other line | 🟠 Implemented (`bae23367`, `cdafe6c6`), proven on the real Core |
| [CV-015.DS-002.TS-5](cv-015-ds-002-ts-5-the-desks-setup-message/index.md) | The Desk's Setup Message | Technical Story | One setup message, idempotent by inspection as CR375's, in English and Brazilian Portuguese, that the app places and never sends | 🟠 Implemented (`a2d40862`) |
| [CV-015.DS-002.TS-6](cv-015-ds-002-ts-6-the-journey-turn-stays-as-it-is/index.md) | The Journey Turn Stays as It Is | Technical Story | Tests show a Journey turn and a routed persona never receive a desk's briefing or folder, a persona with no desk runs no turn and makes nothing, and no Journey-registry consumer receives a persona key | 🟠 Implemented (`b355177e`, `4318b76e`); US-1 extends the audit to its surface |
| [CV-015.DS-002.US-1](cv-015-ds-002-us-1-start-and-set-up-a-personas-desk/index.md) | Start and Set Up a Persona's Desk | User Story | In the dev app, a persona with no desk opens on Start and set up; the desk is made where the person chose, the message fills it, and the persona answers knowing its desk | 🟠 Implemented (`e3f12fe1`) |
| [CV-015.DS-002.US-2](cv-015-ds-002-us-2-set-the-desk-up-again-and-keep-it-when-the-persona-goes/index.md) | Set the Desk Up Again, and Keep It When the Persona Goes | User Story | Set up again from the persona's menu changes nothing when nothing is missing; deleting a persona says its desk stays, and leaves it | 🟠 Implemented (`fe8625d8`) |

## Order

TS-1 is the Core's, under its own authorization in `mirror-core`, and can start as soon as it is given.
TS-6's pinning tests are written first, before any persona desk code, and close after TS-5. TS-3, TS-4
and TS-5 are pure on the app's side and can be built before TS-1 lands, against the calls the request
names; they go green on the real Core only after TS-2. US-1 needs TS-2 to TS-5; US-2 needs US-1. The
Navigator validates once, at the end of the story.

## Decisions to Confirm

The plan lists eleven, each with its proposal and the alternative it sets aside: the briefing as a
`persona_briefing` identity layer (D1); the desk path as persona metadata set by a call, with no
default in the Core (D2, which rewrites C6's "home-relative default"); where a desk goes and what is
refused (D3); setup required before the first turn, for new personas too (D4); the starting files
(D5); the briefing's sections (D6); the desk's language (D7); where Set up again lives (D8); the
manual page (D9); the Core's delivery as a new Refinement Story merged without a release (D10); and
the branch the app's work lives on (D11).

## Done Condition

In the dev app on the dev pin, bound to a rehearsal home, the Navigator sets up a persona's desk from
its place in a folder of their choosing outside the home, sends the setup message and finds the four
starting entries filled and the briefing written; asks that persona something its desk decides and gets
an answer that knows the desk; sets up a second persona and sees the folder proposed beside the first;
sets up again and is told nothing is missing; deletes a test persona and finds its desk still on disk
and its briefing gone. A Journey conversation turns as before, with every suite green. The story's work
reaches `main` only after the Core changes it uses are released and the pin returns official, which by
the Navigator's strategy of 2026-12-21 happens once, after C10.
