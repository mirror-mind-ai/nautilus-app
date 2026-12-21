[< Parent](../index.md)

# CV-015.DS-001.TS-5 - The Journey Turn Stays as It Is

**Status:** ✅ Done as Part 1 of DS-001. Validated by the Navigator in the dev app on 2026-12-21 ("Parte 1 Validada"), with the six steps of the test guide done. The code lives on the branch
`cv-015-ds-001-one-persona-end-to-end`, which never reaches `main`; what it proved is carried by Part 2.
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

## Evidence: The Registry Audit (2026-12-21)

Read in `src/app/App.tsx` once US-1 let a persona key become the selected conversation. Every lookup
by key in the Journey registry was followed; these are the ones a persona key reaches, and what each
now does:

| Consumer | What a persona key would have done | Now |
|----------|------------------------------------|-----|
| `selectedJourneyItem` | fell back to the first Journey of the sidebar: its name, colour, language, folder and description | the persona's own name and nothing else, before any registry lookup |
| Reload Journey tree and the reload after an administration act (`reconcileReloadedJourneyState`) | replaced the selection with a Journey | the persona stays selected |
| `selectJourney` | wrote the key as the active Journey | a persona is not written; the app reopens on a Journey |
| `recordAdmittedJourneyActivity` | marked the key recent and worked | returns for a persona |
| projections (`loadJourneyProjections`) and the level briefing (`readJourneyBriefing`) | asked the Core about a Journey it does not hold | not read for a persona |
| Set up again, setup offer, altitudes, briefing, canvas, artifacts, memory | Journey surfaces | not shown: the place is the conversation only |

The rest reach no persona key or fall back safely: the start of the app restores only a registered
Journey (`sanitizeJourneyPreferenceState`), Activity and Journeys list registry entries only, the drag,
tree and administration paths take ids from Journey rows, and `classify_chat_local_reference` treats a
key with no registered root as having none. Guards for each change are in
`src/tests/cv015Ds001Us1PersonaPlace.test.tsx`.
