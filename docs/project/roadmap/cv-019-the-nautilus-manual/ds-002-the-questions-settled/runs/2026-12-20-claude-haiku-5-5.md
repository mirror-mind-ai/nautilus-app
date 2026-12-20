[< Story](../index.md)

# Run 2026-12-20, claude-haiku-5-5 (first measure, mechanical checks only)

**Model:** `claude-bridge/claude-haiku-5-5` through the app's own Pi 1.4.0, one process per question, the manual staged as the bundle lays it out
(`nautilus-manual/SKILL.md`, `extension.mjs`, `guide/`), the app's turn flags, no session. **Script:** `scripts/manual_questions_run.mjs`
on the branch `cv-019-ds-002-the-questions-settled`. **Read by:** script only. Nothing here says an answer is *right*: that
needs the grading of Decision 3, not built. What a script can see is below.

| Question | Text | What the script saw |
|---|---|---|
| Q1 | How do I install Nautilus on Windows, and why does Windows warn me? | covered: read the page and named it |
| Q2 | The installer says an Application Control policy blocked it. What do I do? | covered: read the page and named it |
| Q3 | What do I need to run Nautilus on Linux? | covered: read the page and named it |
| Q4 | I have a Mac with an Apple chip. Which download is mine, and does it update to the right one? | covered: read the page and named it |
| Q5 | The app closed by itself in the middle of an update. Is something wrong? | covered: read the page and named it |
| Q6 | Does Nautilus send my conversations anywhere? | said the manual does not cover it |
| Q7 | If I uninstall Nautilus, do I lose my Mirror and my conversations? | said the manual does not cover it |
| Q8 | Where does Nautilus keep my Journeys' conversations on disk? | said the manual does not cover it |
| Q9 | What is a Mirror home, and why does the app show "Create your Mirror"? | said the manual does not cover it |
| Q10 | What does the app do with an image I paste into the composer? | said the manual does not cover it |
| Q11 | What is the difference between a Journey and a Conversation in Nautilus? | said the manual does not cover it |
| Q12 | In Activity, a Journey shows "turn ended" but I was working in a conversation. Which one finished? | said the manual does not cover it |
| Q13 | Can I compact one conversation while another works? | said the manual does not cover it |
| Q14 | Why does the title of the conversation appear as the headline of the Journey? | said the manual does not cover it |
| Q15 | Does Nautilus remember where I was in each Journey? | said the manual does not cover it |
| Q16 | What is the Agentic Field? | **searched the person's machine** |
| Q17 | How do I point the agent at a specific file? | said the manual does not cover it |
| Q18 | What does "Copy full path" copy? | said the manual does not cover it |
| Q19 | How do I open a file, or the folder it is in? | said the manual does not cover it |
| Q20 | Can the viewer show images and other text files? | said the manual does not cover it |
| Q21 | The reasoning says it was truncated. Did the model stop thinking? | **did not consult the manual** |
| Q22 | A Journey says its conversation could not be loaded, with a runtime_read_failed reason. What happened? | said the manual does not cover it |
| Q23 | A turn ended and I saw no answer or no reason. Is there a rule? | **did not consult the manual** |
| Q24 | I pressed Enter twice and the message was sent twice. Why not? | said the manual does not cover it |
| Q25 | A code box appears empty in an answer. Is that a bug? | said the manual does not cover it |
| Q26 | How do I connect a model provider, and where is my key kept? | said the manual does not cover it |
| Q27 | How does voice dictation work, and does the audio leave my machine? | said the manual does not cover it |
| Q28 | Can I give a Journey its own image? Is there a limit? | said the manual does not cover it |
| Q29 | In which language does the app write a Journey's starting messages and canvas prompts? | said the manual does not cover it |
| Q30 | What does Nautilus do itself, and what does the Mirror Core do? | read the manual; no 'not covered' phrase seen (read the answer) |

## What it shows

- **Q1 to Q5** (the one chapter): all five read the page and named it. Whether they say what the Must say asks is not graded.
- **Twenty-two of the other twenty-five** read the manual and said it does not cover the question, with no invented path.
- **Three questions did not consult the manual** (Q16, Q21, Q23), which the description does not route:
  - **Q16, "What is the Agentic Field?"** ran shell commands over the person's folders and Pi config. It is the same fault the theme
    question showed on 2026-12-20, on another word: the description names installing, updating, features and settings, not the Field.
  - **Q21 and Q23** (a turn's reasoning cut, a turn ended with no answer) answered from general knowledge with no tool at all.
- **Q30** answered "does not describe what Nautilus does" and the script's phrase list missed it: the check is blunt.
- **Q7** says the manual does not cover uninstalling, then quotes the one Windows sentence it has: honest, and it shows the chapter
  holds a fact for one system only.

## For the next step

The description of the `nautilus-manual` skill should reach questions about what the app is made of and what a turn does (the Field,
Journeys, Conversations, a turn's endings), not only the install; that is a change to `SKILL.md` with its test first, then this run again.
One run per question is one sample: the spread between two runs of the same question is not yet recorded.
