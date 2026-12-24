# The Nautilus Manual

How to install, use and understand Nautilus for Mirror, the desktop app where you work in your Mirror Journeys with
an agent that knows your Mirror.

The manual is written once, in English, and read two ways: here on GitHub, and by the agent inside the app, which
carries the guide and the troubleshooting pages of the version installed. Ask the agent in a
Conversation, in your own language, and it answers from these pages and names the one it read.

English · [Português](pt-BR/index.md)

## Guide

What a person does with the app, step by step.

- [Installing and Updating](guide/install-and-update.md): getting Nautilus on macOS, Windows and Linux, what the
  warnings of each system mean, and what happens when the app updates itself.
- [What Stays on My Machine](guide/what-stays-on-my-machine.md): what leaves your computer, what an uninstall leaves,
  where your Conversations are kept, and what a Mirror home is.
- [Journeys and Conversations](guide/journeys-and-conversations.md): how a Journey and a Conversation differ, how Activity shows
  the end of a turn, compacting while another works, the header's headline, and what the app remembers of where you were.
- [Settings: Providers, Voice, Images and Language](guide/settings.md): connecting a model provider and where each key is
  kept, voice dictation and whether audio leaves the computer, a Journey's own image, and the language of its starting texts.
- [The Journey Field](guide/the-journey-field.md): what the Field is, pointing the agent at a file, Copy full path, opening a file or
  its folder, what the viewer shows, and pasted images.
- [Personas: Talking with One, and Its Desk](guide/personas.md): talking with a persona from the Personas tab, what a desk is,
  what Start and set up makes and where, and what deleting a persona leaves.
- [What the App Does and What the Core Does](guide/what-the-app-and-the-core-do.md): the app, the Mirror Core and Pi, and what
  each owns.

## Troubleshooting

What to do when a turn, an update or a Mirror home goes wrong.

- [When a Turn Goes Wrong](troubleshooting/when-a-turn-goes-wrong.md): a cut thought, a Journey that cannot load its conversation, a
  turn that ends silently, a double Enter, an empty code box.

## Technical

How the app is built, for the people who build it. It stays on GitHub and is not carried by the app. The builders' record is
[docs/architecture](https://github.com/mirror-mind-ai/nautilus-app/tree/main/docs/architecture).

- [How Nautilus Is Built](technical/how-nautilus-is-built.md): the window, the native side and the Mirror host, what the app
  carries and what it fetches, and the three channels built from one source.
- [Where a Turn Goes](technical/where-a-turn-goes.md): from the composer to Pi and back, Mirror's context, and why the end
  of a turn is longer than the answer.
- [Who Owns What](technical/who-owns-what.md): what the app asks of the Mirror Core, Pi, the Claude provider and the voice
  component, how, and where each version is fixed.
