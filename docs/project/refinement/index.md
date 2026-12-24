[< Project roadmap](../roadmap/index.md)

# Refinement Workbench

This index is the canonical project record for Refinement Story and Change Request
backlog status for `mirror-desktop`. Linked documents preserve context and evidence; they do
not own status. If a linked document and this index disagree, this index wins.

The records below were materialized from the complete legacy Workbench inventory on
2026-09-09. From this point forward, this file and its linked documents are the sole
Refinement authority; SQLite must not be consulted or dual-written.

## Refinement Suspension (from 2026-10-27)

Decided by the Navigator on 2026-10-27. The reason: CR work had no closing criterion, because each
field check surfaced the next defect, while new users were meeting friction before they ever reached
the product. Attention moves to onboarding (a first-run assistant that installs what Mirror Desktop
needs and configures provider keys and OAuth with the user).

**The cut is after alpha.57.** Every in-progress CR at that point had already shipped and was only
awaiting field evidence, so nothing is left half-built.

**Rules while suspended**

1. **No CR starts.** A new defect is captured in a few lines and queued, not investigated.
2. **One exception: serious harm.** That means data loss or an application left unusable, at the
   scale of the eleven-minute freeze. Anything odd but workable waits.
3. **Field checks continue at no cost.** They are read when the Navigator asks. A failed check is
   captured, not worked, unless it falls under the exception.

**State at the cut**

- CR159 and CR163 stay `in_progress`. Their checks are passive and need only ordinary use.
- CR155 and CR161 are `parked`. Their verdicts need a durable record of which notice rendered, and
  that work is itself suspended.
- Captured and parked CRs are unchanged.

**Resumption:** ~~when the first onboarding slice ships~~ — **moved on 2026-10-27 by the Navigator to
after CV-010.DS-004 (Connect the Providers) ships**, so that the whole first-run assistant (find,
install, create, connect) is built before CR work returns. DS-001's own field check is unchanged and
still owed; it no longer ends the suspension.
**Moved again on 2026-10-28:** CR work resumes **when the Mirror Desktop 0.3 line is stable on its own
database and its own TypeScript Mirror installation** (CV-010 DS-005 phase 4). The DS-004 point lost its
referent when the plan was re-based on 0.3. DS-001's field check was retired, not passed.

## Current Focus

- **CR156 pulled (2026-11-13, Navigator):** it leaves the park to have its scope defined; the surface is now the Agent Field, an extension off by default since CV-012.DS-001. CV-008 closed the same day (all five Delivery Stories done); the Veronica installation item was dropped from the roadmap.
- **CR260 opened (2026-11-16, Navigator):** the Agentic Field moves gradually toward a file-manager experience: a compact single surface, a toolbar with back and forward plus the open actions and the place's name, a full-path footer, a draggable divider between the panels, and "Expand preview" folded into that divider. Iterating in dev like CR156.
- **CR260 done (2026-11-16, Navigator):** the Agentic Field is one compact surface with a toolbar (back, forward, reload for both panels, the Journey Briefing, the place's name, the open actions, Expand preview), a draggable divider that folds the tree away, remembered per person, and a path bar that opens what it names. Five iterations validated in dev. Published in v0.4.0-alpha.18.
- **CR156 done (2026-11-16, Navigator):** the Context map became the Agentic Field, a Journey Briefing entry over a plain file tree with a viewer for the briefing, a file or a folder (listing and Open folder). The admission and context-map machinery was deleted; the tab and the Settings extension are named Agentic Field. Published in v0.4.0-alpha.18.
- **CR157 outbox half done (2026-11-13, Navigator):** measured first: most of a large Journey's nine-second settlement was the Pi-backed outbox check re-reading the whole Pi session (217 MB) at every step. It now reads it once per settlement and reuses the verdict while the file is unchanged (`1a06c125`). Validated in dev and closed; published in v0.4.0-alpha.17. The projection half is left out and is recaptured only if the timings after the release still call for it.
- **RS022 closed (2026-11-17, Navigator):** all five of its CRs are terminal. CR094 was promoted to Core CR216 and corrected in `mirror-mind@0.44.1`; CR170 was dismissed; CR195 stays promoted to Core CR199, which is still captured in the Core and is tracked there. Core debts now go through the Core's own CRs and PRs.
- **RS027 closed (2026-11-13, Navigator):** each of its nine read against today's code and production since the cutover. CR159 (seen in the field on 2026-11-11) and CR163 are done; CR131, CR148, CR164, CR166, CR155 and CR161 are dismissed, each with its reason and how to recapture it; CR157 is kept and returns to RS016. `dismissed` joins the status vocabulary, which CR073 already used: it means the CR no longer applies, with the reason in its document.
- **Backlog reconciled against the evidence (2026-11-13, Navigator's request):** CR187, CR190 and CR196 were `captured` here while their documents and the RS026 queue already said done (alpha.13; CR196 absorbed by CR215); CR189 closes as done by the Core's CR203; CR195 is promoted to the Core as its CR199 (PR #55); CR230 to CR259 that were `validated`, `merged` or `published` read `done`, as the vocabulary has no status for a published CR. CR233, CR234 and CR245 were published without a field check and are `done` by the Navigator's word of 2026-11-13. The nine CRs of RS027 still need the Navigator's verdict.
- **RS029 opened (2026-12-05, Navigator):** Nautilus on Linux carries the small changes of CV-016.DS-002 (CR328 to CR334), one per story, built on the branch `cv-016-nautilus-on-linux` and tested on the Linux bench. CR328 to CR334 are done (2026-12-06); the next ones come with DS-003.
- **RS030 opened (2026-12-06, Navigator), now Nautilus on Linux Fixes and Improvements:** it was Nautilus on Linux: the Shell and carries the small changes of CV-016.DS-003 (CR335 to CR340), one per story, on the branch `cv-016-nautilus-on-linux`. CR335 to CR340 are done (DS-003 closed and merged into `main` by `7e54b171` on 2026-12-06); CR345 is captured.
- **RS030 and RS032 united (2026-12-18, Navigator):** one RS, "Nautilus on Linux Fixes and Improvements", keeps the number RS030 and carries CR335 to CR340, CR345 and CR352 to CR357 with their numbers and files; RS032's number is not reused. RS031 stays apart.
- **RS033 opened (2026-12-19, Navigator):** Voice Fixes and Improvements carries CR326 (moved from RS016), CR378 (Voice on Linux, which was CV-016.DS-006) and CR379 (transcribe by a service API); all three captured, nothing built. The directories and every branch were listed first; CR377 was the last taken.
- **CR421 captured in RS045 (2026-12-24, Navigator):** Reload and Order the Personas Tab, a Reload personas item in the Personas tab button's context menu and the two order buttons (Recent, A–Z) the Journeys tab has. Nothing built.
- **CR420 captured in RS034 (2026-12-24, Navigator):** Start Every New Mirror With the Mirror Guide, the persona the Navigator made by hand for their own Mirror, as the persona a new Mirror holds from its first start. Where it is seeded (the Core's template or an app step) is not decided. Nothing built.
- **RS045 opened (2026-12-24, Navigator):** Persona Fixes and Improvements, after alpha.45 shipped CV-015. CR418 states at the desk and in the manual the criterion for where a project lives (whose subject it is and where the result stays); CR419 gives a desk a way to run a project and brings back the Canvas a persona's place left out. Both captured, nothing built.
- **RS043 and RS044 opened, and CR411 to CR417 captured (2026-12-22, Navigator):** from a user's report: CR411 (a draft mark in RS041), CR412 (send Pi slash commands raw, RS039), CR413 (a suggested next step put in the composer, RS039), CR414 (links in the Markdown preview, RS043), CR415 (zoom, RS043), CR416 (an update that did not finish, RS044) and CR417 (usage transport warning, RS036). Nothing built.
- **RS042 opened (2026-12-21, Navigator):** Credit and Usage Indicators, with CR407 (say "out of credit" when it is), CR408 (what is left of the OpenRouter key, the cap per key being enough by the Navigator's decision), CR409 (the DeepSeek balance, with the options documented and the choice left to the build) and CR410 (warn before the credit runs out); all captured, nothing built. It comes after RS034 in the priority order.
- **RS034 retitled and three CRs captured (2026-12-21, Navigator):** RS034 is now New User Onboarding Improvements, with CR364, CR369 and CR370 kept and CR404 (change the Journey a new Mirror starts with), CR405 (improve how a Journey is set up) and CR406 (draw a first canvas in a Journey just created) captured, nothing built. The directory was renamed.
- **RS034 opened (2026-12-19, Navigator):** Mirror Home Fixes and Improvements carries CR364 (moved from RS016 and closed `done` on the Navigator's word, validated in production), CR369 and CR370 (moved from RS016, captured). The directories and every branch were listed first; CR379 was the last taken.
- **RS035 opened and RS016 closed (2026-12-19, Navigator):** Chat Experience Improvements carries CR361 and CR372, moved from RS016, both captured. RS016, the umbrella of ongoing improvements, is closed: its CRs keep their files and their numbers, and new work enters through a story of its own. A second CR360, on the app's own manual skill, captured 2026-12-08, shared its number with the MCP CR360 promoted to CV-020; on 2026-12-19 the Navigator ruled it capability work, not refinement: it was withdrawn from the workbench and its content is now a Technical Story of CV-019.DS-001.
- **RS036 narrowed to Pi and RS037 opened (2026-12-19, Navigator):** RS036 became Pi Fixes and Improvements (CR383 to CR387; CR381 dismissed, the Navigator saying it already works). RS037, Journey Fixes and Improvements, opened with CR382, moved from RS036.
- **RS038 opened (2026-12-19, Navigator):** Reading Past Conversations, with CR388 (earlier chapters one at a time) and CR389 (the generations a reset leaves behind), both captured from the Navigator's request and read against the code.
- **RS039 opened (2026-12-19, Navigator):** Composer Improvements, with CR391 (cancel with Escape) and CR392 (repeat earlier messages with the up arrow), both captured and read against the code.
- **RS040 closed (2026-12-20, Navigator):** Chambers, with all seven of its CRs done: CR393 (the Journey Chamber in Settings, off by default), CR394 (the Memory as a view), CR395 (the views in one row, More in the compact layout), CR396 (the canvas in HTML), CR397 (the canvas teaching message, safe to send again), CR401 (the Briefing as a view) and CR402 (the Memory overview). A second chamber, and the Maps as a visible group, wait for the person who needs them.
- **RS040 opened (2026-12-19, Navigator):** Chambers, with CR393 to CR397 (the extensions called chambers, Journey Memory as a view, the views named and grouped, the canvas in HTML, the canvas taught by an idempotent message), all captured and read against the code.
- **CR403 closed (2026-12-20, Navigator):** another conversation of the same Journey opens as an arrival, with its loading shown and at its end; the cause was two rules that took the Journey as the unit (merge `9d1b5b80`, code `051ec8d7`; not released).
- **CR401 closed (2026-12-20, Navigator):** the Journey Briefing is a view of its own, first among the Maps (merge `86a23433`).
- **CR402 closed (2026-12-19, Navigator):** the Journey Memory opens on an overview, with what is new since the last visit (merge `b10f9698`).
- **CR394 closed and CR402 captured (2026-12-19, Navigator):** the Journey Memory is a view beside the Field and the Canvas (merge `388075d7`); the overview it still needs, with "new since the last visit", is CR402.
- **RS040 model decided (2026-12-19, Navigator):** in an exploration the same day, a chamber became a capacity the app has grown, always of a Journey; the Journey is the field, not a chamber; the first chamber is Maps, with Briefing, Field, Canvas and Memory always in reach. CR395 was renamed Group the Journey's Views as Maps, and CR401 (the Briefing as a view of its own) was captured.
- **RS041 opened (2026-12-19, Navigator):** Attention and Unread, with CR398 to CR400 (an unread mark per conversation, the sum on a Journey, a mark by hand), captured with their pending decisions, which the Navigator will take when they are implemented.
- **Capabilities closed and the workbench reviewed against the roadmap (2026-12-19, Navigator):** CV-016, CV-017 and CV-020 are Done; what left them is CR380 (RS030) and CR381 to CR383 (RS036, opened for them). RS026, RS028, RS029 and RS031 closed with no open Change Request. A story of a Delivery Story no longer gets a Change Request that repeats it; see the protocol and "When a Capability Closes" in the roadmap index.
- **RS032 opened (2026-12-06, Navigator), merged into RS030 on 2026-12-18:** Nautilus on Linux: Updates and a Release Route carried the small changes of CV-016.DS-005 (CR352 to CR356), one per story, on the branch `cv-016-nautilus-on-linux`, and CR357, captured from the finding of US-2. CR352 to CR356 are done. The directories and every branch were listed before numbering; CR351 was the last taken.
- **RS031 opened (2026-12-06, Navigator):** Nautilus on Linux: the Bundle carries the small changes of CV-016.DS-004 (CR347 to CR351), one per story, on the branch `cv-016-nautilus-on-linux`. CR347 to CR351 are done (2026-12-06); DS-004 is closed. CR346 was taken by RS016 while it was being opened.
- **RS028 is next (2026-11-05, Navigator):** Journey Management moves ahead of RS027. CR199 to CR204 captured; delivery in groups A to D (see RS028); CR099 widened so that no tree operation is blocked by a running turn without a very strong reason.
- **Backlog reorganized (2026-11-03, Navigator):** CR187 is next, then CR190 (captured). CR159, CR163, CR166, CR164, CR155, CR161, CR148 and CR131 moved to RS027, where each needs a verdict (keep, close or merge) before any build. CR098 and CR099 moved to RS028 (Journey Management). CR156 and CR171 are parked, to be absorbed by a future demand. CR094 and CR189 stay in RS022 (Core debts). CR157 was re-read: half delivered by CR184; CR170 was re-read: not done, Core-only. Later the same day the Navigator moved CR157 to RS027 and CR170 to RS022, closed phase 5 with the window back, and closed CV-010 (roadmap).
- **RS026 (2026-11-01, Navigator):** the queue of work that waits for the 0.3 cutover. It owns CR167–CR171, captured from the phase 5 rehearsals, and orders the open CRs of RS016, RS021, RS022 and RS025 by reference. CR165 (done) and CR166 (captured) were missing from the table below and were added.
- Refinement Story: RS024
- Change Request: **CR139 is `done`** (2026-10-10), merged as RS024's second slice. The native `PiProcessRegistry` is keyed by `(journey_id, thread_id)`, admits a per-Journey share of three, and refuses by name with `DuplicateWorkspace` and `JourneyShareExceeded` while `CapacityReached` stays global. `RunTarget` did not change and **the renderer's production code has a zero diff**, so the slice is reviewable as one language's change. The durability characterisation, written first against unchanged code, **found a real defect before the key moved**: `admit_turn` pruned unfinished records under a comment asserting that native admission held the Journey's only lease, so with a full journal it reclaimed a sibling workspace's live record — now a `SameWorkspaceOnly` policy that refuses the arriving turn instead. Two of my own assumptions were refuted by measurement rather than argument: the `released_targets` bound was **not** broken by the share (three distinct Journeys forget identically, so the test was wrong, not the bound), and `hasBlockingPiInvocationOccupancy` still blocks app-wide — which the golden fixture now uses to separate the two causes CR136's Finding 1 had conflated. Gates: `cargo test` 283, renderer 252 files / 1,906 tests. **CR140 is `done`** (2026-10-10), RS024's third slice — and **the field refuted RS024 as sufficient**. With all three slices installed, a sibling send was admitted by the registry and by CR140's pre-check and then threw inside `piProcessEventDispatcher.register`: the dispatcher's route map is keyed by `journeyId`, including in `deliver`, and `register` runs before `start_pi_invocation`. So admission was never the binding constraint. CR140's own criterion that no refusal becomes less specific **failed** — the Navigator lost a sentence and got a raw transport error — so **the grain flip was reverted** and the constant restored as `PI_EVENT_TRANSPORT_GRAIN`, named against the dispatcher because blaming the registry would now be false. Everything else CR140 delivered stands, and the restored Journey refusal now names its occupant, so it is more specific than what it replaced. **Two new captures**: **CR141** keys the Pi event route by workspace and is RS024's missing fourth slice, carrying the field evidence pooled from CR138, CR139 and CR140; **CR142** covers a completed turn whose answer exists only in the turn journal while the surface reads *Working…*. **CR141 is `planned`** (2026-10-10): all five First Investigation items answered against source. The re-key is mechanical (`thread_id` is required on every event and leaves through one `emit()`), the Pi session file is per thread by measurement, and the survey item that exists because four investigations stopped at admission **found a second defect** — `App.tsx:1252` selects the native lease by Journey, hiding the selected workspace's blocking record and rehydration behind a sibling's, in a syntactic shape CR138's index-only guard could not see. Delivery is two-staged, with `same_journey_occupied` removed only after D1's durable claim exists. **Stage A is delivered on files**: the dispatcher's seven sites are keyed by workspace, closure memory is deduped per workspace so a sibling cannot evict it, both refusal sentences name `<journey>/<thread>`, and `App.tsx:1252` goes through a new `selectWorkspaceNativeLease` that declines to guess between siblings rather than returning the first. The grain is flipped **and kept**, which is the whole difference from CR140 — reverting is one line and the journey-grain sentence is still asserted. The five same-workspace dispatcher cases passed with **zero deleted lines**, the stopping condition the plan set. Gates: 253 files / 1,943 tests, `cargo test` 285 unchanged, **native diff 0**. Gates: renderer 253 files / 1,931 tests, `cargo test` 285. RS023 stays active for CR137 **CR141 is `done`, and RS024's Acceptance Horizon is REACHED.** The field produced the claim on 2026-10-10: six settled records between 23:09 and 23:12, D1A and D1B intersecting for 12.8 s on distinct threads in one Journey, and **all three workspaces intersecting for 5.5 s** — the share of three exercised in full. No recovery, no CR129 instance, no `terminal_durable` stall, and the transport sentence absent. That collects the field evidence owed by CR138, CR139 and CR140 as well. Stage B then retired `PI_EVENT_TRANSPORT_GRAIN` and `same_journey_occupied` **on evidence rather than on the argument that they ought to be unreachable**, which is the difference CR140 paid for; the constant's decision is kept as prose with its cost recorded. Eight suites re-aimed a third time, each retired case having its property re-asserted on the refusal that remains. Gates: 253 files / 1,944 tests, `cargo test` 285 unchanged, native diff 0. **CR143 is `captured`** from the Navigator's one field observation: with three turns able to run in one Journey, no surface says which conversation is working — a gap the Story created and did not close. **The Navigator admitted it to RS024 on 2026-10-10, to be delivered before the release, and it is `planned`.** The investigation answered all five items and found two things the report did not contain. A working conversation **below the visible cap** is exactly as invisible as a hidden one, by a different mechanism and with no gesture from the Navigator at all, so both closed controls must announce it — the same defect, named as the same defect. And the list **already says `Working…`**, on the New button, meaning the create action is busy; adding a second working signal at another grain would re-create inside the list the generic busy state RS024 set out to remove, so the per-entry mark is a glyph on CR102's measured topology rather than the word. Two live states only, `working` and `finishing`, on the line CR134's `locusApplies` already drew. **Delivered on files**, field verification owed. **A test caught the design before it shipped**: the plan said to read open leases, mirroring `deriveJourneyWorkLocus`, and the validator forbids `finalizing` with `terminalState: "open"` — so that filter makes `finishing` **unreachable** and the state would never have appeared. The derivation is instead total over the two lease shapes a valid inspection can carry, which is simpler than planned. The same dead branch exists in `deriveJourneyWorkLocus` itself, pre-existing and benign because `runtimePhase` normally supplies the phase; recorded, not folded in. The plan's "memoised per Journey" was also impossible — the call site is inside the Journey map where a hook cannot run — so it is called directly like its neighbour. Gates: 254 files / 1,963 tests, `cargo test` 285 unchanged, native diff 0. **CR144 is `done`** (2026-10-10) and it is the uncomfortable one: **CR143's own field run showed RS024's outcome was unreachable from the Navigator's hands**, after the Story had been recorded as reaching its horizon. `selectJourneyRuntime` fell back to the Journey whenever its exact key missed — including for a known thread that simply had not run yet, which is exactly the conversation a Navigator opens to start a second turn — so it was handed the live sibling's entry and Send never enabled, silently. **The earlier field run passed by an accident of ordering in the verification I wrote**: D0-CAL exists to measure timing and happened to run in the conversation D1B used, warming the exact key so the fallback never ran. The three concurrent turns were real and that evidence stands; the conclusion that the state was reachable did not follow. **No test caught it because CR140's bounding case used two threads that both have entries**, asserting the half that cannot misfire — all 1,963 tests passed unchanged when the fallback was narrowed. The fix is one condition: fall back only on an unresolved thread, which is the line CR141 already drew in `selectWorkspaceNativeLease` and this function was left behind. A source guard now pins the two selectors' agreement. RS024's horizon claim is corrected at its source, struck through rather than rewritten. Gates: 254 files / 1,968 tests, native diff 0. **The cold run PASSED on 2026-10-11 and RS024 is closed.** D1A and D1B intersect for 9.2 s on distinct threads with **no calibration turn in the session**, so the second conversation had no runtime entry when its Send enabled — the precondition proven by the *absence* of a record rather than by anyone's memory. Three settlement records for three turns: no recovery, no CR129 instance, no `terminal_durable` stall. **CR143 is `done`**, its marks attested and its durable premise measured; one optional check — the hidden conversation's closed toggle — is recorded as **uncollected** rather than read into a blanket *"funcionou tudo"*. **Four field attempts**: the first found CR141, the second produced real evidence and a false conclusion, the third found CR144 by failing, the fourth proved what the first three were each said to prove. **CR142 is `planned`** (2026-10-11), and the investigation changed what it is for. **Item 5 is refuted**: the CR121 debt about a synchronous subscriber's throw cannot strand a turn, because `case "done"` returns a constant and `queue.push` resolves a promise — neither can throw, so a `done` that reaches the handler always closes the queue. **Item 1 is unanswerable and the code says why**: the two remaining candidates, a `deliver` rejection into an in-memory quarantine and a dropped fire-and-forget `app.emit`, are both silent by construction. The finding that replaces them is stronger, and measured by probe: the journal record *is* eligible to be found as blocking, but `findBlockingTurnJournalRecord` returns nothing without an **active** native run — and a turn Pi has finished has none. Even if found, the notice needs `!isStreaming`, the retained-lease notice needs `!selectedRuntimeBusy`, and CR132's offer needs `ownerPhase === "finalizing"`. Four surfaces, one false belief. **And nothing re-evaluates any of them**: `reconcilePiInvocationOccupancy` has four callers and two are downstream of the `done` that was lost, so the renderer's view freezes and the system stops looking — exactly what the field measured. So the repair is not finding the lost event but giving the renderer a way to ask the journal, gated on a turn being believed streaming, which is the condition that keeps CR115's idle loop closed. One recommendation is recorded and not taken: this CR's own first Acceptance line requires naming a mechanism that cannot be named. **CR142 is delivered on files** (2026-10-11). The Navigator agreed to replace its first Acceptance line, which required naming a mechanism that cannot be named; the superseded text is kept struck through. New `strandedTurn.ts` gives the renderer the one trigger it lacked - a bounded journal read gated on a turn being believed streaming, which is the condition that keeps CR115's idle loop closed, reading one file and touching occupancy not at all. One correction found by building: the plan said no time bound, and a grace is needed after all, because the native side writes `terminal_durable` and *then* emits `done`, so both facts are briefly true at once. The ten seconds encodes a fact rather than CR132's judgement, derived from seven measured settlements of 1.6-3.0 s. The negative cases outnumber the positive in the tests, because telling a Navigator that a working turn is stranded would be worse than the defect; removing the streaming gate makes a test fail, so the guard holds a real property. A second finding: the test's own helper could not tell *absent* from *deliberately undefined*, so one case was asking the opposite question while the production code was fine. Gates: 255 files / 1,981 tests, `cargo test` 285 unchanged, native diff 0. The negative field check - a long turn raising nothing - is owed. **That check met a different defect and is still owed** (2026-10-11). A Pi process completed cleanly with 65,474 characters and exited; forty-five minutes later the journal still read `running` with no terminal evidence, no settlement record existed, and the native registry still held a live lease. **CR132's offer was suppressed by that lease** — the escape for *a finishing that will not end* disabled by exactly the failure it exists to rescue — and **CR142's notice correctly stayed silent, because its oracle is the journal and the journal was wrong too**. That is a limitation of work shipped the day before, found by its own validation and recorded as such. The registry's state was established not by inspection but by **CR143's mark reading `WORKING` beside a Journey reading `FINISHING`**: two surfaces disagreeing, which is the measurement. Captured as **CR145**. Two errors of mine are corrected at their source rather than quietly: I read the first 700 characters of a structured JSON field and reported that Pi produced no answer when it had produced all of it, and I asked the Navigator a question that could not discriminate, because a share of three means one held lease still leaves Send enabled. **CR145 is `done` and CR142 is `done`** (2026-10-11), and the planning was corrected twice by the code before any of it shipped. The renderer-only slice I recommended was refuted by the module's own comment — with a live lease, clearing the finalizing flag leaves Send blocked by occupancy, so the Navigator would get a different label and the same cage. Reading the source to plan then found that `release_pi_invocation_lease` and its whole renderer route **already existed**, which made the slice look free; that was refuted too, because `release_lease` returns `NotFinalizing` for an `open` lease and would have refused the incident's. So the slice became a measurement plus the smallest mutation that works: `ChildLiveness` reported per lease, measured by `try_wait` under `try_lock` so it can neither block the run loop nor steal its exit status, and `reap_exited_pi_child`, which measures and terminalizes **under one registry lock** so a lease cannot become live between the two, refuses a child that is still running, and then runs the house terminal pattern verbatim — explain, adopt the journal, `emit(Done)`. That `Done` is the event the renderer's `for await` was waiting for, so nothing is fabricated; and if that route is gone, the lease is `finalizing` and **CR132's offer becomes reachable at last**. The shape is the point: every refusal in the incident was correct given a false premise, so the repair corrects the premise and touches no refusal — CR132's guard line is pinned **verbatim** by test, and if it moves the slice has grown past its scope. One healthy 74-second turn then collected **both** owed negative checks, because both have the same falsifier. Neither notice appeared, the turn reached `settled` rev 5 with complete evidence, the ledger recorded it (**so CR129 did not recur**), and the new `try_wait` on every inspection **did not disturb the healthy path** — 20 settlement phases, zero failures, normal lease cleanup. Where attestation begins is stated rather than blurred: the disk cannot prove a notice did not render, and for a visual absence the Navigator's observation is the only instrument there is. CR145's **positive** half is **unprovocable** while the cause is unestablished, so it closes as tested-not-field-verified by the Navigator's explicit call. A third note of mine is corrected at its source: a settlement-timings record does **not** nest `runId` under `authority` — it has no `authority` key at all — which surfaced when my own inspection script printed `None`. And the three journal slots this defect had made immortal were reclaimed by hand under explicit authority, with the app closed, a hash-verified reversible backup, and the serialization style proven to round-trip byte-for-byte before anything was written; the Rust parser then read the edited file without rewriting it, which is a stronger result than the app merely starting. **That reclamation is not a repair**, and is recorded as the argument for CR145's priority: CR139's `Forbidden` pruning protects live work and makes dead work immortal.
- Note: this index orders open work intentionally, but the numeric Order column has collisions
  (Order 1 and 4 are held by terminal and open rows alike), so CR133–CR136 carry `—` like every CR
  added since CR126 and their priority is recorded here instead. Reconciling that column is an open
  Workbench decision, not a correction this entry made
- Note: CR107, CR108 and CR111 had documents and no index row at all, the same gap CR109 had. All
  three are `done` and were already listed in RS021's own index with Driver and Delivery, so their
  rows were added as a factual repair rather than a scope decision. `npm run roadmap:check` did not
  catch any of the four, because `scripts/roadmap_consistency.mjs` never reads CR documents
- Change Request: CR121 and CR123 are `done` and their field readings are recorded in
  `docs/update/alpha-36-production-reading-2026-10-05.md`: CR123 verified outright, with
  `livro-lideranca-soberana` writing its first receipt at `historicalMessageCount: 344`, the value
  predicted from the store before the release. CR121 is verified in structure — both new phases
  present, 0 ms each, which confirms deleting its timing slice was right — but its `failure`
  payload is still unexercised, because CR123 removed the failure it was going to describe
- Change Request: CR122 is `done`. Its owed production reading is recorded in
  `docs/update/alpha-35-production-reading-2026-10-05.md`: no conversation lost a message, the heal is
  exact wherever the new build has read, and the settlement-success claim still waits on one ordinary
  turn. Found by pursuing an open question in the settlement model
  (`docs/architecture/settlement-durable-state-model.md` §5a): the harness checkpoint records the
  loaded surface's length, which CR114 made scope-dependent, so bounded commits are refused as
  regressions, 17 production turns sit with a pending harness body, that body is CR121's throw, and
  12 of 20 Journeys read `conflicted` because reason codes never clear. Content is safe in Mirror.
  Recommended as the next pull, ahead of CR120 and in place of CR121's investigation
- Change Request: CR110 is `done`. Mirror refuses a create when any Journey row changed since the
  Desktop loaded its tree — the Navigator's own `mm-journey` path update is enough — and the only
  recovery was leaving the form to reload and retype. The form now reloads the tree itself, keeps a
  create whose parent still exists and whose id is still free, and asks for one more Confirm under a
  new request id; a real conflict names what changed. Nothing is retried on its own
- Change Request: CR100 is `done` on the 0.3 line (2026-10-31): Core CV24.DS8 `updateJourney`, wired
  into Edit Journey by CV-010.DS-005 slice 4b and checked by the Navigator; 0.2 keeps CR130's
  containment. Earlier record: CR100 was `parked` as a Mirror core debt, recorded in RS022's register. Its title
  is inaccurate and kept for traceability: Journey images are device-local and work. What fails is the
  Edit Journey dialog's Save changes, which submits `update_journey` — an operation no Mirror core
  accepts, so renaming a Journey from the Desktop has never worked. Revisit trigger recorded;
  containment is open
- Change Request: CR130 is `done` and **field-verified in production** (2026-10-08). Set, change and
  clear each wrote a receipt on `agentic-ai-for-delphi-consulting`; the digest chain is unbroken back to
  alpha.40 and the final digest reproduces over 79 rows. The path operations had never run before in
  this Mirror's history
- Change Request: CR132 is `done`. `Finishing` is displayed exactly when the run is not running and
  `cancelVisible` requires it to be running, so the label and a visible Cancel were mutually exclusive
  by construction while `sendBlocked` was true. Implementation found the root: CR116 made recovery able
  to repair a stopped settlement, but nothing clears the renderer's `isFinalizingTurn` except the
  settlement block's own `finally`, which never runs when its `await` never returns — so the durable
  state could be fully repaired while the composer stayed locked forever. The act ends the wait and
  records it, releases no lease and writes no competing turn record, and is withheld while native
  execution is active because occupancy admission and CR115/CR116's repair refusal share one predicate
- Change Request: CR127 is `done`. The root cause the plan had written off as unrecoverable was
  recovered by exercising the producer instead of chasing the lost artifact: a fresh Pi session has no
  entries, so the Rust writer emitted `null` for coordinates it did not have, and the parser correctly
  refused it. The writer now omits them, the parser names its predicate, an unreadable manifest no
  longer abandons a settled turn, and a cross-language golden-file test pins the two derivations
  together. One production manifest still carried the defect and it belongs to `o-sentido-do-ser`,
  which explains one of the five manifest-only Journeys and not the others
- Change Request: CR131 is `captured`. The Dev and production channels bind to different Mirror
  checkouts exposing different `journey mutate` contracts, and both report version `0.31.14`. A Dev
  validation of CR130 would have reported the defect as nonexistent, because in Dev the refused
  submission succeeds. Characterisation first: version is not a contract identifier
- Change Request: CR130 is `done`. The Edit Journey dialog submitted an operation Mirror's
  `journey mutate` contract never accepted, so Save changes could not succeed and had not since
  2026-09-02. The operation is gone from the type union, the project path now changes through the two
  operations core does accept, name and description are shown read-only with the reason, and a form
  that changed nothing writes nothing. Three guards re-aimed, none deleted
- Change Request: CR129 is `captured`. A settlement repaired by recovery writes no record at all:
  `recoverPostTerminalPersistence` never opens a collector, so the ledger keeps the failure and
  nothing after it. This has blocked a diagnosis twice in two days, in both directions —
  `mirror-mind` where the ledger said failed and the journal said completed, and `softwarezen`
  where a published claim had to be corrected to "not established" for want of a phase trace
- Change Request: CR127 is `planned`, on a cause established from the record CR121 already writes:
  `failure.phase = load_segments`, `failure.reason = "Conversation Segment authority is invalid."`
  The manifest is derived in Rust and validated in TypeScript by two independently written rule
  sets, and an unparseable manifest is fatal while an absent one is benign — §5b inverted. The
  capture's receipt-ordering mechanism and its determinism claim are both falsified and corrected
  at the source
- Change Request: CR128 is `done`. Recovery now pairs stale records against unclaimed *requests*
  rather than closed turns, interrupts a record only when a later request proves its run is over, and
  names a trailing open request instead of judging it. Replayed over the store: the two `softwarezen`
  records resolve, two others stay exactly where they were. Field verification owed. Originally:
  CR128 was `captured`. A machine restart mid-turn, then `continue`, left two journal
  records at `running` for a single Pi turn the agent actually closed — so `match_unclaimed_pi_turn`
  refuses with `mirror_append_pi_recovery_ambiguous` (stale 2, unclaimed 1) and the refusal is
  permanent. A 952-character answer closed at `12:36:07Z` is in the Pi session, absent from the
  conversation, never delivered to Mirror, and the Journey reports `Finishing` for work nobody is
  doing. This is the debt recorded when CR126 closed, under a cause nobody anticipated
- Change Request: CR127 is `captured`. Every newly created Journey's first settlement fails its
  inline path: `load_segments` requires `complete.json`, which only `publish_segments` can mint, and
  publication runs after the load. Witnessed on `alpha.38` in `mirror-mind`. The turn itself
  completed through recovery, which is what makes the deeper finding instrumental — recovery opens no
  collector, so a rescued settlement is indistinguishable from a failed one
- Change Request: CR126 is `done`. A run is one invocation and an invocation starts once, so the
  request is the **first** user entry after the baseline the native side already computes — no
  claim crosses the boundary and no text is interpreted. D3 came out simpler than planned: one
  re-derivation of the turn a recorded pair spans reproduces the old shape for an old pair and
  the new shape for a new one, so no fallback was needed. Verified at scale: **573 of 573**
  stored evidence pairs in production re-derive exactly, zero mismatches. The nine wrong records
  and seven Mirror messages are deliberately not repaired

- Change Request: CR097 is `done`. Slice 1 falsified the capture — steering evidence survives
  now, so the persistence half was resolved by the baseline — and slices 2–5 then found the
  capture's premise wrong: a corrected turn records the **correction** as its own
  `pi.userEntryId`, so the correction was wearing the request's harness identity and the request
  was the orphaned message. The first claim rule refused all 8 real corrections and would have
  shipped inert. Corrected, **8 of 8** are honoured: the correction leaves the transcript and the
  request takes its identity back. The upstream wrong record is recorded as debt
- Change Request: CR125 is `done`. Direction 1 taken: manual scroll anchoring, supplying what
  WKWebView does not implement. The reader's topmost visible message and its screen offset are
  recorded on scroll and restored in a layout effect before paint, so the previous turn
  collapsing into its summary no longer carries the reader's place with it. Planning established
  that the bottom-pinned reader is already stable — the scroller's clamp and the content shift
  cancel exactly — which is why scoping the fix to a reader who has scrolled away is the whole
  fix rather than half of one, and why direction 3 was recorded as unnecessary

- Change Request: CR124 is `done`. The publish-time immutability byte-compare is replaced by a
  deferral to the published file, which is the authority for a closed chapter; integrity is still
  enforced on read by hash against the receipt. Replayed across the store, **all fourteen**
  Journeys' compactions now succeed, and `mirror-desktop` heals `segment-30` on the way. The
  tempting smaller fix — narrowing the settlement bundle like the manual path already does — was
  rejected because it would have made CR120's healing permanently unreachable

- Change Request: CR120 is `done`. Its three slices shipped and are correct — emptiness is now
  judged before the prior-current exemption, an empty published file is healed rather than
  defended, and the shared-anchor shape is pinned end to end including the native wiring. Its
  closure **corrects its own prediction**: `segment-30`'s 22 messages are restored at the next
  compaction and that compaction still fails, on `segment-31`, for the reason CR124 now carries

- Change Request: CR097, pulled into focus on 2026-10-03 by explicit Navigator intent. It is
  `in_progress` under @alissonvale on `refinement/rs021-cr097-restored-correction-identity`. Pulling
  it executed the slice 1 instruction to record CR117's landing, and that record inverted one of
  this CR's premises: CR117's live signal carries no Pi entry id, so it cannot produce `applied`, and
  it introduced `delivered` into the domain while missing the two App guards at `App.tsx:3053` and
  `App.tsx:1741` that decide whether reconciliation runs. A correction that reaches `delivered` —
  CR117's own happy path — therefore never acquires `piUserEntryId`, which is the exact identity
  CR097 consumes. That defect belongs to CR117 and was repaired there after the Navigator reopened
  it, so this CR is no longer blocked. The captured order below is a ranking, not an instruction to
  execute.

Selecting a focus is an explicit project decision. Reading this file never selects or
executes work.

## Refinement Stories

| Order | ID | Story | Status |
|------:|----|-------|--------|
| 1 | [RS001](rs001-signed-updater-channel-validation/index.md) | Signed updater channel validation | closed |
| 2 | [RS002](rs002-mirror-desktop-release-notes-generation/index.md) | Mirror Desktop release notes generation | closed |
| 3 | [RS003](rs003-alpha-channel-governance/index.md) | Alpha channel governance | closed |
| 4 | [RS004](rs004-governed-alpha-release-candidate/index.md) | Governed alpha release candidate | closed |
| 5 | [RS005](rs005-private-alpha-endpoint-publication/index.md) | Private alpha endpoint publication | closed |
| 6 | [RS006](rs006-windows-manual-build-handoff/index.md) | Windows manual build handoff | closed |
| 7 | [RS007](rs007-repository-publication-and-windows-handoff/index.md) | Repository publication and Windows handoff | closed |
| 8 | [RS008](rs008-mirrormind-sh-landing-page/index.md) | mirrormind.sh landing page | closed |
| 9 | [RS009](rs009-alpha-mirror-desktop-usage-feedback/index.md) | Alpha Mirror Desktop Usage Feedback | closed |
| 10 | [RS010](rs010-bilingual-website-repository-extraction/index.md) | Bilingual website repository extraction | closed |
| 11 | [RS011](rs011-conversation-surface-semantic-composition/index.md) | Conversation surface semantic composition | closed |
| 12 | [RS012](rs012-post-release-conversation-action-corrections/index.md) | Post-release conversation action corrections | closed |
| 13 | [RS013](rs013-roadmap-baseline-reconciliation/index.md) | Roadmap baseline reconciliation | closed |
| 14 | [RS014](rs014-transient-composer-notices/index.md) | Transient Composer Notices | closed |
| 15 | [RS015](rs015-light-theme-interaction-contrast/index.md) | Light Theme Interaction Contrast | closed |
| 16 | [RS016](rs016-ongoing-product-improvements-and-adjustments/index.md) | Ongoing Product Improvements and Adjustments | closed |
| 17 | [RS017](rs017-reliable-agent-access/index.md) | Reliable Agent Access | closed |
| 18 | [RS018](rs018-terminal-aligned-conversation-continuity/index.md) | Terminal-Aligned Conversation Continuity | closed |
| 19 | [RS019](rs019-post-terminal-continuity/index.md) | Post-Terminal Continuity | closed |
| 20 | [RS020](rs020-convergent-turn-synchronization/index.md) | Convergent Turn Synchronization | closed |
| 21 | [RS021](rs021-ux-pre-beta-evolution/index.md) | UX Pre-Beta Evolution | closed |
| 22 | [RS022](rs022-mirror-core-debts/index.md) | Mirror Core Debts | closed |
| 23 | [RS023](rs023-conversations-as-first-class-workspaces/index.md) | Conversations as First-Class Workspaces | closed |
| 24 | [RS024](rs024-concurrent-work-inside-one-journey/index.md) | Concurrent Work Inside One Journey | closed |
| 25 | [RS025](rs025-legible-endings-for-a-turn-that-ends-badly/index.md) | Legible Endings for a Turn That Ends Badly | closed |
| 26 | [RS026](rs026-after-the-0-3-cutover/index.md) | After the 0.3 Cutover | closed |
| 27 | [RS027](rs027-re-examine-the-older-open-work/index.md) | Re-examine the Older Open Work | closed |
| 28 | [RS028](rs028-journey-management/index.md) | Journey Management | closed |
| 29 | [RS029](rs029-nautilus-on-linux/index.md) | Nautilus on Linux | closed |
| 30 | [RS030](rs030-nautilus-on-linux-fixes-and-improvements/index.md) | Nautilus on Linux Fixes and Improvements | active |
| 31 | [RS031](rs031-nautilus-on-linux-the-bundle/index.md) | Nautilus on Linux: the Bundle | closed |
| 32 | RS032 | Merged into [RS030](rs030-nautilus-on-linux-fixes-and-improvements/index.md) on 2026-12-18; the number is not reused | merged |
| 33 | [RS033](rs033-voice-fixes-and-improvements/index.md) | Voice Fixes and Improvements | active |
| 34 | [RS034](rs034-new-user-onboarding-improvements/index.md) | New User Onboarding Improvements | active |
| 35 | [RS035](rs035-chat-experience-improvements/index.md) | Chat Experience Improvements | active |
| 36 | [RS036](rs036-pi-fixes-and-improvements/index.md) | Pi Fixes and Improvements | active |
| 37 | [RS037](rs037-journey-fixes-and-improvements/index.md) | Journey Fixes and Improvements | active |
| 38 | [RS038](rs038-reading-past-conversations/index.md) | Reading Past Conversations | active |
| 39 | [RS039](rs039-composer-improvements/index.md) | Composer Improvements | active |
| 40 | [RS040](rs040-chambers/index.md) | Chambers | closed |
| 41 | [RS041](rs041-attention-and-unread/index.md) | Attention and Unread | active |
| 43 | [RS043](rs043-reading-and-writing-surfaces/index.md) | Reading and Writing Surfaces | active |
| 44 | [RS044](rs044-updates/index.md) | Updates | active |
| 45 | [RS045](rs045-persona-fixes-and-improvements/index.md) | Persona Fixes and Improvements | active |
| 42 | [RS042](rs042-credit-and-usage-indicators/index.md) | Credit and Usage Indicators | active |

## Change Requests

Open work is ordered intentionally. Terminal history follows open work.

| Order | ID | RS | Change | Status | Driver | Delivery |
|------:|----|----|--------|--------|--------|----------|
| — | [CR288](rs016-ongoing-product-improvements-and-adjustments/cr288-give-every-turn-its-own-context-re-read-budget.md) | RS016 | Give Every Turn Its Own Context Re-Read Budget | done | Navigator | `f9ab867b` |
| — | [CR290](rs016-ongoing-product-improvements-and-adjustments/cr290-show-the-activity-view-when-a-turn-is-sent.md) | RS016 | Show the Activity View When a Turn Is Sent | done | Navigator | `680322f9` |
| — | [CR289](rs016-ongoing-product-improvements-and-adjustments/cr289-keep-the-activity-list-where-the-person-clicked.md) | RS016 | Keep the Activity List Where the Person Clicked | done | Navigator | `fa0f1ed0` |
| — | [CR292](rs016-ongoing-product-improvements-and-adjustments/cr292-move-the-invocation-mode-to-the-advanced-tab.md) | RS016 | Move the Invocation Mode to the Advanced Tab | done | Navigator | `6523e450`, dev-validated |
| — | [CR293](rs016-ongoing-product-improvements-and-adjustments/cr293-keep-the-narrow-form-where-the-engine-has-no-container-queries.md) | RS016 | Keep the Narrow Form Where the Engine Has No Container Queries | done | Navigator | `d944009b`, dev-validated |
| — | [CR294](rs016-ongoing-product-improvements-and-adjustments/cr294-say-with-a-class-what-has-said.md) | RS016 | Say With a Class What :has() Said | done | Navigator | `d944009b`, dev-validated |
| — | [CR295](rs016-ongoing-product-improvements-and-adjustments/cr295-say-before-an-update-closes-the-app-that-it-will-come-back-by-itself.md) | RS016 | Say Before an Update Closes the App That It Will Come Back by Itself | done | Navigator | `76904479` |
| — | [CR296](rs016-ongoing-product-improvements-and-adjustments/cr296-read-the-label-of-a-settings-checkbox-in-the-light-themes.md) | RS016 | Read the Label of a Settings Checkbox in the Light Themes | done | @rodrigoimmaginario | `afce936d` |
| — | [CR297](rs016-ongoing-product-improvements-and-adjustments/cr297-open-a-link-inside-bold-or-italic-text.md) | RS016 | Open a Link Inside Bold or Italic Text | done | @rodrigoimmaginario | `f9ff7323` |
| 44 | [CR298](rs016-ongoing-product-improvements-and-adjustments/cr298-stop-the-apps-own-node-processes-before-an-update-installs.md) | RS016 | Stop the App's Own Node Processes Before an Update Installs | done | Navigator | PR #38, `985de12c`, in alpha.31; validated by the Navigator on the Windows virtual machine, 2026-11-30 |
| — | [CR299](rs016-ongoing-product-improvements-and-adjustments/cr299-run-the-shipped-x64-runtime-under-rosetta-on-an-apple-silicon-runner.md) | RS016 | Run the Shipped x64 Runtime Under Rosetta on an Apple Silicon Runner | done | Navigator | `main` |
| — | [CR300](rs016-ongoing-product-improvements-and-adjustments/cr300-build-a-private-apple-silicon-test-bundle-on-the-arm64-runner.md) | RS016 | Build a Private Apple Silicon Test Bundle on the arm64 Runner | done | Navigator | `2e46ee95`, field-validated |
| — | [CR301](rs016-ongoing-product-improvements-and-adjustments/cr301-reach-any-conversation-of-a-journey-from-the-activity-view.md) | RS016 | Reach Any Conversation of a Journey from the Activity View | done | Navigator | `37aa93fd`, dev-validated |
| — | [CR302](rs016-ongoing-product-improvements-and-adjustments/cr302-let-every-journey-have-a-custom-image.md) | RS016 | Let Every Journey Have a Custom Image | done | Navigator | `4fe6323c`, validated |
| — | [CR303](rs016-ongoing-product-improvements-and-adjustments/cr303-show-the-activity-view-when-a-manual-compaction-starts.md) | RS016 | Show the Activity View When a Manual Compaction Starts | done | Navigator | `12ce59e8`, validated |
| — | [CR304](rs016-ongoing-product-improvements-and-adjustments/cr304-attach-an-image-pasted-into-the-composer.md) | RS016 | Attach an Image Pasted into the Composer | done | @rodrigoimmaginario | `4fdcd7c0`, validated |
| — | [CR305](rs016-ongoing-product-improvements-and-adjustments/cr305-attach-a-file-copied-in-explorer-by-its-own-path.md) | RS016 | Attach a File Copied in Explorer by Its Own Path | done | @rodrigoimmaginario | `724c2a88`, validated |
| — | [CR306](rs016-ongoing-product-improvements-and-adjustments/cr306-drop-the-context-reading-a-compaction-overtook.md) | RS016 | Drop the Context Reading a Compaction Overtook | done | @rodrigoimmaginario | `e0e01c75`, validated |
| — | [CR307](rs016-ongoing-product-improvements-and-adjustments/cr307-open-a-journey-whose-pi-session-outgrew-the-inspection-bound.md) | RS016 | Open a Journey Whose Pi Session Outgrew the Inspection Bound | done | Navigator | `511a981c`, in alpha.30, validated in production |
| — | [CR308](rs016-ongoing-product-improvements-and-adjustments/cr308-compact-one-conversation-while-others-work.md) | RS016 | Compact One Conversation While Others Work | done | Navigator | `15735d2a`, in alpha.30, validated |
| — | [CR309](rs016-ongoing-product-improvements-and-adjustments/cr309-refresh-the-chapter-index-of-a-session-past-the-byte-bound.md) | RS016 | Refresh the Chapter Index of a Session Past the Byte Bound | done | Navigator | `a512f45b`, in alpha.31; validated by the Navigator in production, 2026-11-30 |
| — | [CR310](rs016-ongoing-product-improvements-and-adjustments/cr310-open-a-chat-link-written-from-the-journey-folder-with-dot-slash.md) | RS016 | Open a Chat Link Written from the Journey Folder with "./" | done | @rodrigoimmaginario | PR #39, `3b2be78e`, in alpha.31; validated by the Navigator, 2026-11-30 |
| — | [CR311](rs016-ongoing-product-improvements-and-adjustments/cr311-show-the-notice-of-a-manual-compaction-in-the-journeys-own-conversation.md) | RS016 | Show the Notice of a Manual Compaction in the Journey's Own Conversation | done | Navigator | `bbc1a09a`, in alpha.32; validated by the Navigator in production, 2026-11-30 |
| — | [CR312](rs016-ongoing-product-improvements-and-adjustments/cr312-take-the-code-fence-out-with-the-ariad-block-it-held.md) | RS016 | Take the Code Fence Out With the Ariad Block It Held | done | Navigator | `a8c68d99`, in alpha.32; closed by the Navigator on 2026-11-30 after seeing the screen (the live-turn raw block it showed is CR314) |
| — | [CR313](rs016-ongoing-product-improvements-and-adjustments/cr313-admit-one-enter-per-send-until-its-run-is-reserved.md) | RS016 | Admit One Enter per Send Until Its Run Is Reserved | done | Navigator | `08ab712e`, in alpha.32; validated by the Navigator in production, 2026-11-30 |
| — | [CR314](rs016-ongoing-product-improvements-and-adjustments/cr314-take-ariad-blocks-out-of-the-live-comments-of-a-run.md) | RS016 | Take Ariad Blocks Out of the Live Comments of a Run | done | Navigator | validated in production on the Navigator's word on 2026-12-02 and released in 0.4.0-alpha.34; merged into `main` on 2026-12-01 (`46c2d0fc`) |
| — | [CR315](rs016-ongoing-product-improvements-and-adjustments/cr315-take-a-mode-banner-out-with-the-code-fence-it-came-in.md) | RS016 | Take a Mode Banner Out With the Code Fence It Came In | done | Navigator | validated in production on the Navigator's word on 2026-12-02 and released in 0.4.0-alpha.34; merged into `main` on 2026-12-01 (`46c2d0fc`) |
| — | [CR316](rs016-ongoing-product-improvements-and-adjustments/cr316-declare-the-mit-license.md) | RS016 | Declare the MIT License | done | Navigator | `7bdb3662`, with the download page and the privacy policy the Foundation asks for (`9a77a9f0`, `5218de69`); the Navigator submitted the application on 2026-12-01 |
| — | [CR318](rs016-ongoing-product-improvements-and-adjustments/cr318-install-a-windows-update-silently-and-say-when-its-node-was-left-behind.md) | RS016 | Install a Windows Update Silently, and Say When Its Node Was Left Behind | done | @rodrigoimmaginario | validated in production on the Navigator's word on 2026-12-02 and released in 0.4.0-alpha.34; PR #41, `cd8070fc` by the author and `5364f188` by the review |
| — | [CR319](rs016-ongoing-product-improvements-and-adjustments/cr319-say-what-the-app-kept-of-a-thought-it-cut.md) | RS016 | Say What the App Kept of a Thought It Cut | done | Navigator | merged into `main` (`e1e2235b`); validated by the Navigator in the dev app on 2026-12-04 |
| — | [CR320](rs016-ongoing-product-improvements-and-adjustments/cr320-remember-where-the-person-was-in-each-journey.md) | RS016 | Remember Where the Person Was in Each Journey | done | Navigator | merged into `main` (`09e2dd8b`); validated by the Navigator in the dev app on 2026-12-04 |
| — | [CR321](rs016-ongoing-product-improvements-and-adjustments/cr321-open-and-attach-from-the-field-tree-and-open-a-files-folder.md) | RS016 | Open and Attach From the Field Tree, and Open a File's Folder | done | Navigator | merged into `main` (`30c68928`); validated by the Navigator in the dev app on 2026-12-04 |
| — | [CR322](rs016-ongoing-product-improvements-and-adjustments/cr322-show-images-and-any-text-file-in-the-field-viewer.md) | RS016 | Show Images and Any Text File in the Field Viewer | done | Navigator | merged into `main` (`7afeccb3`), with the build fix for CR321; validated by the Navigator in the dev app on 2026-12-04 |
| — | [CR323](rs016-ongoing-product-improvements-and-adjustments/cr323-copy-the-full-path-from-the-field-tree-menu.md) | RS016 | Copy the Full Path From the Field Tree Menu | done | Navigator | merged into `main` (`7113f6ba`); validated by the Navigator in the dev app on 2026-12-04 |
| — | [CR324](rs016-ongoing-product-improvements-and-adjustments/cr324-give-the-anthropic-install-test-room-to-run-a-fresh-binary.md) | RS016 | Give the Anthropic Install Test Room to Run a Fresh Binary | done | Navigator | merged into `main` (`db076e0d`); closed on the Navigator's word on 2026-12-04 |
| — | [CR317](rs016-ongoing-product-improvements-and-adjustments/cr317-warn-of-the-smart-app-control-block-before-downloading.md) | RS016 | Warn of the Smart App Control Block Before Downloading | done | @rodrigoimmaginario | validated in production on the Navigator's word on 2026-12-02 and released in 0.4.0-alpha.34; PR #44, `ec94313d` by the author and `0bc8593b` by the review; measured on a Windows 11 VM in Avaliação before the release |
| — | [CR325](rs016-ongoing-product-improvements-and-adjustments/cr325-keep-the-arm64-bundle-building-in-ci.md) | RS016 | Keep the arm64 Bundle Building in CI | done | Navigator | merged into `main` as `1bfcac56` (code `88165e66`); closed 2026-12-19 |
| — | [CR326](rs033-voice-fixes-and-improvements/cr326-add-the-voice-component-to-the-arm64-build.md) | RS033 | Add the Voice Component to the arm64 Build | captured | Navigator | none yet |
| — | [CR378](rs033-voice-fixes-and-improvements/cr378-voice-on-linux.md) | RS033 | Voice on Linux | captured | Navigator | none yet; was CV-016.DS-006 |
| — | [CR380](rs030-nautilus-on-linux-fixes-and-improvements/cr380-say-what-linux-is.md) | RS030 | Say What Linux Is | captured | Navigator | none yet; was CV-016.DS-007 |
| — | [CR381](rs036-pi-fixes-and-improvements/cr381-a-journey-icon-from-an-svg.md) | RS036 | A Journey Icon From an SVG | dismissed | Navigator | none yet; was CV-017.DS-007 |
| — | [CR382](rs037-journey-fixes-and-improvements/cr382-see-a-journeys-folder-drift-and-decide.md) | RS037 | See a Journey's Folder Drift and Decide | captured | Navigator | none yet; was CV-017.DS-006.TS-2 and US-2 |
| — | [CR383](rs036-pi-fixes-and-improvements/cr383-say-what-the-turn-loads-from-the-persons-pi.md) | RS036 | Say What the Turn Loads From the Person's Pi | captured | Navigator | none yet; was CV-020.DS-004 |
| — | [CR384](rs036-pi-fixes-and-improvements/cr384-let-a-new-claude-model-appear-without-a-release.md) | RS036 | Let a New Claude Model Appear Without a Release | captured | Navigator | none yet |
| — | [CR385](rs036-pi-fixes-and-improvements/cr385-refresh-the-models-from-settings.md) | RS036 | Refresh the Models From Settings | captured | Navigator | none yet |
| — | [CR386](rs036-pi-fixes-and-improvements/cr386-reinstall-pi-by-itself-when-the-app-moves-its-pin.md) | RS036 | Reinstall Pi by Itself When the App Moves Its Pin | captured | Navigator | none yet |
| — | [CR387](rs036-pi-fixes-and-improvements/cr387-carry-pi-inside-the-installer.md) | RS036 | Carry Pi Inside the Installer | captured | Navigator | none yet; was CV-011 |
| — | [CR388](rs038-reading-past-conversations/cr388-load-earlier-chapters-one-at-a-time.md) | RS038 | Load Earlier Chapters One at a Time | captured | Navigator | none yet |
| — | [CR389](rs038-reading-past-conversations/cr389-read-the-generations-left-behind-by-a-reset.md) | RS038 | Read the Generations Left Behind by a Reset | captured | Navigator | none yet |
| — | [CR390](rs035-chat-experience-improvements/cr390-show-the-date-of-a-turn.md) | RS035 | Show the Date of a Turn | captured | Navigator | none yet |
| — | [CR391](rs039-composer-improvements/cr391-cancel-the-turn-with-escape.md) | RS039 | Cancel the Turn With Escape | captured | Navigator | none yet |
| — | [CR392](rs039-composer-improvements/cr392-repeat-earlier-messages-with-the-up-arrow.md) | RS039 | Repeat Earlier Messages With the Up Arrow | captured | Navigator | none yet |
| — | [CR393](rs040-chambers/cr393-call-the-extensions-chambers-in-settings.md) | RS040 | Call the Extensions Chambers in Settings | done | Navigator | merge `fdbd0779` |
| — | [CR394](rs040-chambers/cr394-journey-memory-as-a-view-beside-field-and-canvas.md) | RS040 | Journey Memory as a View Beside Field and Canvas | done | Navigator | merge `388075d7` (code `f151e187`) |
| — | [CR395](rs040-chambers/cr395-group-the-journeys-views-as-maps.md) | RS040 | Group the Journey's Views as Maps | done | Navigator | merge `1bbba8ee` |
| — | [CR396](rs040-chambers/cr396-write-and-render-the-canvas-in-html.md) | RS040 | Write and Render the Canvas in HTML | done | Navigator | merge `a7bc8fc6` |
| — | [CR397](rs040-chambers/cr397-teach-the-canvas-to-the-agent-by-an-idempotent-message.md) | RS040 | Teach the Canvas to the Agent by an Idempotent Message | done | Navigator | merge `e916ad7a` |
| — | [CR398](rs041-attention-and-unread/cr398-keep-an-unread-mark-on-each-conversation.md) | RS041 | Keep an Unread Mark on Each Conversation | captured | Navigator | none yet; decisions pending |
| — | [CR399](rs041-attention-and-unread/cr399-show-how-many-conversations-of-a-journey-are-unread.md) | RS041 | Show How Many Conversations of a Journey Are Unread | captured | Navigator | none yet; decisions pending |
| — | [CR400](rs041-attention-and-unread/cr400-mark-a-conversation-as-unread-by-hand.md) | RS041 | Mark a Conversation as Unread by Hand | captured | Navigator | none yet; decisions pending |
| — | [CR401](rs040-chambers/cr401-give-the-briefing-a-view-of-its-own-first-among-the-maps.md) | RS040 | Give the Briefing a View of Its Own, First Among the Maps | done | Navigator | merge `86a23433` (code `f672186e`) |
| — | [CR402](rs040-chambers/cr402-give-the-journey-memory-an-overview-before-its-list.md) | RS040 | Give the Journey Memory an Overview Before Its List | done | Navigator | merge `b10f9698` (code `787731bd`) |
| — | [CR403](rs035-chat-experience-improvements/cr403-open-another-conversation-of-the-same-journey-as-an-arrival.md) | RS035 | Open Another Conversation of the Same Journey as an Arrival | done | Navigator | merge `9d1b5b80` (code `051ec8d7`) |
| — | [CR404](rs034-new-user-onboarding-improvements/cr404-change-the-journey-a-new-mirror-starts-with.md) | RS034 | Change the Journey a New Mirror Starts With | captured | Navigator | none yet |
| — | [CR405](rs034-new-user-onboarding-improvements/cr405-improve-how-a-journey-is-set-up.md) | RS034 | Improve How a Journey Is Set Up | captured | Navigator | none yet |
| — | [CR406](rs034-new-user-onboarding-improvements/cr406-draw-a-first-canvas-in-a-journey-just-created.md) | RS034 | Draw a First Canvas in a Journey Just Created | captured | Navigator | none yet |
| — | [CR407](rs042-credit-and-usage-indicators/cr407-say-out-of-credit-when-it-is-out-of-credit.md) | RS042 | Say "Out of Credit" When It Is Out of Credit | captured | Navigator | none yet |
| — | [CR408](rs042-credit-and-usage-indicators/cr408-show-what-is-left-of-the-openrouter-key.md) | RS042 | Show What Is Left of the OpenRouter Key | captured | Navigator | none yet |
| — | [CR409](rs042-credit-and-usage-indicators/cr409-show-the-deepseek-balance.md) | RS042 | Show the DeepSeek Balance | captured | Navigator | none yet |
| — | [CR410](rs042-credit-and-usage-indicators/cr410-warn-before-the-credit-runs-out.md) | RS042 | Warn Before the Credit Runs Out | captured | Navigator | none yet |
| — | [CR411](rs041-attention-and-unread/cr411-mark-a-draft-in-the-tree.md) | RS041 | Mark a Draft in the Tree | captured | Navigator | none yet |
| — | [CR412](rs039-composer-improvements/cr412-send-pi-slash-commands-raw.md) | RS039 | Send Pi Slash Commands Without the Journey Header | captured | Navigator | none yet |
| — | [CR413](rs039-composer-improvements/cr413-use-a-clickable-suggestion-in-the-composer.md) | RS039 | Put the Suggested Next Step in the Composer | captured | Navigator | none yet |
| — | [CR414](rs043-reading-and-writing-surfaces/cr414-open-links-in-a-markdown-preview.md) | RS043 | Open Links in a Markdown Preview | captured | Navigator | none yet |
| — | [CR415](rs043-reading-and-writing-surfaces/cr415-zoom-the-interface-and-remember-it.md) | RS043 | Let the Person Zoom the Interface and Remember It | captured | Navigator | none yet |
| — | [CR416](rs044-updates/cr416-say-when-an-update-did-not-finish.md) | RS044 | Say When an Update Did Not Finish | captured | Navigator | none yet |
| — | [CR417](rs036-pi-fixes-and-improvements/cr417-warn-when-the-pi-transport-hides-usage.md) | RS036 | Warn When the Pi Transport Hides Usage | captured | Navigator | none yet |
| — | [CR418](rs045-persona-fixes-and-improvements/cr418-tell-the-desk-from-a-journey-by-whose-subject-it-is.md) | RS045 | Tell the Desk From a Journey by Whose Subject It Is | captured | Navigator | none yet |
| — | [CR419](rs045-persona-fixes-and-improvements/cr419-run-a-project-at-a-desk-and-draw-its-canvas.md) | RS045 | Run a Project at a Desk and Draw Its Canvas | captured | Navigator | none yet |
| — | [CR420](rs034-new-user-onboarding-improvements/cr420-start-every-new-mirror-with-the-mirror-guide.md) | RS034 | Start Every New Mirror With the Mirror Guide | captured | Navigator | none yet |
| — | [CR421](rs045-persona-fixes-and-improvements/cr421-reload-and-order-the-personas-tab.md) | RS045 | Reload and Order the Personas Tab | captured | Navigator | none yet |
| — | [CR379](rs033-voice-fixes-and-improvements/cr379-transcribe-by-a-service-api-gemini-or-openai-whisper.md) | RS033 | Transcribe by a Service API, Gemini or OpenAI Whisper | captured | Navigator | none yet; a decision is open |
| — | [CR327](rs016-ongoing-product-improvements-and-adjustments/cr327-open-a-file-by-double-clicking-it-in-the-tree.md) | RS016 | Open a File by Double-Clicking It in the Tree | done | Navigator | merged into `main` as `89557f97`; validated by the Navigator in the dev app |
| — | [CR341](rs016-ongoing-product-improvements-and-adjustments/cr341-keep-the-end-and-the-motion-of-a-turn-on-the-conversations-line-in-activity.md) | RS016 | Keep the End and the Motion of a Turn on the Conversation's Line in Activity | done | Navigator | merged into `main` as `795cffcf`; validated by the Navigator in the dev app |
| — | [CR342](rs016-ongoing-product-improvements-and-adjustments/cr342-make-the-conversation-title-the-headline-of-the-active-journey.md) | RS016 | Make the Conversation's Title the Headline of the Active Journey | done | Navigator | merged into `main` as `795cffcf`; validated by the Navigator in the dev app |
| — | [CR343](rs016-ongoing-product-improvements-and-adjustments/cr343-write-the-canvas-prompts-in-the-journeys-language.md) | RS016 | Write the Canvas Prompts in the Journey's Language | done | Navigator | merged into `main` as `defe42fa`; validated by the Navigator in the dev app |
| — | [CR344](rs016-ongoing-product-improvements-and-adjustments/cr344-make-a-bare-path-with-a-space-in-it-a-link.md) | RS016 | Make a Bare Path with a Space in It a Link | done | Navigator | validated by the Navigator in the dev app; merged as `19668857`; not yet released |
| — | [CR346](rs016-ongoing-product-improvements-and-adjustments/cr346-write-the-starting-messages-in-the-journeys-language.md) | RS016 | Write the Starting Messages in the Journey's Language | done | Navigator | merged into `main` as `defe42fa`; validated by the Navigator in the dev app |
| — | [CR358](rs016-ongoing-product-improvements-and-adjustments/cr358-rethink-the-expand-preview-and-show-workspace-tree-buttons.md) | RS016 | Rethink the Expand Preview and Show Workspace Tree Buttons | done | Navigator | merged into `main` as `89557f97`; validated by the Navigator in the dev app |
| — | [CR361](rs035-chat-experience-improvements/cr361-show-why-a-tool-failed-in-the-chat.md) | RS035 | Show Why a Tool Failed in the Chat | captured | Navigator | read against the code; the treatment is the Navigator's choice |
| — | [CR362](rs016-ongoing-product-improvements-and-adjustments/cr362-context-menus-in-the-activity-view.md) | RS016 | Context Menus in the Activity View | done | Navigator | read against the code; the conversation line has no menu, the Journey row reads as served; the list of items is a proposal |
| — | [CR363](rs016-ongoing-product-improvements-and-adjustments/cr363-delete-a-conversation.md) | RS016 | Delete a Conversation | done | Navigator | released in alpha.40 with Core 0.45.0-next.1; validated in production, closed 2026-12-19 |
| — | [CR364](rs034-new-user-onboarding-improvements/cr364-adopt-a-mirror-home-that-lives-in-wsl.md) | RS034 | Adopt a Mirror Home That Lives in WSL | done | Navigator | released in alpha.40 (`335e1b94`, merged as `e7664693`); A and B built test first; validated in production, closed 2026-12-19 |
| — | [CR365](rs016-ongoing-product-improvements-and-adjustments/cr365-let-activity-replace-recent-and-open-a-journeys-conversations.md) | RS016 | Let Activity Replace Recent, and Open a Journey's Conversations There | done | Navigator | validated by the Navigator in the dev app; merged as `84bb72ee` |
| — | [CR366](rs016-ongoing-product-improvements-and-adjustments/cr366-pin-journeys-to-the-top-of-activity.md) | RS016 | Pin Journeys to the Top of Activity | done | Navigator | validated by the Navigator in the dev app; merged as `84bb72ee` |
| — | [CR367](rs016-ongoing-product-improvements-and-adjustments/cr367-name-the-tree-journeys-and-give-personas-their-own-tab.md) | RS016 | Name the Tree "Journeys", Search the Sidebar, and Give Personas Their Own Tab | done | Navigator | validated by the Navigator in the dev app; merged as `84bb72ee` |
| — | [CR368](rs016-ongoing-product-improvements-and-adjustments/cr368-show-the-journeys-as-a-list-or-a-tree.md) | RS016 | Show the Journeys as a List or a Tree | done | Navigator | validated by the Navigator in the dev app; merged as `cc6aee43` |
| — | [CR369](rs034-new-user-onboarding-improvements/cr369-add-another-mirror-from-inside-the-app.md) | RS034 | Add Another Mirror from Inside the App | captured | — | — |
| — | [CR370](rs034-new-user-onboarding-improvements/cr370-remember-the-mirrors-opened-and-switch-between-them.md) | RS034 | Remember the Mirrors Opened and Switch Between Them | captured | — | — |
| — | [CR371](rs016-ongoing-product-improvements-and-adjustments/cr371-give-the-agent-powershell-on-windows.md) | RS016 | Give the Agent PowerShell on Windows | done | Navigator | shipped in alpha.42; ran on a Windows machine without Git and, for a Conversation created before the change, on the reporting user's; merged as `8c51b0a8` |
| — | [CR372](rs035-chat-experience-improvements/cr372-return-to-the-point-where-a-journeys-conversation-was-left.md) | RS035 | Return to the Point Where a Journey's Conversation Was Left | captured | — | — |
| — | [CR373](rs016-ongoing-product-improvements-and-adjustments/cr373-remove-the-invocation-mode-option.md) | RS016 | Remove the Invocation Mode Option | done | Navigator | validated by the Navigator in the dev app; merged as `3befe128` |
| — | [CR374](rs016-ongoing-product-improvements-and-adjustments/cr374-give-the-conversation-one-centred-reading-column.md) | RS016 | Give the Conversation One Centred Reading Column | done | Navigator | validated by the Navigator in the dev app; merged as `3130f8ad`; slice 2 left out |
| — | [CR375](rs016-ongoing-product-improvements-and-adjustments/cr375-set-up-any-journey-and-set-it-up-again.md) | RS016 | Set Up Any Journey, and Set It Up Again | done | Navigator | validated by the Navigator in the dev app; merged as `ac5e9195`; delivers CV-017.DS-006.US-1 and TS-1 |
| — | [CR376](rs016-ongoing-product-improvements-and-adjustments/cr376-keep-the-conversation-drawn-and-its-end-in-view-through-a-turn.md) | RS016 | Keep the Conversation Drawn and Its End in View Through a Turn | done | Navigator | validated by the Navigator in the dev app on macOS; merged as `f132296b`; not yet released |
| — | [CR377](rs016-ongoing-product-improvements-and-adjustments/cr377-name-the-usage-window-current-session-and-say-what-git-is-for-on-windows.md) | RS016 | Name the Usage Window Current Session, and Say What Git Is For on Windows | done | Navigator | validated by the Navigator in the dev app; merged as `19668857`; not yet released |
| — | [CR360](rs016-ongoing-product-improvements-and-adjustments/cr360-carry-pis-mcp-servers-into-a-turn.md) | RS016 | Carry Pi's MCP Servers into a Turn | promoted | Navigator | CV-020, with the Navigator's decisions: global, mediated turns only, measure first |
| — | [CR359](rs016-ongoing-product-improvements-and-adjustments/cr359-leave-no-empty-code-box-where-an-ariad-block-was.md) | RS016 | Leave No Empty Code Box Where an Ariad Block Was | done | Navigator | merged into `main` as `65309adc`; validated by the Navigator in the dev app |
| — | [CR328](rs029-nautilus-on-linux/cr328-the-pin-names-linux-x64.md) | RS029 | The Pin Names linux-x64 | done | Navigator | `cv-016-nautilus-on-linux` (`8754173c`); validated 2026-12-05; merged into `main` by `87ac008b` on 2026-12-06; CV-016.DS-002.TS-1 |
| — | [CR329](rs029-nautilus-on-linux/cr329-materialize-and-stage-a-linux-runtime.md) | RS029 | Materialize and Stage a Linux Runtime | done | Navigator | `cv-016-nautilus-on-linux` (`5fac7abb`); validated 2026-12-05 after the bench run; merged into `main` by `87ac008b` on 2026-12-06; CV-016.DS-002.TS-2 |
| — | [CR330](rs029-nautilus-on-linux/cr330-read-libc-in-the-lockfile-filter.md) | RS029 | Read libc in the Lockfile Filter | done | Navigator | `cv-016-nautilus-on-linux` (`35fa6231`); validated 2026-12-05; merged into `main` by `87ac008b` on 2026-12-06; CV-016.DS-002.TS-3 |
| — | [CR331](rs029-nautilus-on-linux/cr331-name-the-platform-in-the-rust-shell.md) | RS029 | Name the Platform in the Rust Shell | done | Navigator | `cv-016-nautilus-on-linux` (`6587ecbc`); validated 2026-12-05 after the bench `cargo test` (676 passed, 1 failed, DS-003's); merged into `main` by `87ac008b` on 2026-12-06; CV-016.DS-002.TS-4 |
| — | [CR332](rs029-nautilus-on-linux/cr332-create-my-mirror-on-the-linux-bench.md) | RS029 | Create My Mirror on the Linux Bench | done | Navigator | none yet; validated 2026-12-05 after the bench run; no code; CV-016.DS-002.US-1 |
| — | [CR333](rs029-nautilus-on-linux/cr333-connect-a-provider-and-send-a-turn-on-linux.md) | RS029 | Connect a Provider and Send a Turn on Linux | done | Navigator | `cv-016-nautilus-on-linux`; validated 2026-12-06 after the bench run; no code; the glibc filter proven; CV-016.DS-002.US-2 |
| — | [CR334](rs029-nautilus-on-linux/cr334-draw-the-provider-dropdown-itself-on-webkitgtk.md) | RS029 | Draw the Provider Dropdown Itself on WebKitGTK | done | Navigator | `cv-016-nautilus-on-linux` (`80949411`); validated 2026-12-06, seen working on the bench; found in CV-016.DS-002.US-1 |
| — | [CR335](rs030-nautilus-on-linux-fixes-and-improvements/cr335-close-the-window-quits-on-linux.md) | RS030 | Close the Window Quits on Linux | done | Navigator | `cv-016-nautilus-on-linux` (`a0cad5c9`); validated 2026-12-06; merged into `main` by `87ac008b` on 2026-12-06; CV-016.DS-003.TS-1 |
| — | [CR336](rs030-nautilus-on-linux-fixes-and-improvements/cr336-test-the-folder-refusal-with-a-path-that-exists-everywhere.md) | RS030 | Test the Folder Refusal with a Path That Exists Everywhere | done | Navigator | `cv-016-nautilus-on-linux` (`3d0aa877`); validated 2026-12-06, the bench read 677 passed and 0 failed; merged into `main` by `87ac008b` on 2026-12-06; CV-016.DS-003.TS-2 |
| — | [CR337](rs030-nautilus-on-linux-fixes-and-improvements/cr337-close-the-window-and-the-app-ends-on-the-bench.md) | RS030 | Close the Window and the App Ends on the Bench | done | Navigator | none; validated 2026-12-06 after the bench run; no code; CV-016.DS-003.US-1 |
| — | [CR338](rs030-nautilus-on-linux-fixes-and-improvements/cr338-links-and-files-open-from-the-app-on-linux.md) | RS030 | Links and Files Open from the App on Linux | done | Navigator | none; validated 2026-12-06 after the bench run; no code; its finding is CR344; CV-016.DS-003.US-2 |
| — | [CR339](rs030-nautilus-on-linux-fixes-and-improvements/cr339-attach-an-image-and-a-file-on-linux.md) | RS030 | Attach an Image and a File on Linux | done | Navigator | none; validated 2026-12-06 after the bench run; no code; A3 refuted with its cause, CR345; CV-016.DS-003.US-3 |
| — | [CR340](rs030-nautilus-on-linux-fixes-and-improvements/cr340-come-back-to-my-work-on-linux.md) | RS030 | Come Back to My Work on Linux | done | Navigator | none; validated 2026-12-06 after the bench run, no finding; no code; CV-016.DS-003.US-4 |
| — | [CR345](rs030-nautilus-on-linux-fixes-and-improvements/cr345-paste-an-image-on-linux-through-the-native-clipboard.md) | RS030 | Paste an Image on Linux Through the Native Clipboard | captured | Navigator | none yet; the web view gives the page no clipboard image, measured on the bench; found in CV-016.DS-003.US-3 |
| — | [CR347](rs031-nautilus-on-linux-the-bundle/cr347-find-the-bundled-resources-on-linux.md) | RS031 | Find the Bundled Resources on Linux | done | Navigator | `cv-016-nautilus-on-linux` (`ca50e677`); validated 2026-12-06; on the branch, not merged; CV-016.DS-004.TS-1 |
| — | [CR348](rs031-nautilus-on-linux-the-bundle/cr348-name-the-appimage-in-the-bundle-config.md) | RS031 | Name the AppImage in the Bundle Config | done | Navigator | `cv-016-nautilus-on-linux` (`27573e3c`); validated 2026-12-06; on the branch, not merged; CV-016.DS-004.TS-2 |
| — | [CR349](rs031-nautilus-on-linux-the-bundle/cr349-build-the-appimage-and-run-it-on-the-bench.md) | RS031 | Build the AppImage and Run It on the Bench | done | Navigator | none; validated 2026-12-06 after the bench run; no code; CV-016.DS-004.US-1 |
| — | [CR350](rs031-nautilus-on-linux-the-bundle/cr350-know-what-the-appimage-needs-from-the-machine.md) | RS031 | Know What the AppImage Needs from the Machine | done | Navigator | none; validated 2026-12-06 after the bench run, no code, the AppImage needs a setuid fusermount and not libfuse2; CV-016.DS-004.US-2 |
| — | [CR351](rs031-nautilus-on-linux-the-bundle/cr351-build-the-linux-release-in-a-workflow.md) | RS031 | Build the Linux Release in a Workflow | done | Navigator | branch `cv-016-nautilus-on-linux` (`5c8707f3`, `d1af9ebd`); validated 2026-12-06 after the steps ran by hand on the bench, not run on GitHub; CV-016.DS-004.TS-3 |
| — | [CR352](rs030-nautilus-on-linux-fixes-and-improvements/cr352-build-the-pure-parts-of-the-linux-route.md) | RS030 | Build the Pure Parts of the Linux Route | done | Navigator | `cv-016-nautilus-on-linux` (`3e59c90e`); validated 2026-12-06, on the branch, not merged; CV-016.DS-005.TS-1 |
| — | [CR353](rs030-nautilus-on-linux-fixes-and-improvements/cr353-run-the-linux-route-end-to-end-against-fixtures.md) | RS030 | Run the Linux Route End to End Against Fixtures | done | Navigator | `cv-016-nautilus-on-linux`; `79ba2e6f`; validated 2026-12-06, on the branch, not merged; CV-016.DS-005.TS-2 |
| — | [CR354](rs030-nautilus-on-linux-fixes-and-improvements/cr354-update-the-appimage-in-place-on-the-bench.md) | RS030 | Update the AppImage in Place on the Bench | done | Navigator | none yet; CV-016.DS-005.US-1 |
| — | [CR355](rs030-nautilus-on-linux-fixes-and-improvements/cr355-see-the-refusals-of-the-linux-update.md) | RS030 | See the Refusals of the Linux Update | done | Navigator | `cv-016-nautilus-on-linux` (`946565f7`); validated 2026-12-07 after the bench run R1 to R7, on the branch, not merged; its finding is CR357; CV-016.DS-005.US-2 |
| — | [CR356](rs030-nautilus-on-linux-fixes-and-improvements/cr356-write-the-linux-release-guide-and-record-the-floor.md) | RS030 | Write the Linux Release Guide and Record the Floor | done | Navigator | `cv-016-nautilus-on-linux` (`5cddc4a8`); validated 2026-12-07, on the branch, not merged; CV-016.DS-005.TS-3 |
| — | [CR357](rs030-nautilus-on-linux-fixes-and-improvements/cr357-say-why-a-linux-update-could-not-be-installed.md) | RS030 | Say Why a Linux Update Could Not Be Installed | captured | Navigator | none yet; found in CV-016.DS-005.US-2 |
| — | [CR291](rs016-ongoing-product-improvements-and-adjustments/cr291-move-the-prompt-cache-option-to-an-advanced-settings-tab.md) | RS016 | Move the Prompt Cache Option to an Advanced Settings Tab | done | Navigator | `db896fdd` |
| — | [CR287](rs016-ongoing-product-improvements-and-adjustments/cr287-publish-the-windows-installer-and-its-updates.md) | RS016 | Publish the Windows Installer and Its Updates | done | @rodrigoimmaginario | `16410969` |
| — | [CR286](rs016-ongoing-product-improvements-and-adjustments/cr286-show-what-mirror-kept-from-a-journey.md) | RS016 | Show What Mirror Kept from a Journey | done | @rodrigoimmaginario | `d08ac21b` |
| — | [CR285](rs016-ongoing-product-improvements-and-adjustments/cr285-say-what-the-next-message-will-cost-before-a-pause.md) | RS016 | Say What the Next Message Will Cost, Before a Pause | done | @rodrigoimmaginario | `90a6c216` |
| — | [CR284](rs016-ongoing-product-improvements-and-adjustments/cr284-lead-an-activity-row-to-the-conversation-at-work-and-to-its-answer.md) | RS016 | Lead an Activity Row to the Conversation at Work and to Its Answer | done | @rodrigoimmaginario | `3dfa4723` |
| — | [CR283](rs016-ongoing-product-improvements-and-adjustments/cr283-start-the-dev-app-on-windows-without-watching-the-native-build.md) | RS016 | Start the Dev App on Windows Without Watching the Native Build | done | @rodrigoimmaginario | `e5b95262` |
| — | [CR282](rs016-ongoing-product-improvements-and-adjustments/cr282-sign-out-of-claude-from-model-providers.md) | RS016 | Sign Out of Claude from Model Providers | done | Navigator | `fab41ca5` |
| — | [CR281](rs016-ongoing-product-improvements-and-adjustments/cr281-keep-surfaces-opaque-where-color-mix-is-unknown.md) | RS016 | Keep Surfaces Opaque Where color-mix Is Unknown | done | Navigator | `a3c90875` |
| — | [CR280](rs016-ongoing-product-improvements-and-adjustments/cr280-notice-a-voice-component-that-cannot-start.md) | RS016 | Notice a Voice Component That Cannot Start | done | Navigator | `94ea83e2` |
| — | [CR279](rs016-ongoing-product-improvements-and-adjustments/cr279-say-why-a-local-transcription-failed.md) | RS016 | Say Why a Local Transcription Failed | done | Navigator | `94ea83e2` |
| — | [CR278](rs016-ongoing-product-improvements-and-adjustments/cr278-start-the-macos-voice-component-on-macos-12.md) | RS016 | Start the macOS Voice Component on macOS 12 | done | Navigator | — |
| — | [CR277](rs016-ongoing-product-improvements-and-adjustments/cr277-keep-the-conversation-inside-the-window-in-the-compact-layout.md) | RS016 | Keep the Conversation Inside the Window in the Compact Layout | done | @alissonvale | `93cb7768` |
| — | [CR276](rs016-ongoing-product-improvements-and-adjustments/cr276-follow-several-journeys-at-work-from-the-sidebar.md) | RS016 | Follow Several Journeys at Work From the Sidebar | done | @rodrigoimmaginario | `f701682c` |
| — | [CR275](rs016-ongoing-product-improvements-and-adjustments/cr275-reinstall-a-connected-provider-when-its-pin-changes.md) | RS016 | Reinstall a Connected Provider When Its Pin Changes | done | @alissonvale | `731a33e5` |
| — | [CR138](rs024-concurrent-work-inside-one-journey/cr138-let-the-inspection-carry-two-workspaces-in-one-journey.md) | RS024 | Let the Inspection Carry Two Workspaces in One Journey | done | @alissonvale | `refinement/rs024-cr138-let-the-inspection-carry-two-workspaces` |
| — | [CR139](rs024-concurrent-work-inside-one-journey/cr139-key-the-native-registry-by-workspace.md) | RS024 | Key the Native Registry by Workspace | done | @alissonvale | `refinement/rs024-cr139-key-the-native-registry-by-workspace` |
| — | [CR140](rs024-concurrent-work-inside-one-journey/cr140-name-the-constraint-that-refuses-concurrent-work.md) | RS024 | Name the Constraint That Refuses Concurrent Work | done | @alissonvale | `refinement/rs024-cr140-restore-the-legible-refusal` |
| — | [CR141](rs024-concurrent-work-inside-one-journey/cr141-key-the-pi-event-route-by-workspace.md) | RS024 | Key the Pi Event Route by Workspace | done | @alissonvale | `refinement/rs024-cr141-stage-b-retire-the-journey-grain` |
| — | [CR143](rs024-concurrent-work-inside-one-journey/cr143-say-which-conversation-is-working.md) | RS024 | Say Which Conversation Is Working | done | @alissonvale | `refinement/rs024-cr143-say-which-conversation-is-working` |
| — | [CR144](rs024-concurrent-work-inside-one-journey/cr144-stop-a-running-turn-from-disabling-its-sibling-s-send.md) | RS024 | Stop a Running Turn from Disabling Its Sibling's Send | done | @alissonvale | `refinement/rs024-cr144-stop-a-running-turn-from-disabling-its-sibling` |
| — | [CR142](rs016-ongoing-product-improvements-and-adjustments/cr142-stop-losing-a-turn-the-journal-already-answered.md) | RS016 | Stop Losing a Turn the Journal Already Answered | done | @alissonvale | `refinement/rs016-cr142-stop-losing-a-turn-the-journal-already-answered` |
| — | [CR145](rs016-ongoing-product-improvements-and-adjustments/cr145-let-a-finished-pi-release-the-turn-it-completed.md) | RS016 | Let a Finished Pi Release the Turn It Completed | done | @alissonvale | `refinement/rs016-cr145-let-a-finished-pi-release-the-turn-it-completed` |
| — | [CR146](rs016-ongoing-product-improvements-and-adjustments/cr146-stop-a-recovered-turn-from-being-stored-twice.md) | RS016 | Stop a Recovered Turn from Being Stored Twice | done | — | — |
| — | [CR148](rs027-re-examine-the-older-open-work/cr148-give-an-unanswered-turn-back-its-own-identity.md) | RS027 | Give an Unanswered Turn Back Its Own Identity | dismissed | — | — |
| — | [CR149](rs016-ongoing-product-improvements-and-adjustments/cr149-keep-the-composer-responsive-while-a-turn-is-finishing.md) | RS016 | Keep the Composer Responsive While a Turn Is Finishing | done | @alissonvale | `refinement/rs016-cr149-keep-the-composer-responsive-while-finishing` |
| — | [CR150](rs016-ongoing-product-improvements-and-adjustments/cr150-keep-a-compaction-result-until-the-navigator-is-done-with-it.md) | RS016 | Keep a Compaction Result Until the Navigator Is Done With It | done | assistant | `refinement/cr150-keep-a-compaction-result` |
| — | [CR151](rs016-ongoing-product-improvements-and-adjustments/cr151-let-a-finished-turn-announce-itself.md) | RS016 | Let a Finished Turn Announce Itself | done | — | — |
| — | [CR152](rs016-ongoing-product-improvements-and-adjustments/cr152-let-the-navigator-hide-every-conversation-but-one.md) | RS016 | Let the Navigator Hide Every Conversation but One | done | assistant | `refinement/cr152-cr153-conversation-list-reduction` |
| — | [CR153](rs016-ongoing-product-improvements-and-adjustments/cr153-let-the-navigator-see-only-desktop-conversations.md) | RS016 | Let the Navigator See Only Desktop Conversations | done | assistant | `refinement/cr152-cr153-conversation-list-reduction` |
| — | [CR154](rs016-ongoing-product-improvements-and-adjustments/cr154-persist-a-model-choice-at-the-conversation-it-was-made-in.md) | RS016 | Persist a Model Choice at the Conversation It Was Made In | done | — | — |
| — | [CR155](rs027-re-examine-the-older-open-work/cr155-give-the-navigator-an-exit-from-a-finishing-that-holds-a-live-lease.md) | RS027 | Give the Navigator an Exit From a Finishing That Holds a Live Lease | dismissed | @alissonvale | `refinement/rs025-batch-a-naming` |
| — | [CR156](rs016-ongoing-product-improvements-and-adjustments/cr156-simplify-the-context-map.md) | RS016 | Simplify the Context Map | done | Navigator | `d1021a10` |
| — | [CR157](rs016-ongoing-product-improvements-and-adjustments/cr157-stop-moving-the-whole-conversation-through-every-settlement.md) | RS016 | Stop Moving the Whole Conversation Through Every Settlement | done | Navigator | `1a06c125` |
| — | [CR158](rs016-ongoing-product-improvements-and-adjustments/cr158-stop-one-agent-settings-write-from-dropping-another.md) | RS016 | Stop One Agent Settings Write From Dropping Another | done | @alissonvale | `refinement/cr158-serialise-agent-settings-writes` |
| — | [CR162](rs016-ongoing-product-improvements-and-adjustments/cr162-stop-a-table-cell-from-painting-over-its-neighbour.md) | RS016 | Stop a Table Cell From Painting Over Its Neighbour | done | @alissonvale | `main` |
| — | [CR159](rs027-re-examine-the-older-open-work/cr159-say-why-the-provider-refused-a-turn.md) | RS027 | Say Why the Provider Refused a Turn | done | @alissonvale | `refinement/cr159-name-the-refusal-on-a-live-failure` |
| — | [CR160](rs025-legible-endings-for-a-turn-that-ends-badly/cr160-notice-a-turn-the-journal-never-heard-finish.md) | RS025 | Notice a Turn the Journal Never Heard Finish | done | @alissonvale | `refinement/rs025-batch-b-exit` |
| — | [CR161](rs027-re-examine-the-older-open-work/cr161-give-every-finishing-the-same-exits.md) | RS027 | Give Every Finishing the Same Exits | dismissed | @alissonvale | `refinement/cr161-unify-finishing` |
| — | [CR163](rs027-re-examine-the-older-open-work/cr163-a-hung-mirror-append-freezes-every-exit.md) | RS027 | A Hung Mirror Append Freezes Every Exit | done | @alissonvale | `refinement/cr163-bound-the-mirror-append` |
| — | [CR164](rs027-re-examine-the-older-open-work/cr164-the-hung-append-test-races-its-own-stderr.md) | RS027 | The Hung-Append Test Races Its Own Stderr | dismissed | — | — |
| — | [CR166](rs027-re-examine-the-older-open-work/cr166-recover-this-turn-does-nothing-on-a-turn-still-running.md) | RS027 | Recover This Turn Does Nothing on a Turn Still Running | dismissed | @alissonvale | `main` |
| — | [CR167](rs026-after-the-0-3-cutover/cr167-keep-a-users-claude-code-plugin-out-of-the-desktops-own-turns.md) | RS026 | Keep a User's Claude Code Plugin Out of the Desktop's Own Turns | done | @alissonvale | `main`, dev-validated |
| — | [CR168](rs026-after-the-0-3-cutover/cr168-name-a-channel-refusal-instead-of-invalid-record.md) | RS026 | Name a Channel Refusal Instead of invalid_record | done | @alissonvale | `main`, dev-validated |
| — | [CR169](rs026-after-the-0-3-cutover/cr169-tell-a-dev-build-apart-from-the-user-build.md) | RS026 | Tell a Dev Build Apart From the User Build | done | @alissonvale | `main`, dev-validated |
| — | [CR170](rs022-mirror-core-debts/cr170-pass-the-invocation-directory-to-the-core-explicitly.md) | RS022 | Pass the Invocation Directory to the Core Explicitly | dismissed | — | — |
| — | [CR171](rs026-after-the-0-3-cutover/cr171-retire-the-nautilus-harness-interface-label.md) | RS026 | Retire the nautilus_harness Interface Label | done | — | — |
| — | [CR172](rs026-after-the-0-3-cutover/cr172-bring-the-sites-install-guides-to-the-typescript-core-and-mirror-desktop-0-3.md) | RS026 | Bring the Site's Install Guides to the TypeScript Core and Mirror Desktop 0.3 | done | @alissonvale | `mirrormind-site` `main`, deployed |
| — | [CR173](rs026-after-the-0-3-cutover/cr173-make-anthropic-access-the-desktops-own-provider.md) | RS026 | Make Anthropic Access the Desktop's Own Provider | done | @alissonvale | `main`, dev-validated |
| — | [CR174](rs026-after-the-0-3-cutover/cr174-a-bound-home-that-no-longer-opens-must-not-hold-the-app.md) | RS026 | A Bound Home That No Longer Opens Must Not Hold the App | done | @alissonvale | `main`, dev-validated |
| — | [CR175](rs026-after-the-0-3-cutover/cr175-organize-settings-by-what-the-person-wants-to-do.md) | RS026 | Organize Settings by What the Person Wants to Do | done | @alissonvale | `main`, dev-validated |
| — | [CR176](rs026-after-the-0-3-cutover/cr176-run-the-agent-in-the-journeys-folder-not-in-the-mirror-home.md) | RS026 | Run the Agent in the Journey's Folder, Not in the Mirror Home | done | @alissonvale | `main`, dev-validated |
| — | [CR177](rs026-after-the-0-3-cutover/cr177-keep-the-persons-mirror-skills-from-reaching-another-home.md) | RS026 | Keep the Person's Mirror Skills From Reaching Another Home | done | @alissonvale | `main`, dev-validated |
| — | [CR178](rs026-after-the-0-3-cutover/cr178-a-chapter-may-begin-at-mirrors-context.md) | RS026 | A Chapter May Begin at Mirror's Context | done | @alissonvale | alpha.6, field-validated |
| — | [CR179](rs026-after-the-0-3-cutover/cr179-read-a-table-whose-delimiter-has-fewer-than-three-hyphens.md) | RS026 | Read a Table Whose Delimiter Has Fewer Than Three Hyphens | done | @alissonvale | alpha.6, field-validated |
| — | [CR180](rs026-after-the-0-3-cutover/cr180-keep-the-openrouter-key-without-asking-the-keychain-every-turn.md) | RS026 | Keep the OpenRouter Key Without Asking the Keychain Every Turn | done | @alissonvale | alpha.8, field-validated |
| — | [CR181](rs026-after-the-0-3-cutover/cr181-keep-what-the-person-types-while-the-turn-starts.md) | RS026 | Keep What the Person Types While the Turn Starts | done | @alissonvale | `main`, dev-validated |
| — | [CR182](rs026-after-the-0-3-cutover/cr182-store-the-composer-draft-when-the-person-leaves-the-field.md) | RS026 | Store the Composer Draft When the Person Leaves the Field | done | @alissonvale | closed on field sentence |
| — | [CR183](rs026-after-the-0-3-cutover/cr183-give-back-a-message-whose-turn-was-cancelled-before-any-answer.md) | RS026 | Give Back a Message Whose Turn Was Cancelled Before Any Answer | done | @alissonvale | `main`, dev-validated |
| — | [CR184](rs026-after-the-0-3-cutover/cr184-finish-a-turn-without-redrawing-the-whole-conversation.md) | RS026 | Finish a Turn Without Redrawing the Whole Conversation | done | @alissonvale | `main`, dev-validated |
| — | [CR185](rs026-after-the-0-3-cutover/cr185-keep-the-output-surface-moving-while-the-agent-works.md) | RS026 | Keep the Output Surface Moving While the Agent Works | done | @alissonvale | `main`, dev-validated |
| — | [CR186](rs026-after-the-0-3-cutover/cr186-honour-a-project-path-written-from-the-home-folder.md) | RS026 | Honour a Project Path Written From the Home Folder | done | @alissonvale | v0.3.0-alpha.11, production-checked |
| — | [CR187](rs026-after-the-0-3-cutover/cr187-take-a-correction-sent-in-the-first-seconds-of-a-turn.md) | RS026 | Take a Correction Sent in the First Seconds of a Turn | done | — | v0.3.0-alpha.13 |
| — | [CR188](rs026-after-the-0-3-cutover/cr188-name-the-persona-at-the-top-of-the-answer.md) | RS026 | Name the Persona at the Top of the Answer | done | @alissonvale | v0.3.0-alpha.12, production-checked; comment fix on `main` |
| — | [CR189](rs022-mirror-core-debts/cr189-route-the-persona-by-what-the-turn-is-about.md) | RS022 | Route the Persona by What the Turn Is About | done | — | Core CR203 (v0.41.0), embedded since alpha.7 |
| — | [CR195](rs022-mirror-core-debts/cr195-the-mirror-context-takes-three-to-seven-seconds-before-every-turn.md) | RS022 | The Mirror Context Takes Three to Seven Seconds Before Every Turn | promoted | — | Core CR199, PR #55 (`0ae24fe5`) |
| — | [CR190](rs026-after-the-0-3-cutover/cr190-show-the-person-in-the-header-and-in-their-turns.md) | RS026 | Show the Person in the Header and in Their Turns | done | — | v0.3.0-alpha.13 |
| — | [CR196](rs026-after-the-0-3-cutover/cr196-render-a-table-whose-first-header-cell-is-empty.md) | RS026 | Render a Table Whose First Header Cell Is Empty | done | — | absorbed by CR215 |
| — | [CR197](rs026-after-the-0-3-cutover/cr197-a-moved-journey-folder-sends-the-turn-to-the-neutral-folder-without-a-word.md) | RS026 | A Moved Journey Folder Sends the Turn to the Neutral Folder Without a Word | done | @alissonvale | `main` (`5b9151ec`) |
| — | [CR191](rs026-after-the-0-3-cutover/cr191-notice-a-new-version-while-the-app-stays-open.md) | RS026 | Notice a New Version While the App Stays Open | done | @alissonvale | `main` |
| — | [CR192](rs026-after-the-0-3-cutover/cr192-the-0-2-carry-left-segment-receipts-stale.md) | RS026 | The 0.2 Carry Left Segment Receipts Stale | done | @alissonvale | `main` |
| — | [CR165](rs025-legible-endings-for-a-turn-that-ends-badly/cr165-a-turn-after-an-unanswered-request-never-settles.md) | RS025 | A Turn After an Unanswered Request Never Settles | done | @alissonvale | `main` (`4078eef`) |
| — | [CR147](rs016-ongoing-product-improvements-and-adjustments/cr147-stop-a-run-loop-thread-from-dying-in-silence.md) | RS016 | Stop a Run-Loop Thread from Dying in Silence | done | — | — |
| — | [CR133](rs023-conversations-as-first-class-workspaces/cr133-stop-a-disclosure-from-selecting-a-journey.md) | RS023 | Stop a Disclosure From Selecting a Journey | done | @alissonvale | `refinement/rs023-cr133-stop-a-disclosure-from-selecting-a-journey` |
| — | [CR134](rs023-conversations-as-first-class-workspaces/cr134-name-the-owner-of-running-work-without-hiding-that-it-runs.md) | RS023 | Name the Owner of Running Work Without Hiding That It Runs | done | @alissonvale | `refinement/rs023-cr134-name-the-owner-of-running-work` |
| — | [CR135](rs023-conversations-as-first-class-workspaces/cr135-let-the-navigator-hide-a-conversation-without-deleting-it.md) | RS023 | Let the Navigator Hide a Conversation Without Deleting It | done | @alissonvale | `refinement/rs023-cr135-let-the-navigator-hide-a-conversation` |
| — | [CR136](rs023-conversations-as-first-class-workspaces/cr136-admit-concurrent-work-inside-one-journey.md) | RS023 | Admit Concurrent Work Inside One Journey | promoted | — | `RS024 / CR138–CR140` |
| — | [CR137](rs023-conversations-as-first-class-workspaces/cr137-bring-the-navigator-back-to-the-conversation-they-left.md) | RS023 | Bring the Navigator Back to the Conversation They Left | done | @alissonvale | `refinement/rs023-cr137-bring-the-navigator-back-to-the-conversation-they-left` |
| — | [CR109](rs021-ux-pre-beta-evolution/cr109-make-conversations-first-class-workspaces.md) | RS021 | Make Conversations First-Class Workspaces | promoted | — | `RS023 / CR133–CR136` |
| — | [CR107](rs021-ux-pre-beta-evolution/cr107-make-existing-journeys-startable.md) | RS021 | Make Existing Journeys Startable | done | @alissonvale | `refinement/rs021-cr107-startable-journeys` |
| — | [CR108](rs021-ux-pre-beta-evolution/cr108-stop-one-unrecoverable-turn-from-blocking-recovery.md) | RS021 | Stop One Unrecoverable Turn from Blocking Recovery | done | @alissonvale | `refinement/rs021-cr107-startable-journeys` |
| — | [CR111](rs021-ux-pre-beta-evolution/cr111-preserve-agent-comment-trail-across-turns.md) | RS021 | Preserve the Agent Comment Trail Across Turns | done | @alissonvale | `refinement/rs021-cr111-agent-comment-trail` |
| — | [CR126](rs016-ongoing-product-improvements-and-adjustments/cr126-stop-a-correction-from-becoming-its-own-turn.md) | RS016 | Stop a Correction From Becoming Its Own Turn | done | @alissonvale | `refinement/rs016-cr126-corrected-turn-request-identity` |
| — | [CR127](rs016-ongoing-product-improvements-and-adjustments/cr127-let-a-journey-s-first-turn-settle-without-a-receipt-it-cannot-have.md) | RS016 | Let a Journey's First Turn Settle Without a Receipt It Cannot Have | done | @alissonvale | `refinement/rs016-cr127-let-a-first-turn-settle-without-a-receipt-it-cannot-have` |
| — | [CR129](rs016-ongoing-product-improvements-and-adjustments/cr129-let-a-recovered-settlement-say-it-happened.md) | RS016 | Let a Recovered Settlement Say It Happened | done | @alissonvale | `refinement/cr129-record-a-recovered-settlement` |
| — | [CR131](rs027-re-examine-the-older-open-work/cr131-make-the-mirror-a-channel-validates-against-identifiable.md) | RS027 | Make the Mirror a Channel Validates Against Identifiable | dismissed | — | — |
| — | [CR132](rs016-ongoing-product-improvements-and-adjustments/cr132-let-the-navigator-end-a-finishing-that-will-not-end.md) | RS016 | Let the Navigator End a Finishing That Will Not End | done | @alissonvale | `refinement/rs016-cr132-end-a-finishing-that-will-not-end` |
| — | [CR128](rs016-ongoing-product-improvements-and-adjustments/cr128-give-back-the-answer-a-restart-and-continue-strands.md) | RS016 | Give Back the Answer a Restart-and-Continue Strands | done | @alissonvale | `refinement/rs016-cr128-restart-and-continue-recovery` |
| 3 | [CR097](rs021-ux-pre-beta-evolution/cr097-keep-a-correction-recognisable-after-reload.md) | RS021 | Keep a Correction Recognisable After Reload | done | @alissonvale | `refinement/rs021-cr097-restored-correction-identity` |
| — | [CR125](rs021-ux-pre-beta-evolution/cr125-keep-the-reader-s-place-when-a-turn-settles.md) | RS021 | Keep the Reader's Place When a Turn Settles | done | @alissonvale | `refinement/rs021-cr125-conversation-scroll-anchor` |
| — | [CR110](rs021-ux-pre-beta-evolution/cr110-make-journey-creation-recover-from-registry-change.md) | RS021 | Make Journey Creation Recover from Registry Change | done | @alissonvale | `refinement/rs021-cr110-rebase-stale-create-intent` |
| — | [CR130](rs021-ux-pre-beta-evolution/cr130-stop-offering-a-journey-edit-that-cannot-succeed.md) | RS021 | Stop Offering a Journey Edit That Cannot Succeed | done | @alissonvale | `refinement/rs021-cr130-stop-offering-an-edit-that-cannot-succeed` |
| — | [CR117](rs016-ongoing-product-improvements-and-adjustments/cr117-make-a-correction-legible-while-it-is-live.md) | RS016 | Make a Correction Legible While It Is Live | done | @alissonvale | `refinement/rs016-cr117-delivered-reconciliation-guards` |
| — | [CR118](rs016-ongoing-product-improvements-and-adjustments/cr118-anchor-a-segment-to-the-history-it-can-see.md) | RS016 | Anchor a Segment to the History It Can See | done | @alissonvale | `refinement/rs016-cr118-segment-anchor-tolerance` |
| — | [CR119](rs016-ongoing-product-improvements-and-adjustments/cr119-give-finishing-back-to-the-navigator.md) | RS016 | Give Finishing Back to the Navigator | done | @alissonvale | `refinement/rs016-cr119-settlement-phase-timing` |
| — | [CR123](rs016-ongoing-product-improvements-and-adjustments/cr123-let-a-journey-mint-its-first-publication-receipt.md) | RS016 | Let a Journey Mint Its First Publication Receipt | done | @alissonvale | `refinement/rs016-cr123-first-publication-receipt` |
| — | [CR122](rs016-ongoing-product-improvements-and-adjustments/cr122-make-the-checkpoint-count-the-same-thing-every-turn.md) | RS016 | Make the Checkpoint Count the Same Thing Every Turn | done | @alissonvale | `refinement/rs016-cr122-harness-checkpoint-identity` |
| — | [CR121](rs016-ongoing-product-improvements-and-adjustments/cr121-name-the-settlement-that-fails-before-recovery-saves-it.md) | RS016 | Name the Settlement That Fails Before Recovery Saves It | done | @alissonvale | `refinement/rs016-cr121-settlement-failure-legibility` |
| — | [CR124](rs016-ongoing-product-improvements-and-adjustments/cr124-stop-verifying-a-published-chapter-against-a-moving-projection.md) | RS016 | Stop Verifying a Published Chapter Against a Moving Projection | done | @alissonvale | `refinement/rs016-cr124-published-chapter-authority` |
| — | [CR120](rs016-ongoing-product-improvements-and-adjustments/cr120-stop-a-closing-chapter-from-erasing-its-own-file.md) | RS016 | Stop a Closing Chapter From Erasing Its Own File | done | @alissonvale | `refinement/rs016-cr120-closing-chapter-write-guard` |
| — | [CR116](rs016-ongoing-product-improvements-and-adjustments/cr116-release-a-journey-stranded-in-finishing.md) | RS016 | Release a Journey Stranded in Finishing | done | @alissonvale | `refinement/rs016-cr116-stranded-finalization-recovery` |
| 1 | [CR112](rs021-ux-pre-beta-evolution/cr112-host-a-journey-s-declared-workflow.md) | RS021 | Host a Canvas the Journey's Agent Draws | done | @alissonvale | `refinement/rs021-cr112-host-journey-workflow` |
| 2 | [CR105](rs021-ux-pre-beta-evolution/cr105-transform-the-artifact-tab-into-an-agentic-map.md) | RS021 | Transform the Artifact Tab into the Context Surface | done | @alissonvale | `refinement/rs021-cr105-agentic-map` |

| — | [CR199](rs028-journey-management/cr199-keep-inactive-journeys-out-of-the-tree-until-asked.md) | RS028 | Keep Inactive Journeys Out of the Tree Until Asked | done | @alissonvale | `main` (`21ffb4b8`) |
| — | [CR200](rs028-journey-management/cr200-collapse-or-expand-the-whole-tree-at-once.md) | RS028 | Collapse or Expand the Whole Tree at Once | done | @alissonvale | `main` (`21ffb4b8`) |
| — | [CR201](rs028-journey-management/cr201-show-a-journeys-folder-in-its-tooltip.md) | RS028 | Show a Journey's Folder in Its Tooltip | done | @alissonvale | `main` (`21ffb4b8`) |
| — | [CR202](rs028-journey-management/cr202-say-which-folder-the-agent-is-working-in.md) | RS028 | Say Which Folder the Agent Is Working In | done | @alissonvale | `main` (`5b9151ec`, `7f2fbefe`) |
| — | [CR203](rs028-journey-management/cr203-reparent-a-journey-by-dragging-it.md) | RS028 | Reparent a Journey by Dragging It | done | @alissonvale | `main` (`61a434cc`, `710e3bab`) |
| — | [CR204](rs028-journey-management/cr204-delete-a-journey-with-everything-under-it.md) | RS028 | Delete a Journey With Everything Under It | done | @alissonvale | `main` (`a33a4575`, `cf9c8a70`), v0.4.0-alpha.4 |
| — | [CR205](rs028-journey-management/cr205-make-the-deletion-list-legible-and-name-the-journey-in-the-title.md) | RS028 | Make the Deletion List Legible and Name the Journey in the Title | done | @alissonvale | `ce22f759` |
| — | [CR220](rs016-ongoing-product-improvements-and-adjustments/cr220-move-settings-beside-the-version-and-new-journey-into-the-tree.md) | RS016 | Move Settings Beside the Version, and New Journey Into the Tree | done | @alissonvale | `30f04c9c` |
| — | [CR221](rs016-ongoing-product-improvements-and-adjustments/cr221-list-the-personas-in-the-sidebar.md) | RS016 | List the Personas in the Sidebar | done | @alissonvale | `30f04c9c` |
| | [CR259](rs016-ongoing-product-improvements-and-adjustments/cr259-let-messages-wait-for-a-compaction.md) | RS016 | Let Messages Wait for a Compaction | done | Navigator | `d0a35f5a` |
| — | [CR261](rs016-ongoing-product-improvements-and-adjustments/cr261-let-the-sentence-after-a-journey-drop-go-away.md) | RS016 | Let the Sentence After a Journey Drop Go Away | done | Navigator | `2639f9fa` |
| — | [CR274](rs016-ongoing-product-improvements-and-adjustments/cr274-keep-claudes-prompt-cache-from-one-turn-to-the-next.md) | RS016 | Keep Claude's Prompt Cache From One Turn to the Next | done | @rodrigoimmaginario | `4a5c60b2` |
| — | [CR273](rs016-ongoing-product-improvements-and-adjustments/cr273-open-a-file-the-agentic-field-omits-from-the-chat.md) | RS016 | Open a File the Agentic Field Omits From the Chat | done | @rodrigoimmaginario | `483a4f16` |
| — | [CR272](rs016-ongoing-product-improvements-and-adjustments/cr272-find-a-file-opened-from-a-folders-listing-again.md) | RS016 | Find a File Opened From a Folder's Listing Again | done | @rodrigoimmaginario | `1876987d` |
| — | [CR271](rs016-ongoing-product-improvements-and-adjustments/cr271-let-the-journey-open-without-waiting-for-the-model-catalog.md) | RS016 | Let the Journey Open Without Waiting for the Model Catalog | done | @rodrigoimmaginario | `611b2e0c` |
| — | [CR270](rs016-ongoing-product-improvements-and-adjustments/cr270-read-the-macos-12-source-check-files-on-windows.md) | RS016 | Read the macOS 12 Source Check's Files on Windows | done | @rodrigoimmaginario | `e3373099` |
| — | [CR269](rs016-ongoing-product-improvements-and-adjustments/cr269-let-a-transparent-journey-icon-follow-the-theme.md) | RS016 | Let a Transparent Journey Icon Follow the Theme | done | Navigator | `0d5eaaf5` |
| — | [CR268](rs016-ongoing-product-improvements-and-adjustments/cr268-read-mirror-host-requests-on-newline-alone.md) | RS016 | Read Mirror Host Requests on Newline Alone | done | Navigator | `9a7cfb1d` |
| — | [CR267](rs016-ongoing-product-improvements-and-adjustments/cr267-stop-the-message-parser-on-a-unicode-line-separator.md) | RS016 | Stop the Message Parser Looping on a Unicode Line Separator | done | Navigator | `5dd681f5` |
| — | [CR266](rs016-ongoing-product-improvements-and-adjustments/cr266-open-a-journey-whose-old-turns-disagree-about-pi.md) | RS016 | Open a Journey Whose Old Turns Disagree About Pi | done | Navigator | `549f34b4` |
| — | [CR265](rs016-ongoing-product-improvements-and-adjustments/cr265-open-on-macos-12-without-a-black-window.md) | RS016 | Open on macOS 12 Without a Black Window | done | Navigator | `4721d609` |
| — | [CR264](rs016-ongoing-product-improvements-and-adjustments/cr264-name-nautilus-on-the-providers-sign-in-page.md) | RS016 | Name Nautilus on the Provider's Sign-In Page | done | Navigator | `897ed4c5` |
| — | [CR263](rs016-ongoing-product-improvements-and-adjustments/cr263-show-the-whole-journey-briefing.md) | RS016 | Show the Whole Journey Briefing | done | Navigator | `825e0884` |
| — | [CR262](rs016-ongoing-product-improvements-and-adjustments/cr262-sign-in-to-claude-again-from-the-app.md) | RS016 | Sign In to Claude Again From the App | done | Navigator | `0420aa2a` |
| — | [CR260](rs016-ongoing-product-improvements-and-adjustments/cr260-bring-the-agentic-field-closer-to-a-file-manager.md) | RS016 | Bring the Agentic Field Closer to a File Manager | done | Navigator | `fcd4fc50` |
| | [CR258](rs016-ongoing-product-improvements-and-adjustments/cr258-toggle-the-journey-sidebar-with-a-key.md) | RS016 | Toggle the Journey Sidebar With a Key | done | Navigator | `8347517c` |
| | [CR257](rs016-ongoing-product-improvements-and-adjustments/cr257-let-an-intent-say-when-to-use-it.md) | RS016 | Let an Intent Say When to Use It | done | Navigator | `16f18184` |
| | [CR256](rs016-ongoing-product-improvements-and-adjustments/cr256-let-one-intent-hold-a-model-per-provider.md) | RS016 | Let One Intent Hold a Model per Provider | done | Navigator | `dca5f329` |
| | [CR255](rs016-ongoing-product-improvements-and-adjustments/cr255-show-a-long-intent-name-in-the-composer-footer.md) | RS016 | Show a Long Intent Name in the Composer Footer | done | Navigator | `7cf73d0c` |
| | [CR254](rs016-ongoing-product-improvements-and-adjustments/cr254-keep-the-quote-and-code-copy-actions-their-own-shape.md) | RS016 | Keep the Quote and Code Copy Actions Their Own Shape | done | Navigator | `def84d38` |
| | [CR253](rs016-ongoing-product-improvements-and-adjustments/cr253-route-a-turn-of-files-alone.md) | RS016 | Route a Turn of Files Alone | done | Navigator | `287cf528` |
| | [CR252](rs016-ongoing-product-improvements-and-adjustments/cr252-show-the-files-of-a-message-without-text.md) | RS016 | Show the Files of a Message Without Text | done | Navigator | `4f24964d` |
| | [CR251](rs016-ongoing-product-improvements-and-adjustments/cr251-pin-the-windows-ci-actions-and-narrow-its-token.md) | RS016 | Pin the Windows CI Actions and Narrow Its Token | done | Navigator | `3b90073b` |
| | [CR250](rs016-ongoing-product-improvements-and-adjustments/cr250-send-a-message-with-only-attachments.md) | RS016 | Send a Message With Only Attachments | done | @rodrigoimmaginario | `66a165e3` |
| | [CR249](rs016-ongoing-product-improvements-and-adjustments/cr249-give-the-windows-development-app-its-own-executable.md) | RS016 | Give the Windows Development App Its Own Executable | done | @rodrigoimmaginario | `7ddac5d4` |
| | [CR248](rs016-ongoing-product-improvements-and-adjustments/cr248-install-launch-and-uninstall-in-the-windows-ci.md) | RS016 | Install, Launch and Uninstall in the Windows CI | done | @rodrigoimmaginario | `380a683c` |
| | [CR247](rs016-ongoing-product-improvements-and-adjustments/cr247-bundle-only-nsis-on-windows.md) | RS016 | Bundle Only NSIS on Windows | done | @rodrigoimmaginario | `5f48721b` |
| | [CR246](rs016-ongoing-product-improvements-and-adjustments/cr246-use-a-platform-neutral-project-path-hint.md) | RS016 | Use a Platform-Neutral Project Path Hint | done | @rodrigoimmaginario | `760755e2` |
| | [CR245](rs016-ongoing-product-improvements-and-adjustments/cr245-accept-pi-managed-model-aliases.md) | RS016 | Accept Pi-Managed Model Aliases | done | @rodrigoimmaginario | `b2e6f25c` |
| | [CR244](rs016-ongoing-product-improvements-and-adjustments/cr244-run-the-windows-voice-component-with-relative-paths.md) | RS016 | Run the Windows Voice Component With Relative Paths | done | @rodrigoimmaginario | `11f424c9` |
| | [CR243](rs016-ongoing-product-improvements-and-adjustments/cr243-run-the-suites-on-macos-in-ci.md) | RS016 | Run the Suites on macOS in CI | done | Navigator | `004bd8c3` |
| | [CR242](rs016-ongoing-product-improvements-and-adjustments/cr242-name-the-microphone-that-is-recording.md) | RS016 | Name the Microphone That Is Recording | done | Navigator | `24c61a58` |
| | [CR241](rs016-ongoing-product-improvements-and-adjustments/cr241-list-the-microphones-before-the-first-recording.md) | RS016 | List the Microphones Before the First Recording | done | Navigator | `a67f721a` |
| | [CR240](rs016-ongoing-product-improvements-and-adjustments/cr240-build-and-publish-the-windows-voice-component.md) | RS016 | Build and Publish the Windows Voice Component | done | Navigator | `9b2d88b2` |
| | [CR239](rs016-ongoing-product-improvements-and-adjustments/cr239-keep-the-message-field-in-view-with-many-files.md) | RS016 | Keep the Message Field in View With Many Files | done | @rodrigoimmaginario | `a3ed2f48` |
| | [CR238](rs016-ongoing-product-improvements-and-adjustments/cr238-run-the-suites-and-the-installer-on-windows-in-ci.md) | RS016 | Run the Suites and the Installer on Windows in CI | done | @rodrigoimmaginario | `39af40ea` |
| | [CR237](rs016-ongoing-product-improvements-and-adjustments/cr237-list-the-apps-own-claude-code-models.md) | RS016 | List the App's Own Claude Code Models | done | @rodrigoimmaginario | `8fd6b401` |
| | [CR236](rs016-ongoing-product-improvements-and-adjustments/cr236-run-nautilus-on-windows.md) | RS016 | Run Nautilus on Windows | done | @rodrigoimmaginario | `45085974` |
| | [CR235](rs016-ongoing-product-improvements-and-adjustments/cr235-show-a-medal-only-after-a-choice.md) | RS016 | Show a Medal Only After a Choice | done | Navigator | `549e1ca9` |
| | [CR234](rs016-ongoing-product-improvements-and-adjustments/cr234-choose-a-bundled-persona-medal.md) | RS016 | Choose a Bundled Persona Medal | done | @rodrigoimmaginario | `67a70a46` |
| | [CR233](rs016-ongoing-product-improvements-and-adjustments/cr233-close-the-app-on-windows.md) | RS016 | Close the App on Windows | done | @rodrigoimmaginario | `9443dadc` |
| — | [CR232](rs016-ongoing-product-improvements-and-adjustments/cr232-keep-a-windows-paths-drive-letter-in-a-link.md) | RS016 | Keep a Windows Path's Drive Letter in a Link | done | @rodrigoimmaginario | `3a4bcaf5` |
| — | [CR231](rs016-ongoing-product-improvements-and-adjustments/cr231-open-a-code-span-that-names-a-file.md) | RS016 | Open an Inline Code Span That Names a File, Whole | done | @rodrigoimmaginario | `65124a13` |
| — | [CR230](rs016-ongoing-product-improvements-and-adjustments/cr230-read-a-markdown-link-as-its-label.md) | RS016 | Read a Markdown Link as Its Label, and Open What It Points To | done | @rodrigoimmaginario | `94b75242` |
| — | [CR229](rs016-ongoing-product-improvements-and-adjustments/cr229-name-recents-pinned-group-by-the-use-it-lacks.md) | RS016 | Name Recent's Pinned Group by the Use It Lacks | done | @alissonvale | `8fed1e46` |
| — | [CR228](rs016-ongoing-product-improvements-and-adjustments/cr228-let-the-navigator-order-pinned-and-mark-recents-groups.md) | RS016 | Let the Navigator Order Pinned, and Mark Recent's Groups | done | @rodrigoimmaginario | `256b54c6` |
| — | [CR227](rs016-ongoing-product-improvements-and-adjustments/cr227-do-not-hold-a-returning-launch-on-provider-discovery.md) | RS016 | Do Not Hold a Returning Launch on Provider Discovery | done | @rodrigoimmaginario | `7db792b7` |
| — | [CR226](rs016-ongoing-product-improvements-and-adjustments/cr226-open-a-file-link-in-a-journey-that-has-no-folder.md) | RS016 | Open a File Link in a Journey That Has No Folder | done | @rodrigoimmaginario | `05698b39` |
| — | [CR225](rs016-ongoing-product-improvements-and-adjustments/cr225-show-the-selected-journeys-own-working-folder.md) | RS016 | Show the Selected Journey's Own Working Folder | done | @rodrigoimmaginario | `869bf930` |
| — | [CR224](rs016-ongoing-product-improvements-and-adjustments/cr224-say-a-persona-image-was-saved-where-it-was-chosen.md) | RS016 | Say a Persona's Image Was Saved, Where It Was Chosen | done | @alissonvale | `667aa107` |
| — | [CR222](rs016-ongoing-product-improvements-and-adjustments/cr222-create-a-persona.md) | RS016 | Create a Persona | done | @alissonvale | `7a5eb88e` |
| — | [CR223](rs016-ongoing-product-improvements-and-adjustments/cr223-delete-a-persona-after-showing-what-goes.md) | RS016 | Delete a Persona, After Showing What Goes | done | @alissonvale | `7a5eb88e` |
| — | [CR219](rs016-ongoing-product-improvements-and-adjustments/cr219-embed-the-core-that-delivers-an-edited-persona-again.md) | RS016 | Embed the Core That Delivers an Edited Persona Again | done | @alissonvale | `7f1a3de0` |
| — | [CR217](rs016-ongoing-product-improvements-and-adjustments/cr217-open-a-persona-from-its-name-and-edit-it.md) | RS016 | Open a Persona From Its Name, and Edit It | done | @alissonvale | `b85709a9` |
| — | [CR218](rs016-ongoing-product-improvements-and-adjustments/cr218-give-a-persona-its-own-image.md) | RS016 | Give a Persona Its Own Image | done | @alissonvale | `ce22f759` |
| — | [CR216](rs016-ongoing-product-improvements-and-adjustments/cr216-embed-the-core-that-routes-personas-and-show-their-names.md) | RS016 | Embed the Core That Routes Personas, and Show Their Names | done | @alissonvale | `main` (`885ab085`) |
| — | [CR215](rs016-ongoing-product-improvements-and-adjustments/cr215-read-a-table-whose-first-header-cell-is-empty.md) | RS016 | Read a Table Whose First Header Cell Is Empty | done | @alissonvale | `main` (`975cd536`) |
| — | [CR214](rs016-ongoing-product-improvements-and-adjustments/cr214-let-a-correction-speak-as-the-navigator.md) | RS016 | Let a Correction Speak as the Navigator | done | @alissonvale | `main` (`e54d35ce`) |
| — | [CR212](rs016-ongoing-product-improvements-and-adjustments/cr212-fold-a-finished-turns-actions-into-one-line.md) | RS016 | Fold a Finished Turn's Actions Into One Line | done | @alissonvale | `main` (`a05abf83`) |
| — | [CR213](rs016-ongoing-product-improvements-and-adjustments/cr213-let-the-persona-speak-beside-its-words.md) | RS016 | Let the Persona Speak Beside Its Words | done | @alissonvale | `main` (`a05abf83`, `162b6ef9`) |
| — | [CR206](rs016-ongoing-product-improvements-and-adjustments/cr206-work-only-with-conversations-nautilus-created.md) | RS016 | Work Only With Conversations Nautilus Created | done | @alissonvale | `main` (`6aaf505b`) |
| — | [CR207](rs016-ongoing-product-improvements-and-adjustments/cr207-create-a-conversation-in-the-journey-whose-new-was-pressed.md) | RS016 | Create a Conversation in the Journey Whose New Was Pressed | done | @alissonvale | `main` (`75382d16`) |
| — | [CR208](rs028-journey-management/cr208-align-a-nested-journeys-conversations-under-it.md) | RS028 | Align a Nested Journey's Conversations Under It | done | @alissonvale | `main` (`75382d16`) |
| — | [CR209](rs028-journey-management/cr209-make-the-working-folder-line-readable-on-light-themes.md) | RS028 | Make the Working Folder Line Readable on Light Themes | done | @alissonvale | `main` (`75382d16`) |
| — | [CR210](rs016-ongoing-product-improvements-and-adjustments/cr210-count-a-new-conversations-first-turns.md) | RS016 | Count a New Conversation's First Turns | done | @alissonvale | `main` (`66b289cb`) |
| — | [CR211](rs016-ongoing-product-improvements-and-adjustments/cr211-hide-a-persona-signature-between-two-comments.md) | RS016 | Hide a Persona Signature Between Two Comments | done | @alissonvale | `main` (`6d5d0b3f`) |
| 4 | [CR099](rs028-journey-management/cr099-allow-safe-editing-during-another-journeys-work.md) | RS028 | Allow Safe Editing During Another Journey's Work | done | @alissonvale | `main` (`03e38bbc`) |
| 5 | [CR098](rs028-journey-management/cr098-allow-a-journey-to-be-reparented.md) | RS028 | Allow a Journey to Be Reparented | done | @alissonvale | absorbed by CR203 |
| 6 | [CR100](rs021-ux-pre-beta-evolution/cr100-make-journey-image-updates-supported.md) | RS021 | Make Journey Image Updates Supported | done | @alissonvale | CV-010.DS-005 slice 4b |
| 7 | [CR113](rs021-ux-pre-beta-evolution/cr113-make-composer-typing-responsive-in-large-journeys.md) | RS021 | Make Composer Typing Responsive in Large Journeys | done | @alissonvale | `refinement/rs021-cr113-rs016-cr115-typing-responsiveness` |
| 8 | [CR114](rs021-ux-pre-beta-evolution/cr114-make-the-current-segment-the-default-working-set.md) | RS021 | Make the Current Segment the Default Working Set | done | @alissonvale | `refinement/rs021-cr114-current-segment-working-set` |
| 9 | [CR115](rs016-ongoing-product-improvements-and-adjustments/cr115-stop-the-idle-post-terminal-recovery-loop.md) | RS016 | Stop the Idle Post-Terminal Recovery Loop | done | @alissonvale | `refinement/rs021-cr113-rs016-cr115-typing-responsiveness` |
| 10 | [CR104](rs021-ux-pre-beta-evolution/cr104-make-compaction-failures-actionable-and-expirable.md) | RS021 | Make Compaction Failures Actionable and Expirable | done | @alissonvale | `refinement/rs021-cr104-actionable-compaction-failures` |
| 11 | [CR103](rs021-ux-pre-beta-evolution/cr103-give-the-composer-model-status-a-human-register.md) | RS021 | Give the Composer Model Status a Human Register | done | @alissonvale | `refinement/rs021-cr103-human-model-status` |
| 12 | [CR102](rs021-ux-pre-beta-evolution/cr102-make-sidebar-progress-signals-legible.md) | RS021 | Make Sidebar Progress Signals Legible | done | @alissonvale | `refinement/rs021-cr102-sidebar-progress` |
| 13 | [CR106](rs021-ux-pre-beta-evolution/cr106-use-green-for-ready-completion-signals.md) | RS021 | Use Green for Ready Completion Signals | done | @alissonvale | `refinement/rs021-cr106-ready-green` |
| 14 | [CR101](rs021-ux-pre-beta-evolution/cr101-restore-window-geometry.md) | RS021 | Restore Window Geometry | done | @alissonvale | `refinement/rs021-cr101-window-geometry` |
| 15 | [CR096](rs016-ongoing-product-improvements-and-adjustments/cr096-verify-the-published-download-alias.md) | RS016 | Verify the Published Download Alias | done | @alissonvale | `refinement/rs016-cr096-download-alias-verification` |
| 16 | [CR095](rs016-ongoing-product-improvements-and-adjustments/cr095-record-each-journey-binding-repair-as-durable-evidence.md) | RS016 | Record Each Journey Binding Repair as Durable Evidence | done | @alissonvale | `refinement/rs016-cr093-cr095-journey-binding-defense` |
| 17 | [CR093](rs016-ongoing-product-improvements-and-adjustments/cr093-defend-the-mirror-conversation-journey-binding.md) | RS016 | Defend the Mirror Conversation Journey Binding | done | @alissonvale | `refinement/rs016-cr093-cr095-journey-binding-defense` |
| 18 | [CR094](rs022-mirror-core-debts/cr094-mirror-mode-activation-rebinds-desktop-conversation-journey.md) | RS022 | Mirror Mode Activation Rebinds a Desktop Conversation's Journey | promoted | — | Core CR216, PR #79 (`304f43f0`), v0.44.1; v0.4.0-alpha.19 |
| 19 | [CR086](rs021-ux-pre-beta-evolution/cr086-suppress-transient-synchronization-notices.md) | RS021 | Suppress Transient Synchronization Notices | done | @alissonvale | `refinement/rs021-cr086-suppress-transient-sync-notice` |
| 20 | [CR087](rs021-ux-pre-beta-evolution/cr087-project-the-visible-user-request-exactly.md) | RS021 | Project the Visible User Request Exactly | done | @alissonvale | `refinement/rs021-cr087-idempotent-outbox-enqueue` |
| 21 | [CR088](rs021-ux-pre-beta-evolution/cr088-stop-flashing-the-preserved-attempt-panel.md) | RS021 | Stop Flashing the Preserved Attempt Panel | done | @alissonvale | `refinement/rs021-cr088-preserved-attempt-panel` |
| 22 | [CR089](rs021-ux-pre-beta-evolution/cr089-preserve-the-interrupted-partial-response.md) | RS021 | Preserve the Interrupted Partial Response | done | @alissonvale | `refinement/rs021-cr089-preserve-interrupted-partial-response` |
| 23 | [CR084](rs021-ux-pre-beta-evolution/cr084-recenter-to-conversation-end.md) | RS021 | Recenter to Conversation End | done | @alissonvale | `refinement/rs021-cr084-recenter-to-end` |
| 24 | [CR090](rs021-ux-pre-beta-evolution/cr090-run-scoped-model-authority.md) | RS021 | Run-Scoped Model Authority | done | @alissonvale | `refinement/rs021-cr090-run-scoped-model-authority` |
| 25 | [CR078](rs021-ux-pre-beta-evolution/cr078-model-intents.md) | RS021 | Model Intents | done | @alissonvale | `refinement/rs021-cr078-model-intents` |
| 26 | [CR091](rs021-ux-pre-beta-evolution/cr091-attribute-each-response-to-its-model.md) | RS021 | Attribute Each Response to Its Model | done | @alissonvale | `refinement/rs021-cr091-response-model-attribution` |
| 27 | [CR081](rs021-ux-pre-beta-evolution/cr081-agent-running-animation.md) | RS021 | Agent Running Animation | done | @alissonvale | `refinement/rs021-cr081-agent-running-animation` |
| 28 | [CR083](rs021-ux-pre-beta-evolution/cr083-agent-comments-continuity.md) | RS021 | Agent Comments Continuity | done | @alissonvale | `refinement/rs021-cr083-agent-comments-continuity` |
| 29 | [CR082](rs021-ux-pre-beta-evolution/cr082-collapsed-sidebar-polish.md) | RS021 | Collapsed Sidebar Polish | done | @alissonvale | `refinement/rs021-cr082-collapsed-sidebar-polish` |
| 30 | [CR085](rs021-ux-pre-beta-evolution/cr085-close-without-quitting.md) | RS021 | Close Without Quitting | done | @alissonvale | `refinement/rs021-cr085-close-without-quitting` |
| 31 | [CR079](rs021-ux-pre-beta-evolution/cr079-deep-context-stats-analysis.md) | RS021 | Always Legible Context Reading | done | @alissonvale | `refinement/rs021-cr079-deep-context-stats-analysis` |
| 32 | [CR080](rs021-ux-pre-beta-evolution/cr080-compaction-chapters.md) | RS021 | Compaction Chapters | done | @alissonvale | `refinement/rs021-cr080-compaction-chapters` |
| 33 | [CR092](rs021-ux-pre-beta-evolution/cr092-float-the-recenter-control-over-the-conversation.md) | RS021 | Float the Recenter Control Over the Conversation | done | @alissonvale | `refinement/rs021-cr092-floating-recenter-control` |
| 34 | [CR077](rs016-ongoing-product-improvements-and-adjustments/cr077-reconstruct-reasoning-from-pi-session-evidence.md) | RS016 | Reconstruct Reasoning from Pi Session Evidence | done | @alissonvale | `refinement/rs016-cr077-reconstruct-reasoning` |
| 35 | [CR076](rs016-ongoing-product-improvements-and-adjustments/cr076-surface-the-thinking-process-of-every-model.md) | RS016 | Surface the Thinking Process of Every Model | done | @alissonvale | `refinement/rs016-cr076-model-agnostic-reasoning` |
| 36 | [CR075](rs016-ongoing-product-improvements-and-adjustments/cr075-serve-the-latest-release-to-every-installed-version.md) | RS016 | Serve the Latest Release to Every Installed Version | done | @alissonvale | `refinement/rs016-cr075-update-to-latest` |
| 37 | [CR074](rs016-ongoing-product-improvements-and-adjustments/cr074-one-command-deterministic-release-deployment.md) | RS016 | One-Command Deterministic Release Deployment | done | @alissonvale | `refinement/rs016-cr074-one-command-release-deploy` |
| 38 | [CR070](rs016-ongoing-product-improvements-and-adjustments/cr070-restore-visibility-of-pre-agent-send-rejection.md) | RS016 | Restore Visibility of Pre-Agent Send Rejection | done | @alissonvale | `refinement/rs016-cr070-unsent-notice-visibility` |
| 39 | [CR072](rs016-ongoing-product-improvements-and-adjustments/cr072-load-navigator-approved-provider-extensions-explicitly.md) | RS016 | Load Navigator-Approved Provider Extensions Explicitly | done | @alissonvale | `refinement/rs016-cr072-global-pi-extensions` |
| 40 | [CR071](rs016-ongoing-product-improvements-and-adjustments/cr071-stop-offering-models-the-desktop-invocation-cannot-run.md) | RS016 | Stop Offering Models the Desktop Invocation Cannot Run | done | @alissonvale | `refinement/rs016-cr071-unavailable-models` |
| 41 | [CR054](rs016-ongoing-product-improvements-and-adjustments/cr054-surface-provider-terminal-errors-in-the-gui.md) | RS016 | Surface Provider Terminal Errors in the GUI | done | @alissonvale | `refinement/rs016-cr054-provider-terminal-errors` |
| 42 | [CR073](rs016-ongoing-product-improvements-and-adjustments/cr073-surface-stalled-provider-streams.md) | RS016 | Surface Stalled Provider Streams | dismissed | — | — |
| 43 | [CR053](rs016-ongoing-product-improvements-and-adjustments/cr053-clarify-effective-model-in-agent-arguments-settings.md) | RS016 | Clarify Effective Model in Agent Arguments Settings | done | @alissonvale | `refinement/rs016-cr053-effective-model-clarity` |
| — | [CR068](rs020-convergent-turn-synchronization/cr068-accept-the-frictionless-conversation-through-release-shaped-validation.md) | RS020 | Accept the Frictionless Conversation Through Release-Shaped Validation | done | @alissonvale | `refinement/rs020-cr068-release-shaped-acceptance` |
| — | [CR069](rs016-ongoing-product-improvements-and-adjustments/cr069-stop-presenting-non-fatal-provider-warnings-as-unsent-messages.md) | RS016 | Stop Presenting Non-Fatal Provider Warnings as Unsent Messages | done | @alissonvale | `refinement/rs016-cr069-non-fatal-provider-warnings` |
| — | [CR067](rs020-convergent-turn-synchronization/cr067-unify-recovery-into-one-idempotent-convergence-routine.md) | RS020 | Unify Recovery into One Idempotent Convergence Routine | done | @alissonvale | `refinement/rs020-cr067-unified-convergence` |
| — | [CR066](rs020-convergent-turn-synchronization/cr066-extract-a-serialized-turn-finalization-coordinator-from-the-renderer.md) | RS020 | Extract a Serialized Turn Finalization Coordinator from the Renderer | done | @alissonvale | `refinement/rs020-cr066-finalization-coordinator` |
| — | [CR065](rs020-convergent-turn-synchronization/cr065-derive-synchronization-status-from-durable-evidence-only.md) | RS020 | Derive Synchronization Status from Durable Evidence Only | done | @alissonvale | `refinement/rs020-cr065-durable-sync-status` |
| — | [CR064](rs020-convergent-turn-synchronization/cr064-encode-the-multi-turn-happy-path-as-an-executable-contract.md) | RS020 | Encode the Multi-Turn Happy Path as an Executable Contract | done | @alissonvale | `refinement/rs020-cr064-happy-path-contract` |
| — | [CR063](rs016-ongoing-product-improvements-and-adjustments/cr063-align-sync-recovery-notice-with-presented-conversation.md) | RS016 | Align Synchronization Recovery Notice with the Presented Conversation | promoted | @alissonvale | `RS020 / CR064–CR065` |
| — | [CR062](rs016-ongoing-product-improvements-and-adjustments/cr062-make-post-terminal-finalization-self-healing-and-actionable.md) | RS016 | Make Post-Terminal Finalization Self-Healing and Actionable | done | @alissonvale | `refinement/rs016-cr062-post-terminal-self-healing` |
| — | [CR061](rs016-ongoing-product-improvements-and-adjustments/cr061-reconcile-mirror-append-timestamp-idempotency.md) | RS016 | Reconcile Mirror Append Timestamp Idempotency | done | @alissonvale | `refinement/rs016-cr061-mirror-timestamp-idempotency` |
| — | [CR060](rs019-post-terminal-continuity/cr060-rehearse-non-blocking-post-terminal-continuity.md) | RS019 | Rehearse Non-Blocking Post-Terminal Continuity | done | @alissonvale | `refinement/rs019-cr060-post-terminal-rehearsal` |
| — | [CR059](rs019-post-terminal-continuity/cr059-make-post-terminal-settlement-independent-and-run-scoped.md) | RS019 | Make Post-Terminal Settlement Independent and Run-Scoped | done | @alissonvale | `refinement/rs019-cr059-run-scoped-settlement` |
| — | [CR058](rs019-post-terminal-continuity/cr058-remove-post-terminal-journal-state-from-conversation-admission.md) | RS019 | Remove Post-Terminal Journal State from Conversation Admission | done | @alissonvale | `refinement/rs019-cr058-journal-admission-release` |
| — | [CR057](rs019-post-terminal-continuity/cr057-separate-native-terminalization-from-journey-occupancy.md) | RS019 | Separate Native Terminalization from Journey Occupancy | done | @alissonvale | `refinement/rs019-cr057-terminal-occupancy-release` |
| — | [CR056](rs016-ongoing-product-improvements-and-adjustments/cr056-release-composer-after-completed-terminal-durable-lease.md) | RS016 | Release Composer After Completed Terminal-Durable Lease | promoted | — | `RS019 / CR057` |
| — | [CR055](rs016-ongoing-product-improvements-and-adjustments/cr055-release-composer-after-terminal-provider-error.md) | RS016 | Release Composer After Terminal Provider Error | done | @alissonvale | `refinement/rs016-cr055-provider-error-composer-release` |
| — | [CR052](rs016-ongoing-product-improvements-and-adjustments/cr052-ship-generation-ready-notice-contrast-in-light-themes.md) | RS016 | Ship Generation-Ready Notice Contrast in Light Themes | done | @alissonvale | `refinement/rs016-cr052-generation-ready-notice-contrast` |
| — | [CR038](rs016-ongoing-product-improvements-and-adjustments/cr038-coalesce-composer-draft-persistence.md) | RS016 | Coalesce composer draft persistence | done | @alissonvale | `refinement/rs016-cr038-coalesced-composer-drafts` |
| — | [CR049](rs018-terminal-aligned-conversation-continuity/cr049-complete-the-release-shaped-rs018-acceptance-route.md) | RS018 | Complete the Release-Shaped RS018 Acceptance Route | done | @alissonvale | `refinement/rs018-cr049-release-shaped-acceptance` |
| — | [CR051](rs018-terminal-aligned-conversation-continuity/cr051-repair-post-native-terminal-delivery-debt-from-pi-evidence.md) | RS018 | Repair Post-Native Terminal Delivery Debt from Pi Evidence | done | @alissonvale | `refinement/rs018-cr051-pi-backed-terminal-delivery-repair` |
| — | [CR050](rs018-terminal-aligned-conversation-continuity/cr050-accept-failed-native-leaves-as-interrupted-attempt-evidence.md) | RS018 | Accept Failed Native Leaves as Interrupted-Attempt Evidence | done | @alissonvale | `refinement/rs018-cr050-failed-native-leaf-evidence` |
| — | [CR048](rs018-terminal-aligned-conversation-continuity/cr048-explain-interrupted-native-attempts-without-blocking-continuity.md) | RS018 | Explain Interrupted Native Attempts Without Blocking Continuity | done | @alissonvale | `refinement/rs018-cr048-interrupted-attempt-notice` |
| — | [CR047](rs018-terminal-aligned-conversation-continuity/cr047-rehearse-terminal-aligned-continuity-under-failure.md) | RS018 | Rehearse Terminal-Aligned Continuity Under Failure | done | @alissonvale | `refinement/rs018-cr047-continuity-endurance-rehearsal` |
| — | [CR046](rs018-terminal-aligned-conversation-continuity/cr046-make-the-conversation-surface-pi-backed.md) | RS018 | Make the Conversation Surface Pi-Backed | done | @alissonvale | `refinement/rs018-cr046-pi-backed-conversation-surface` |
| — | [CR045](rs018-terminal-aligned-conversation-continuity/cr045-make-pre-agent-staging-non-authoritative.md) | RS018 | Make Pre-Agent Staging Non-Authoritative | done | @alissonvale | `refinement/rs018-cr045-pre-agent-staging-atomicity` |
| — | [CR044](rs018-terminal-aligned-conversation-continuity/cr044-materialize-mirror-delivery-debt-before-journal-pruning.md) | RS018 | Materialize Mirror Delivery Debt Before Journal Pruning | done | @alissonvale | `refinement/rs018-cr044-self-contained-mirror-delivery-debt` |
| — | [CR043](rs018-terminal-aligned-conversation-continuity/cr043-keep-bounded-turn-journal-retention-non-blocking.md) | RS018 | Keep Bounded Turn Journal Retention Non-Blocking | done | @alissonvale | `refinement/rs018-cr043-non-blocking-journal-retention` |
| — | [CR042](rs018-terminal-aligned-conversation-continuity/cr042-decouple-successor-admission-from-desktop-projections.md) | RS018 | Decouple Successor Admission from Desktop Projections | done | @alissonvale | `refinement/rs018-cr042-projection-independent-admission` |
| — | [CR041](rs018-terminal-aligned-conversation-continuity/cr041-reconstruct-desktop-conversations-from-pi-session.md) | RS018 | Reconstruct Desktop Conversations from the Pi Session | done | @alissonvale | `refinement/rs018-cr041-pi-session-transcript` |
| — | [CR040](rs018-terminal-aligned-conversation-continuity/cr040-establish-terminal-aligned-conversation-authority-contract.md) | RS018 | Establish the Terminal-Aligned Conversation Authority Contract | done | @alissonvale | `refinement/rs018-cr040-terminal-aligned-authority` |
| — | [CR039](rs016-ongoing-product-improvements-and-adjustments/cr039-make-mirror-synchronization-recovery-actionable.md) | RS016 | Make Mirror synchronization recovery actionable | promoted | — | `RS018 / CR040` |
| — | [CR037](rs016-ongoing-product-improvements-and-adjustments/cr037-confirm-app-closure-while-agents-are-working.md) | RS016 | Confirm app closure while agents are working | done | @alissonvale | `refinement/rs016-cr037-confirm-app-closure` |
| — | [CR036](rs016-ongoing-product-improvements-and-adjustments/cr036-restore-generation-ready-notice-contrast-in-light-themes.md) | RS016 | Restore generation-ready notice contrast in light themes | done | @alissonvale | `refinement/rs016-cr036-generation-ready-notice-contrast` |
| — | [CR030](rs016-ongoing-product-improvements-and-adjustments/cr030-restore-journey-expansion-arrow-contrast-in-light-themes.md) | RS016 | Restore Journey expansion arrow contrast in light themes | done | @alissonvale | `refinement/rs016-cr030-journey-expansion-arrow-contrast` |
| — | [CR035](rs017-reliable-agent-access/cr035-make-journey-authority-proportional.md) | RS017 | Make Journey Authority Proportional to the Operation | done | @alissonvale | `refinement/rs017-cr035-proportional-journey-authority` |
| — | [CR034](rs017-reliable-agent-access/cr034-replace-generic-retry-with-explicit-recovery-routes.md) | RS017 | Replace Generic Retry with Explicit Recovery Routes | done | @alissonvale | `refinement/rs017-cr034-explicit-recovery-routes` |
| — | [CR033](rs017-reliable-agent-access/cr033-separate-local-completion-from-mirror-synchronization.md) | RS017 | Separate Local Turn Completion from Mirror Synchronization | done | @alissonvale | `refinement/rs017-cr033-local-completion` |
| — | [CR032](rs017-reliable-agent-access/cr032-establish-conversation-availability-contract.md) | RS017 | Establish the Conversation Availability Contract | done | @alissonvale | `refinement/rs017-cr032-conversation-availability-contract` |
| — | [CR031](rs016-ongoing-product-improvements-and-adjustments/cr031-recover-from-unrestorable-previous-response.md) | RS016 | Recover from unrestorable previous response | promoted | @alissonvale | `refinement/rs016-cr031-unrestorable-response-recovery` |
| — | [CR029](rs016-ongoing-product-improvements-and-adjustments/cr029-restore-responsiveness-for-long-conversations.md) | RS016 | Restore responsiveness for long conversations | done | @alissonvale | `refinement/rs016-cr029-long-conversation-responsiveness` |
| — | [CR028](rs015-light-theme-interaction-contrast/cr028-restore-search-and-pending-file-contrast-in-light-themes.md) | RS015 | Restore search and pending-file contrast in light themes | done | @alissonvale | `refinement/rs015-cr028-light-theme-interaction-contrast` |
| — | [CR027](rs014-transient-composer-notices/cr027-auto-dismiss-transient-composer-notices.md) | RS014 | Auto-dismiss transient composer notices | done | @alissonvale | `refinement/rs014-cr027-transient-composer-notices` |
| — | [CR026](rs013-roadmap-baseline-reconciliation/cr026-reconcile-delivered-baseline-and-open-next-product-horizon.md) | RS013 | Reconcile delivered baseline and open the next product horizon | done | @alissonvale | `refinement/rs013-cr026-roadmap-baseline-reconciliation` |
| — | [CR014](unassigned/cr014-make-mirror-mind-site-repository-private.md) | — | Make Mirror Mind site repository private | done | — | — |
| — | [CR003](unassigned/cr003-generate-private-test-release-v0-1-1-test-1.md) | — | Generate private test release v0.1.1-test.1 | done | — | — |
| — | [CR025](rs012-post-release-conversation-action-corrections/cr025-separate-compound-and-empty-action-boundaries.md) | RS012 | Separate compound and empty action boundaries | done | — | — |
| — | [CR023](rs011-conversation-surface-semantic-composition/cr023-make-highlighted-blocks-consistently-copyable.md) | RS011 | Make highlighted blocks consistently copyable | done | @alissonvale | `refinement/rs011-cr023-semantic-code-block-copy` |
| — | [CR022](rs011-conversation-surface-semantic-composition/cr022-govern-action-tool-and-turn-disclosure.md) | RS011 | Govern action, tool, and turn disclosure | done | @alissonvale | `refinement/rs011-cr022-action-turn-disclosure` |
| — | [CR021](rs011-conversation-surface-semantic-composition/cr021-compose-agent-turns-into-semantic-groups.md) | RS011 | Compose agent turns into semantic groups | done | @alissonvale | `refinement/rs011-cr021-semantic-turn-composition` |
| — | [CR024](rs011-conversation-surface-semantic-composition/cr024-prevent-agent-output-flicker-when-turn-settles.md) | RS011 | Prevent agent output flicker when a turn settles | done | @alissonvale | `refinement/rs011-cr024-output-settlement-flicker` |
| — | [CR020](rs009-alpha-mirror-desktop-usage-feedback/cr020-tighten-journey-sidebar-header-layout.md) | RS009 | Tighten Journey sidebar header layout | done | @alissonvale | `refinement/rs009-cr010-shift-enter-line-breaks` |
| — | [CR018](rs009-alpha-mirror-desktop-usage-feedback/cr018-make-user-channel-source-build-updater-contract-explicit.md) | RS009 | Make user-channel source build updater contract explicit | done | @alissonvale | `refinement/rs009-cr010-shift-enter-line-breaks` |
| — | [CR016](rs009-alpha-mirror-desktop-usage-feedback/cr016-improve-light-theme-button-label-contrast-after-journey-start.md) | RS009 | Improve light-theme button label contrast after journey start | done | @alissonvale | `refinement/rs009-cr010-shift-enter-line-breaks` |
| — | [CR015](rs009-alpha-mirror-desktop-usage-feedback/cr015-add-artifact-tree-reload-and-investigate-missing-folders.md) | RS009 | Add artifact tree reload and investigate missing folders | done | @alissonvale | `refinement/rs009-cr010-shift-enter-line-breaks` |
| — | [CR012](rs009-alpha-mirror-desktop-usage-feedback/cr012-replace-completion-messages-with-finishing-status.md) | RS009 | Replace completion messages with Finishing status | done | @alissonvale | `refinement/rs009-cr010-shift-enter-line-breaks` |
| — | [CR019](rs009-alpha-mirror-desktop-usage-feedback/cr019-settle-provider-errors-without-permanent-working-state.md) | RS009 | Settle provider errors without permanent Working state | done | @alissonvale | `refinement/rs009-cr010-shift-enter-line-breaks` |
| — | [CR011](rs009-alpha-mirror-desktop-usage-feedback/cr011-context-usage-percentage-is-slow-or-missing.md) | RS009 | Context usage percentage is slow or missing | done | @alissonvale | `refinement/rs009-cr010-shift-enter-line-breaks` |
| — | [CR017](rs009-alpha-mirror-desktop-usage-feedback/cr017-keep-development-bundle-independent-from-updater-configuration.md) | RS009 | Keep development bundle independent from updater configuration | done | @alissonvale | `refinement/rs009-cr010-shift-enter-line-breaks` |
| — | [CR010](rs009-alpha-mirror-desktop-usage-feedback/cr010-composer-shift-enter-line-breaks-are-not-rendered-in-chat.md) | RS009 | Composer Shift+Enter line breaks are not rendered in chat | done | @alissonvale | `refinement/rs009-cr010-shift-enter-line-breaks` |
| — | [CR013](rs010-bilingual-website-repository-extraction/cr013-move-mirror-mind-site-into-bilingual-repository.md) | RS010 | Move Mirror Mind site into bilingual repository | done | — | — |
| — | [CR009](rs008-mirrormind-sh-landing-page/cr009-implement-mirrormind-sh-landing-page.md) | RS008 | Implement mirrormind.sh landing page | done | — | — |
| — | [CR008](rs007-repository-publication-and-windows-handoff/cr008-publish-repository-and-windows-manual-build-handoff.md) | RS007 | Publish repository and Windows manual build handoff | done | — | — |
| — | [CR007](rs006-windows-manual-build-handoff/cr007-document-simple-windows-manual-build-path.md) | RS006 | Document simple Windows manual build path | done | — | — |
| — | [CR006](rs005-private-alpha-endpoint-publication/cr006-publish-alpha-v0-2-0-alpha-1-to-private-endpoint.md) | RS005 | Publish alpha v0.2.0-alpha.1 to private endpoint | done | — | — |
| — | [CR005](rs004-governed-alpha-release-candidate/cr005-prepare-alpha-release-candidate-v0-2-0-alpha-1.md) | RS004 | Prepare alpha release candidate v0.2.0-alpha.1 | done | — | — |
| — | [CR004](rs003-alpha-channel-governance/cr004-define-alpha-channel-governance.md) | RS003 | Define alpha channel governance | done | — | — |
| — | [CR002](rs002-mirror-desktop-release-notes-generation/cr002-generate-mirror-desktop-release-notes-like-mirror-core.md) | RS002 | Generate Mirror Desktop release notes like Mirror Core | done | — | — |
| — | [CR001](rs001-signed-updater-channel-validation/cr001-configure-signed-updater-channel-before-real-self-update-validation.md) | RS001 | Configure signed updater channel before real self-update validation | done | — | — |
## Status Vocabulary

Refinement Story:

```text
proposed | active | parked | closed
```

Change Request:

```text
captured | planned | in_progress | blocked | validated | done | parked | rejected | promoted | dismissed
```

Detailed phase history belongs in the CR document. The index records only the current
canonical status.

## Collaboration Convention

The complete route is defined in the [Collaborative Refinement Protocol](collaboration-protocol.md).

- `Driver` names one explicitly assigned human contributor.
- `Delivery` is a pull request link when one exists, otherwise a backticked Git branch.
- The canonical empty value is `—`.
- An `in_progress`, `blocked`, or `validated` CR must record both Driver and Delivery.
- Assignment, reassignment, commit, push, merge, publication, and release remain explicit
  Navigator decisions.

## Artifact Convention

- IDs are stable, project-wide `RSNNN` and `CRNNN` identifiers.
- Each RS owns one directory and one `index.md`.
- Each CR is one evolving Markdown document inside its RS directory.
- Legacy unassigned captures are preserved in `unassigned/`; new captures require an
  explicit RS target.
- Git owns history, collaboration, conflict resolution, and recovery.
- No document grants commit, push, merge, publication, or release authority.

## Pull requests integrated without a CR

The light route of `collaboration-protocol.md`. The pull request is the record; this table only places it.

| PR | Title | Author | Merge | Integrated |
|---|---|---|---|---|
| #46 | Ship the MIT licence with the app | @rodrigoimmaginario | `5a1e5e18` | 2026-12-16 |
| #49 | Read the person's Pi settings past a UTF-8 byte order mark, so MCP servers are not switched off silently | @rodrigoimmaginario | `4ba73b51` | 2026-12-16 |
| #51 | Keep a Journey's conversation when its interrupted request was files alone | @rodrigoimmaginario | `e9707bf8` | 2026-12-16, validated by the Navigator in the dev app |
| #48 | Windows: a turn reaches the Node.js installer's npx and winget's commands, so MCP servers start | @rodrigoimmaginario | `def28217` | 2026-12-16, on the author's Windows evidence and green Windows CI (the macOS job was cancelled without a runner; the change is `cfg(windows)`) |
| #45 | New Journey: the first Journey on a new machine is made under the parent the form opens with | @rodrigoimmaginario | `4e402de8` | 2026-12-16, on the author's Windows evidence and the tests run on the Navigator's Mac (the macOS CI job was cancelled twice without a runner); not seen in the dev app |
| #47 | Conversation: coming back to a Journey shows its last message | @rodrigoimmaginario | `98dfbe29` | 2026-12-16, on the author's Windows measurements, green Windows CI and the suite on the merged `main`; not seen on a Mac (see CR372 for what it leaves open) |
| #50 | Windows: carry npm and npx beside the embedded Node, so an npx-started MCP server needs no Node of the person's | @rodrigoimmaginario | `f1815430` | 2026-12-16, on the author's Windows evidence and the green Windows build with its install smoke (the macOS job was cancelled without a runner); the first use of `npx -y` can outlast Pi's 60 s, which the release note says |
| #52 | Show the usage limits of the selected model's account (Claude and ChatGPT sign-ins), as a choice in Settings > Advanced, None by default, with a details window | @rodrigoimmaginario | `204020c7` | 2026-12-16, on the author's Windows measurements, the displays and the details window built with the Navigator and validated in the dev app on macOS, green CI on both jobs, suite on the merged `main`; the live reading with Claude through Claude Code, a Codex warning and a Codex stream over SSE were not seen |
| #53 | Keep the update popover within the window, and show its highlights as text | @rodrigoimmaginario | `d619d96f` | 2026-12-18, on the author's Windows measurements at three window heights, green CI on both jobs and the suite on the merged `main`; not seen on a Mac |
