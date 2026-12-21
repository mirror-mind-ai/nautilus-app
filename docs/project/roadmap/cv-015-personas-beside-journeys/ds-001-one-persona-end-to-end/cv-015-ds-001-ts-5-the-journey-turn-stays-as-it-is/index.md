[< Parent](../index.md)

# CV-015.DS-001.TS-5 - The Journey Turn Stays as It Is

**Status:** 🔵 In progress. The Journey regression is pinned on the branch
`cv-015-ds-001-one-persona-end-to-end` (`819dbaa1`, 2026-12-21); the registry audit and the close
wait for TS-4.
**Type:** Technical Story (Part 1)

---

## Technical Story

In order that adding a persona subject never weaken the Journey conversation that already works,
As the app's test suites,
I want a Journey turn pinned by tests before the persona code, and persona keys kept away from the
Journey registry's consumers,
So that the Navigator's main fear, destabilising the sync, is answered by evidence and not by hope.

## Outcome

- **The Journey regression.** A Journey turn's envelope, cwd, context call, provisioning, append and
  settlement are pinned by tests that run green before the persona code and stay green after it, Part 1
  and Part 2 alike.
- **The registry audit.** The consumers in `src/app/App.tsx` and around it that look a key up in the
  Journey registry (Journey views, preferences, activity, deletion, appearance, setup gates, view
  memory) are listed in the story's evidence, and each either asks TS-1's module or is shown by a test
  never to receive a persona key. No Journey preference is written under a persona key.

## Acceptance Behavior

```text
Given the Journey turn tests written before the persona code
When the app's suites run at the end of Part 1 and again at the end of Part 2
Then they pass unchanged

Given a persona conversation selected
When the app's views and preferences react to the selection
Then no Journey view, preference or activity record is read or written for the persona key
```

## Scope

- The tests, written first; the audit list, kept in the evidence.

## Out Of Scope

- The fail-closed fence, which needs the Core (TS-9).
- Rewriting the registry consumers beyond what the persona key requires.

## Validation

The suites in a clean environment with a throwaway `HOME`; afterwards, `front-door.log` and the
production home's `backups/` checked untouched.

## Evidence: The Journey Regression (2026-12-21)

Pinned before any persona code, on the branch (`819dbaa1`). What the suites already held is named,
and only the gaps were filled.

| Seam | Already pinned | Added |
| --- | --- | --- |
| Prompt envelope | its lines one by one (`piProcessStream.test.ts`), the synthesis line, files after the request | the whole envelope as exact text for a plain request |
| Visible request in the session | `project_dedicated_user_text_and_envelope` over the three known headers (`main.rs` tests) | nothing |
| Working folder | `journey_workspace.rs`: registered folder, neutral folder, a path inside the home refused, links refused | nothing |
| Mirror context | the surface event line (`mirror_context.rs`) | the request sent to `deliverMirrorContext`, through `context_request`, extracted from `prepare_turn` |
| Provisioning | only by the ignored real-host test, which called the host directly | the request `ensureConversation` receives; a Conversation bound to another Journey, to none, or with no id is refused; a Core refusal keeps its reason. Through `ensure_conversation_using`, extracted from `ensure_conversation`; the real-host test now goes through it |
| Append and settlement | the whole request (`cr163_mirror_append_bound_tests`), rejections, wrong shape, timeouts | a receipt naming another Journey, no Journey, or another Conversation is refused as invalid |

- **The fences bite.** Removing the Journey comparison in `ensure_conversation_using`, and separately
  in the receipt check of `run_explicit_mirror_append_using`, turned the new tests red; both files
  were restored.
- **Against the real Core.** The ignored test
  `real_host_feeds_the_catalog_and_the_registry_in_the_shapes_the_app_reads` ran green against the
  pinned `mirror-mind@0.45.0-next.1` (runtime materialized in the worktree): a Journey Conversation
  ensured through the production function, appended, replayed idempotently, refused on a conflicting
  replay, renamed and moved.
- **No behaviour changed.** The two extractions move code into testable functions; the full suites
  are green and every test that existed passes unchanged.

The registry audit (the second outcome) is written when TS-4 has put the persona key into the
seams, since what it must show is that no Journey consumer receives that key.
