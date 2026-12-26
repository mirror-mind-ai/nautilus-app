[< RS045](index.md)

# RS045: Scope Analysis and Grouping Into Implementation Turns

**Written:** 2026-12-26, at the Navigator's request, so the captured CRs can be taken in unified turns of implementation. Approved by the Navigator the same day, with CR426 added to it.
**Basis:** the seven CR documents and the files they name, read, not run. Where a file list is a proposal for the build to confirm, it says so.
**Not a plan:** nothing here is approved or ordered by the Navigator. It proposes groups, an order and what blocks each.

## The Eight CRs Side by Side

| CR | What it changes | Where | Core | Decisions still open | Difficulty |
|---|---|---|---|---|---|
| 421 | Reload item and Recent / A to Z order on the Personas tab | `App.tsx` (menu, `readPersonaList`), `personaList.ts`, sidebar section | no | where a persona's "last worked" comes from | small |
| 426 | A desk file the agent cites is a link in a persona's conversation, opening in the Desk | `App.tsx` (the base passed to the transcript), `LinkifiedText.tsx` (what counts as a bare name), manual only if the rule changes what is seen | no | the rule for bare names; persona only or Journeys too | small to medium |
| 418 | The desk's working agreement: the criterion of whose subject it is, in two languages | `personaDeskAgreement.ts`, the TS-4 test, manual `personas.md` and its pair | no | the Navigator approves the new words before the test changes | small to medium |
| 425 | The desk's opening message draws an icon; the app offers the desk's `icon.png` as the image | `personaDeskOpeningMessage.ts`, the persona screen, a native command that reads the desk's file (proposed, in `persona_desk.rs` or `journey_appearance.rs`), manual | no | where the offer stands; the wording, written with the Prompt Engineer | small to medium |
| 419 | A project at a desk (`project.md`), `## Desk` listing projects, a Canvas view in a persona's place | `personaDeskAgreement.ts`, the workspace views, the persona place, manual | no | one canvas or one per project; where Canvas sits; where a project shows; who writes `project.md` | large |
| 422 | `@<id>` of another persona answers inside a persona's own conversation | `personaMention.ts`, `personaChoice.ts` (`turnNamedPersona`), the send path of a persona conversation, manual | one change: `deliverMirrorContext` accepts `namedPersona` beside `personaId` | none (four taken) | medium to large |
| 423 | Change a persona's id and name in one act | a new Core call; the app re-keys everything it holds under `persona--<id>` and the form lets the id change | one new call, behind a backup | the desk folder, inheritance of heirs, merges | large |
| 424 | Define and change what a persona inherits from; a note on the default model | the Core's `updatePersona` and `createPersona`, the persona form | calls change; maybe more if "inherit" means compose | what inheriting does; what can be inherited; cycles; the default model | small to large |

## What Ties Them

- **The desk's words (418, 419, 425).** All three change what setting up a desk says or makes, and 418 and 419 edit the same file, `personaDeskAgreement.ts`, whose text is held by one test. They are validated on the same kind of thing, a rehearsal desk with **Start and set up** and **Set up desk again**. 419 cannot start before 418: it builds the project the criterion makes possible.
- **The persona's surfaces (421, 426).** 421 is the Personas tab; 426 is the persona's conversation. Both are small, both are in `App.tsx` around the persona, neither needs the Core, and both are validated in the same rehearsal home with one persona. 426's rule for bare names is also a text matter: if the Navigator chooses to ask the agent to write cited files in backticks, that is one line in the desk's agreement, which belongs with Turn 2 (CR418's file).
- **The Core's persona calls (423, 424).** Both change what a persona's calls accept or do, both must keep heirs coherent (a persona renamed must not break the one that inherits from it), and both change the persona form. A Core request written for one without the other would be reopened by the second.
- **The context a turn receives (422)** is in another part of the Core (`deliverMirrorContext`), is unrelated to the persona calls, and has all its decisions taken.
- **Core releases.** 422, 423 and 424 reach the app only through a Core release and a new pin. One Core preview can carry all of them, so the number of Core releases does not have to follow the number of CRs.

## Proposed Turns

**Turn 1: the persona's surfaces (CR421 and CR426).** The list on the Personas tab and the links in a persona's conversation: two small fixes in the same area, no Core, validated together. Open: the source of "last worked" (421) and the rule for bare names (426), which the build can settle at its start; 426 begins by reproducing which of its two causes the Navigator sees. The smallest units with a visible gain, independent of everything else. They can ship with the next alpha.

**Turn 2: how a desk is set up (CR418 and CR425).** Both change what **Start and set up** and **Set up desk again** do, in the same two files of fixed text, with the same manual page, the same rehearsal desk and the same Portuguese pair. 418 is mostly text the Navigator approves; 425 adds a small piece of interface and a native read of the desk's file. Together they are one validation of the desk's setup instead of two. The one cost: 425's wording is written with the Prompt Engineer in the same turn, so the turn begins with both texts in front of the Navigator.

**Turn 3: projects at a desk (CR419), after Turn 2.** Large and the only one with a design to settle first (four decisions). It builds on the criterion of 418 and edits the same agreement. It can be cut in two slices if the Navigator wants a first result sooner: the project file and `## Desk` first, which make a project run at the desk with no new view, and the Canvas second.

**Turn 4: the Core request for all three Core changes.** Not an implementation turn of the app: the request to the Journey `mirror-core`, which needs the Navigator's word there. Proposed in two parts so one Core release carries them: the named persona in a persona's conversation (CR422, ready to ask) and the persona calls (CR423 and CR424, which wait for their decisions). The Core can start with the first and take the second when it is decided.

**Turn 5: CR422 in the app**, after the Core release that carries it. Medium, one path (the mention in a persona's conversation).

**Turn 6: CR423 in the app**, after the Core release. The largest app turn: everything the app keeps under `persona--<id>` has to move or be re-keyed, which the build lists by reading the code first. CR424 goes after it, or in the same turn if "only declare" is chosen: it is then one field in the form and in two calls.

## Order and What Ships Where

- **No Core needed, in this order:** Turn 1, Turn 2, Turn 3. They can travel in `alpha.46` as far as each is validated, beside the Windows fix.
- **Core needed:** Turns 5 and 6, after a Core preview and a new pin of `mirror-host`. A release refuses a branch pin, so they do not ship before the Core is released.
- Turn 4 is what unblocks 5 and 6, and it does not need to wait for the app turns.

## What Blocks What

| Turn | Needs the Navigator for |
|---|---|
| 1 | the source of "last worked" (or a first version without it); the rule for bare names (CR426) |
| 2 | approval of 418's words in both languages; the place of 425's offer; writing 425's text with the Prompt Engineer |
| 3 | the four decisions of CR419 |
| 4 | his word in the Journey `mirror-core`; for the persona calls, the decisions of CR423 and CR424 |
| 5, 6 | the Core release carrying them |

## Risks Seen in the Reading

- **CR419 reverses a decision (DS-004 D11, "no Canvas for a persona")** and CR425 reverses a line of DS-002 ("no icon to draw"). Both are recorded as reversals in their CRs; the manual and the DS records must say the same in the build.
- **CR424's value may be nothing.** The Core's source shows `inherits_from` declaring and guarding deletion and no turn reading it, and the same for `default_model`. If "only declare" is the choice, the work is small; if "compose", it is a change to how every persona's context is built and does not belong in the same turn as the rest.
- **CR423 moves history.** Its falsifier (a conversation left under the old id) can only be tested against a real home copy; the build needs a rehearsal home with held conversations, not a fixture alone.
- **The manual is touched by almost every CR** (`guide/personas.md` and its pair). Taking them in groups means one edit of the page per turn instead of five, and one `source:` hash to retake.
