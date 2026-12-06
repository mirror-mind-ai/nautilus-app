[< RS029](index.md)

# CR334: Draw the Provider Dropdown Itself on WebKitGTK

**Status:** done 2026-12-06, validated by the Navigator ("Valido a CR333 e a CR334: feche-as como done"), after the bench showed the dropdown readable. On the branch `cv-016-nautilus-on-linux` (`80949411`), merged into `main` by `87ac008b` (2026-12-06), not pushed
**Driver:** Navigator
**Requested:** on 2026-12-05, in this Journey: "Abra a CR334 para o dropdown de provedores ilegível no Linux, com o teste primeiro". Found in [CV-016.DS-002.US-1](../../roadmap/cv-016-nautilus-on-linux/ds-002-a-linux-host-runtime/cv-016-ds-002-us-1-create-my-mirror-on-the-bench/index.md).

## Friction

On the Linux bench, the `Provider` dropdown of the first-run setup is drawn with a light background and a nearly white text, so the chosen provider ("Claude · through Claude Code") cannot be read. The Navigator: "um detalhe na cor do texto que identifica a dropdown de providers". In the inspector, the select's computed `backgroundColor` was the author's `rgba(7, 18, 22, 0.74)` and its `appearance` was `auto`: WebKitGTK paints a closed select with the system theme (Mint's is light) and keeps only the author's text colour. The same screen on the Mac reads well.

## What was planned

1. The select sets `appearance: none` (with `-webkit-appearance` for the older WebKit of the macOS floor), so it keeps its own colours.
2. It gets an arrow of its own, because `appearance: none` removes the native one: a background image, `padding-right` to make room, and a rule one specificity level above the light themes' `background` shorthand (`.app-shell .provider-field select`), which would otherwise clear the image.
3. Only the provider dropdown changes. Other selects styled with a dark background (`.journey-admin-dialog select`, `.new-journey-language-card select`, `.journey-documentation-select`) may draw the same way on Linux; they were not seen and are not touched.

## What was built

On the branch `cv-016-nautilus-on-linux`, commit `80949411`:

- Test first, `src/tests/linuxFormControls.test.ts`: the provider select declares `appearance: none` and its own arrow above the themes' shorthand. Both tests **failed without the CSS** and pass with it.
- `src/styles/app.css`: the two rules above. Green on the Mac, in a clean environment, together with the CSS suites (`legacyWebKitStyles`, `colorMixFallback`, `themeTokenContract`, the provider and Claude steps): 38 passed.

## Not Done

- **Seen on the bench** (2026-12-05): the Navigator applied the patch and reported that the provider step worked (P9 of US-2). He did not describe the arrow, and the four themes were not looked at for this control.
- The Mac was not looked at: `appearance: none` replaces the native arrow with the new one there too.
- The other selects listed above.
- Merged into `main` by `87ac008b` (2026-12-06), not pushed.

## Falsifier

On the bench, the dropdown shows the chosen provider in a pale text on a dark box with an arrow on its right, in the dark themes, and in a light theme the Settings screen's provider field reads as before.
