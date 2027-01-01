# Privacy

Nautilus for Mirror is published by the app's publisher. It is a desktop application that
keeps your work on your own machine, and this page says exactly what leaves it.

## What we collect

Nothing. The application has no telemetry, no analytics, no crash reporting and no
account. the app's publisher does not receive your Mirror, your conversations, your Journey
files, your prompts or your answers, and has no server that stores them.

## Where your data lives

Your Mirror memory, your conversations and your Journey files are written to your own
computer, in the folder you chose. The desktop application's own settings live beside
them, with a list of the Mirror folders it has opened (each one's path, the name shown and
when it was last used), so you can switch between them. Nothing is uploaded to us, and no
feature of the application exists to upload it.

If you uninstall the application, the program is removed and your data is not: the
Mirror, the application's folder and Pi's own folder stay where they were, so a later install
finds them again. Deleting them is a separate act, done by you in your file manager.

## The model provider you configure

The agent works through a model provider, and you bring your own credentials: you connect
a provider in Settings. Every credential stays on your machine, and where depends on whose
it is. A sign-in or API key for a provider the agent's Pi connects is kept by Pi, in its own
file, `~/.pi/agent/auth.json` in your home folder, which any Pi you run yourself shares. The
OpenRouter key your Mirror uses to find what matters before the model answers is kept in a
file only you can read, in the application's folder. A Claude sign-in is kept by Claude Code,
and the application only asks it whether you are signed in. The application keeps no other
copy. Your prompts, your Mirror's context and the answers travel between
your computer and the provider you chose, under that provider's terms and privacy policy.
That traffic never passes through the app's publisher.

## The app's own model

When a turn finishes, the application asks a small model of its own for one short line
saying what the turn did, which Activity shows under the Journey's or the persona's name.
For it, the application sends the agent's final answer, the message that ends the turn,
and nothing else of the turn: not your message, not the agent's comments, its thinking or
its tools. It goes from your computer straight to OpenRouter's API, with the OpenRouter key
above, to the model chosen in Settings (by default `deepseek/deepseek-v4-flash`), under
OpenRouter's terms and privacy policy, and its cost counts on that key. The answer itself
already travels to the provider the agent uses; what is new is that this copy goes to
OpenRouter. With no key kept, or with **Write a line for each finished turn** switched off
in Settings, nothing is sent. The line and the setting are kept in the application's folder.

## Our update host

The application asks our update host, `updates.mirrormind.sh`, whether a newer version
exists. That request carries the application's version and platform, and, like every web
request, the address it comes from, which the host keeps in its ordinary server logs.
It carries nothing about your Mirror, your conversations or your work. An update is
downloaded and installed only when you accept it, and the manifest we publish is signed,
so what you install is what we published.

## Installing the agent's engine

The application installs its own copy of Pi, the agent's engine, and, when you connect
Claude, its own copy of Claude Code. Both are downloaded from the npm registry, and every
package is checked before it is used.

## Voice transcription

When you dictate, the audio is transcribed on your machine by a local component. The
audio is not sent to the app's publisher or to a transcription service. The component
itself is downloaded from our update host, once, when you accept its installation.

## The Mirror Pocket (macOS)

The Mirror Pocket lets a phone you paired read your Conversations and, if you allowed it, send messages, through a private network you
set up yourself. The Door it uses is off at every launch and listens on this computer only. The app starts no connection to the
network or the phone, and the publisher has no server in the path, so it never sees this traffic. What the private network does
with it is under that network's own terms. Windows and Linux builds do not have it.

## Images in a Journey's canvas

A Journey's agent may draw its canvas in HTML. The application shows that drawing in a
frame where no script runs and nothing else is fetched, but it loads the images the
drawing names, from whatever address your agent wrote, so those hosts receive an ordinary
image request from your computer, sent without a referrer. A link in the drawing opens in
your browser only when you click it.

## Asking us anything

Open an issue at <https://github.com/mirror-mind-ai/nautilus-app/issues> about this
page, or about anything the application does with your data.
