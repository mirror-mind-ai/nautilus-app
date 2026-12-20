[< Story](index.md)

# Delivery Story Plan - CV-019.DS-001

**Journey:** mirror-desktop
**Method:** ariad
**Navigator Flow Unit:** delivery_story
**Status:** approved by the Navigator on 2026-12-19 ("Aprovo as seis decisões"); decision 4 then took the route without the
flag that it preferred, after Pi was read.

## Delivery Story

One Chapter, End to End

## Pull

The Navigator asked for this plan on 2026-12-19. It comes first in CV-019 because the manual's value depends on a
channel that no one has yet tried: a file shipped in the bundle, a skill that routes a question to it, and a turn
allowed to carry that skill. A chapter written before the channel works risks being written for a channel that does not.

## Objective

A dev build answers three questions of the acceptance set from one shipped chapter, with the repository out of reach,
and the same chapter reads cleanly on GitHub. The maintenance rule is in force from this first page.

## Child Work Packages

- CV-019.DS-001.US-1, US-2
- CV-019.DS-001.TS-1, TS-2, TS-3, TS-4

## Prepare

**Read on 2026-12-19, not run.**

- **Correction (2026-12-20): an ordinary Journey turn does not carry `--no-skills`.** The first draft of this plan said every turn
  did. `--no-skills` is on the provisioning call, the title call and the compaction (`main.rs` lines 722, 4299 and 4357), not on
  the turn; the Navigator's first question to the agent in a dev build was answered by an agent that listed 26 skills of the
  person's own Pi (`librarian` and Mirror's `mm-*`), so a turn discovers skills as Pi does. The channel below needs no flag
  either way, but the claim that it "keeps the isolation" was about a protection a turn does not have.
- **An extension can hand Pi a skill (read 2026-12-19, changing the first draft of this plan).** Pi fires `resources_discover`
  after the session starts; an extension answers it with `skillPaths`, and `extendResources` in `resource-loader.js` adds them
  (Pi's own documentation says the same of an explicit `--skill` under `--no-skills`). A folder holding `SKILL.md` is a skill root and Pi does not recurse below it (`skills.js`), so the
  chapters beside it are not taken for skills. The app already loads its own extensions by `--extension`
  (`usage-limits.mjs`, `mirror-context.mjs`). So the skill needs **no `--skill` flag**: the first draft narrowed the guard,
  this one leaves it as it is.
- **How Pi uses a skill.** It adds each skill's name, description and path to the system prompt at startup and loads the body
  only when the task matches (`docs/skills.md` of the pinned Pi, 1.4.0). The description is the routing: it must say what the
  skill does and when it applies. A model might fail to load a relevant skill, and `/skill:name` forces it.
- **The guard.** `every_pi_turn_is_built_isolated_in_the_0_3_home` (around `main.rs:17744`) asserts that the source holds no
  `"--skill"` at all, and that `mirror_runtime_skill_paths` is gone. Both stay.
- **How the bundle is laid out.** `scripts/mirror_host_pin.mjs` copies `BUNDLE_ENTRIES` of the pinned runtime and refuses a
  symlink or an entry the pin does not vouch for. `mirror-context.mjs` is one of those entries. The manual does not belong to
  the pinned runtime: it changes with every Change Request, and putting it in `BUNDLE_ENTRIES` would tie each manual edit to a
  pin receipt. The proposal is a **second resource**, declared in the Tauri bundle configuration beside `mirror-host/`.
- **There is no Change Request template file.** `docs/project/roadmap/templates/` holds the roadmap's shapes; the Change
  Request shape lives in the practice and in `refinement/index.md` and `collaboration-protocol.md`. TS-4 decides where the
  **Manual** line is written down.

**Risks.**

- **The skill only helps if the model loads it.** A description that is too vague is not routed. The test is the three
  questions asked in a turn that does not name the skill; if it fails, the description is the first thing to change, and
  `/skill:nautilus-manual` is the fallback to say in the chapter's own preface for the person.
- **A path that depends on the install.** The skill's body cannot hold absolute paths, since the bundle's location varies
  per system and per install. It points to the chapters relative to its own folder, which is how Agent Skills resolve
  references. If Pi does not resolve them that way, TS-3 stops and asks.
- **The resource and the pin.** Adding a resource to the bundle configuration touches the same file the release channels merge
  (`bundleConfig`). The test is that the channels' merged configurations still carry `mirror-host/` unchanged.
- **The chapter's facts must be true.** They are drawn from questions Q1, Q2, Q3 and Q5 of the acceptance set, which were read
  against their sources on 2026-12-08, and checked again against the sources when the chapter is written.
- **An extension in every turn.** The manual's extension is loaded in every Journey turn, so what it may do is the risk: it
  answers one event with one folder and registers nothing else, and a test says so. What the folder holds is TS-2's guard.
- **A manual the receipt does not vouch for.** `usage-limits.mjs` loads only as the pin receipt records it. The manual changes
  with every Change Request and is not part of the pin, so the extension is found by its place in the bundle, which only a
  build writes, and never under a home, a Journey or a Pi agent folder.

## Decisions to Confirm Before Implementation

1. **The chapter is "Installing and updating"**, `guide/install-and-update.md`. It answers Q1 (Windows), Q2 (Smart App Control),
   Q3 (Linux), Q5 (the app closing during an update). The three questions the story is validated with are **Q2, Q3 and Q5**,
   the ones where an agent without the repository is most useful. Proposed: yes.
2. **The shipped part is one folder, `nautilus-manual/`, which is also the skill's folder.** The resource holds `SKILL.md` and
   `extension.mjs` at its root and `guide/`, `reference/`, `troubleshooting/` beside them, so the skill's relative references
   work. In the source, both files live in `docs/manual/_skill/` and the staging copies them to the root of the resource, so
   GitHub readers do not meet odd files at the top of the manual. Proposed: yes.
3. **The resource is declared in the Tauri bundle configuration, beside `mirror-host/`**, not inside the pinned runtime.
   Proposed: yes.
4. **The skill reaches Pi through the app's own extension, not by `--skill`.** Approved as "prefer a route without the flag";
   the reading of Pi found it (Prepare), so the guard is not touched. Approved on 2026-12-19.
5. **The `Manual` line of a Change Request** is written in `refinement/collaboration-protocol.md` and in the rule of
   `AGENTS.md`, since there is no template file to change; creating a template file is not part of this story.
   Proposed: yes.
6. **The first page is written in English only.** The Portuguese is DS-007. Proposed: yes.

## Scope

- **TS-1** adds the manual's extension and loads it in a Journey turn, test first; the guard is unchanged.
- **TS-2** declares the resource in the stable bundle configuration, finds it beside a cargo run's executable, and guards what it
  holds (placement proposed in the story).
- **TS-3** writes the skill's text and its description.
- **TS-4** writes the rule, the `Manual` line and the `covers:` header.
- **US-2** writes the chapter, from its sources, and the manual's `index.md` that reaches it.
- **US-1** is the Navigator asking the three questions in a dev build.

Out of scope: the other chapters (DS-003 to DS-005), the translations (DS-007), the tests that watch the manual (DS-006),
the runner of the acceptance set (DS-002), any release, push or publication.
