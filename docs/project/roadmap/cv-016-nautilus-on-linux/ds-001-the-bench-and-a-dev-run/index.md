[< CV-016](../index.md)

# CV-016.DS-001 - The Bench and a Dev Run

**Status:** ✅ Done

## Outcome

The prerequisites for building Nautilus on the Mint bench are written down and proven on a clean
clone, the source app is run there with `npm run tauri:dev`, and what it does is recorded: the
bench's facts, the first failures, and how the frontend fares on WebKitGTK. The story builds nothing
for Linux. It measures, so that the Navigator can choose the rest from what was seen.

## Candidate Stories

| Code | Story | Type | Outcome | Status |
|------|-------|------|---------|--------|
| [CV-016.DS-001.TS-1](cv-016-ds-001-ts-1-bench-facts-recorded/index.md) | Bench Facts Recorded | Technical Story | Distribution, session type, glibc, WebKitGTK and FUSE 2 are written down with the command that gave each | ✅ Done |
| [CV-016.DS-001.TS-2](cv-016-ds-001-ts-2-build-prerequisites-proven-on-a-clean-clone/index.md) | Build Prerequisites Proven on a Clean Clone | Technical Story | The Linux section of the setup guide is followed literally on a clone of the VM and needs no step it does not hold | ✅ Done |
| [CV-016.DS-001.TS-3](cv-016-ds-001-ts-3-the-source-app-starts-on-the-bench/index.md) | The Source App Starts on the Bench | Technical Story | `npm run tauri:dev` either opens a window or stops at a recorded first failure, each owned by a later story | ✅ Done |
| [CV-016.DS-001.TS-4](cv-016-ds-001-ts-4-the-frontend-meets-webkitgtk/index.md) | The Frontend Meets WebKitGTK | Technical Story | The suites and the engine checks that set the macOS floor run on the bench, and each failure is listed | ✅ Done |
| [CV-016.DS-001.US-1](cv-016-ds-001-us-1-see-the-app-open-on-the-bench/index.md) | See the App Open on the Bench | User Story | The Navigator sees the app in the Mint window and names what looks wrong | ✅ Done |
| [CV-016.DS-001.US-2](cv-016-ds-001-us-2-read-what-linux-costs/index.md) | Read What Linux Costs | User Story | One reading sets the findings beside the open decisions, so the Navigator can choose from a measurement | ✅ Done |

## Plan

The [plan](plan.md) was approved by the Navigator on 2026-11-29, with the decisions as they were taken.
The [test guide](test-guide.md) holds the commands and the pass and fail conditions.

## Order

TS-1 and TS-2 come first and do not depend on each other. TS-3 needs TS-2. TS-4 and US-1 need TS-3;
if TS-3 stops before a window opens, TS-4 runs only the suites and US-1 cannot be validated, and that
is the finding. US-2 closes the story.

## Needs From the Navigator

- Received on 2026-11-29: the output of the bench commands in TS-1, validated.
- Received on 2026-11-29: the clone `Linux 2` of the Mint VM, taken before any build tool was installed. It is the clean clone of TS-2 and stays untouched.
- Leave the ISO in Downloads for now; deleting it is the Navigator's own act.

## Done Condition

Every story above is done, and the reading of US-2 names each finding with the Delivery Story that owns
it (DS-002 to DS-007) and says which of the open decisions in CV-016 the bench answered and which it
did not. No change to the Nautilus source, workflow, release or site is part of this story.

## Closed

2026-12-05. The Navigator read the reading of US-2, selected CV-016 and chose DS-002 to begin (see US-2). The bench
found one gap behind every product-side failure, the missing name for `linux-x64`, and nothing changed in the
Nautilus source, a workflow, a release or the site.
