# Mirror Desktop Repository Instructions

- Use `uv run` for project Python commands when applicable.
- Follow TDD for behavior changes and keep architecture/roadmap documentation aligned.
- Use descriptive English Git commit messages that explain why the change exists.
- Commit the coherent changes made during each implementation or documentation turn before reporting completion.
- Do not commit secrets, local environment files, dependencies, build outputs, or runtime caches.
- Humans and coding agents must use [docs/development/environment-setup.md](docs/development/environment-setup.md) as the single canonical development setup guide. Do not reproduce its commands in agent instructions.
- Treat [docs/project/history/nautilus-harness-transfer.md](docs/project/history/nautilus-harness-transfer.md) as the lineage record for the transition from Nautilus Harness to Mirror Desktop.
- Treat the Navigator's exact request “promova para produção” as authorization to run the canonical local promotion procedure for that turn. It does not authorize Git push, remote release publication or deployment.
- `$HOME/mirror` is a production runtime dependency, not a Mirror Desktop development workspace. Mirror Desktop work may inspect and execute that released checkout but must never edit, patch, test source changes in, or commit to it.
- Any required Mirror source change must be developed in the checkout associated with Journey `mirror-dev` at `$HOME/.mirror-journeys/mirror-mind/mirror-dev`, pass Mirror's own gates and reach `$HOME/mirror` only through the official Mirror release and runtime-update path. Mirror Desktop authorization never implies production Mirror repair authority.

## Working in parallel with `main`

Set by the Navigator on 2026-11-30, after capability work was committed on `main` beside a production fix and a release had to be cut around it.

- The shared checkout stays on `main` and takes only documentation records, staged by path (`git add <path>`, never `git add -A`).
- Capability work (a CV, a Delivery Story) lives on a branch `cv-NNN-name` in its own worktree under `~/.cache/`, cut from `origin/main`. It merges `main` in at each release and reaches `main` by unit of coherence, only when the Navigator validates it.
- A production fix and every release come from a worktree cut from `origin/main` or from the production tag.
- One `tauri:dev` at a time. Whoever rebinds the dev app to another home keeps the previous binding beside it (`runtime-home.v2.json.<name>`) and restores it.
- Fetch and list the refinement directory before numbering a CR.
