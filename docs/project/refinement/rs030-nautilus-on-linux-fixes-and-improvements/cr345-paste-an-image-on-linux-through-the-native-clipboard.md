[< RS030](index.md)

# CR345: Paste an Image on Linux Through the Native Clipboard

**Status:** captured 2026-12-06; the cause is measured on the bench, nothing built
**Difficulty (estimated):** medium, from the unknowns and the work each CR names; the Navigator corrects it
**Driver:** Navigator
**Requested:** on 2026-12-06, in this Journey: "Sobre o colar de imagem no Linux: opção 2, abra a CR capturada". Found in step A3 of [CV-016.DS-003.US-3](../../roadmap/cv-016-nautilus-on-linux/ds-003-a-shell-that-behaves-on-linux/cv-016-ds-003-us-3-attach-an-image-and-a-file/index.md).

## Friction

**Seen, and measured on the Linux bench (Mint Xfce, WebKitGTK 2.52.6):** an image copied with the screenshot tool, or put on the clipboard with `xclip` (which keeps owning it), does not attach to the Composer when pasted. A listener on the page showed the paste event carrying nothing (`types: []`, no file, no item), and an image copied in the browser carried only `text/html`. LibreOffice Writer pasted the same image, and the Mac's Composer took the one copied in the guest through UTM's clipboard sharing, so the clipboard held the image: the web view does not give it to the page.

**Read from the code, not tried:** the pasted-image route is all in the page (`handleComposerPaste`, `filesInPaste` in `src/domain/pastedImage.ts`, `attachPastedFiles`), and it sends bytes to `save_pasted_image`, so with a paste event that carries no image it has nothing to work from, and `if (!files.length) return;` ends it without a word. On Windows the Composer already asks the native side for what the page cannot see (`inspect_clipboard_files` reads `CF_HDROP`).

## What was planned

1. **A native command that reads the clipboard's image on Linux** and hands the bytes to `save_pasted_image_at`, so the file is kept as `pasted/pasted-YYYYMMDD-HHMMSS.<ext>` in the Journey's folder as on the other systems, with the same limit (20 MB) and the same formats (PNG, JPEG, GIF, WebP, BMP).
2. **The page asks for it** when a paste carries no files and no text, on a platform where the web view gave it nothing. A paste that carries text stays a paste of text (A6).
3. **It needs a library to read the clipboard from Rust on X11** (and on Wayland, if that is ever supported), which is a new dependency. Which one, and whether it works on the bench's session, is the first thing to find out; DS-004's packaging has to carry any library it needs at run time.
4. **A message instead of silence** when the clipboard holds no image the app can read.
5. **Not changed:** the paste of a file copied in the file manager, which arrives as its path in text, by the Navigator's decision on A6 and A7; arrastar; the attach button.

## Tests first

- The pure part: the step that turns the native image into bytes of a supported format, and refuses one over 20 MB or not an image, on the Mac.
- The page's decision of when to ask the native side: a paste with no files and no text asks; a paste with text, or with files, does not.
- On the bench, A3 again: a screenshot and an `xclip` image attach and `pasted/` is made.

## Not Done

- Nothing is implemented: no branch for it, no test, no dependency chosen.
- It is not scheduled. It can enter a release of improvements for the platforms that have the same gap, or DS-004 with the Linux bundle.
- Wayland: not measured, and the library's support for it is unknown.

## Falsifier

On the Linux bench, copy an image (a screenshot, or `xclip -selection clipboard -t image/png -i <file>`), click in the Composer and paste: the image is attached and `pasted/` holds it. Paste with text on the clipboard: the text is pasted. Paste with nothing readable: a message says so. If a pasted image still attaches nothing, or a text paste is taken for an image, this CR reopens.
