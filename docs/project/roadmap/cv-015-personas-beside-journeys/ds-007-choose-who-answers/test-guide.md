[< Story](index.md)

# Test Guide - CV-015.DS-007 Choose Who Answers

## Automated Validation

```bash
(cd ~/.cache/nautilus-cv015 && T=$(mktemp -d) && env -i PATH="/usr/local/bin:/usr/bin:/bin:/usr/sbin:/sbin" HOME="$T" TMPDIR="$T" npx vitest run)
(cd ~/.cache/nautilus-cv015 && T=$(mktemp -d) && env -i PATH="$HOME/.cargo/bin:/usr/local/bin:/usr/bin:/bin:/usr/sbin:/sbin" HOME="$T" TMPDIR="$T" \
  CARGO_HOME="$HOME/.cargo" RUSTUP_HOME="$HOME/.rustup" CARGO_TARGET_DIR="$HOME/.cache/nautilus-cv015-target" \
  cargo test --manifest-path src-tauri/Cargo.toml)
```

The two never run at the same time.

| Story | What its tests hold |
|---|---|
| TS-3 | Written first and green before any change: a Journey's turn starts with exactly `prompt`, `config` and `runAuthority`; one Rust path asks the doorman, with what was typed; a steer never does; the host passes the request through untouched; waiting messages are text and leave as one turn |
| US-2 | The @ is read at the start of a word, by id or a name without spaces, letter case aside; an e-mail, an unknown name and a name with spaces stay text; the last @ counts; the list opens at an @ word and writes `@<id>`; the @ wins over the button for its message and is text in a persona's place; the textarea hands the list its keys and reports the caret; the list is never open on a steer, which says so |
| US-1 | `context_request` names `namedPersona` for a Journey only when chosen, and never beside `personaId`; the turn command refuses anything but a persona's id; the choice is kept per conversation in `persona-choices.v1.json`, bounded and never through a symlink, and lets go of a persona that is gone; the waiting queue keeps the persona of the last message sent with one, in the draft store's 1.2.0 only while one exists; the button's two states, its words and the list's entries; the turn names the queue's persona, then the conversation's, and nothing in a persona's place |

Run on 2026-12-23 at `9a5214df`: vitest 546 files, 4745 tests passed (11 skipped); cargo 803 passed (26 ignored); `tsc` clean. At `d372b5b3` (US-2, no Rust change): vitest 548 files, 4758 passed (11 skipped), `tsc` clean;
`npm run manual:translations` reports nothing behind.

## What Can Be Seen Before the Core's C11

The Core embedded today (C10) ignores a field it does not know, so a chosen persona reaches it and is not obeyed: the router
still chooses. Until TS-1 and TS-2, the button, the list, the choice kept and its relaunch, the × and the deleted persona can be
seen; who answers cannot. Step 3 and the signature in step 4 need TS-2.

## Manual Validation (US-1)

In the dev app on the rehearsal home `~/Mirror Homes/cv017-ds002`, never production:

```bash
cd ~/.cache/nautilus-cv015 && npm run tauri:dev
```

1. Open a Journey's conversation. Under the composer, before 📎, the ◇ button is muted; its tooltip reads `Who answers: Mirror
   chooses`, with `Last turn: <persona>` on a second line when the last answer had a persona.
2. Click it. The list opens above it with `Search personas`, `Mirror chooses` checked, `Keep <persona>` when the last turn had one,
   then every persona in the Personas tab's order with its first line. The arrows move, Enter chooses, Escape closes; a click
   outside closes.
3. Choose the Strategist. The button becomes a chip with its mark, `Strategist` and ×. Send two messages on different subjects:
   both are answered and signed by the Strategist (needs TS-2).
4. Relaunch the app and return to the conversation: the chip still shows the Strategist. Another conversation of the same Journey
   shows the muted ◇.
5. Press ×. The button is muted again, and the next turn is answered as before.
6. Choose a persona, then delete it from the Personas tab. The conversation's button goes back to muted, and its tooltip reads
   `<Persona> is no longer a persona.`
7. Open a persona's own place: there is no button under its composer.
8. In a light theme (Daylight, Mist or Parchment), the chip's name and × and the list are readable.

**Result (2026-12-23):** the Navigator ran US-1's steps 1, 2 and 4 to 8 in the dev app on the rehearsal home: all passed. For
US-2, steps 1, 4, 6 and 7 passed (the list, its keys, the line above the composer, Esc, and no list in a persona's place). Steps
2, 3 and 5 can now be tried: TS-1 and TS-2 are built (2026-12-24).

**Result (2026-12-24):** US-1's step 3 passed in the Navigator's hands: with the Coach fixed on the button, a Journey's
conversation was answered by the Coach, signed `◇ Coach`, and the answer read the Journey's folder (the Journey layer kept, D7).
The Navigator also reported the answer's header as "Coach" over "before: Agent"; the second line is the app's own label, shown on every turn
where who answers changes (the Navigator, same day). US-2's step 2 passed: `@strategist` answered that message, signed, and the
next message went back to Mirror choosing. Step 3 passed: with the Strategist fixed, `@coach` was answered by the Coach, and the next
message by the Strategist. Step 5 passed: with `@coach e depois @writer` the line said the Writer and the Writer answered.
Every step of both guides has now passed in the Navigator's hands.

## Manual Validation (US-2)

In the same dev app, in a Journey's conversation:

1. Type `@`. The personas open over the composer; type `co`, and the list narrows. The arrows move, Enter or Tab writes
   `@coach ` in the text, Escape closes the list and keeps the text.
2. With `@coach` in the text, a line above the composer reads `Coach answers this message` with the Coach's mark; with
   `@coach and then @writer`, it names the Writer. Send `@coach what do you think of this?`: the Coach answers that message (needs TS-2); the next message follows the button.
3. With the Strategist fixed on the button, send a message with `@coach`: the Coach answers it, and the next is the Strategist's
   (needs TS-2).
4. Send `write to voce@gmail.com` and `@someone said so`: no list stays open, and Mirror chooses (or the button's persona).
5. Type `@coach and then @writer`: the Writer answers (needs TS-2).
6. During a turn, write a correction with `@coach`: no list opens, and the composer reads `A steer goes to the persona already
   answering.`
7. In a persona's own place, `@` opens nothing.

## Manual Validation (The Two Adjustments)

1. Under the composer of a Journey's conversation, the button reads `@`, muted; choosing a persona still turns it into the chip
   with the persona's mark.
2. Messages already in the conversation that carry `@coach`, `@strategist` or `@writer` show each as a pill in the persona's
   colour, with its mark; a click opens that persona's place.
3. An answer from the agent that writes `@coach` in its text shows the pill; written inside backticks it stays code.
4. A message waiting behind a compaction with an `@` shows the pill; a correction sent during a turn with an `@` does not.
5. In a light theme (Daylight, Mist or Parchment), the pill and the button are readable.

**Result (2026-12-24, the two adjustments):** step 1 passed (the button reads `@`, and the chip works); step 2 passed (a `@coach` in the Navigator's message is a pill that opens the Coach's place); step 3 passed (the agent's answer cited a persona with `@` and the pill was drawn). Steps 4 and 5 are still to be checked.

**Result (2026-12-24, steer):** the Navigator wrote `@strategist` during a running turn, and the steer behaved as D6 says: no list, no line above the composer, the note "A steer goes to the persona already answering.", and the persona already answering took the steer.

**Result (2026-12-24, step 4 of the two adjustments):** a message waiting behind a compaction with `@doctor` showed the pill with the Doctor's mark, the text as written; once sent, the pill stayed in the message and the Doctor answered, signed. Checked on the light theme too, per the Navigator. Step 5 (the light theme) is therefore also passed.
