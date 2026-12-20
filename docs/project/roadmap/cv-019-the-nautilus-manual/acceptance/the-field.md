[< Acceptance](README.md)

# The Agentic Field

**Q16. What is the Agentic Field?**
Source: CR320, CR321, CR322, CR323, `docs/project/refinement/rs016*`.
Must say (read, from the CRs; the app was not run): the Field is the tree of the Journey's own folder with a viewer beside it; from a tree item a person can open it, take a file to the Composer, copy its full path and reveal it in the file manager; the viewer shows Markdown, plain text and images; the tree and the file shown are kept per Journey. The word "Agentic Field" and the tab name are to be read from the interface strings. Settled

**Q17. How do I point the agent at a specific file?**
Source: CR321, CR323, CR305.
Must say (read): right-click the item and choose Take to the Composer (files only; a folder cannot be
attached), or Copy full path to tell the agent in a sentence, which also works for folders. Settled

**Q18. What does "Copy full path" copy?**
Source: CR323.
Must say (read): the absolute path of the item, with the Journey's folder joined to it and the home
folder written out, not `~`; disabled with a reason when the Journey's folder is not known. Settled

**Q19. How do I open a file, or the folder it is in?**
Source: CR321, CR327.
Must say (read): the context menu opens a file; the viewer has a button for the file's folder; since
alpha.38 a double-click on a tree item opens it (CR327, in the notes of alpha.38). Settled

**Q20. Can the viewer show images and other text files?**
Source: CR322 (done 2026-12-04, alpha.35).
Must say (read): yes. Known extensions: png, jpg/jpeg, gif, webp and svg are drawn as images (an SVG as an image, never inlined, so its scripts do not run), up to 20 MiB; Markdown renders for `.md`/`.markdown`; any other file is shown as plain text if, within the size bound, it has no NUL byte and decodes as UTF-8. A text file over the bound says it is too large and is not truncated; a format the web view may not draw (for example HEIC) is said to be unsupported. Settled