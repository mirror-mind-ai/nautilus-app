---
covers:
  - src/app/ModelProvidersPanel.tsx
  - src/app/ModelIntentsPanel.tsx
  - src/domain/modelIntentsTransfer.ts
  - src-tauri/src/model_intents.rs
  - src/app/App.tsx
  - src/app/UserAvatar.tsx
  - src/app/onboardingNameHandoff.ts
  - src-tauri/src/user_identity.rs
  - src-tauri/src/journey_appearance.rs
  - src/app/journeyAppearanceStorage.ts
  - src/app/OpenRouterKeyPanel.tsx
  - src/app/AppIntelligencePanel.tsx
  - src-tauri/src/app_intelligence.rs
  - src/app/SettingsTabList.tsx
  - src-tauri/src/openrouter_key.rs
  - src-tauri/src/pi_auth.rs
  - src-tauri/src/claude_sign_in.rs
  - src/app/VoiceComposerControl.tsx
  - src-tauri/src/voice_transcription.rs
  - docs/architecture/voice-transcription.md
  - src-tauri/src/journey_appearance.rs
  - src/app/JourneyLanguageField.tsx
  - src/domain/journeyWorkingAgreement.ts
  - docs/privacy.md
  - src/app/ChambersSettings.tsx
  - src/domain/appChambers.ts
  - src/app/OperationalWorkspaceSwitcher.tsx
  - docs/releases/v0.4.0-alpha.29.md
  - docs/releases/v0.4.0-alpha.36.md
  - docs/releases/v0.4.0-alpha.38.md
  - src/app/SendIntentList.tsx
  - src/domain/sendIntentChoice.ts
  - src/app/ComposerRuntimeFooter.tsx
  - src/app/PocketSettings.tsx
  - src/domain/pocketDoor.ts
  - src-tauri/src/pocket_control.rs
  - src-tauri/src/pocket_access.rs
  - src-tauri/src/pocket_door.rs
  - src-tauri/src/pocket_conversation.rs
  - src/pocket/ConversationScreen.tsx
  - src/pocket/conversation.ts
  - src/pocket/sending.ts
  - src/pocket/following.ts
  - src/pocket/stopping.ts
  - src/pocket/SubjectListScreen.tsx
  - src/pocket/home.ts
  - src/pocket/pictures.ts
  - src/pocket/chat.ts
  - src-tauri/src/pocket_looks.rs
  - src-tauri/src/pocket_relay.rs
  - src-tauri/src/pocket_inbox.rs
  - src/domain/pocketTurns.ts
  - src/pocket/PairingScreen.tsx
  - src/pocket/pairing.ts
  - src/pocket/pocketToken.ts
  - src/pocket/pocketSession.ts
---

<!-- Claims that rest on a document alone: that the temporary recording file is deleted after each attempt
     (docs/architecture/voice-transcription.md and the install dialog's own words, the deletion not read in code), and that a
     provider's traffic does not pass through the app's publisher (docs/privacy.md). Where voice is offered was read in the
     published voice manifest on 2026-12-20: macOS on Intel and Windows on x64. -->

# Settings: Providers, Voice, Images and Language

## Where do I open Settings?

With the gear at the top right of the window, beside the search, the turns, the Journey menu and your name. It used to be in
the sidebar and is there no more, so it is the same in every state, including a new Mirror's first screen, where the sidebar is
hidden.

## What does my name in Settings change, and what does my Mirror call me?

The name you give at the first run, "What should your Mirror call you?", does two things. It becomes **Name** in Settings, **You**,
which Nautilus shows on your turns and in the header, and it is written into your Mirror's user identity in place of the user
name the Mirror first put there, so the agent says your name and not the folder's. Changing **Name** in Settings later changes
what Nautilus shows and nothing else: the agent knows you by your identity, in the Mirror, and you ask it to change that. A Mirror
that already existed keeps the name written in Settings, and nothing is overwritten. If the Mirror could not be told your name
when it was made, Settings still shows it, and the agent keeps reading the folder's name until you ask it to change the identity.

## How do I connect a model provider, and where is my key kept?

In Settings, on the **Models** tab, under **Model providers**, pick a provider in **Connect another provider**.

- **Claude:** choose Claude Code and press **Connect**. Nautilus installs its own copy of Claude Code into its folder (about
  135 MB) and uses the Claude sign-in already on this computer; your own Claude Code, its plugins and its hooks are left alone.
  If you are not signed in, **Sign in** appears beside it. **Sign out** signs you out on this computer, in Nautilus and in
  Claude Code in a terminal alike.
- **Other providers:** press **Sign in** or **Use an API key**, whichever the provider offers. **Disconnect** removes it.

Separately, on the **Mirror** tab, **Mirror's context · OpenRouter** takes an OpenRouter key: before the model answers, your
Mirror uses it to find what matters from your identity, Journeys and memories. **Check and keep** saves it; **Test**,
**Replace** and **Remove** manage it afterwards. You create a key at openrouter.ai/keys.

Below it, **The app's own model · OpenRouter** is the model the app calls by itself, with that same key, for what its own screens
need: today, the short line saying what the last turn did, under a name in Activity and under each Conversation in a Journey's list. **Write a line for each finished turn**
switches it on or off (on by default), and **Model** takes an OpenRouter model id, by default `deepseek/deepseek-v4-flash`;
**Save model** keeps it, and **Use** puts the default back. It sends only the agent's final answer, and its cost counts on the key.
With no key kept, or switched off, nothing is sent and Activity shows the Conversation's title, as before.

Every credential stays on your computer, and where depends on whose it is:

- A sign-in or API key for a provider is kept by Pi, the agent's engine, in its own file `~/.pi/agent/auth.json` in your home
  folder, which any Pi you run yourself shares. It is not in the app's folder.
- The OpenRouter key is kept in the app's folder, in a file only you can read, and is never shown again.
- A Claude sign-in is kept by Claude Code; Nautilus only asks it whether you are signed in.

Nautilus keeps no other copy. Your prompts, your Mirror's context and the answers travel between your computer and the provider
you chose, not through the app's publisher.

## How does voice dictation work, and does the audio leave my machine?

Press the microphone in the composer. The first time, Nautilus asks whether to install local transcription: it downloads a small
speech-to-text engine (`whisper.cpp`) and a model, about 100 MB, from the app's publisher's update host, checks their checksums
and keeps them in the app's data folder. Installing does not turn on the microphone. After that, each recording starts only when
you press the microphone, and the system asks for microphone permission.

The audio is transcribed on your computer and goes to no service. It is held in memory and in one temporary file, deleted after
each transcription. The text is added to what you were writing, for you to read and edit; sending is always yours, and dictation
never starts a turn by itself. The component and the speech model are managed, and removed, on the **Sound & Voice** tab of
Settings.

Voice is offered on macOS with an Intel chip and on Windows. The Apple Silicon build of macOS (since alpha.36) and the Linux
build have no voice component yet; adding them is planned and not built.

## Can I give a Journey its own image? Is there a limit?

Yes. Open **Edit Journey…** from the Journey's menu and, under **Journey appearance**, choose one of the icons or **Choose custom
image…**. There is no limit on how many Journeys have a custom image (since alpha.29). Each image must be a PNG, JPEG or WebP
of at most 5 MiB; it is saved as a private 512 px square PNG, of at most 2 MiB.

When the Journey's folder holds the icon its setup asked the agent to draw, `icon.png` at the root of the folder, the same
place also shows **Use the Journey's icon**. It takes that file as the Journey's image, prepared as a file you choose would be,
and leaves the file in the folder as it is. It replaces an image the Journey already has only because you pressed it. The setup
message asks the agent to tell you about this button once the icon is drawn.

## In which language does the app write a Journey's starting messages and canvas prompts?

In the Journey's language, since alpha.38. The language is chosen on the Journey's form (**Language**, when you create it or
on **Edit Journey…**). Nautilus writes its own texts in English and Brazilian Portuguese: a Journey in Brazilian Portuguese gets
them in Portuguese, and a Journey in another language gets them in English, with its language named for the agent. The labels
of the starting messages stay in English, except **Start now**, the one button of a new Mirror's first Journey, which is
written in the language too (see [Journeys and Conversations](journeys-and-conversations.md)).

A Journey created before this, or on another device, may have no language kept by the app; its form then says so and leaves its
briefing as it is.

## What is a chamber?

Journeys and personas are where you go; a chamber is what you see there, a set of views the app has grown beside the
conversation. There is one, the **Field Chamber**. In a Journey it holds **Field**, the files of its folder; **Canvas**, the
drawing its agent keeps; **Memory**, what Mirror kept from it; and **Briefing**, the text the agent reads every turn. In a
persona it holds **Desk**, the files of its desk; **Journal**, its own record of where it has been with you; **Canvas**, while
its desk keeps one of its projects in progress; **Memory**, which says it is coming soon; and **Briefing**.

Turn it on or off in Settings, on the **Chambers** tab. It starts off: with it off, every Journey and every persona shows its
conversation alone.

## Can I read my Mirror from my phone?

The **Mirror Pocket** is in the macOS app, on a **Pocket** tab in Settings; Windows and Linux do not have it. It lets a phone list the bound Mirror's Journeys and personas, see which one has a turn running and
read their Conversations, and lets a phone you allowed to write send a message, through a private network you set up yourself: the app runs no
network command and listens on this computer only.

The Door to the phone is off at every launch. **Allow access from the phone** turns it on and off; while it is off, nothing
listens. Under **Name in your private network**, paste the address your private network printed when you shared the computer's
Door with it: the Door answers only under that name and the computer's own address. **Turn off by itself** closes the Door after
15 minutes, 1 hour or 4 hours; it is off by default and applies the next time you turn the Door on. The Door uses one port on this computer, so only one Nautilus
(this one or a development build) can hold it open at a time.

To pair a phone, turn the Door on and choose **Get a code**. The code has eight characters, works once and expires after five
minutes. The phone trades it for a key of its own, which the app keeps only as a fingerprint, in its own data folder and apart
for each Mirror, never in the Mirror home, so a phone paired with one Mirror cannot read another. After five wrong attempts the
Door refuses new ones for fifteen minutes. **Paired devices** lists this Mirror's phones with their last use. A phone starts
reading only; **Allow writing…** asks before letting it send messages to the agent, and **Make read-only** takes that
back. **Revoke** removes a phone at once, and a pairing ends by itself after 30 days. **Requests** lists
the last requests the Door answered, with time, phone, request and answer, never what they carried; the list is cleared when the
app closes.

On the phone, open the Door's address in the browser. A phone not yet paired shows **Pair this phone**: type the code, keep or
change the name the computer will list it by, and choose **Pair**. The phone keeps its key in the browser, for that address only,
and sends it with every request, never in the address; the next visit opens straight on the list. If the phone is revoked, its
pairing expires or the app is bound to another Mirror, the phone forgets its key and asks for a new code, saying why. A browser
that refuses to keep anything, such as a private tab, keeps the key for that visit only.

The phone opens on **Activity**: the Journeys and personas that had a turn, the most recent first, each with its picture, its
name, the phrase the app wrote for its last turn and when that turn was. A subject whose turn runs says **working…** instead of
the phrase. The bar at the bottom switches to **Journeys**, in the window's order, and **Personas**, by name; the field at the
top finds a subject by name in the section open, on the phone. The pictures are the ones the window shows: a persona's image,
a Journey's own image or its icon, and your photo from Settings; a subject without one shows a persona's ◇ in its colour, or
a Journey's initial. They are fetched with the phone's key and fetched again only when they change on the computer.

Tap a Journey or a persona to read its Conversation. It opens at the end, with the latest messages, and **Load earlier
messages** at the top brings the page before, keeping your place. The phone shows what you sent and the answer that ended each
turn, cleaned as the window shows it, with the persona that signed it under a Journey; the notes the agent left on the way, its
tool calls and its thinking stay on the computer. It reads as a chat, over a background of its own: your messages on the right
with your photo, the agent's on the left with the picture and the name of the persona that answered, or the Journey's own
picture when none did, each with its time, and the day between days. The header shows the subject's picture and name, and
**working…** while a turn runs. A short line marks the files a message sent (their number, not their names), and a small
label in the middle marks the place where a chapter of the Conversation closed and a turn that did not finish. While a turn runs, whether it was sent
from the phone or started in the window, the phone shows the answer as the agent writes it: only the text of its current
message, never what it does or thinks, replaced by the kept answer when the turn ends. The screen follows the answer down
while you are at the end, and goes to the end when you send; if you scrolled up to read, it stays where you are and **New text
below ↓** appears above the message field, which takes you to the end and follows again. If the connection drops, the phone picks
up where it stopped without repeating text; coming back to the page connects again and reads the end again. Only the Journey's own Conversation is shown, not the other conversations listed
under it on the computer.

A phone allowed to write has a message field under the Conversation. **Send** gives the message to the computer, which keeps
it before anything else, so it is not lost if the window is hidden, asleep or closed: it runs when the window can run it, once,
however many times you press Send without an answer. The phone says **Sent. The computer has it.**, then **Waiting for the
computer's window.** if the window has not started it after twenty seconds, then that a turn is running, with the answer as it
is written. The turn runs in the window as any other, on the conversation's own model, and appears there without
changing what the window shows; the phone sends no files, chooses no intent and calls no persona. While a turn runs in the
Journey or persona, or another message waits for it, the phone is told so and keeps what you typed; it keeps it too, with the
reason, when the computer cannot run the message. A message waiting on the computer is kept in the app's data folder until the
window takes it, and its text is dropped from there once it is taken or refused.

While a turn runs, a phone allowed to write shows **Stop** in place of **Send**, for a turn it sent or one started in the
window. It stops the turn as the window's Stop does, at once and with no question, and works even when the window is hidden.
What the agent had written stays on the phone, with **The agent was stopped. Check what it was changing on the computer.**:
stopping ends the agent where it is, so a file it was changing or a command it had started may be left half done, on the
phone as in the window. A turn that ended before the tap is said so, with no error. A phone that can only read does not see
Stop.

## Can I choose the model's intent each time I send, instead of below the composer?

Yes. Your Model Intents, the named configurations you keep in Settings on the **Agent** tab, are chosen below the composer by
default: the intent shown there belongs to the conversation, and every message uses it until you change it. Under **Choose the
intent** on the same tab you can pick **When sending** instead.

Then the send button and Enter open the list of your intents, just above the send button: one line each, the intent's name with
the model it runs, and the line saying when to use it under the pointer. An intent with more than one model shows the one in
force and a mark such as ‹ 1/2 ›: the left and right arrow keys, or a click on the mark, change the model on that line. The
list opens on the intent of the last turn, on the model that turn ran; the arrow keys move through it, Enter sends the message with the intent under the
cursor, and Esc closes it without sending, leaving the message in the composer. The choice runs that message only and is not
kept as the conversation's. With no intents the message goes as it always did, and with one it goes straight with that one. A
correction to a turn that is running and a message waiting in a queue never open the list.

Below the composer the label no longer opens a menu: it says **Current turn** and the model while a turn runs, and **Last
turn** with the intent and model after it. After the app restarts it can name only the model the last turn ran on.

## Can I take my Model Intents to another machine?

Yes. Under **Model Intents**, on the **Agent** tab, **Move them to another machine** offers **Export…** and **Import…**. Export
writes your intents to a file you choose, `model-intents.json` by default: their names, the line saying when to use each, their
models and thinking levels, and the provider order, never a key or a sign-in.

Import reads such a file and shows what it would change before anything changes: how many intents the file holds, which are new
and which have a name you already use, and any model this machine cannot run, with the reason. Then you choose. **Replace my
intents** makes the file's set yours. **Add the new ones** keeps yours, including those whose name the file also uses, and adds
the rest; it is not offered when nothing is new or when the result would pass twelve intents. **Cancel** changes nothing. An
intent whose model is missing here is kept: the list marks the model as unavailable, and choosing the intent uses its other
models. A file that is not a set of Model Intents is refused with a sentence saying why, and nothing changes.
