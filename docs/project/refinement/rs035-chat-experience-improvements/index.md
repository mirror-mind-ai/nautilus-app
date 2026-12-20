[< Refinement Workbench](../index.md)

# RS035 - Chat Experience Improvements

**Status:** active, four CRs: three captured, and CR403 built and waiting for validation

## Framing

Opened by the Navigator on 2026-12-19: "Crie uma nova RS para melhorias na experiencia de chat e inclua nela as crs 361 e 372". It gathers the changes to what a person sees and finds in the conversation itself: why a tool failed (CR361) and where the conversation resumes when they come back to a Journey (CR372). Both were captured in RS016, which closes on the same day, and both were read against the code and not built. The numbering follows CR379, the last one taken after the refinement directories and every branch were listed.

## Change Requests

| CR | Change | Status | Note |
|----|--------|--------|------|
| 361 | [CR361](cr361-show-why-a-tool-failed-in-the-chat.md): Show Why a Tool Failed in the Chat | captured | moved from RS016; read against the code; the visual treatment is the Navigator's choice |
| 372 | [CR372](cr372-return-to-the-point-where-a-journeys-conversation-was-left.md): Return to the Point Where a Journey's Conversation Was Left | captured | moved from RS016; read against the code |

[< Refinement Workbench](../index.md)
| 390 | [CR390](cr390-show-the-date-of-a-turn.md): Show the Date of a Turn | captured | read in the code; the date is in the data, only the hour is drawn |
| 403 | [CR403](cr403-open-another-conversation-of-the-same-journey-as-an-arrival.md): Open Another Conversation of the Same Journey as an Arrival | in_progress | built on a branch (`051ec8d7`), test first; waits for the Navigator in the dev app |
