[< CV-015](../index.md)

# CV-015.DS-005 - Specific Conversations and Carrying the Thread

**Status:** ✅ Done. Validated by the Navigator step by step in the dev app on 2026-12-23, and merged into `main` as `2abe8895`, not pushed or released. Two reservations: the persona's Memory with entries was not seen (neither Coach nor Strategist had any yet; the Core extracts when a persona's conversation closes), and the Core's C10 stays on its branch `rs015-specific-conversations` (`34716907`), so the app's dev pin follows a branch and a release refuses it until the Core is released and pinned officially

Pulled on 2026-12-22 at the Navigator's word ("Vamos planejar a DS-005 e, junto, o pedido da C10 ao Core"), the same day
DS-004 closed `done`, with the persona's Memory taken in as a story ("vamos tratar Memory como história da DS-005").
Planned in [the plan](plan.md), with [its mockup](mockup.html), [its test guide](test-guide.md) and the
[request to the Core](core-request-c10.md).

---

## Outcome

Beside a persona's continuous conversation, the person opens conversations of their own with it under its row in the
Personas tab, names them and deletes them behind the Core's backup, as in a Journey. A persona's conversation can be
carried into a Journey, into a new conversation or one already there: it is prepared from it and points back to it, the persona's
conversation and its Pi session stay where they are, and the persona records the passage in its journal on its next turn.
The persona's Memory shows what Mirror has learned with it, in any Journey. A Journey's conversations behave as before.

## Candidate Stories

| Code | Story | Type | Outcome | Status |
|------|-------|------|---------|--------|
| [CV-015.DS-005.TS-1](cv-015-ds-005-ts-1-the-core-deletes-and-inspects-a-held-conversation/index.md) | The Core Deletes and Inspects a Held Conversation | Technical Story (Core) | `deleteConversation` deletes a Conversation held to a named persona behind the same backup, and `inspectConversation` says which persona holds a Conversation (C10) | 🟠 Implemented |
| [CV-015.DS-005.TS-2](cv-015-ds-005-ts-2-the-dev-pin-follows-the-cores-c10-branch/index.md) | The Dev Pin Follows the Core's C10 Branch | Technical Story | The worktree embeds TS-1's branch through the dev pin, and every suite and the real-host tests pass on it | ✅ Done |
| [CV-015.DS-005.TS-3](cv-015-ds-005-ts-3-a-journeys-conversations-stay-as-they-are/index.md) | A Journey's Conversations Stay as They Are | Technical Story | Tests pin a Journey's conversation calls, creation, deletion and handoff before any change, and fence persona keys and carried sources after | ✅ Done |
| [CV-015.DS-005.US-1](cv-015-ds-005-us-1-more-than-one-conversation-with-a-persona/index.md) | More Than One Conversation With a Persona | User Story | Under a persona's row, ＋ opens a conversation at its desk; it is renamed and deleted as a Journey's is | ✅ Done |
| [CV-015.DS-005.US-2](cv-015-ds-005-us-2-carry-a-thread-into-a-journey/index.md) | Carry a Thread Into a Journey | User Story | Carry to a Journey… prepares a new or existing conversation of the chosen Journey that leads back to the persona's, and the persona's journal records the passage | ✅ Done |
| [CV-015.DS-005.US-3](cv-015-ds-005-us-3-see-what-mirror-learned-with-a-persona/index.md) | See What Mirror Learned With a Persona | User Story | The persona's Memory lists what Mirror keeps with it, each memory with its Journey and its way back, those from its desk marked | ✅ Done |

## Order

TS-1 is the Core's, under its own authorization in `mirror-core`, and can start as soon as it is given. TS-3's pinning
tests are written first, before any app change, and close after US-2. US-3 needs no Core and can be built first. TS-2
needs TS-1's commit; US-1 and US-2 need TS-2. The Navigator validates once, at the end of the story.

## Decisions to Confirm

The plan lists twelve, each with its proposal and the alternative it sets aside: conversations under the persona's row
(D1); a specific conversation is a Journey's Desktop conversation under the persona's key (D2); rename in the catalog and
delete by persona behind the backup (D3); no Mirror history for a persona, so C10 keeps two calls (D4); Carry to a
Journey…, into a new or an existing conversation, with a checked source (D5); the prepared message (D6); the way back, with no persona held in the Journey (D7); the
passage in the journal on the persona's next turn (D8); the persona's Memory read by the app's host (D9); the manual (D10);
the Core's delivery as RS015 (D11); and the branch (D12). Two of the CV's open questions, MCP acts and hiding a persona,
are proposed to leave the CV.
