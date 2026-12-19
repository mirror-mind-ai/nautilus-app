[< RS035](index.md)

# CR390: Show the Date of a Turn

**Status:** captured 2026-12-19; nothing built
**Difficulty (estimated):** small, from the unknowns and the work each CR names; the Navigator corrects it
**Driver:** Navigator
**Delivery:** none yet
**Requested:** on 2026-12-19, by the Navigator: a turn shows only the hour, and the date is missing.

## Friction

A turn of the person is stamped with the time of day and nothing else. In a conversation that spans days, the person cannot tell when something was said without leaving the conversation.

## What Is Known

Read in the code on 2026-12-19, not run.

- The stamp is `timeOfDay` in `ConversationTranscript.tsx`, from CR213: `toLocaleTimeString` with hour and minute, beside the person's name. It reads the message's `createdAt`, so the date is already in the data.
- The stamp is on the person's turns; whether the agent's turns carry any time is not read here.

## Not Known

Whether the date goes on every turn or only when the day changes from the turn before; whether it is a divider between days or part of the stamp; how it reads for today, yesterday and older days, and in the language of the Journey; whether the agent's turns get a time too.

## To Plan When It Is Pulled

Choose how the date appears, with a picture of it in the dev app, then a pure formatting function with its tests first, in the person's locale, and the stamp changed to use it.
