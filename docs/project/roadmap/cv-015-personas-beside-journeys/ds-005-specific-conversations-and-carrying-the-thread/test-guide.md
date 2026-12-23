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

**Not run yet, and why.** The real-host tests and the Navigator's steps need the Core's C10 in the dev pin (TS-1, then
TS-2): without C10a the Core refuses a deletion by persona, and without C10b a persona's specific conversation cannot be
confirmed after it is made, nor a carried source checked. US-3 (Memory) and the Journey's step 12 need nothing of the
Core. The app has not been seen running in this story.
