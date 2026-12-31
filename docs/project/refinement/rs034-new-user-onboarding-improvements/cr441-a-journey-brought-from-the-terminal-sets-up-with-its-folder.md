[< RS034](index.md)

# CR441: A Journey Brought From the Terminal Sets Up With Its Folder

**Status:** captured 2026-12-31; nothing built
**Difficulty (estimated):** medium: one gap in the app (a Journey with no folder reaches the setup) and one in the agent's instructions (a weak model gives up before it tries the `mirror` command); the two are measured separately before either changes
**Driver:** Navigator
**Delivery:** none yet
**Requested:** on 2026-12-31, by the Navigator, after a user who had a Mirror in the terminal installed Nautilus for the first time: "Vamos abrir uma CR que trate os dois: evite um setup com path vazio e reforce o prompt para modelos fracos saberem o que fazer para acionar o mirror".
**Manual:** the Journeys page of the guide (`guide/journeys-and-conversations.md`) if the folder warning changes what the person sees in Edit Journey or in the setup; decided in the commit that builds it.

## Friction

**Observed in a screenshot the Navigator shared on 2026-12-30, from a Windows user, and in the Edit Journey of that user, where the project path was empty.**

- The Journey `aprender-impressao-3d` came from the user's Mirror in the terminal. It had no project path registered, so Nautilus used the default folder, `C:\Users\grill\Mirror Journeys\grillo\aprender-impressao-3d`, which existed and was empty. The setup then worked in a folder that had nothing to do with where the person's work lived.
- The agent answered that its session had no `mirror identity get journey` command and no tool to edit the briefing, and stopped without creating anything. Its shell listing (four PowerShell actions) listed the folder and never tried `mirror`. The model was `openai-codex/gpt-6-luna`.
- With the same Journey, the path configured and a stronger model, the setup worked (2026-12-31). So the failure came from two things that changed together, and this CR does not yet know which one carries it.

## What Is Not Known

- Whether the weak model gave up because the instructions let it, or because it really had no `mirror` on its PATH in that shell. The Navigator has not yet asked the user to run `mirror --version` and `mirror journey list` in PowerShell, in a normal turn of the same Journey.
- Whether a Journey with an empty path is common beyond Journeys that came from the terminal.

## Proposed Shape

1. **The setup does not start on an empty path.** When a Journey has no project path registered, the first setup screen says so, names the folder the app would use, and offers to choose the real one (the same choice Edit Journey gives). The setup starts only after a path is registered, or after the person accepts the default in words. The default is not chosen silently.
2. **The setup message tells a weak model what to do before it gives up.** The instruction names the command, asks the agent to run `mirror --version` and `mirror journey list`, and to report the exact error if either fails, before it says that it cannot do the setup. The text is written by the Prompt Engineer (the boundary in the Mirror Guide and the AI Engineer personas); this CR decides what it must do, not the words.

## Measure First

The AI Engineer's rule: no change to the instruction before the failure is measured.

- Run the same setup message, on the same Journey shape (no path, terminal origin), with the weak model and with the stronger one, three times each, and record whether the agent tried `mirror` and what it reported. The transcripts are the evidence; they go in the CR.
- Repeat with the path set, to isolate the path from the model.
- Only then write the instruction change, and run the same matrix again. The change is kept if the weak model tries the command in every run and reports the error text when it fails.

## Falsifier

If the weak model tries `mirror` in every run before the instruction changes, the instruction was not the cause, and the next suspect is the PATH of the agent's shell on Windows (CR371 moved it to PowerShell). If the setup still starts on an empty path after the screen exists, the screen is not reached from the path that brings a Journey from the terminal.

## Related

- [CR405](cr405-improve-how-a-journey-is-set-up.md) and [CR438](cr438-the-first-setup-screen-of-a-journey.md): the setup screens this CR extends.
- [CR382](../rs037-journey-fixes-and-improvements/cr382-see-a-journeys-folder-drift-and-decide.md) (RS037): folder drift; a Journey's folder is already a question the app shows, which the empty path should reuse rather than duplicate.
