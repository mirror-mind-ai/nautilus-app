[< RS016](index.md)

# CR374: Give the Conversation One Centred Reading Column

**Status:** done 2026-12-16 (Navigator: "pode fechar a CR374"); merged into `main` as `3130f8ad` (slice 1 `33b41cb0`, slice 3 `c1d6d797`); slice 2 not built, by the Navigator's choice
**Driver:** Navigator
**Requested:** on 2026-12-16, in this Journey: "Hoje há um espaço de padding grande na lateral direita do conteudo do chat no modo classico. No modo compacto o padding grande fica dos dois lados. Se eu escondo a sidebar ou uso monitores com muita horizontalidade, o chat fica feio encolhido no centro da tela." Asked for a design recommendation first, then for this CR and its plan.

## Friction

**Read from the code (2026-12-16), not measured in the dev app.**

- **Classic layout.** Each message is bounded by `.message { max-width: min(900px, 100%) }` (`src/styles/app.css`) with no automatic margin, so the column sits against the left edge of the stream and the whole remaining width is empty on the right. The composer has no bound at all (`.composer { padding: 18px 34px 28px }`), so the field under the messages spans the full width while the messages above it stop at 900 px: two shapes that do not line up.
- **Compact layout.** Rows and the composer share a centred column of 860 px (`.chat-stream > .conversation-row` and `.composer > *` in `src/styles/presentation.css`). The empty space on both sides is that column, by design.
- **Wide content.** Tables (`.message-table-scroll`) and code blocks (`.message-code-block`) take at most the width of the bubble and scroll sideways inside it. A table that would fit the window scrolls inside a column that leaves half the window empty.
- Other surfaces in the stream carry their own widths (the first notice of the stream and several panels at 1120 px, the conversation's opening actions at 880 px).

**What a person loses.** On a wide monitor, or with the sidebar hidden, the conversation looks pushed to one side in the classic layout and adrift in the middle in the compact one, and the content that would benefit from the width (tables, code, diffs) is the one denied it.

## Design Direction

Agreed with the Navigator on 2026-12-16, before this CR:

- **A reading column stays.** Prose lines longer than about ninety characters tire the eye; the column is right, its placement and size are not.
- **Centred in both layouts**, so the empty space is even on both sides instead of all on the right.
- **Wider by default** than 860 or 900 px. A starting value of 1000 px, to be settled by looking at it in the dev app, not on paper.
- **The composer in the same column as the messages**, so the field and the conversation read as one shape.
- **Tables and code blocks may grow past the column**, toward the right edge of the stream, while the left edge of the text stays where it is: the eye keeps one starting line, and the wide content takes the room it needs.
- **No option in Settings for now.** A choice of width (Reading, Wide, Full) is opened only if the new default does not serve. (Opened by slice 3, after slice 1 was seen.)

## What would be planned

Two slices, each validated in the dev app before the next; the second can be dropped without undoing the first.

**Slice 1: one centred column, both layouts.**

1. **Tests first**, reading the stylesheets as the existing layout tests do (`collapsedSidebarPolish.test.ts`, `journeyActivityView.test.tsx`), in `src/tests/cr374ConversationColumn.test.ts`:
   - one custom property for the column, `--conversation-column`, declared once on `.app-shell` (starting at 1000 px);
   - in the classic layout, each conversation row is bounded by `min(var(--conversation-column), 100%)` and centred (`margin-inline: auto` or `align-self: center`), and `.message` no longer carries its own 900 px;
   - in the compact layout, the rows and `.composer > *` use the property instead of 860 px;
   - in the classic layout, the composer's contents use the same column, centred, while its top border still crosses the whole width;
   - the stylesheets still contain no `:has()` and no container query (`legacyWebKitStyles.test.tsx` keeps holding).
2. **Build:** the property in `app.css`, the classic rules for `.chat-stream > .conversation-row` and `.composer > *`, and the compact rules in `presentation.css` pointed at the property.
3. **Look at the rest of the stream in the dev app** (the first notice, the turn, chapter, search and memory panels, the opening actions): those whose edges visibly disagree with the column are brought to it; the others are left alone and named in this CR.
4. **Validate** with the sidebar shown and hidden, on a wide monitor and in a narrow window, in both layouts, with prose, a table and a code block. The value of 1000 px is adjusted there.

**Slice 2: wide content takes the width it needs.**

1. **Measure first** how messages are drawn (`ConversationTranscript.tsx`, the markdown renderer of the message): where the knowledge that a message holds a table or a code block is available.
2. **Tests first:** a message whose content holds a table or a code block is marked (for example `data-wide-content` on its row), from the rendered content and not from CSS; `:has()` is not used, because the floor is the WebKit of macOS 12 (15.0), which drops it silently.
3. **Build:** a marked row may extend to the right up to the stream's edge (less its padding), the left edge unchanged; inside it, paragraphs, lists, quotes and headings keep the column's measure, and only tables and code blocks take the extra width. In the classic layout the agent's bubble grows with them.
4. **Validate** that a bubble wider than its prose does not look broken in the classic layout. If it does, the slice falls back to tables and code scrolling inside the column, as today, and this is recorded here.

**Slice 3: the person chooses the width (added 2026-12-16).**

Seen in the dev app after slice 1, on a window about 2040 px wide with the sidebar folded: the column of 1000 px left about 470 px empty on each side, and a line of prose already ran to about 110 characters. Widening the default would make the answers harder to read; the empty sides are the price of a readable line on a wide screen, and how much of that price to pay is a matter of taste. So the option kept back in the design direction is opened, on the Navigator's "capture a opção de largura na CR374 e a implemente".

1. **Tests first:** the choice is one of Reading, Wide and Full, Reading unless the person chose another and for an unknown value; it is kept per runtime channel beside the layout (`sidebarPresentationStorage`); it is offered in Settings › Appearance under Layout, as the same kind of radio group; the shell carries it (`data-conversation-width`), and each width only changes `--conversation-column`: Reading 1000 px, Wide 1400 px, Full the whole stream less its padding.
2. **Build:** `src/domain/conversationWidth.ts` (the three widths and their parsing), load and save beside the layout, the radio group, the attribute on the shell, two rules in `app.css`.
3. **Validate** each width in both layouts, with the sidebar shown and hidden, the composer following the column.

**Also in each slice:** `npm run build`, the clean-environment suite, one commit per slice on the branch `cr374-centred-conversation-column`, the exact dev command for the Navigator.

## Built

**Slice 1 (2026-12-16), on the Navigator's "construa a fatia 1 da CR374".**

- `src/styles/app.css`: `--conversation-column: 1000px` declared once on `.app-shell`; `.chat-stream > .conversation-row` centred and bounded by `min(var(--conversation-column), 100%)` in both layouts; `.message` now fills its row (`max-width: 100%`) instead of carrying 900 px; `.app-shell .composer > *` centred in the same column, the composer's top border still across the width.
- The selector `.app-shell .composer > *` is deliberate: several notices of the composer (`.voice-notice`, `.prompt-cache-notice`) declare a single-class `margin` shorthand later in the file, which would reset the centring of a plain `.composer > *` and leave them against the column's left edge. The compact rule escaped this only because its layout prefix made it stronger.
- `src/styles/presentation.css`: the compact layout's own 860 px rules for the rows and the composer are removed; compact keeps its padding and its transparent answer.
- Tests, written first and seen failing: `cr374ConversationColumn.test.ts` (one measure, rows centred in it, the message filling its row, the composer in the column, no width of its own left in compact). `messageWidthContainment.test.ts` now expects `.message` to fill its row. `legacyWebKitStyles.test.tsx` still holds: no `:has()`, no container query.
- Not brought to the column, to be looked at in the dev app: the stream's first notice and the turn, chapter, search and memory panels (1120 px), the conversation's opening actions (880 px), the arrival copy.

**Slice 3 (2026-12-16), on the Navigator's "capture a opção de largura na CR374 e a implemente".**

- `src/domain/conversationWidth.ts`: Reading, Wide and Full with their hints; an unknown or missing value is Reading.
- `src/app/sidebarPresentationStorage.ts`: `loadConversationWidth` and `saveConversationWidth`, kept per runtime channel under `mirror-desktop:conversation-width:v1`, beside the layout.
- `src/app/App.tsx`: the choice in Settings › Appearance under Layout, as the same radio group; the shell carries `data-conversation-width`.
- `src/styles/app.css`: Wide sets the column to 1400 px and Full to 100%, the stream's padding being the margin; Reading keeps the 1000 px of slice 1.
- `src/styles/presentation.css`: the choices of `.layout-choice-options` lie in one row however many there are, so the third width does not fall alone onto a second line; the two layouts are drawn as before.
- Tests, written first and seen failing: `cr374ConversationWidth.test.ts`; `cr374ConversationColumn.test.ts` now counts the column declared once on the shell and once for each other width.

## Not Done

Slice 1 seen by the Navigator in the dev app (one screenshot, 2026-12-16): centred and aligned, the sides wide on a wide window. Slice 3 seen and validated by the Navigator in the dev app ("ficou ótimo com as 3 opções"). Out of scope: the width of the sidebar, and the reading position of CR372.

## Slice 2, left out

Not built, on the Navigator's word (2026-12-16): "eu acho que ficou bom do jeito que está. Nao acho que precisa de fatia 2 por enquanto". With Wide and Full a table or a code block mostly fits without scrolling, which was the slice's only reason. It stays a candidate: if, in Reading, tables and code come to be missed, open a new CR from the plan above (mark the row from the rendered content, never with `:has()`, whose rule the WebKit of macOS 12 drops silently).

## Falsifier

If the Navigator, looking at the centred column in the dev app on a wide monitor, still finds the conversation shrunk in the middle at any reasonable width, the reading column is the wrong idea for this app, and the CR turns to the option in Settings (Reading, Wide, Full) or to the full width with only a margin.
