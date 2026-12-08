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
  it and whose body is the index with absolute paths. Nothing is read until a question asks, so no
  turn carries its weight. The alternative, a line in the context `mirror-context.mjs` hands over,
  would weigh on every turn. This needs a Change Request to the test that forbids `"--skill"`:
  [CR360](../../refinement/rs016-ongoing-product-improvements-and-adjustments/cr360-allow-the-apps-own-manual-skill-and-reopen-the-test-that-forbids-skill.md).
- **The shipped part is self-contained:** no relative link leaves it (what leaves becomes a GitHub
  URL), no path of a person's machine, nothing about credential custody, nothing copied from the
  Core's documentation.
- **English,** as the repository. The agent answers in the Journey's language.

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
| CV-019.DS-001 | One Chapter, End to End | One chapter in `docs/manual/`, packaged in the bundle, offered by the `nautilus-manual` skill, and a dev build answers three acceptance questions from it with the repository out of reach | 🟡 Candidate |
| CV-019.DS-002 | The Questions Settled | The thirty questions edited by the Navigator, each answer checked against its source, and a runner that asks them of a dev build | 🟡 Candidate |
| CV-019.DS-003 | The User Guide | `guide/` and `reference/`, from `docs/product/`, the release notes and the Change Requests, until the shipped questions pass | 🟡 Candidate |
| CV-019.DS-004 | Troubleshooting | `troubleshooting/`, from RS009, RS025 and the Change Requests of failure | 🟡 Candidate |
| CV-019.DS-005 | The Technical Account | `technical/`, distilled from `docs/architecture/`, linking the builders' record instead of copying it | 🟡 Candidate |
| CV-019.DS-006 | The Manual Stays True | A test for links, files outside the index and paths that leave the shipped part, and a rule in the definition of done: a Change Request that changes what a person sees touches the manual or says why not | 🟡 Candidate |

DS-001 needs CR360. After it, DS-002 and DS-003 can run together; DS-004 and DS-005 need only the
structure DS-001 fixes; DS-006 closes the arc.

## Open Before Planning

- Whether `docs/manual/` also becomes a published site, or stays GitHub-only (recommended: GitHub-only
  until the content settles).
- Whether `technical/` should carry the Core boundary page (what the app asks of the Core and Pi), or
  only link out.
- How the manual is versioned: the bundle carries its release's copy, and GitHub shows `main`; whether
  GitHub also keeps a per-tag reading.

## Boundaries

- Nothing here authorizes a branch, push, merge, release or publication.
- The manual never documents the production home's contents, the Python-era checkout or credential
  custody.
- The skill grants the agent reading of the manual only; it adds no tool and no write.
