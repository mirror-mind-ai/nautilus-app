[< Refinement Workbench](../index.md)

# RS035 - Chat Experience Improvements

**Status:** active, five CRs captured and CR403 done

## Framing

Opened by the Navigator on 2026-12-19: "Crie uma nova RS para melhorias na experiencia de chat e inclua nela as crs 361 e 372". It gathers the changes to what a person sees and finds in the conversation itself: why a tool failed (CR361) and where the conversation resumes when they come back to a Journey (CR372). Both were captured in RS016, which closes on the same day, and both were read against the code and not built. The numbering follows CR379, the last one taken after the refinement directories and every branch were listed.

## Change Requests

| CR | Change | Status | Note |
|----|--------|--------|------|
| 361 | [CR361](cr361-show-why-a-tool-failed-in-the-chat.md): Show Why a Tool Failed in the Chat | captured | moved from RS016; read against the code; the visual treatment is the Navigator's choice |
| 372 | [CR372](cr372-return-to-the-point-where-a-journeys-conversation-was-left.md): Return to the Point Where a Journey's Conversation Was Left | captured | moved from RS016; read against the code |

[< Refinement Workbench](../index.md)
| 390 | [CR390](cr390-show-the-date-of-a-turn.md): Show the Date of a Turn | captured | read in the code; the date is in the data, only the hour is drawn |
| 403 | [CR403](cr403-open-another-conversation-of-the-same-journey-as-an-arrival.md): Open Another Conversation of the Same Journey as an Arrival | done | merge `9d1b5b80` (code `051ec8d7`); validated by the Navigator in the dev app, 2026-12-20; not released |
| 428 | [CR428](cr428-one-rule-for-the-file-links-in-an-agents-reply.md): One Rule for the File Links in an Agent's Reply | captured | the debt CR426 left: a Journey's conversation and a persona's desk follow two rules for the same output; read and built in CR426, nothing built here |
| 446 | [CR446](cr446-a-message-at-the-composers-limit-is-too-big-for-mirror.md): A Message at the Composer's Limit Is Too Big for Mirror, and Retry Cannot Mend It | captured | decided 2026-12-31: leave the failed turn out of Mirror's copy and mark it; count the composer's limit in bytes; not built yet
