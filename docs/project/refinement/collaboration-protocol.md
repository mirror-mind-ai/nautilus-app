[< Refinement Workbench](index.md)

# Collaborative Refinement Protocol

The canonical `docs/project/refinement/index.md` owns focus, ordering, status, Driver,
and Delivery. Linked RS/CR documents own narrative, plans, evidence, decisions, and
outcomes. Git owns diffs, history, conflicts, collaboration, and recovery.

## Authority Boundary

- Never inspect, compare, reconcile, or dual-write legacy SQLite Workbench state.
- Reading never selects or executes work.
- Focus, status, assignment, commit, push, merge, publication, and release require
  explicit Navigator authority. Release publication is one authorization scope: a
  single Navigator instruction covers the deterministic deploy route end to end,
  with exactly one confirmation after preparation (see
  `docs/update/alpha-channel-governance.md`, Publication Boundary); the route's
  internal push, tag, release, and endpoint steps are not separate decisions.
- IDs never encode people, journeys, databases, local paths, conversations, or runtime IDs.

## Contributor Route

1. Inspect the complete canonical index and relevant linked documents.
2. Capture a concrete problem and expected behavior under an explicit RS without changing focus.
3. Select explicitly; selection changes no status.
4. Record scope, files, acceptance, validation, exclusions, and boundaries before moving to `planned`.
5. Obtain explicit Driver and Delivery decisions before moving to `in_progress`.
6. Implement the approved plan and record checks as evidence; evidence alone is not validation.
7. Require explicit Navigator acceptance before `validated`.
8. Record proportionality and debt review before terminal closure.
9. Return a handoff with RS/CR, status, Driver, Delivery, changed files, checks, validation,
   limitations, unresolved decisions, and requested next action.

`parked`, `rejected`, and `promoted` require a reason. `parked` also requires a revisit
trigger; `promoted` requires a Delivery target. Terminal CRs stay as history. Ordinary
Git conflicts protect concurrent identity, focus, assignment, status, and narrative
edits; semantic conflicts stop for Navigator resolution and are never settled from SQLite.

## Stories and Change Requests

A story of a Delivery Story is built and recorded through its own page in the roadmap; it does not get a Change Request that repeats it. A Change Request is for a change that is not a planned story: a correction, an adjustment, or what left a closed capability (see "When a Capability Closes" in the roadmap index). A Refinement Story groups Change Requests by theme, not by Delivery Story.

## The Manual Line

Decided by the Navigator on 2026-12-19 (CV-019). The manual in `docs/manual/` is what a person and the agent inside
the app read about the app, so it changes with the app. A Change Request carries one line, beside its scope:

- **Manual:** the pages it changes, for example `guide/install-and-update.md`, or `none: <reason>` when it changes
  nothing a person sees or does (a refactoring, a test, a release script).

The pages change in the same commit as the behavior, never in a later one. The Navigator reads the line when
validating, and a CR whose effect a person can see does not close with `none` and no reason. A Pull Request on the
light route below says the same in its description, and the Driver checks it with the diff.

## Light Route: a Pull Request That Arrives Complete

Decided by the Navigator on 2026-12-16. A CR that only copies a Pull Request's description (problem,
change, tests, what was not checked) adds a second record of the same thing. A Pull Request whose
description already holds those, with its tests and a green CI, is integrated without a CR:

1. The Driver reads the diff, checks it against `main` and checks the CI, and reports what changes for
   the person who uses the app.
2. Validation in the dev app happens only where the effect can be seen on the Navigator's machine.
   An effect that exists only on another platform rests on the author's evidence and the CI.
3. With the Navigator's word, the Pull Request is merged on GitHub (a merge commit, so the author is
   credited), the merged `main` runs the suite in a clean environment, and the index records one line
   under "Pull requests integrated without a CR", naming the PR and the merge commit.
4. The release note of the version that carries it cites the PR.

A CR is still opened when the Pull Request leaves a decision open (a defect it names and does not
fix), when it is large or new enough to need the Navigator's choice before it enters, or when it
collides with a capability under way.

