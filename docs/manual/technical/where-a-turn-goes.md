---
covers:
  - src-tauri/src/main.rs
  - src-tauri/src/journey_workspace.rs
  - src-tauri/src/mirror_context.rs
  - src-tauri/src/pi_process_registry.rs
  - src-tauri/src/pi_rpc.rs
  - src-tauri/src/turn_journal.rs
  - src-tauri/src/mirror_host.rs
  - mirror-host/mirror-context.mjs
  - src/agent/piProcessStream.ts
  - src/app/turnFinalizationCoordinator.ts
  - src/domain/dedicatedTurnCommit.ts
  - docs/architecture/settlement-durable-state-model.md
---

<!-- Claims that rest on a document alone: that the Pi session file is the only true record of what was said (the settlement model, section 2,
     table row A1; the code writes the other records as projections of it but does not say so in one place). Everything else was read in the
     files above on 2026-12-20. The settlement model is an extraction from October 2026: its folder paths predate the 0.4 identifiers, and
     where they differ from the code the code wins. -->

# Where a Turn Goes

A turn is one message from you and one answer from the agent. This page follows it through the programs of
[How Nautilus Is Built](how-nautilus-is-built.md), in the order things happen, and says why the end of it is longer than the answer.

```text
 composer ──► admission ──► Mirror's context ──► Pi runs ──► settlement
 (window)     (native)      (host, then Pi)      (native,     (window and native,
                                                  to window)   to Pi's file, the app's
                                                               ledger and Mirror)
```

## Sending

The window gathers what you typed, what you attached and the Journey's own details into one packet, and asks the native side to start a
run (`start_pi_invocation`). The run is bound before anything starts to a Journey, a Conversation (what the code calls a thread), a
generation and a Pi session, and every later event carries those names, so the window can tell which Conversation an event belongs to.

## Admission

The native side decides whether the turn may start at all. It holds a registry of live Pi runs, and refuses a second run in the same
Conversation, a Journey already holding as many runs as it may (three), and a computer already holding as many as the app allows (four).
It also refuses while a compaction of that Conversation is in flight, since compaction rewrites the session the turn would write. This is
why a second Enter does nothing: the first one holds the place. A turn that passes writes the first line of its **turn journal**, `admitted`.

## Mirror's context

Before Pi starts, the native side asks the Mirror host for the turn's context, which is the Core's own answer to "what in this person's
identity, Journeys and memories matters for what they just typed". The request names the conversation's Journey, or the persona
that holds it; when you chose the persona that answers a Journey's conversation, it names that persona too, and the Core answers
with it instead of choosing one. The host has thirty seconds to answer. The block is written to a file
only you can read, and the app's own Pi extension (`mirror-host/mirror-context.mjs`) hands it to the model as a hidden message at the start
of the run. Context never blocks a turn: with no OpenRouter key, a refusal or a timeout, the turn goes on without it and says so once.

## Pi runs

The native side starts Pi in its RPC mode, as a child process in the Journey's own folder (its project path, or, when it has none, `~/Mirror Journeys/<mirror>/<journey>`, named after the Mirror's home folder so two Mirrors never share it; a folder with files at the older `~/Mirror Journeys/<journey>` stays the Journey's), and sends the prompt as an RPC command.
The turn journal moves to `running`. Everything Pi prints is read line by line by the native side, wrapped with the run's names and sent to
the window as one kind of event; `src/agent/piProcessStream.ts` turns them into what the screen shows: thinking, tool calls, the answer as
it grows. Steering a run, or cancelling it, are two more native commands that reach the same process.

## Settlement

When Pi finishes, the turn is not over for the app. The same turn has to exist in three places, and the app will not call it done until
it does:

- **Pi's session file,** in `pi-sessions/` of the home's state folder, written by Pi. It is the record of what was said.
- **The app's ledger of the Conversation,** in `dedicated-journey-conversations/`, which is what the window draws.
- **The Mirror conversation,** in your Mirror home, reached through the host: the pair of messages of the turn, sent with a thirty-second
  deadline.

The turn journal is the thread through it. Its phases are `admitted`, `running`, `terminal_durable` (Pi is done and the outcome, completed,
cancelled, a failed start or a dead process, is written down), `projected` (the ledger has it), `outbox_enqueued` (the Mirror delivery is
owed and written to an outbox on disk) and `settled` (Mirror has acknowledged it); `interrupted` is the other way out. This stretch is what the
Composer calls **Finishing**.

It is written this way because a turn can be cut anywhere: the app closed, the host slow, the computer asleep. Each phase is saved before the
next begins, so after a restart the app reads the journal and resumes from the phase where it stopped (execution, projection or
delivery), instead of guessing. It is also the ground of the rule in the troubleshooting page: a turn that ends abnormally announces
itself or offers a way out, because the journal always knows which phase it was in.

## Where to read next

The next page says who owns what. For the detail of this path, the record has
[the settlement model](../../architecture/settlement-durable-state-model.md),
[the three bodies of a turn](../../architecture/three-body-conversation-reconciliation.md) and
[the terminal-aligned Conversation authority](../../architecture/terminal-aligned-conversation-authority.md).
