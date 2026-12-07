[< RS016](index.md)

# CR343: Write the Canvas Prompts in the Journey's Language

**Status:** done 2026-12-07, merged into `main` with `--no-ff` as `defe42fa` (code `2be75628`), together with its associated CR; no push, release or publication
**Driver:** Navigator
**Requested:** on 2026-12-06, in this Journey: "Create a new CR to fix the language of the prompt generated when the user clicks 'Teach the agent' to draw a canvas. We have to follow the same idea as setting up a Journey: use the language configured in the Journey to write the prompt, so we do not have to instruct the agent explicitly to use the language of the Journey's description."

## Friction

**Read from the code, not yet observed running.**

- "Teach the agent to draw on the canvas" places `composeCanvasTeachingPrompt` in the Composer (`src/domain/journeyCanvasPrompts.ts`, called from `src/app/JourneyCanvasSurface.tsx`). The prompt is written whole in English. The file's own comment says why that is a problem: English "pulls an agent towards answering in English even when every document it just read is in another language, so the rule has to be explicit".
- So the prompt carries a closing paragraph, "Language.", that tells the agent which language to write in:
  - for a Journey whose language the app keeps (CV-017.DS-003), `keptLanguageRule` names it ("This Journey's language is Brazilian Portuguese (`pt-BR`). Write everything in it ... Do not translate anything into English");
  - for one it does not, an excerpt of the Journey's description stands in for it, or a general rule when there is no description.
  The rest of the message, the whole request, is still in English. A person who reads Portuguese opens the Composer and finds an English prompt with a sentence at its end saying to answer in Portuguese.
- "Start and set up" does it the other way, and that is the idea the Navigator asks to follow. `src/domain/journeyOpeningMessage.ts` and `src/domain/journeyWorkingAgreement.ts` write the text by hand in the language of the Journey (English and Brazilian Portuguese, `appTextLanguage`), so that the message is itself in the language and needs no instruction about it. Another kept language gets the English text naming it; a Journey whose language is not kept gets English pointing at the briefing's Language section.
- The redraw prompt (`composeCanvasRedrawPrompt`) shares the same `languageRule` and the same English text, so it has the same friction. The request named "Teach the agent"; on 2026-12-06 the Navigator asked for the redraw prompt to be included, and it is part of this CR.

## What was planned

1. **The teaching prompt is written by hand in Brazilian Portuguese for a Journey whose language is `pt-BR`,** with the same content as the English text and no "Language." paragraph, because the prompt is in the language it asks for. Names that are not prose stay as they are: `canvas.md`, `canvas-instructions.md`, `JOURNEY.md`, the rule that the canvas is derived.
2. **The English text stays for English,** and also for any other kept language, where it keeps naming the language with `keptLanguageRule`, exactly as "Start and set up" does (English naming the language). No translation is written for a language nobody asked for.
3. **A Journey with no kept language keeps today's behaviour** (the description excerpt as the anchor), which this CR does not change.
4. **The redraw prompt gets the same treatment,** for the same reason. Included on the Navigator's word of 2026-12-06.
5. **The drawing rules** (replace the file entirely, draw only from the current files, infer nothing from the shape of the tree, say what cannot be told, use only what the surface renders, change nothing else) are part of both prompts and are translated with them, word for word in meaning.
6. **The Portuguese text is shown to the Navigator before it is built,** as the plan's appendix was in DS-003. A change to its words is then a change to its test, which is how that story pins its texts.

## Decisions for the Navigator

- ~~**The redraw prompt in or out.** Recommended in.~~ Decided on 2026-12-06: in.
- **The Portuguese text.** I would write it from the English one and show it; the registers of "Teach the agent" in the app and of the prompt should agree (the Navigator's wording in the Journey's language, not a literal translation).
- **Other languages.** Left as English naming the language, as DS-003 decided. A third hand-written language is a separate request.

## Added on 2026-12-07 (the Navigator, on reading the proposed Portuguese text)

1. **No reference to `JOURNEY.md` in the prompts.** The teaching prompt says the canvas goes "at the root of this Journey, beside JOURNEY.md"; the file is stale in many Journeys (the Core no longer writes it), so the prompt names the root only. Applies to the English text as well.
2. **The drawing is a dashboard, not a document.** The prompts instruct the agent to propose and to draw something graphic and glanceable, with the text that matters last. **Read from the code:** the Canvas tab renders through `ArtifactMarkdown`, which draws headings of levels one to three, lists, tables, fenced code, blockquotes and inline strong, emphasis and code, and **no images, SVG, HTML or links**. So "graphic" here means tables as panels, bars made of block characters in a code fence, and state marks, and the prompts say so, so the agent does not draw what the tab cannot show. The rules block is shared by the teaching and the redraw prompt, so a Journey whose `canvas-instructions.md` was written earlier takes the new form on its next redraw too.
3. **Not measured:** how the block characters and state marks render on WebKit 15 and WebView2 (the project does not measure glyph rendering there). To be looked at in the dev app, with a drawing the agent makes from the new prompt.


- Nothing is implemented: no branch, no worktree, no test. By the Navigator's choice it is only captured, to be built together with CR341 and CR342.
- Not seen in the running app, and I have not read the prompt as it reaches the Composer for a Portuguese Journey; I read the functions that make it.

## Falsifier

In a Journey whose language is Brazilian Portuguese, open the Canvas tab and press "Teach the agent to draw on the canvas": the text that lands in the Composer is entirely in Portuguese, has no paragraph telling the agent which language to use, and names `canvas.md` and `canvas-instructions.md` exactly. Press the redraw button: the same. In an English Journey the prompt is the English one, as today. In a Journey whose kept language is Spanish, it is the English prompt naming Spanish. Send the Portuguese prompt to an agent: what it writes in `canvas.md` and `canvas-instructions.md` is in Portuguese. If the prompt is still English for a Portuguese Journey, or still has a language paragraph, this CR reopens.

## Validation

The Navigator tested it in the dev app and reported, on 2026-12-07: "tested", and asked to close it. The steps he took one by one, and what he saw of the block bars and state marks, were not reported, so none is claimed. The suite on the merged result: 453 files, 3858 tests passed, 10 skipped.
