[< Story](index.md)

# Test Guide - CV-015.DS-005 Specific Conversations and Carrying the Thread

## Automated Validation

Every command runs in a clean environment with a throwaway `HOME`, from the worktree `~/.cache/nautilus-cv015` on the
branch `cv-015-ds-005-specific-conversations`; cargo and vitest never in parallel.

```bash
T=$(mktemp -d) && env -i PATH="/usr/local/bin:/usr/bin:/bin:/usr/sbin:/sbin" HOME="$T" TMPDIR="$T" npx tsc --noEmit -p .
T=$(mktemp -d) && env -i PATH="/usr/local/bin:/usr/bin:/bin:/usr/sbin:/sbin" HOME="$T" TMPDIR="$T" npx vitest run
T=$(mktemp -d) && env -i PATH="/usr/local/bin:/usr/bin:/bin:/usr/sbin:/sbin" HOME="$T" TMPDIR="$T" npx vite build
# from src-tauri, with the machine's CARGO_HOME and RUSTUP_HOME passed explicitly
CARGO_TARGET_DIR=~/.cache/nautilus-cv015-target cargo test
MIRROR_HOST_RUNTIME=~/.cache/nautilus-cv015/.mirror-host/runtime/darwin-x64 \
  CARGO_TARGET_DIR=~/.cache/nautilus-cv015-target cargo test -- --ignored real_host --test-threads=1
# in the shared checkout, after any roadmap or manual edit
npm run -s roadmap:check
npm run -s manual:translations
```

The Core's gates run in the Core's checkout, as its development guide names them (`npm run typecheck`, `npm run lint`,
`npm test`, `git diff --check`), in a clean environment.

What each story adds, as planned:

| Story | Tests |
|-------|-------|
| TS-1 (Core) | `deleteConversation` by persona: deleted behind a verified backup, sessions closed, receipt naming the persona; refused for another persona, a journeyId on a held Conversation, a personaId on a Journey's, both or neither subject; a Journey's deletion answered as today. `inspectConversation` answering `personaId` for a held, a Journey's and a subjectless Conversation, every other field unchanged |
| TS-2 | The pin records the branch and commit; DS-001 to DS-003's real-host tests pass on it; two new real-host tests (delete by persona, inspect with the holder); the release path refuses the pin |
| TS-3 | Written first: a Journey's catalog requests, creation with and without a source, catalog rename, deletion's `journeyId` per generation, `createAgentHandoffPrompt`'s bytes. After: no persona key reaches `listJourneyConversations`, `renameConversation` or `rebindConversationJourney`; a carry refused when the Core names another holder or the persona's thread does not name the source; the two Memory reads never cross keys |
| US-1 | The persona row's disclosure and list (`renderToStaticMarkup`); creation for a persona key allowed and provisioned with `personaId`; deletion sending `personaId` per generation; the place's heading for a specific conversation; the manual's first question and its pair |
| US-2 | The ⋯ item only in a persona's place; the dialog's words, its Search, Into (new, the Journey's own, its Desktop conversations, no Mirror history) and the title only for a new conversation; an existing conversation's draft written under its key, refused when it holds a draft or is in motion, the waiting line kept and cleared on send or clear; the source checks; the prepared message's bytes in both forms; `sourcePersonaId` in the entry and the origin line; the pending passage written, carried in the next envelope and cleared on admission; the manual's second question and its pair |
| US-3 | `listPersonaMemories` on a throwaway database (exact id, order, limit, counts, old ids left out); the view's tags, marker and way back; empty and failed reads; the manual's rewritten question and its pair |

## Navigator Validation

Prepared by the agent: the dev app built from the worktree, bound to `~/Mirror Homes/cv015-personas-p2` (the binding read
at launch, so a running `tauri:dev` is closed first), `cv017-ds002` kept beside and restored afterwards. The Field Chamber
is on. The Strategist has a desk and a continuous conversation with messages; its Memory has the two memories DS-003's run
left under `maestro`. If the rehearsal home has no Journey memory from a turn the Strategist answered, the agent records
one through the Core's command line with the home named explicitly, and the commands are kept as evidence below.

| Step | The Navigator does | Pass | Fail |
|---|---|---|---|
| 1 | Opens the Strategist's row disclosure in the Personas tab | ＋ New conversation and no other row, the continuous conversation staying the row itself | A list with the continuous conversation in it, or no disclosure |
| 2 | Clicks ＋ and sends a message | Conversation 2 opens in the Strategist's place, its title as the heading with Strategist above; the answer is the Strategist's, working at the desk | A Journey's envelope, another folder, or the continuous conversation changed |
| 3 | Goes back to the continuous conversation, then to Conversation 2 | Each keeps its own history | Histories mixed, or one lost |
| 4 | Renames Conversation 2, then deletes it and confirms | The name changes under the row; after the deletion it is gone, and a backup appears in the rehearsal home's `backups/` | An error, no confirmation, or the continuous conversation touched |
| 5 | In the continuous conversation, opens the header's ⋯ and chooses Carry to a Journey…, picks a Journey and carries | The Journey opens on "From Strategist: …" with the prepared message unsent and the line Carried from Strategist's conversation on top | Sent on its own, no line, or the Strategist's conversation changed |
| 6 | Sends the prepared message | The Journey's agent says what it recalled of the Strategist's conversation and what was left out | It claims the whole transcript, or cannot reach it |
| 7 | Clicks Open it on the line | The Strategist's place opens on the conversation the thread came from | A dialog, or another conversation |
| 8 | Sends a message to the Strategist there, then opens Journal | The journal holds a passage naming the Journey the thread went to | No passage after the turn |
| 9 | Opens a new conversation with ＋ and, before sending anything, chooses Carry to a Journey… | The dialog says there is nothing to carry yet | A conversation created in the Journey |
| 10 | Back in the continuous conversation, carries again to the same Journey, Into its own conversation, its composer empty | The Journey opens on its own conversation with the prepared message unsent and the line Carrying from Strategist's conversation above the composer; no new conversation in the list | A conversation created, or the message sent |
| 11 | Sends it | The agent relates what it recalled to the work already in that conversation, and the line goes | It treats the conversation as new, or the line stays |
| 12 | Writes a few words in a Journey conversation's composer without sending, then carries Into that conversation | The dialog says it has a draft, and the words are still there | The draft replaced |
| 13 | Opens the Strategist's Memory | Its memories, each with its Journey, those from its own conversation marked At the desk; Open the conversation leads where each was learned | Coming soon, a Journey's memories alone, or an error |
| 14 | Opens Writer's Memory | The empty words of the appendix | An error |
| 15 | In a Journey, creates a conversation, renames it, deletes it, and prepares one from Mirror history | Each as before | Any change |

## Evidence

**Baseline, 2026-12-22, before any change** (branch cut from `main` at `83f1b8f5`, clean environment, throwaway
`HOME`): tsc clean; vitest 521 files, 4,620 passed and 11 skipped; cargo 781 passed and 25 ignored.

**After the app's stories, 2026-12-22** (branch `cv-015-ds-005-specific-conversations` at `165adc70`, same
environment): tsc clean; vitest 525 files, 4,648 passed and 11 skipped; `vite build` built; cargo 792 passed and 25
ignored (the four warnings are older, none in a file this story touched); `manual:translations` 0 pairs behind.

| Commit | Story |
|--------|-------|
| `22a0133a` | TS-3, the pins written before any change |
| `5619c55a`, `971702b5` | US-3, the persona's Memory (`listPersonaMemories` in the host, its command, the view) and the command census |
| `f6b315f6` | US-1, a persona's row opens on its conversations; creation lifted from DS-001's fence; deletion by persona |
| `8edb9c4e` | US-2, Carry to a Journey… into a new or existing conversation, the way back, the passage; and US-1's holder check |
| `165adc70` | TS-3, the fences after the stories |

The runtime of the worktree was materialized again (`node scripts/mirror_host_pin.mjs materialize --replace`) for the
host's new call; the private alpha preflight passes on it.

**Validation, 2026-12-23.** The Navigator ran the guide step by step in the dev app, bound to the rehearsal home
`cv017-ds002` (not `cv015-personas-p2`; Coach and Strategist were used, and the personas of that home have desks).
Steps 1 to 12, 14 and 15 passed, after these were found and fixed in the same session, each with a test that fails
without it: the persona's row did not lead back to its own conversation (`e593f047`); a right press marked a
conversation's title (`71abb935`); the deletion notice stayed on the window (`9abc598d`, `49cf351c`); after Carry the
sidebar stayed on Personas and a new conversation looked like the Journey's own, so the header names an open
conversation before its first message and the sidebar follows to the Journeys (`82e78e50`, `cf6dcf8f`); a carried title
said "From Coach: Coach", now "From Coach" (`cf6dcf8f`); Open it left the sidebar where it was, now it follows to the
Personas (`fc601aa9`). Step 13 (Memory with entries) was not validated: neither Coach nor Strategist had memories yet,
probably because the Core extracts them when a persona's conversation closes; the Navigator validates it later. Step 16
(the dimmed arrow of a persona without a desk) was not reported. The app has not been seen running by the agent.

**A rule found validating, 2026-12-23.** A persona has conversations beside its own only once its desk is set up. The
Navigator made a conversation in a persona before its desk and could no longer tell it from the persona's own. So the
disclosure of a persona without a desk (Writer in the rehearsal home) is dimmed and disabled, and steps 1 to 12 use
Strategist or Coach, which have desks. A conversation already made in such a persona stays in the app's catalog and
shows after the desk is set up.

**The Core, 2026-12-22.** `mirror-core` built C10 on its branch `rs015-specific-conversations` (CR242 deletes a
Conversation by its persona, CR243 has `inspectConversation` name the holder, `unknown_persona` for a persona the home
lacks), not merged, pushed or released. The app's branch pins `34716907` (`27cf1f00`, TS-2) and its runtime was
materialized again. The real-host tests all pass on it (18, the new one deletes and inspects a held conversation and
covers who may and may not); vitest 526 files, 4,652 passed; cargo 793 passed and 26 ignored.

**What a first attempt taught, same day.** The Navigator started this guide before the Core had C10 and met "Mirror
does not hold this conversation to the persona." at step 2, because the guide did not say that steps 1 to 12 need the
dev pin on `34716907`. They do: without C10a the Core refuses to delete a persona's conversation, and without C10b it
cannot confirm one after it is made. Before step 1, open the dev app from this worktree after the runtime above was
materialized (`node scripts/mirror_host_pin.mjs materialize --replace`); steps 13 to 15 never needed it. The app has not
been seen running in this story.
