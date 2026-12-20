---
covers:
  - src/app/JourneyDocumentationBrowser.tsx
  - src/app/OperationalWorkspaceSwitcher.tsx
  - src/app/JourneyLevelCard.tsx
  - src/domain/fieldFileActions.ts
  - src/domain/journeyViewMemory.ts
  - src-tauri/src/main.rs
  - src-tauri/src/pasted_image.rs
  - docs/releases/v0.4.0-alpha.29.md
  - docs/releases/v0.4.0-alpha.35.md
  - docs/releases/v0.4.0-alpha.38.md
---

<!-- Claims that rest on a document alone: that the name is now "Journey Field" (the Navigator's word, 2026-12-20, from RS040 and
     CR395; the code of `main` still labels the toolbar "Agentic Field"); that Copy full path writes the home folder out and not `~` (CR323, which says it
     was not tried in the running app; the code resolves a leading `~`), and that on Windows a file copied in Explorer is
     attached where it is and a macOS paste of a non-image file is refused (CR305). Everything else was read in the code. -->

# The Journey Field

## What is the Journey Field?

It is the **Field** tab of a Journey: the tree of the Journey's own folder, with a viewer beside it. It is called the Journey
Field (it was called the Agentic Field before RS040); only the name changed, and everything below holds under either name. It is
the Journey's own place for the agent to read and create files, and you see in it the same files the agent works with. All the
Conversations of the Journey use this one Field. Select an item in the tree to see it in the viewer, which shows
Markdown, plain text and images. The tree can be hidden with the glyph at the start of the navigation, and the toolbar has Back
and Forward.

Since alpha.35 the Field remembers, for each Journey, the open folders, the file shown and whether the preview is expanded
(see [Journeys and Conversations](journeys-and-conversations.md)).

## How do I point the agent at a specific file?

Right-click the file in the tree and choose **Take to the Composer**: it is attached to your message as a dropped file is, and
the Conversation is shown. A folder cannot be attached, so it is not offered that entry. To tell the agent about a file or a
folder in a sentence, choose **Copy full path** and paste it into your message. Taking a file to the Composer is refused, with its
reason, while the conversation is not ready, a turn is running or the Journey is reloading.

## What does "Copy full path" copy?

The absolute path of the item: the Journey's folder joined to the item's place in the tree. It is offered for files, for folders
and for the Journey's own folder. It is disabled, with the reason "The Journey's folder is not known.", when the app does not
know where the Journey's folder is.

## How do I open a file, or the folder it is in?

The tree's right-click menu has **Open**, which opens the file in your system's default program, and **Reveal File...** (or
**Reveal Folder...**), which shows it in your file manager. Since alpha.38, a double-click on a file in the tree does the same
as **Open**. With a file shown in the viewer, its toolbar has **Open file** and **Open containing folder**; for a folder it
has **Open folder**.

## Can the viewer show images and other text files?

Yes, since alpha.35.
- **Images:** PNG, JPEG, GIF, WebP and SVG are drawn, up to 20 MiB. An SVG is drawn as an image, so its scripts do not run.
- **Markdown:** files ending in `.md` or `.markdown` are rendered.
- **Any other file** is shown as plain text if it is text, whatever its name, up to 1 MiB.
- Larger than that, the viewer says "This file is larger than the viewer shows: 1 MiB for text, 20 MiB for an image." A file that
  is neither text nor an image it draws, such as a HEIC photo, is reported as unsupported. Text that is not valid UTF-8 is
  reported as such.

## What does the app do with an image I paste into the composer?

An image with no file of its own, such as a screen capture, is saved in the Journey's folder under `pasted/`, as
`pasted-<date>-<time>.<extension>`, and attached. It must be a PNG, JPEG, GIF, WebP or BMP image of at most 20 MB. The `pasted/`
folder keeps itself out of Git with its own `.gitignore`; delete that file if you want the images committed. An image you
remove from the attachments stays on disk.

On Windows, a file copied in Explorer and pasted is attached where it is, and nothing is copied. On macOS, an image copied from
a file is kept as a copy under `pasted/`, and another kind of file is refused.
