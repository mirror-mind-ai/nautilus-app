[< Story](index.md)

# Delivery Story Plan - CV-015.DS-007 Choose Who Answers

**Journey:** mirror-desktop
**Method:** ariad
**Navigator Flow Unit:** delivery_story
**Status:** 🔵 In progress. Approved by the Navigator on 2026-12-23 with D1 to D8 as proposed ("Aprovo o plano da DS-007 com D1 a D8 como propostos. Pode começar pela TS-3 no app."). TS-3's pins are written on the branch `cv-015-ds-007-choose-who-answers` (worktree `~/.cache/nautilus-cv015`, cut from `main` at `da702c56`) as `98d9ee0c`; their findings are below, and the two points they raised (D4's token text, D5's joined turn) were settled by the Navigator the same day. US-1 started on the Navigator's word ("Pode seguir para a US-1"); the Core's C10 ignores a field it does not know, so US-1 is built and tested before C11, and its effect on a real turn waits for TS-1 and TS-2. US-1 was implemented the same day on the branch, `0ba2eddc` to `9a5214df`, suites green (see the [test guide](test-guide.md)); the button, the list and the kept choice can be seen now, who answers only after TS-2. US-2 was implemented the same day, `df83d549` to `d372b5b3`, and its mark, a line above the composer, was accepted by the Navigator and built as `9100b8b8` (see "What US-2 Found"). The Navigator checked US-1's steps 1, 2 and 4 to 8 in the dev app the same day: all passed.

## Delivery Story

Choose Who Answers. In a Journey's conversation, the person chooses which persona answers instead of leaving it to
Mirror's routing. A button under the composer opens the list of personas: the one chosen answers every turn of that
conversation until the person changes it, and its × gives the choice back to Mirror. A persona named with `@` in a
message answers that turn alone. A turn with no choice is routed exactly as today.

## Pull

The Navigator, on 2026-12-23, right after DS-006 closed: "embaixo do composer eu queria um novo botao com um icone de
selecao de persona. A pessoa clica no botao e a lista de personas é exibida. Ele seleciona uma persona e isso faz com que
o próximo turno seja respondido pela pessoa selecionada bypassando a decisao do doorman", with three scenarios: going on
with the same persona, going back to the automatic choice, and "Quero receber um parecer da <persona-id> sobre isso". The
design was discussed in the same conversation and approved: "o botão fixa a persona na conversa até eu mudar, o × volta
ao automático, e a @ resolvida pelo app vale para um turno, com as regras que você listou".

## Objective

In the dev app, in a Journey's conversation, the person opens the persona button under the composer, chooses the
Strategist and sends two turns: both are answered and signed by the Strategist, whatever their subject. After a relaunch
the button still shows the Strategist. The × brings back the automatic choice, and the next turn is routed as before.
Then the person writes `@coach what do you think of this?`: that turn alone is the Coach's, and the turn after it follows
the button again. A Journey's conversation where nothing is chosen behaves exactly as before.

## Child Work Packages

- [CV-015.DS-007.TS-1](cv-015-ds-007-ts-1-the-core-takes-a-named-persona-for-a-journeys-turn/index.md) (Core)
- [CV-015.DS-007.TS-2](cv-015-ds-007-ts-2-the-dev-pin-follows-the-cores-c11-branch/index.md)
- [CV-015.DS-007.TS-3](cv-015-ds-007-ts-3-a-turn-with-no-choice-stays-as-it-is/index.md)
- [CV-015.DS-007.US-1](cv-015-ds-007-us-1-fix-a-persona-for-the-conversation/index.md)
- [CV-015.DS-007.US-2](cv-015-ds-007-us-2-ask-one-persona-with-an-at/index.md)

## Prepare

**What exists today, read from the code on 2026-12-23 (not run).** The Core's `main` at `61d44307` (C10 is on the branch
`rs015-specific-conversations` at `34716907`, not merged); the app's `main` at `5d34eb69`.

- **How a Journey's turn gets its persona.** Every turn of a host asks `deliverMirrorContext`
  (`ts/src/mirror/deliverContext.ts`). On an ordinary turn the doorman's delta calls `routeTurnPersona`
  (`ts/src/mirror/personaRouter.ts`, CR203): a model asked which specialist owns the request's subject; when it does not
  answer above the threshold, the Journey's `default_persona`; else none. The full load resolves the same way
  (`resolveMirrorDefaults`), and it already honours a persona the caller names (`persona`), which only the terminal's
  `mirror load --persona` uses.
- **Why the Core must change.** The delta has no input for a named persona: only the router, or the persona a
  Conversation is held to (`heldPersona`, CR237). That held persona cannot serve here: `deliverMirrorContext` accepts it
  only for a Conversation held to it (`persona_mismatch` otherwise), refuses `journeyId` and `personaId` together, and a
  held turn drops the Journey layer. So a Journey's turn cannot name its persona today. This is C11.
- **The router does not read names, on purpose.** Its question is "Which specialist should answer this request, judging
  only by the subject of `request`?", over the request's first 2000 characters. "A parecer from the Treasurer on this code"
  is routed by its subject, code. That is why the third scenario is served by `@`, resolved by the app, and not by the
  router; changing the router to obey a name is a separate Core matter, not in this DS.
- **The turn path in the app.** The Rust turn (`run_pi_process_unguarded`, `src-tauri/src/main.rs`) extracts what the
  person typed (`doorman_prompt`) and calls `mirror_context::prepare_turn`, which builds the request in
  `context_request` from the conversation's subject: `journeyId` for a Journey, `personaId` for a persona. The persona each
  turn answered with comes back as `persona_context` (CR204), and the app certifies it into the message
  (`withCertifiedPersona`). A steering message goes to the running Pi invocation (`steer_pi_invocation`) and, as read,
  does not pass through the doorman; TS-3 confirms it.
- **Under the composer today.** `composer-input-footer` holds the runtime footer (Mirror Mode, the context window, the
  model, the usage limits) and `composer-inline-actions` (📎, voice, cancel or steer, send). Messages waiting for a
  compaction are kept per conversation as plain strings (`ComposerQueuedMap`, CR259, in the composer draft file).
- **The personas the list offers.** The Personas tab's catalog (`personaListReading`), with the images and the ◇ glyph
  DS-004 and DS-006 draw.

## Decisions Proposed (D1 to D8), for the Navigator to confirm or change

**D1. The button.** A button in `composer-inline-actions`, before 📎, in a Journey's conversation only. With nothing chosen
it shows the ◇ glyph, muted, named `Who answers: Mirror chooses` (with `Last turn: AI Engineer` when the last turn had a
persona). With a persona chosen it becomes a chip: the persona's image or ◇, its name, and a ×. A click opens the list.

**D2. The list.** A popover above the button: a search field, then `Mirror chooses` (checked when nothing is chosen), then
`Keep AI Engineer` when the last turn's persona is not the chosen one, then every persona in the Personas tab's order with
its image or ◇ and its description's first line. Choosing closes it. Keys: arrows, Enter, Escape.

**D3. How long a choice lasts.** A chosen persona holds for that conversation (the Desktop conversation, not the Journey)
until the person changes it or presses ×. It survives a relaunch, in the app's home state (`persona-choices.v1.json`, keyed
by the conversation's key), sanitized against the persona list on load. A new conversation starts with Mirror choosing.
The choice is the app's: the Core is told per turn and keeps nothing between turns.

**D4. The `@`.** `@` at the start of a word followed by a persona's id or its name without spaces, letter case aside, names
that persona for the turn it is sent in. Typing `@` opens the same list at the caret; choosing inserts a resolved token
written as `@<id>` (`@ai-engineer`) and drawn as the persona's name, so a message that returns to the composer reads
back and resolves again (settled on the Navigator's word on 2026-12-23, after TS-3); a name with spaces is named that way. An `@` inside a word
(`voce@gmail.com`) or followed by no persona stays text. One persona per turn: a second `@` replaces the first, and the
token shows it. The text reaches the model as written. The `@` wins over the button for that turn only; the button is
untouched.

**D5. Messages that wait.** Revised on the Navigator's word on 2026-12-23, after TS-3 ("a persona do turno juntado é a
da última mensagem que trouxe uma"). The messages waiting for a compaction (CR259, the only queue before a turn) leave as
one turn, so the queue keeps one persona: the persona of the last message that was sent with one (by the button or an
`@`); a message sent with Mirror choosing does not clear it. It is kept beside the queue in the composer store, and a store
with none keeps today's shape. A persona deleted before the queue leaves: the app holds the queue, drops its persona and
says why; sent again, it goes with the button as it is then.

**D6. Where the button is not.** In a persona's place (its continuous or a specific conversation) the persona is already
held, so the button is not drawn and `@` stays text. A steering message goes into a turn already answering: `@` there stays
text, and the composer says `A steer goes to the persona already answering.` when one is typed.

**D7. The Core's part (C11).** `deliverMirrorContext` takes `namedPersona` beside `journeyId`: on a delta it replaces the
routing call, and the persona's section is delivered as today; on the full load it is passed as `persona`; the Journey layer
is kept; the briefing and the panorama stay the held persona's only; an unknown id is refused (`unknown_persona`) before
anything is written; the ledger records the choice as `named`, without a routing row. A turn without `namedPersona` is
answered exactly as today. The request is [core-request-c11.md](core-request-c11.md).

**D8. What the transcript says.** The answer is signed as today (`◇ strategist`), from what the Core delivered. This DS
adds no mark of who chose; whether a chosen turn should look different is left open.

## What TS-3 Found (2026-12-23)

The pins are in `src/tests/cv015Ds007Ts3TurnRequestStays.test.ts`, `src/tests/cv015Ds007Ts3HostPassThrough.test.mjs` and
the module `cv015_ds007_turn_request_tests` in `src-tauri/src/main.rs`, green on the code before any change. Beside them,
the tests DS-001's TS-8 left in `src-tauri/src/mirror_context.rs` already pin `context_request` for a Journey (`journeyId`
alone) and for a persona (`personaId` alone).

- **One path asks the doorman.** `mirror_context::prepare_turn` is called once, in `run_pi_process_unguarded`, with
  `doorman_prompt(&prompt)`. The frontend starts a turn with `start_pi_invocation` and exactly `prompt`, `config` and
  `runAuthority`; the persona chosen will travel as a field of its own, not inside the run authority, which is checked as
  it is.
- **A steer never asks it.** `steer_pi_invocation` writes into the running Pi invocation and never reaches
  `mirror_context`. A steer waits in the renderer until the prompt is sent (`deliverSteeringWhenReady`), and then joins the
  turn already answering. D6 stands as written.
- **The host passes the request through.** `host.mjs` hands `deliverMirrorContext` the request as Rust built it, an unknown
  field included, so C11 needs no change in the host: Rust's `context_request` is the app's one change on the request.
- **One queue before a turn: the compaction's (CR259).** No other place holds a message for a later turn; a message whose
  turn fails goes back to the composer as text (the unsent draft notice) and is resolved again when sent.
- **The waiting messages leave as one turn.** `queueContent` joins them, written with no answer between them, into one
  prompt (CR259's reason: one intention). D5 said each message carries its persona; joined, two messages could carry two.
  **Settled by the Navigator (D5 revised):** the joined turn takes the persona of the last message that left with one, as D4's second
  `@` replaces the first; the queue keeps one persona, replaced at each message, not one per message; and the composer's
  waiting list shows it.
- **A token's text.** A message that returns to the composer is plain text, so an `@` token inserted from the list should
  be written as `@<id>` (`@ai-engineer`), which reads back and resolves again, and drawn as the persona's name.
  **Settled by the Navigator** with D4.

## What US-2 Found (2026-12-23)

The composer is an uncontrolled `<textarea>` (CR113, CR149: typing must never wait on React), and a textarea draws only its own
text. So D4's token cannot be drawn as the persona's name in place of `@ai-engineer`, and the list cannot be placed at the
caret's pixel without measuring a hidden copy of the text on every keystroke, which is what CR149 removed.

- **Built:** the @ read by the app (`src/domain/personaMention.ts`), the list over the composer from its left edge, the keys it
  takes while open, `@<id>` written by the list, the @ winning over the button for its message, a waiting message carrying its
  @, the steer note, the manual. The text keeps `@ai-engineer` as written, with no mark of its own.
- **Accepted by the Navigator on 2026-12-23 ("aceito a linha") and built (`9100b8b8`):** while the draft names a persona, a line above the composer, where the steer note
  sits, reads `◇ Coach answers this message` with the persona's mark (the appendix's accessible name, made visible); with two
  @, it names the last. The list stays over the composer's left edge rather than at the caret.

## Two Adjustments Before Closing (2026-12-24)

After validating every step, the Navigator asked for two adjustments before closing the DS:

- **The button is an `@`** (`8a217d9e`): the ◇ is the persona's signature mark and did not say who answers; the `@` that names a
  persona for one message teaches the gesture. The chip keeps the chosen persona's mark. Chosen from three options offered.
- **A persona's `@` in the conversation is a pill with a link** (`6ce41551`): in the person's messages, waiting ones and the
  agent's answers, an `@` read as a persona by the composer's rule is drawn as written, in the persona's hue with its mark, and
  opens its place as its name beside an answer does. Not in code, not in a steer (D6: there it names no one; a departure from
  what was offered, said to the Navigator), not outside the conversation (release notes keep their `@` as text).

## Implementation Approach

TS-1 in the Core first, under its own authorization in `mirror-core`. TS-3's pins are written in the app before any app
change and stay green throughout. TS-2 points the dev pin at TS-1's commit. Then US-1 (the button, the list, the choice
kept, the request field through Rust) and US-2 (the `@` in the composer and its resolution), each test first. US-2 needs
the request field US-1 lays down. The manual's conversation page changes in English and Portuguese in the same commits.

**A dependency on C10.** The app's `main` already embeds C10 through a dev pin of `rs015-specific-conversations`. The dev
pin can carry one Core commit, so C11 should be built on top of C10: either RS015 is merged into the Core's `main` first and
C11 is cut from it (the plan's proposal), or C11's branch is cut from `34716907`. Both stay unreleased until the one Core
release the CV waits for.

## Test Strategy

- **Core (TS-1):** the request's acceptance below, in the Core's suites, with a router fake that fails if it is called on a
  named turn.
- **Pins first (TS-3):** the request a Journey's turn sends with nothing chosen is byte for byte today's
  (`context_request`); a persona's turn still sends `personaId`; steering does not reach `prepare_turn`; the queue's stored
  shape reads back.
- **Per story:** the button's two states and its accessible names; the list's entries and keys; the choice kept per
  conversation, sanitized and dropped on ×; the request carrying `namedPersona` only when chosen; `@` resolution (id, name,
  case, inside a word, unknown, two `@`, token with spaces); the `@` winning for one turn; the waiting message's persona.
- **Real run:** one real Journey turn on the dev pin with a named persona, against a rehearsal home, reads the persona
  delivered and the routing ledger (no routing row). The agent does not see the app run: the visual result is the
  Navigator's.
- Suites in a clean environment with a throwaway `HOME`; cargo and vitest never in parallel.

## Validation Route

A test guide is written with the build: the Navigator, in the dev app on a rehearsal home, fixes the Strategist in a
Journey's conversation, sends turns of other subjects, relaunches, presses ×, uses `@coach`, and checks a conversation where
nothing is chosen.

## Open Questions

- D1's place for the button, and whether its muted state should also show the last turn's persona as text.
- D8, the mark of a chosen turn.
- Whether the Journey's `default_persona` should be offered in the list as such; the plan proposes not, as it is the
  routing's fallback, not a choice.

## Approval Gate

Implementation does not start until the Navigator approves this plan. Approval confirms D1 to D8 as proposed (or as
corrected), the appendix's words and the mockup, and authorizes local implementation and local commits of the app's
stories and binding the dev app to a rehearsal home. TS-1 needs the Navigator's word in `mirror-core`. Pushing, any
release, any merge into `main` and closing stories `done` remain the Navigator's explicit words.

---

## Appendix: the Words for Approval

| Where | English copy |
|-------|--------------|
| The button with nothing chosen, accessible name and title | `Who answers: Mirror chooses` (and `Last turn: AI Engineer` on a second line of the title when there was one) |
| The button with a persona chosen | the persona's name; title `Strategist answers in this conversation` |
| The chip's × | `Let Mirror choose` |
| The list's first entry | `Mirror chooses` |
| The list's keep entry | `Keep AI Engineer` |
| The list's search placeholder | `Search personas` |
| The `@` token in the composer, accessible name | `Strategist answers this message` |
| A steer with an `@` | `A steer goes to the persona already answering.` |
| A waiting message whose persona was deleted | `Strategist is no longer a persona. Choose who answers, then send again.` |
| A chosen persona deleted, on load | the button goes back to `Mirror chooses`, with the title `Strategist is no longer a persona.` |
