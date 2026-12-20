[< CV-019](../index.md)

# CV-019.DS-005 - The Technical Account

**Status:** 🔵 In progress, 2026-12-20. The [plan](plan.md) is approved with its reader: a curious person or a first-time contributor (the Navigator, 2026-12-20). TS-1 built on the branch `cv-019-ds-005-technical`.

## Outcome

A person who wants to understand how Nautilus is built, without reading nineteen thousand words of the builders' record, finds three short
pages in `docs/manual/technical/` that say how the app is made, where a turn goes and who owns what, each written from the code and
linking the record for the detail. The pages stay on GitHub; the agent in the app does not carry them.

## Stories

| Code | Story | Type | Outcome |
|------|-------|------|---------|
| CV-019.DS-005.TS-1 | `technical/` Is a Part of the Manual | Technical Story | The folder is held by the manual's own checks (`covers:`, links, facts, the diff check) and is kept out of the bundle by a test; it is English only, outside the translations |
| CV-019.DS-005.US-1 | How Nautilus Is Built | User Story | `technical/how-nautilus-is-built.md`: the stack, the layers of the repository, the thin native shell, the Node host and the channels |
| CV-019.DS-005.US-2 | Where a Turn Goes | User Story | `technical/where-a-turn-goes.md`: from the composer to Pi, to the Mirror Core and back, and what settles it |
| CV-019.DS-005.US-3 | Who Owns What | User Story | `technical/who-owns-what.md`: the app, the Mirror Core, Pi, the Claude provider and the voice component, and what the app asks of each |

## TS-1, 2026-12-20

`technical/` is now a part the manual's checks read: `manual:covers` (`readPages`) and the facts test (`shippedPageTexts`) take it beside the
shipped parts, and the structure test asks of each of its pages what it asks of the others (front matter with `covers:` that exist, links that
resolve, only alphas with notes, no brand, linked from the index), except the link from the skill, since the agent does not read it. The
new `manualTechnicalPart.test.mjs` proves it on a throwaway manual (red first for the two readers), and proves what must stay out: not
staged for the questions, not a resource of the bundle, not a page the Portuguese answers, not linked from the skill. No `technical/`
page exists yet, so the structure test applies to it from US-1 on. 190 manual tests pass.

## US-1, 2026-12-20

`technical/how-nautilus-is-built.md`, read from the code (Cargo, `tauri.conf.json`, `runtime_channel.rs`, `mirror_host.rs`, `host.mjs`,
`pin.json`, the channel script) and not from the record. Two things the code corrected, both shown to the Navigator:

- **"The native shell is thin"** (`app-architecture.md`, "Architecture decision") does not describe the code: production Rust is about
  23,000 lines against about 48,000 of TypeScript and CSS in the window, and it owns the processes, the registry of live Pi runs, the
  record of each turn, the updater and the voice component. The page says what the native side holds and leaves out, and does not repeat
  the phrase. The record stays untouched (Non-Goals); it is recorded here to be fixed in its own commit if the Navigator wants.
- **The OpenRouter key in the Keychain** was the page's first draft, from the `security-framework` dependency and its comment in `Cargo.toml`;
  `openrouter_key.rs` (CR180) says the key moved to an owner-only file because an unsigned app cannot keep a Keychain identity. The page
  says the file. The Claude sign-in is the Keychain's, and is Claude Code's, not the app's.

The Portuguese index changed by hand (the English index gained the page), with a link to the English page, since `technical/` has no
Portuguese. 193 manual tests pass; the drift check lists none behind.
