[< Acceptance](README.md)

# Journeys and Conversations

**Q11. What is the difference between a Journey and a Conversation in Nautilus?**
Source: `docs/project/roadmap/cv-008-conversation-spaces/index.md`, `docs/product/app-principles.md`, CV-004.
Must say (read): Journey is the durable authority; every Journey has a dedicated conversation, and since CV-008 it can hold more Conversations, which the person chooses or creates inside it; a historical Conversation listed is not executable until resumed by an explicit, validated step. The three altitudes (operational, tactical, strategic) are projections over the same Journey. A persona has a conversation of its own since alpha.45 (CV-015); a Journey's conversation is not a persona's, and a persona chosen to answer in a Journey's conversation does not give that Journey a persona conversation. Settled

**Q12. In Activity, a Journey shows "turn ended" but I was working in a conversation. Which one finished?**
Source: CR341.
Must say (read): the end signal and the motion belong to the conversation's own line; the Journey's row
carries only a subtle state, so the person is not led to click the parent. Settled

**Q13. Can I compact one conversation while another works?**
Source: CR308, CR303, CR311, `docs/releases/v0.4.0-alpha.30.md`.
Must say (read): yes; CR308 removed two refusals, one conversation waiting for its sibling's turn to settle and one compaction blocking any other, and it was validated in a dev build; the Activity view is shown when a manual compaction starts (CR303) and its notice shows in the Journey's own conversation (CR311). The alpha: CR308 is closed on 2026-11-29 and named in the notes of alpha.30 and alpha.32; read alpha.30's own note before the manual says "since alpha.30". Settled

**Q14. Why does the title of the conversation appear as the headline of the Journey?**
Source: CR342, alpha.38 notes.
Must say (read): since alpha.38 the conversation's title is the headline of the header of the active
Journey. Settled

**Q15. Does Nautilus remember where I was in each Journey?**
Source: CR320.
Must say (read): since CR320 the tree's open folders and the file shown are kept per Journey, so
leaving the tab or the Journey and coming back finds the place again. Settled