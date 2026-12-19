[< Roadmap](../index.md)

# CV-019 - The Nautilus Manual

**Status:** 🟡 Candidate. Captured from the Navigator on 2026-12-08; not planned. No branch or worktree
exists yet: the first Delivery Story cuts `cv-019-the-nautilus-manual` from `origin/main`.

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

- **One source, `docs/manual/`,** Markdown, navigable on GitHub from `index.md`. Four parts: `guide/`
  (use), `reference/` (concepts, settings, paths per system, shortcuts), `troubleshooting/` (symptom,
  cause, what to do) and `technical/` (the architecture as a user who wants to understand needs it;
  `docs/architecture/` stays the builders' record).
- **The essential part ships with the app.** `guide/`, `reference/` and `troubleshooting/` are
  embedded in the bundle as a resource, beside `mirror-host/` (`scripts/mirror_host_pin.mjs`,
  `bundleConfig`), so the agent reads the manual of the version installed, not of `main`. `technical/`
  stays on GitHub.
- **The agent reaches it through one Pi skill,** `nautilus-manual`, whose description says when to use
  it and whose body is the index, with paths relative to the skill's own folder, which is the shipped manual. Nothing is read until a question asks, so no
  turn carries its weight. The alternative, a line in the context `mirror-context.mjs` hands over,
  would weigh on every turn. The channel needs the test that forbids `"--skill"` to change, as a
  Technical Story of DS-001 (below), not as a Change Request: the guard moves because this capability
  needs it to, and it is not an adjustment of the product as it stands.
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
| [CV-019.DS-001](ds-001-one-chapter-end-to-end/index.md) | One Chapter, End to End | One chapter in `docs/manual/`, packaged in the bundle, offered by the `nautilus-manual` skill, and a dev build answers three acceptance questions from it with the repository out of reach; the maintenance rule is in `AGENTS.md` and in the Change Request template from the first page | 🔵 Planned, in planning |
| CV-019.DS-002 | The Questions Settled | The thirty questions edited by the Navigator, each answer checked against its source, and a runner that asks them of a dev build | 🟡 Candidate |
| CV-019.DS-003 | The User Guide | `guide/` and `reference/`, from `docs/product/`, the release notes and the Change Requests, until the shipped questions pass | 🟡 Candidate |
| CV-019.DS-004 | Troubleshooting | `troubleshooting/`, from RS009, RS025 and the Change Requests of failure | 🟡 Candidate |
| CV-019.DS-005 | The Technical Account | `technical/`, distilled from `docs/architecture/`, linking the builders' record instead of copying it | 🟡 Candidate |
| CV-019.DS-006 | The Manual Stays True | The tests of the maintenance rule: links, files outside the index, paths that leave the shipped part, `covers:` against the diff, the checkable facts against the configurations, the acceptance questions run on a release build, and the check in `release:deploy prepare` | 🟡 Candidate |
| CV-019.DS-007 | Translations | `docs/manual/pt-BR/` holds the Portuguese of every English page, each with its source hash; a test lists the translations that have fallen behind without failing a build; the root index offers both languages; and the rule that the agent keeps the two in step is in `AGENTS.md`. Starts after DS-003 has settled the English | 🟡 Candidate |

After DS-001, DS-002 and DS-003 can run together; DS-004 and DS-005 need only the
structure DS-001 fixes; DS-006 closes the arc. DS-007 translates what the English has settled, so it starts
after DS-003 and follows each English story that comes after it.

## Technical Story of DS-001: the `--skill` Guard

Recorded here, not in the workbench (Navigator, 2026-12-19: the skill is part of the capability).
Planned as [CV-019.DS-001.TS-1](ds-001-one-chapter-end-to-end/cv-019-ds-001-ts-1-the-skill-guard/index.md). One finding of
the planning: every turn already carries `--no-skills`, and Pi documents that explicit `--skill` paths still load with it, so
the skill can be added without lifting the isolation.

`src-tauri/src/main.rs`, in `every_pi_turn_is_built_isolated_in_the_0_3_home` (around line 17541, read on
2026-12-08), asserts two things: that the function that handed Mirror's Python-era skills to Pi is gone
(`mirror_runtime_skill_paths`), and that `"--skill"` appears nowhere in the source. The first protects the
isolation of a turn from Mirror's skills. The second also forbids a skill the app ships itself, so it
cannot stand once the skill is the channel, and it must not be worked around: it is what keeps a
Python-era skill from loading again.

- **Narrow the second assertion to what it protects.** A turn may carry `--skill` for exactly one path,
  the app's own `nautilus-manual` skill, resolved from the bundle's resources, and for no other. The test
  asserts both halves: the flag appears only through one named function, and the path it passes is under
  the app's resource directory, never under a home, a Pi agent directory or a Mirror folder.
- **Keep the first assertion as it is.** A compaction does not carry the skill, since it answers no
  question; a test holds that.
- **The skill grants reading of the manual and nothing else:** no tool, no write, no network.
- **If Pi can load a skill without the flag** (an extension that registers it, as `mirror-context.mjs` is
  loaded), prefer that and leave the test untouched. DS-001 reads Pi's loader before any change here.
- **Test first:** a turn built for a Journey carries `--skill` with the bundled skill's path and nothing
  else; a skill path outside the resources is refused by the constructor.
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

- Whether `docs/manual/` also becomes a published site, or stays GitHub-only (recommended: GitHub-only
  until the content settles).
- Whether `technical/` should carry the Core boundary page (what the app asks of the Core and Pi), or
  only link out.
- How the manual is versioned: the bundle carries its release's copy, and GitHub shows `main`; whether
  GitHub also keeps a per-tag reading.

- Whether a translation of a page that has not changed in English needs its hash refreshed when the
  English is only reformatted (proposed: the hash covers the text with whitespace normalized).

## Boundaries

- Nothing here authorizes a branch, push, merge, release or publication.
- The manual never documents the production home's contents, the Python-era checkout or credential
  custody.
- The skill grants the agent reading of the manual only; it adds no tool and no write.
