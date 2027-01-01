---
covers:
  - src-tauri/src/pi_install.rs
  - src-tauri/src/app_intelligence.rs
  - docs/privacy.md
  - src-tauri/tauri.nautilus-update.conf.json
  - src-tauri/src/home_state.rs
  - src/app/MirrorHomeSetup.tsx
  - src/app/InstallationIncomplete.tsx
  - src/domain/mirrorHomeCreation.ts
  - src/domain/mirrorSwitch.ts
  - src/app/KnownMirrorsList.tsx
  - src-tauri/src/known_mirrors.rs
  - src/app/MirrorDeletionDialog.tsx
  - src/domain/mirrorDeletion.ts
  - src-tauri/src/mirror_deletion.rs
---

<!-- Claims that rest on docs/privacy.md alone, not checked against code: what the update host keeps in its logs, the canvas
     images' requests, what an uninstall leaves, and the absence of telemetry (the source was searched for it, not audited). -->

# What Stays on My Machine

Nautilus keeps your work on your computer. This chapter says what leaves it, what an uninstall leaves behind, where the app
keeps your Conversations, and what a Mirror home is. The privacy page it comes from is
[docs/privacy.md](https://github.com/mirror-mind-ai/nautilus-app/blob/main/docs/privacy.md).

## Does Nautilus send my conversations anywhere?

Not to the app's publisher. Your Conversations, your Mirror and your Journey files stay on your computer. The app has no telemetry,
no analytics, no crash reporting and no account, and the app's publisher has no server that stores your Mirror, your Conversations,
your Journey files or your prompts.

What leaves the computer:

- **Your prompts, your Mirror's context and the answers travel to the model provider you connected** in Settings, under that
  provider's own terms and privacy policy. That traffic does not pass through the app's publisher.
- **The agent's final answer goes to the app's own model, at OpenRouter.** When a turn finishes, the app sends the message that
  ends it, and nothing else of the turn (not your message, the agent's comments, its thinking or its tools), straight to
  OpenRouter's API with your OpenRouter key, so a small model writes the line Activity shows under the name. Its cost counts on
  that key. With no key kept, or with **Write a line for each finished turn** off in Settings, nothing is sent.
- **The app's own requests go to its update host.** The update check asks `updates.mirrormind.sh` whether a newer version
  exists. The request carries the app's version and platform and, as any web request does, the address it comes from, which the
  host keeps in its ordinary server logs. It carries nothing about your Mirror or your work. An update is installed only when you
  accept it.
- **The Mirror Pocket, only while you keep its Door open (macOS).** A phone you paired reads your Conversations and, if you allowed
  it, sends messages, through the private network you set up yourself. The app starts no connection to it: it listens on this
  computer only, the Door is off at every launch, and the app's publisher never sees that traffic.
- **When you install voice transcription, its component is downloaded from the same host**, once, and only when you accept it.
  Your recordings never leave the computer.
- **The app installs its own Pi, the agent's engine, and, when you connect Claude, its own Claude Code**, downloading them from
  the npm registry. Every package is checked before it is used, and no package script is run.

A Journey's canvas the agent draws in HTML is shown in a frame where no script runs. It loads the images the drawing names, from
whatever address the agent wrote, so those hosts receive an ordinary image request from your computer.

## If I uninstall Nautilus, do I lose my Mirror and my Conversations?

No. Uninstalling removes the program and not your data: your Mirror home, the app's own folder and Pi's folder stay where they
were, so a later install finds them again. Deleting them is a separate act, done by you in your file manager.

## Where are my Journeys' Conversations on disk?

The app keeps its own working state for each Mirror home in its application-data folder, which is named after the app's
identifier. For the release app the identifier is `ai.mirrormind.nautilus`, and for the development build it is
`ai.mirrormind.nautilus.dev`.

- macOS: `~/Library/Application Support/ai.mirrormind.nautilus/`
- Linux: `~/.local/share/ai.mirrormind.nautilus/`
- Windows: `%APPDATA%\ai.mirrormind.nautilus\`, in the roaming application data under your user folder

Inside it, `homes/<home id>/` holds one folder per Mirror home the app has bound, and in it the state of your Journeys'
Conversations, in folders such as `pi-sessions/`, `journey-threads/` and `dedicated-journey-conversations/`.
Beside them, `mirrors.v1.json` lists the Mirror homes the app has opened: each one's folder, the name shown and when it was last
used, so Settings can switch between them.

The folders named here are where the app keeps its state, not a statement of which one is the only record of what was said.

## What is a Mirror home, and why does the app show "Create your Mirror"?

A Mirror home is the folder on your computer that holds your Journeys, Conversations and memory. The first screen says: "Your
Mirror keeps your Journeys, Conversations and memory in one folder on this computer. Nothing outside it is written."

**Create your Mirror** appears when the app has no Mirror home bound. It asks one thing, "What should your Mirror call you?", shows
the folder it will make (by default under `~/Mirror Homes`), and offers **Create my Mirror** or, if you already have a home Nautilus
made, **Open an existing Mirror home…**. Under **More options**, closed until you open it, are "Folder name", the name of the
folder, which the app derives from your answer and you can change, and **Create it in another folder…**. The options open by
themselves when your answer gives no folder name that is valid.

If a home the app opened before can no longer be opened, the same screen says so and lets you create a new one or open another.

If the installation itself is incomplete, the app opens on **Install Nautilus again** instead. Your Mirror home is not affected:
its Journeys, Conversations and memory open as before once Nautilus is installed again.

## Can I have more than one Mirror?

Yes. In Settings, on the **Mirror** tab, the **Mirror home** section offers **Add a Mirror…** beside **Choose Mirror home…**. It
opens the first run's screen, headed **Add a Mirror**, with both of its doors: create a Mirror, or open one that exists, with the
same review as at first run. **Cancel** goes back to the Mirror that was open, with nothing changed.

Creating or opening a Mirror binds the app to it and reloads the window, which then shows that Mirror's Journeys. Pi, your model
providers, your keys and the model belong to the app and not to a Mirror, so the second Mirror does not ask for them again. The
Mirror you left stays as it was on disk, and **Choose Mirror home…** opens it again.

While an agent is working, in a Journey or in a persona's conversation, the app does not open another Mirror, because reloading
the window would cut the turn. It says "An agent is working in" and where, "Wait for its turn to end, or stop it, then open another
Mirror." When it cannot tell whether an agent is working, it asks you to try again in a moment.

Once you have opened more than one Mirror, the same section lists them under **Mirrors opened in this app**, by the name of each
home's folder and its path. The one open is marked **Open now**; the others have **Switch**, which opens a home Nautilus made at
once and reviews any other first, as **Choose Mirror home…** does, and waits in the same way while an agent works. A Mirror whose
folder is gone or no longer holds a home made for Nautilus shows **Not found on this computer** and **Remove from list**. Removing a
Mirror from this list keeps its folder; **Delete Mirror…**, below, moves it into `~/Mirror Backups`. Each build keeps its own list in its own data folder, so a Mirror opened only in the
release app is not in the development build's list. A home inside WSL is never listed; the copy Nautilus makes of it is.

## Can I delete a Mirror?

Yes, one that is not open. In **Mirrors opened in this app**, a Mirror whose folder is there has **Delete Mirror…** beside
**Switch**. The open Mirror has none: switch to another first. Nautilus erases nothing. It moves the Mirror whole into a new folder,
`~/Mirror Backups/<name>-<date>`, with what it keeps for that Mirror on this computer (its sessions and conversation records), so
**Add a Mirror…** can open it again; to free the space, delete that folder yourself.

Before anything moves, the confirmation says where the Mirror goes and what goes with it. A Mirror's desks and its Journeys'
folders live outside it, in `~/Mirror Personas/<name>` and `~/Mirror Journeys/<name>`; a checkbox moves them too, and unchecked
they stay where they are. A folder outside that another Mirror in the list would use too, or that is reached through a link, always
stays, and the confirmation says why. You type the Mirror's name to confirm. If any part cannot be moved, everything already moved
is put back and nothing changes. The app refuses a Mirror open in another Nautilus on this computer, a folder that is not a Mirror
home made for Nautilus, and a Mirror that holds another one.
