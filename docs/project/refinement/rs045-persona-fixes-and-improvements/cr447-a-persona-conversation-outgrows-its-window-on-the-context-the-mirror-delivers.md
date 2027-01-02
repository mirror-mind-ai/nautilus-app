[< RS045](index.md)

# CR447: A Persona Conversation Outgrows Its Window on the Context the Mirror Delivers

**Status:** captured 2027-01-01; nothing built
**Difficulty (estimated):** medium: the remedy for a conversation already full is small and uses what Pi already has; stopping the growth is a change in what a persona turn delivers, and part of it belongs to the Core
**Kind:** defect (the Navigator, 2027-01-02): something that does not work as it should or says nothing when it fails
**Driver:** Navigator
**Delivery:** none yet
**Manual:** none yet, because nothing changes in the app by this capture. If the build adds a gesture, the page of `docs/manual/` that describes the conversation menu changes in the same commit, English first, then its Portuguese pair
**Requested:** by the Navigator on 2027-01-01, after the conversation of the persona Product Designer could no longer be compacted: "Crie a CR. 'Reset agent context' não é o caminho (eu perco o contexto). Proponha uma solução alternativa para diminuir o tamanho da janela de contexto sem que eu tenha que gerar uma versão nova do app. Talvez removendo imagens da conversa?"

## Friction

The conversation of the persona Product Designer (started 2026-12-25) cannot be compacted, and since the afternoon of 2027-01-01 no new message runs either. **Reset agent context** would open it again, but it starts a new generation and the person loses what the agent knew. The Navigator wants the window smaller with the conversation kept, and without waiting for a release.

## What Was Read (2027-01-01)

From the Pi session file of that conversation, read only, and from Pi 1.4.0, the version the app runs.

- **The size.** The session is 2.9 MB in 73 entries (53 messages, 15 `mirror-context` custom messages, 2 `context_edit`, no compaction ever). The last successful turn, at 13:49 UTC, reported 974,811 tokens in the window. The last two turns (15:01 and 15:14 UTC) ended in the provider's error "Prompt is too long" with no tokens used. Compaction sends the conversation to a model to summarise, so it is refused for the same reason; the app's text for it was not read by the reading, and this is the most likely cause, not a proven one.
- **What fills it.** The 15 `mirror-context` messages the runtime writes at the start of each turn are about 87 percent of the file. Each is 170,000 to 320,000 characters. Almost all of each is the section `relevant attachments`: in a persona conversation (`journey: none`) it is filled by similarity from the person's whole Mirror. The last one carried the transcript of a three-hour meeting (183,000 characters at a score of 0.47), chapters of a manuscript and a wireframe of another Journey, none of them about product design. Turns marked `delta` carry it again at the same size.
- **There are no images in the session.** Not one entry holds an image, so removing images would change nothing here. The weight is text the app and the Core delivered, not what the person pasted.
- **Pi can leave an entry out of the model's context without rewriting the history.** Pi 1.4.0 has an append-only `context_edit` entry (`session-manager.js`, `appendContextEdit`, `buildSessionProjection`): `replacement: null` omits the target from the next provider context, a replacement content shrinks it, the raw history, the usage and what the window shows are untouched, and a `custom_message` (the kind the `mirror-context` is) is an accepted target. Compaction builds on the same projection (`compaction.js`), so an omitted entry is also not sent to the summary. The session already holds two `context_edit` entries with `replacement: null`, written when the last two turns failed; the mechanism is in use, and who wrote them was not read.

## Proposed Shape

1. **Now, for this conversation, without a new version of the app.** A script appends `context_edit` entries to the session file, one for each `mirror-context` message after the first, replacing its `relevant attachments` with a short line saying that the attachments were left out. The first message is kept, because the later deltas lean on it and it holds the identity. The window falls from about 975,000 tokens to an estimate in the low hundreds of thousands, and the conversation, its messages and the person's own words stay. Method:
   - run it first on a copy of the session file, read the projection back and count the tokens before and after;
   - the app closed, the original kept beside it, the edit only appended;
   - after it, compaction is tried, since the summary then fits.
   The script is a one-off act on the person's home, with its own word from the Navigator. It is not part of a release.
2. **In the app, a gesture for the same.** In the conversation menu, a line that leaves the earlier `mirror-context` messages out of the model's context, with the estimate of what it frees, for any conversation whose window is large. It appends the `context_edit` entries through the same path the app already uses. Until it exists, the script above does the work by hand.
3. **At the source, so it does not grow back.** A persona turn without a Journey should not pull attachments from every Journey, and a `delta` should not carry again what a turn already delivered. This is the Core's delivery (the Journey `mirror-core`), asked with the Navigator's word, as the other requests of RS045 are. The app can also bound what it accepts from the Core: leave out the attachments of a delta, or cap the section, before it is written into the session.

## What The Build Still Has To Settle

- Whether the script replaces the section with a line (the person can see in the history that attachments were left out) or omits the whole message (the smallest window). The recommendation is the line, for the first version.
- Which messages are left out: all but the first, or all but the last N. The recommendation is all but the first and the last, so the turn that follows has the freshest delivery.
- Whether the app does it by itself once the window passes a share of its size, or only by the gesture. The recommendation is the gesture first, and the automatic rule only after it has been used.
- Whether this also applies to the conversations of Journeys: attachments there are scoped to the Journey, and nothing was measured. The measurement comes first.
- What the Core changes, and when: one Core request, or two (no attachments for a persona turn; nothing repeated in a delta).

## Tests

Test first. Appending a `context_edit` for each of the earlier `mirror-context` messages leaves the raw entries byte for byte as they were, and the projected context is smaller by the size of the replaced sections. The first `mirror-context` and every user and assistant message are kept whole. Compaction of a session whose projection is under the window succeeds where the same session before the edit is refused. An edit that targets an entry off the active branch is refused by Pi and the script stops without writing. The gesture shows the estimate before it acts and is absent when there is nothing to leave out.

## Falsifier

If, after the edits, the conversation still runs out of window or cannot be compacted, the `mirror-context` messages were not the weight, and the next place to look is the size of the messages and tool results of the conversation itself. If the same growth is found in the conversation of a Journey, the attachment retrieval is not only a persona problem and the CR widens.

## Related

- [CR446](../rs035-chat-experience-improvements/cr446-a-message-at-the-composers-limit-is-too-big-for-mirror.md): the same kind of boundary between what the window accepts and what the Mirror accepts, in size.
- [CR308](../rs016-ongoing-product-improvements-and-adjustments/cr308-compact-one-conversation-while-others-work.md): compaction of one conversation, which this CR lets work on a conversation that has grown.

## Applied To The Original (2027-01-01)

Done by the Navigator, with the app closed, from the script this CR describes, and read back by the agent on 2027-01-02.

- **Backup.** The session file, copied to `~/Mirror Backups/cr447-product-designer-20270101-142204.jsonl` before any write.
- **Rehearsal first.** On a copy: the estimate of the Pi's own function went from 1,088,086 tokens to 975,497, and the sum of the estimates per message from 682,548 to 106,143, with the same 66 messages.
- **Applied.** 14 `context_edit` entries appended to the original, leaving the `relevant attachments` section of the 14 `mirror-context` messages after the first, each replaced by a line saying the attachments were left out of the model's context. The 73 original lines are unchanged; the file grew by the appended entries only.
- **Result.** Reopened, the conversation was compacted from the app and the compaction succeeded. The compaction entry records 106,143 tokens before, the same figure as the rehearsal. The session now holds 16 `context_edit` entries (2 that were already there, 14 from this CR).

## What Is Not Solved

- **The window grows again on every turn.** Each new turn of this conversation still brings a `mirror-context` of 170,000 to 320,000 characters, most of it `relevant attachments` searched across the whole Mirror. The edits only removed what existed on 2027-01-01.
- **No gesture in the app.** Applying the same edit to another conversation, in the app, with an estimate shown first, is not built.
- **The source is not fixed.** A persona turn without a Journey should not search every Journey's attachments, and a `delta` should not carry again what it already delivered. This is the Core's delivery (Journey `mirror-core`) and needs the Navigator's word before it is asked.
- **Answer quality not yet read.** Whether the reduced context keeps the conversation's answers sound is for the Navigator to judge in the conversation itself.

## Status

Kept `captured`. The Navigator has not said to close it, and the three points above are open. Closing needs his word, as the protocol says.
