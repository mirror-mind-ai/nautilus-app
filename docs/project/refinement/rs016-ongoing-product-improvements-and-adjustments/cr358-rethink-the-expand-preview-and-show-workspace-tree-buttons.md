[< RS016](index.md)

# CR358: Rethink the Expand Preview and Show Workspace Tree Buttons

**Status:** done 2026-12-07, merged into `main` with `--no-ff` as `89557f97` (code `7c6b9a3c`), together with its associated CR; no push, release or publication
**Driver:** Navigator
**Requested:** on 2026-12-07, in this Journey, as a CR associated with CR327: "a review of the Expand Preview and Show Workspace Tree buttons. They are not intuitive, they are not in intuitive places, and they take up too much space in the bar."

## Friction

**Read from the code, not yet observed running.** The Navigator's three complaints are taken as given; what the code shows is where they come from.

- **One button, two names.** In `src/app/JourneyDocumentationBrowser.tsx` (around line 766) a single button, `artifact-preview-layout-toggle`, reads "Expand preview" when the tree is shown and "Show workspace tree" when it is hidden. The label names the action, but the two words do not say they are the same switch, and "Expand preview" does not say what is given up (the tree).
- **Place.** It sits at the end of `agentic-field-actions`, after "Open file" and "Open containing folder" (or "Open folder"). So the bar's right side holds up to three text buttons, and the layout toggle, which is about the screen and not about the file, is the last of a group whose other members act on the file.
- **Space.** The three are text buttons in the same row as the place's name and the navigation glyphs (Reload, Journey Briefing). The toggle is the longest label and, when the tree is hidden, the one that moves the others.
- **A second, hidden route already exists.** Dragging the divider (`src/app/AgenticFieldDivider.tsx`) past a threshold calls the same change (`onCollapse`), and the tree is shown again only through the button. So the layout has a gesture to hide the tree and no gesture to bring it back.
- The state is remembered per Journey (`previewExpanded`, CR320), so whatever the control becomes, what it keeps must stay.

## What was planned

Nothing is decided until the Navigator sees options on the screen; these are proposals, to be tried in the dev app.

1. **A glyph control, not a word.** The toggle becomes an icon button with a tooltip and an accessible name, like Reload and the briefing button beside it, so it stops being the longest item in the bar.
2. **At the tree's edge, not among the file's actions.** Recommended: the control lives with the tree (the head of its column, or on the divider), because it changes the tree. The file's actions stay on the right and the bar shrinks to them. When the tree is hidden, a thin handle stays at the left edge to bring it back, which gives the divider's drag a way home.
3. **One name for the pair,** in the tooltip and the accessible name: "Hide the tree" / "Show the tree".
4. **CR327 is unchanged** (double-click opens a file). The two are built in the same worktree because both change what the tree area and the bar offer, and validated in the same sitting; each keeps its commit and its record.

## Built (first version, to be tried on screen)

The text button is gone from the file's actions. A glyph button (a panel with its left side marked when the tree is shown) now **leads the navigation group** of the bar, left of Back, which is the tree's side of the bar; it is the same place in both states, so the way back is where the way out was and a drag that hid the tree has a way home. Its name and tooltip are "Hide the tree" and "Show the tree"; `aria-expanded` says whether the tree is shown. It uses the navigation buttons' look and their themes, and the old style is removed. Chosen over the tree's head or a handle on the divider because the bar is always there, with no extra element to place; the Navigator may still prefer one of those. The memory per Journey (`previewExpanded`) is untouched. Tests in `src/tests/cr358TreeControl.test.tsx`, written first and seen failing; three older tests that named the old text were updated. Not seen running; the glyph is an inline SVG because glyph characters are not measured on every WebKit and WebView2.

## Decisions for the Navigator

- Glyph and place: the tree's head, or the divider's handle? Recommended: the tree's head with the handle on the divider, tried in the dev app.
- Keep "Open containing folder" in the bar, or move it to the tree's menu where "Reveal" already is? Not asked, so left alone; noted as a candidate for the "space" complaint.

## Not Done

- Nothing is implemented: no branch, no worktree, no test.
- Not seen running; the complaints are the Navigator's, the code reading above only locates them.

## Falsifier

Open a Journey's Agentic Field. The bar holds no text button that is about the layout. The control that hides and shows the tree is next to the tree, tells with a tooltip what it will do, and the tree can be brought back after a drag that hid it. The choice is remembered per Journey as before. If a person must read a long label in the bar to change the layout, or cannot find the way back to the tree, this CR reopens.

## Validation

The Navigator tested it in the dev app and reported, on 2026-12-07: "tested and it worked", and asked to close it. The steps he took one by one were not reported, so none is claimed. The suite on the merged result: 451 files, 3846 tests passed, 10 skipped.
