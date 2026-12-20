[< CV-019](../index.md)

# CV-019.DS-001 - One Chapter, End to End

**Status:** ✅ Done, 2026-12-20. Built on the branch `cv-019-the-nautilus-manual`, in the worktree `~/.cache/nautilus-cv019`,
cut from `origin/main` at `742052b3`; validated by the Navigator in a dev build (US-1) and merged into `main` by `495c5300`, closing on
the Navigator's word. Not pushed, released or published. Before the merge the chapter gained the sentence on turning Smart App Control
back on, from Microsoft's FAQ (`25e570b0`). Still to see: the chapter read on GitHub (US-2), now that it is pushed; the skill in a packaged build,
at the next release. See the [plan](plan.md) and the [test guide](test-guide.md).

## Outcome

One chapter, "Installing and updating", is written in `docs/manual/`, shipped inside the app as a resource,
offered to the agent by the `nautilus-manual` skill, and read by a person on GitHub. A dev build, in a Journey whose
folder is nowhere near the repository, answers three acceptance questions from that chapter and says where it read
the answer. The story proves the channel before the text: every later story widens a path that already works.

## Candidate Stories

| Code | Story | Type | Outcome | Status |
|------|-------|------|---------|--------|
| [CV-019.DS-001.US-1](cv-019-ds-001-us-1-the-agent-answers-from-the-manual/index.md) | The Agent Answers From the Manual | User Story | A person on Linux, Windows or after an update asks the agent a question of the chapter, with the repository out of reach, and gets the right answer and the page it came from | 🟡 Planned |
| [CV-019.DS-001.US-2](cv-019-ds-001-us-2-a-person-reads-the-chapter-on-github/index.md) | A Person Reads the Chapter on GitHub | User Story | From the README, a person reaches the chapter in two clicks, reads it alone and follows every link in it | ✅ Built on the branch (`25290d51`) |
| [CV-019.DS-001.TS-1](cv-019-ds-001-ts-1-the-channel-without-a-flag/index.md) | The Channel Without a Flag | Technical Story | The app's extension hands Pi the manual's folder through `resources_discover`; no turn carries `--skill`, and the guard stays as it is | ✅ Built on the branch (`593216ac`) |
| [CV-019.DS-001.TS-2](cv-019-ds-001-ts-2-the-manual-as-a-bundle-resource/index.md) | The Manual as a Bundle Resource | Technical Story | The shipped part of `docs/manual/`, with `SKILL.md` and `extension.mjs` at its root, is laid into every bundle, with no link leaving it and no symlink in it | ✅ Built on the branch (`8f85d5fb`) |
| [CV-019.DS-001.TS-3](cv-019-ds-001-ts-3-the-nautilus-manual-skill/index.md) | The `nautilus-manual` Skill | Technical Story | A `SKILL.md` whose description routes the question and whose body is an index the agent reads on demand | ✅ Built on the branch (`25290d51`) |
| [CV-019.DS-001.TS-4](cv-019-ds-001-ts-4-the-maintenance-rule/index.md) | The Maintenance Rule | Technical Story | `AGENTS.md`, the Change Request shape and the first page's `covers:` carry the rule that keeps the manual true | ✅ Built on the branch (`46673e02`) |

## Order

TS-1 and TS-2 are independent and can start together. TS-3 needs TS-2 (the skill lives in the resource) and TS-1 (the extension
that hands it to Pi). The chapter is written inside US-2 and needs no code. US-1 needs all of them. TS-4 needs
only the chapter.

## Done Condition

TS-1 to TS-4 are built, tested and in `main`; the chapter is in `docs/manual/` and in the bundle of a dev build; the
Navigator has asked the three questions of the test guide in that build and judged the answers.

## Needs From the Navigator

- The decisions of the [plan](plan.md#decisions-to-confirm-before-implementation).
- The word to merge the branch into `main` when a unit of coherence is validated. Nothing here pushes, releases or
  publishes.

## Opening the Dev App for US-1

From the worktree, with no other `tauri:dev` running. The dev app (`ai.mirrormind.nautilus.dev`) stays bound to the rehearsal home
`~/Mirror Homes/cv017-ds002`, as it has been since 2026-12-04, so no binding changes:

```bash
cd ~/.cache/nautilus-cv019 && npm run tauri:dev
```

The worktree has its own `node_modules` (`npm ci`) and its own materialized host runtime, both ignored by Git.
