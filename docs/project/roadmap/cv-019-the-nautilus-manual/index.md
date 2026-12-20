[< Roadmap](../index.md)

# CV-019 - The Nautilus Manual

**Status:** ✅ Done, 2026-12-20, closed on the Navigator's word. Captured from the Navigator on 2026-12-08. All seven Delivery Stories are in `main`: DS-001 (`495c5300`), DS-002 (`7d5a62fc`), DS-003 (`06baa776`), DS-004 (`2cad828e`), DS-006 (`e4cba126`), DS-007 (`c0e35fb1`) and DS-005 (`295476f1`). The manual has guide, troubleshooting and technical parts; the reference part was dropped from the design (below). No release has carried the manual yet: the tag `v0.4.0-alpha.43` holds no `docs/manual`, so the agent of an installed app has it only from the first release cut from `main` after these commits. Capability work lived on the branch `cv-019-the-nautilus-manual` and on one branch per story.

## Outcome

Nautilus for Mirror has one manual, written once, read two ways. A person reads it on GitHub, from a
user guide to the technical account. The agent inside the installed app reads the essential part of
the same text, shipped with the version that is installed, and answers questions about the product and
its technical questions when it has no access to the repository.

## Why (Navigator, 2026-12-08)

The knowledge exists but is kept in the order it was made: about 1,800 files under `docs/`, most of
them the workbench (refinement, release evidence, 116 release notes) and architecture written for
people who build the app. What the product is and how it behaves is spread between `docs/product/`,
the release notes and the Change Requests. A person has no entry, and an agent without the repository
has nothing at all to read.

## Scope

**The app only.** The manual explains Nautilus for Mirror: installing, updating, Journeys,
Conversations, the Activity view, the Agentic Field, settings, voice, platforms, what the app keeps and
where, how it ends a turn badly, and how it is built. The Mirror Core, Pi and the Nautilus framework
are not explained here: the manual links to their own documentation and says only what the app asks of
them at the boundary.

## Design (proposed, to be confirmed by DS-001)

- **One source, `docs/manual/`,** Markdown, navigable on GitHub from `index.md`. Three parts: `guide/`
  (use), `troubleshooting/` (symptom, cause, what to do) and `technical/` (the architecture as a
  person who wants to understand it needs it; `docs/architecture/` stays the builders' record). A
  fourth, `reference/`, was in the first design and was dropped on 2026-12-20: the thirty acceptance
  questions were answered without it, and its content (settings, where things live) went into the guide.
- **The essential part ships with the app.** `guide/` and `troubleshooting/` are
  embedded in the bundle as a resource, beside `mirror-host/` (`scripts/mirror_host_pin.mjs`,
  `bundleConfig`), so the agent reads the manual of the version installed, not of `main`. `technical/`
  stays on GitHub.
- **The agent reaches it through one Pi skill,** `nautilus-manual`, whose description says when to use
  it and whose body is the index, with paths relative to the skill's own folder, which is the shipped manual. Nothing is read until a question asks, so no
  turn carries its weight. The alternative, a line in the context `mirror-context.mjs` hands over,
  would weigh on every turn. The skill reaches Pi through an extension the app ships beside it
  (`extension.mjs`, answering Pi's `resources_discover` with its own folder), the way the usage limits
  already reach Pi, so no turn carries `--skill` and the guard that forbids it stays as it is
  (Technical Story of DS-001, below).
- **The shipped part is self-contained:** no relative link leaves it (what leaves becomes a GitHub
  URL), no path of a person's machine, nothing about credential custody, nothing copied from the
  Core's documentation.
- **English is the source, and the only text the agent reads.** The agent answers in the Journey's
  language, translating from a stable text.
- **Translations live beside it, outside the bundle.** Portuguese (Brazil) is `docs/manual/pt-BR/`, with
  the same tree and the same file names as the English. Each translated file opens with
  `source: <hash of the English file it was written from>`. A test compares that hash with the English
  file's current one and lists every translation that has fallen behind. It reports and never fails a
  build, so a translation blocks neither a Change Request nor a release. A new language is a new folder
  of the same shape.
- **The agent writes the Portuguese and keeps both languages in step.** It is written file by file, with
  the care of a text written by hand, not translated in a batch. Whoever changes an English file
  (agent or person) changes its `pt-BR` counterpart in the same turn and updates the hash, or leaves it
  for the test to list. The rule goes into `AGENTS.md` in DS-007, with the same weight as the one that
  keeps the manual true. The Navigator may read any translation; no translation waits for that.
- **The reader chooses the language** from the root `index.md` (`English · Português`), and each
  translated page links back to its English original.

## Acceptance (test first)

The manual is built against questions, not the other way round. Thirty drafted questions, each with
its source and what a correct answer must say, are in [acceptance/](acceptance/README.md). The shipped
part passes when a dev build, with the repository out of reach, answers them from the manual alone, and
each answer matches the source recorded beside the question. The set is a first draft by the assistant
from the Change Requests and the alpha feedback; the Navigator edits it before DS-001.

## Candidate Delivery Stories

The first story is a walking skeleton: one chapter through every layer, so the channel is proven before
the text is.

| Code | Delivery Story | Outcome | Status |
|------|----------------|---------|--------|
| [CV-019.DS-001](ds-001-one-chapter-end-to-end/index.md) | One Chapter, End to End | One chapter in `docs/manual/`, packaged in the bundle, offered by the `nautilus-manual` skill, and a dev build answers three acceptance questions from it with the repository out of reach; the maintenance rule is in `AGENTS.md` and in the Change Request template from the first page | ✅ Done, `495c5300` |
| [CV-019.DS-002](ds-002-the-questions-settled/index.md) | The Questions Settled | The thirty questions edited by the Navigator, each answer checked against its source, and a runner that asks them of a dev build | ✅ Done, `7d5a62fc` |
| [CV-019.DS-003](ds-003-the-user-guide/index.md) | The User Guide | `guide/`, from `docs/product/`, the release notes and the Change Requests, until the shipped questions pass | ✅ Done, `06baa776` |
| [CV-019.DS-004](ds-004-troubleshooting/index.md) | Troubleshooting | `troubleshooting/`, from RS009, RS025 and the Change Requests of failure | ✅ Done, `2cad828e` |
| [CV-019.DS-005](ds-005-the-technical-account/index.md) | The Technical Account | `technical/`, distilled from `docs/architecture/`, linking the builders' record instead of copying it | ✅ Done, `295476f1` |
| [CV-019.DS-006](ds-006-the-manual-stays-true/index.md) | The Manual Stays True | The tests of the maintenance rule: links, files outside the index, paths that leave the shipped part, `covers:` against the diff, the checkable facts against the configurations, the acceptance questions run on a release build, and the check in `release:deploy prepare` | ✅ Done, `e4cba126` |
| [CV-019.DS-007](ds-007-translations/index.md) | Translations | `docs/manual/pt-BR/` holds the Portuguese of every English page, each with its source hash; a test lists the translations that have fallen behind without failing a build; the root index offers both languages; and the rule that the agent keeps the two in step is in `AGENTS.md`. Starts after DS-003 has settled the English | ✅ Done, `c0e35fb1` |

After DS-001, DS-002 and DS-003 can run together; DS-004 and DS-005 need only the
structure DS-001 fixes; DS-006 closes the arc. DS-007 translates what the English has settled, so it starts
after DS-003 and follows each English story that comes after it.

## Technical Story of DS-001: the Channel Without a Flag

Recorded here, not in the workbench (Navigator, 2026-12-19: the skill is part of the capability).
Planned as [CV-019.DS-001.TS-1](ds-001-one-chapter-end-to-end/cv-019-ds-001-ts-1-the-channel-without-a-flag/index.md).

`src-tauri/src/main.rs`, in `every_pi_turn_is_built_isolated_in_the_0_3_home`, asserts that the function
that handed Mirror's Python-era skills to Pi is gone (`mirror_runtime_skill_paths`) and that `"--skill"`
appears nowhere in the source. It was first thought that the second assertion had to be narrowed for the
app's own skill. Reading Pi 1.4.0 on 2026-12-19 showed another way, which DS-001 takes:

- **An extension can hand Pi skill paths.** Pi fires `resources_discover` after the session starts, and
  an extension may answer it with `skillPaths`; the loader adds them even under `--no-skills`, which still
  stops discovery (`resource-loader.js`, `extendResources`; read, not run). The app already loads its own
  extensions this way (`usage-limits.mjs`, `mirror-context.mjs`).
- **So the guard stays as it is,** both assertions, and a test of DS-001 says again that no turn carries
  `"--skill"`.
- **The extension does one thing:** it answers `resources_discover` with the folder it lives in, which is
  the shipped manual, and registers nothing else: no tool, no command, no other event.
- **A turn loads it only when the resource holds the skill beside it,** and a bundle without the resource
  runs the turn as before.
- This is not authorization to load any other skill, Mirror's or the person's.

## Keeping the Manual True

Recorded 2026-12-19, on the Navigator's word. The manual stays true by facts someone can check, at three
points of the flow this Journey already has, and not by habit: the habit is what let `privacy.md` name a
host no configuration polls. The rule is switched on in two steps, because there is nothing to keep until a
first page exists.

**With DS-001 (the rule, with the first page):**

- **`AGENTS.md`** gains the rule: whoever changes what a person sees or does changes the manual page in
  the same commit, or the Change Request says why not. It sits beside the rule that already keeps the
  architecture and roadmap documentation aligned.
- **The Change Request template** gains a line, **Manual**: the pages touched, or `none: <reason>`. The
  omission becomes a sentence the Navigator reads when validating.
- **Every manual page opens with `covers:`,** the files of code and documents its truth comes from.

**With DS-006 (the tests and the check):**

- **`covers:` against the diff.** When a branch touches a covered path, no page that covers it changed
  and the Change Request does not say `none`, the test warns before the merge. It proves that nobody
  passed over the page without looking, not that the text is right.
- **Checkable facts against their sources.** Hosts, paths, file names, each system's floor and versions
  are read from the manual and compared with the updater configurations, `config/` and the release
  guides. The host of `privacy.md` would have been caught here.
- **The acceptance questions as a regression.** When a Change Request changes a fact a question depends
  on, the question's "Must say" changes in the same commit. On a release build the questions are asked of
  the dev build with the repository out of reach, and a failure is the manual's.
- **The check in `release:deploy prepare`.** Each Change Request visible to the person in the release
  notes either touched the manual or declared `none`; the bundle carries the manual of its own tag, so
  the installed agent never speaks of another version. The Portuguese queue (DS-007) is listed in the
  same check and blocks nothing.

**What this does not catch:** a sentence that stays plausible and becomes false while no covered file
changes. Only reading finds it. The Navigator reads, every few releases, the pages whose `covers:` changed
most, and the acceptance questions are the other net.

## Open Before Planning

- Whether `docs/manual/` also becomes a published site, or stays GitHub-only. **Decided 2026-12-20: GitHub-only,** until the content settles.
- Whether `technical/` should carry the Core boundary page (what the app asks of the Core and Pi), or
  only link out. **Decided in DS-005: it carries it,** as `technical/who-owns-what.md`, and links out for the Core itself.
- How the manual is versioned: the bundle carries its release's copy, and GitHub shows `main`; whether
  GitHub also keeps a per-tag reading. **Decided 2026-12-20: the tags are the per-version reading** (each release tag holds `docs/manual` as it was), and nothing more is built.

- Whether a translation of a page that has not changed in English needs its hash refreshed when the
  English is only reformatted. **Decided in DS-007: the hash covers the text with whitespace normalized.**

## Closing, 2026-12-20

The Navigator closed the capability with three decisions: the `reference/` part leaves the design and the index; the manual stays
GitHub-only, with the tags as the per-version reading; and the periodic reading, which no test can replace, is the Navigator's habit and
not a story: every few releases, he reads the pages whose `covers:` changed most (`npm run manual:covers` lists what a branch touched), and
the Portuguese pages he has not yet read. The checks that stay behind are the Manual line of the Change Request, `covers:` against the diff,
the facts test, the acceptance questions as a regression on a release build, and the drift check of the translations; every one of them
warns and none of them blocks. Candidates left open, none a story yet: the five small corrections of the hygiene list in the DS-005 close
(README first line, `docs/release/linux-release.md`, "Settings → Voice" in the install dialog, "thin native shell" in `app-architecture.md`,
the Keychain comment in `mirror_context.rs`), and a first release that carries the manual, which is its own act.

## Boundaries

- Nothing here authorizes a branch, push, merge, release or publication.
- The manual never documents the production home's contents, the Python-era checkout or credential
  custody.
- The skill grants the agent reading of the manual only; it adds no tool and no write.
