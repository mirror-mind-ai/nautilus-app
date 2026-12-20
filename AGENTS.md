# Mirror Desktop Repository Instructions

- Python appears only in `scripts/diagnostics` and in the contract probe under `contracts/`; run it with `python3 -I`. The project has no Python environment (no `pyproject.toml`, no `uv.lock`), so `uv run` does not apply.
- Follow TDD for behavior changes and keep architecture/roadmap documentation aligned.
- Keep the manual true: a change to what a person sees or does in the app changes its page in `docs/manual/` in the same commit, and its English source first; when it touches no page, the Change Request's **Manual** line says why (`docs/project/refinement/collaboration-protocol.md`, "The Manual Line"). A shipped page names the files its truth comes from in its `covers:` header.
- Keep the Portuguese in step: the manual's Portuguese is `docs/manual/pt-BR/`, with the English tree and file names, each page opening with `source: <hash>` of the English page it was written from. Whoever changes an English page (agent or person) changes its Portuguese pair by hand in the same turn, not by batch translation, and takes the hash again (`npm run manual:translations` lists the pairs that are behind). A pair left behind is listed and warns, and never fails a build or blocks a Change Request or a release. The Portuguese is not part of the bundle: the agent reads the English only.
- Use descriptive English Git commit messages that explain why the change exists.
- Commit the coherent changes made during each implementation or documentation turn before reporting completion.
- Do not commit secrets, local environment files, dependencies, build outputs, or runtime caches.
- Humans and coding agents must use [docs/development/environment-setup.md](docs/development/environment-setup.md) as the single canonical development setup guide. Do not reproduce its commands in agent instructions.
- Treat [docs/project/history/nautilus-harness-transfer.md](docs/project/history/nautilus-harness-transfer.md) as the lineage record for the transition from Nautilus Harness to Mirror Desktop.
- Treat the Navigator's exact request “promova para produção” as authorization to run the canonical local promotion procedure for that turn. It does not authorize Git push, remote release publication or deployment.
- `$HOME/mirror` is the Python-era Mirror checkout. Since the move to the TypeScript Core it no longer serves the Mirror home, and the app embeds its own Core. Mirror Desktop work may inspect it but must never edit, patch or commit to it, nor run its runtime against the Mirror home.
- Any required Mirror Core change is developed in the TypeScript Core checkout (`$HOME/Code/mirror-ts`), on a non-`stable` branch, passes the Core's own gates and reaches the app only through the Core's release and a new pin of the embedded Core (`vendor/mirror-host`). Mirror Desktop authorization never implies authority to change the Core: each Core change needs its own authorization.

## Working in parallel with `main`

Set by the Navigator on 2026-11-30, after capability work was committed on `main` beside a production fix and a release had to be cut around it.

- The shared checkout stays on `main` and takes only documentation records, staged by path (`git add <path>`, never `git add -A`), with one exception: the merge of a Change Request's branch at the moment the Navigator closes it (below).
- Closing a Change Request carries its merge (the Navigator, 2026-12-04). A CR of ongoing improvement lives on a branch `cr-NNN-name` in its own worktree and reaches `main` when the Navigator, having validated it, says to close it: the branch is merged with a merge commit (`git merge --no-ff`) whose English message says why the CR exists, and the CR is recorded `done` citing that commit. If the merge conflicts, or the suite fails on the merged result, the CR does not close and the Navigator is told. The merge implies no push, release or publication; each stays a separate word.
- Capability work (a CV, a Delivery Story) lives on a branch `cv-NNN-name` in its own worktree under `~/.cache/`, cut from `origin/main`. It merges `main` in at each release and reaches `main` by unit of coherence, only when the Navigator validates it.
- A production fix and every release come from a worktree cut from `origin/main` or from the production tag.
- One `tauri:dev` at a time. Whoever rebinds the dev app to another home keeps the previous binding beside it (`runtime-home.v2.json.<name>`) and restores it.
- Whenever the Navigator is to look at or validate something in the dev app, the turn gives the exact command that opens it from the worktree that holds the work, even when the agent has already started it (the Navigator, 2026-12-08: "sempre me passe o comando para abrir o dev").
- Fetch and list the refinement directory before numbering a CR.
