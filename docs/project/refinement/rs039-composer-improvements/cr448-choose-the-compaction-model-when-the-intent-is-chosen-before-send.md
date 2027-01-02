[< RS039](index.md)

# CR448: Choose the Compaction Model When the Intent Is Chosen Before Send

**Status:** captured 2027-01-02; nothing built
**Difficulty (estimated):** medium, from the unknowns and the work it names; the Navigator corrects it
**Driver:** Navigator
**Delivery:** none yet
**Requested:** by the Navigator on 2027-01-02: when "Choose the intent → Before send" is selected, the person must be able to choose the model that runs a manual compaction.
**Manual:** `guide/settings.md` and its pair `pt-BR/guide/settings.md` if the choice appears there; the compaction part of `guide/journeys-and-conversations.md` if it describes compacting.

## Friction

With "Before send" selected (CR433), the person picks the Model Intent for each message in the send list. A manual compaction is a separate action, and it runs on a model the person has no say in, so a compaction can run on a model the person did not choose for that kind of work.

## What Is Known

Read in the refinement records, not yet in the code for this CR.

- CR433 (done, `a7294a13`) made "Before send" a setting that opens the Model Intents on the send button.
- Manual compaction exists and is surfaced in the composer's footer and the conversation menu (`manualCompactionAvailability`, CR303, CR308).

## Not Known

Which model a manual compaction runs on today, and whether that is a setting, the conversation's model or Pi's default; whether the choice should be a per-compaction pick from the Model Intents or a fixed model for compaction; whether the choice follows "Before send" or is a separate setting; how it looks when "Before send" is off.

## To Plan When It Is Pulled

Read how a manual compaction picks its model, then decide the choice with the Navigator before any test is written. Test first on the choice and its default, and keep the automatic compaction unchanged unless the Navigator says otherwise.
