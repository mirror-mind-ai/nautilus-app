[< RS016](index.md)

# CR376: Keep the Conversation Drawn and Its End in View Through a Turn

**Status:** done 2026-12-18; validated by the Navigator in the dev app on macOS; merged as `f132296b` (code `eba1072b`); not yet in a release
**Driver:** Navigator
**Requested:** on 2026-12-18, by the Navigator, with six screen captures taken on 2026-12-17 in v0.4.0-alpha.42 on macOS: "Muitas vezes, quando eu mando um turno, o texto não rola pra cima e o meu comando fica escondido atrás da barra de status. No finishing, às vezes a tela fica apagada e só volta quando conclui. No meio da execução do turno, parte da tela do chat se apaga e só volta se eu forçar um scroll." The Navigator confirmed that none of it happened before alpha.42.

## Friction

**Observed by the Navigator in alpha.42 on macOS; not reproduced by the agent.**

- **The view does not follow the turn just sent.** The message stays below the visible area, under the composer's status line ("Working …"), until something else moves the view.
- **The conversation is left undrawn.** While a turn finishes ("Finishing · saving the receipt"), the whole conversation area is empty and comes back when the turn settles. In the middle of a turn, the upper part of the area is empty down to a straight horizontal edge, below which the text is drawn. After a context compaction, the area stays empty while idle. The header, the tabs and the composer around it are drawn normally in every capture, and a scroll by the person brings the content back.
- **The end is drawn at the top with empty space under it.** Twice the last block of the conversation ("4 actions" while working, "11 actions" once idle) sits near the top of the area with nothing below it, which a scroller at its end cannot show.

All three are intermittent ("muitas vezes", "às vezes").

## Reading of the code (2026-12-18)

**What alpha.42 changed in this area.** Two changes touch the conversation's scroller between alpha.41 and alpha.42. CR374 (`33b41cb0`, `c1d6d797`) only changed widths: the column is a `max-width` on each row and on the composer's children, and nothing in it scrolls or observes. Pull request #47 (`673a58dd`, merged as `98dfbe29`) changed how the view follows the end:

1. arriving at a Journey's conversation, the view jumps to the end (`conversationFollowBehavior`);
2. a scroll toward the end no longer stops the following, only one going up does (`nextConversationAutoFollow` with `previousScrollTop`);
3. `src/app/conversationEndPin.ts`: a `ResizeObserver` over every child of `.chat-stream` (each row of the transcript, plus the ones added later through a `MutationObserver`), whose callback sets `scroller.scrollTop = scroller.scrollHeight` while the view follows the end.

The usage limits under the composer (pull requests #48 and #52) change the composer's height but write no scroll position. No stylesheet in the app uses `will-change`, `backdrop-filter`, `content-visibility` or a 3D transform, so the undrawn area does not come from a new compositing layer.

**Finding 1: the scroll position is now written in the middle of the rendering step.** Before alpha.42 the app moved the conversation only from a `requestAnimationFrame` callback (the follow effect in `App.tsx` and `revealConversationEnd`) or a layout effect (CR125's reading anchor), both before the browser lays out and paints the frame. The end pin writes `scrollTop` from inside a `ResizeObserver` callback, which the browser runs after layout, in the same rendering update, and it does so whenever any row changes size: on most frames of a streaming turn, at once for every row when a turn settles and its actions fold into "N actions", and when a compaction replaces the transcript. WKWebView scrolls an overflow area on the UI side and draws its content in tiles for the visible rectangle it was given; a position changed after that rectangle was computed is a plausible way to get exactly the captures: empty tiles above a straight edge, an empty area, or the end drawn where the old position put it, each set right by a scroll of the person's own, which hands WebKit a new rectangle. **This is a hypothesis about WebKit, not a measurement.** It would also explain why the author's measurements, on Windows (WebView2, Chromium), did not show it, and why the suite cannot: jsdom neither lays out nor paints.

**Finding 2: two writers move the view at the same moments, and an app's scroll can now switch the following off.** When a turn settles, the follow effect still scrolls with `behavior: "smooth"` (the turn is neither arriving nor streaming), toward an end computed from the height before the actions fold, while the end pin writes the instant position in the same frames and the content shrinks under both. A smooth animation interrupted by, or continuing against, an instant write can emit a scroll event that goes up. Since #47 a scroll going up stops the following, and nothing tells the app's own scrolls from the person's. Once the following is off, the pin does nothing and the follow effect does nothing, so the next turn is not followed. That fits the turn that stays under the status line, but it is not proven either.

**Finding 3: the scroller's own height is not watched.** The end pin observes the rows, not the scroller. When the composer grows (the status line that appears when a turn is sent, a compaction notice, a usage line), the scroller gets shorter, `scrollTop` stays, and the end slides under the composer by that height until a row changes size or the follow effect runs again. Whether this is new in alpha.42 is not known: the follow effect runs on `runtimeProjection`, which usually changes in the same render as the status line.

**What the tests cover.** `src/tests/conversationEndPin.test.ts` drives the pin with fake observers and asserts the synchronous write in the callback; `src/tests/conversationAutoFollow.test.ts` covers the rule of following. None of them can see a frame being drawn.

## What would be planned

1. **Measure before changing.** A trace off by default (a flag in the dev app's local storage) that records each write to the scroller (who wrote it: end pin, follow effect, anchor, recenter; `scrollTop`, `scrollHeight`, `clientHeight`; whether the view follows) and each scroll event with the following before and after. The Navigator runs turns in the dev app, long ones, one that settles with many actions and one compaction, and the trace says whether the following is switched off by the app's own scroll (Finding 2) and whether the undrawn frames line up with writes made inside the observer (Finding 1).
2. **One writer, outside the rendering step.** The end pin, the follow effect and the recenter control go through one function that moves the view to its end. Observers only ask for it; the write happens once, in the next `requestAnimationFrame`, however many rows changed, as an instant `scrollTop = scrollHeight - clientHeight`. It also observes the scroller itself, so a composer that grows keeps the end in view.
3. **Smooth only when the person asks.** A turn that settles while the view follows the end is shown at once (the view is already there, and animating against a collapse is what may leave it astray). The control that goes back to the latest turn keeps its smooth scroll, and the pin waits while it runs.
4. **Only the person's scrolls change the following.** A scroll event that lands where the app has just written is the app's and is not read as the person leaving the end. Leaving the end stays a scroll up by the person.
5. **Tests first**, on that function with fake observers and a fake frame clock: nothing written inside an observer callback; one write per frame for many resizes; a resize of the scroller pins; nothing written while the view does not follow; the app's own scroll never switches the following off; a settle is instant and a requested reveal smooth.
6. **Validate in the dev app on macOS**, with the trace on: several turns sent from the end, turns that settle with many actions, one compaction, a scroll up while a turn streams (the view must stay where the person put it), and the arrival at a Journey's end that #47 fixed. Because the defect is intermittent, validation is by its absence over a stretch of real use, and the Navigator decides how long that stretch is.

**Quicker relief, if the Navigator wants it before the fix:** removing only the end pin (one `useEffect` in `App.tsx`) keeps #47's instant arrival and its rule of following, and gives back, for some arrivals, the conversation that stops short of its end that #47 fixed. It would also tell, by elimination, whether the pin is the cause.

## Built (2026-12-18)

On the branch `cr376-keep-the-conversation-drawn`, commit `eba1072b`, test first (the new tests failed before the code existed):

- `src/app/conversationEndFollower.ts` replaces `conversationEndPin.ts` as the only place that moves the conversation to its end. A `ResizeObserver` over the scroller itself and over every row (the later ones too, through a `MutationObserver`) only asks; the write happens once, on the next `requestAnimationFrame`, as an instant `scrollTop = scrollHeight - clientHeight`, and only if the view still follows the end.
- The follow effect in `App.tsx` asks the same writer when messages, streaming or the runtime projection change. The arrival at a Journey and a settling turn are instant; `conversationFollowBehavior` and the arrival flag are gone with the smooth scroll on settlement.
- "Back to latest" (`revealConversationEnd`) keeps its smooth scroll through the writer, and the instant writes wait until it arrives, until the person goes up on the way, or for 1.5 s.
- A scroll event that lands where the writer has just put the view is the app's own: `nextConversationAutoFollow` takes `ownScroll` and keeps the following as it was.
- The trace: in the dev app's Web Inspector console, `localStorage.setItem("mirror-desktop:conversation-scroll-trace", "1")` and a reload print every write (`follow` or `reveal`, the position before and after, whether the view followed) and every scroll event (whether it was the app's own, the following before and after) as `[conversation-scroll]`. Off by default.

Gates: frontend suite 475 files, 4109 tests passing (11 skipped); `npm run build` clean. Not built: Finding 3 is covered by observing the scroller, but whether it was new in alpha.42 is still not known.

## Validated (2026-12-18)

The Navigator ran the seven scenarios of the validation script in the dev app on macOS and reported each as working: a short turn sent from the end, a turn with many actions (during it, in Finishing, and when the actions fold), scrolling up in the middle of a turn and going back with the control, two turns in a row without touching the scroll, a manual context compaction, a composer that grows, and the arrival at a Journey. Suite 475 files, 4109 tests; build clean, on the merged result.

**Not seen:** the stretch of ordinary use the CR asked for, since the defect was intermittent; whether the trace was switched on during the scenarios; Finding 3 (the composer growing) as the cause of anything in alpha.42. The fix reaches people with the next release; alpha.42 keeps the defect on macOS until then.

## Not Done

Not reproduced by the agent before the fix. Out of scope: the place a returning reader is given (CR372), and the reading anchor of CR125 beyond keeping it from fighting the single writer.

## Falsifier

If, with the end pin removed or its write moved to the next frame, the undrawn areas still appear in the dev app on macOS, Finding 1 is wrong and the cause is elsewhere (the transcript's rendering during a turn is the next place to measure). If the trace shows the following still on when a sent turn stays under the status line, Finding 2 is wrong for that symptom and Finding 3 is the one to test.
