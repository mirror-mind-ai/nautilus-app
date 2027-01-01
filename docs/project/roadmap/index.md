# Mirror Desktop Roadmap

**Status:** active
**Method:** Ariad
**Lineage:** transferred from `nautilus-harness`

## What This Is

This roadmap governs Mirror Desktop as the first-party desktop application body for Mirror Mind.

The former Nautilus Harness roadmap proved the first semantic bridge: the Tauri app can talk to Pi, receive live responses, normalize output, project grammar, and render rich assistant messages. It then established operability, made Mirror the causal context substrate, integrated Nautilus method projections and stabilized dedicated Journey-bound threads. Mirror Desktop carries this application body forward under the canonical `mirror-mind-ai/mirror-desktop` repository.

The guiding question has shifted: can Mirror Mind offer a durable desktop home where a person operates real Journeys, changes altitude over the same territory, and recognizes how activity becomes direction, realization and value?

The transfer record is [Nautilus Harness to Mirror Desktop Transfer](../history/nautilus-harness-transfer.md). The founding exploratory handoff is [Mirror Desktop: Core, Installer and Tauri App Migration](../explorations/mirror-desktop-core-installer-and-tauri-app-migration/). Smaller product corrections and usage feedback are governed by the canonical [Refinement Workbench](../refinement/index.md).

## Capability Values

| Code | Capability Value | Outcome | Status |
|------|------------------|---------|--------|
| [CV-001](cv-001-operable-agent-cockpit/index.md) | Operable Agent Cockpit | Mirror Desktop is a usable desktop cockpit for running Pi-backed agent conversations with local session control, provider configuration, run control and durable history | ✅ Done |
| [CV-002](cv-002-mirror-integration/index.md) | Mirror Integration | Harness becomes the desktop projection of the essential Pi/Mirror operational loop and context lifecycle | ✅ Done |
| [CV-003](cv-003-nautilus-method-integration/index.md) | Nautilus Method Integration | Harness lets the Navigator inhabit one Journey at operational, tactical and strategic altitudes | ✅ Done |
| [CV-004](cv-004-dedicated-nautilus-journey-thread/index.md) | Dedicated Nautilus Journey Thread | Every Journey owns one Nautilus thread whose active generation is a dedicated, Journey-activated Pi/Mirror pair, independent from conversations in other environments | ✅ Done |
| [CV-005](cv-005-private-macos-alpha/index.md) | Private macOS Alpha | A maintainer can privately deliver a verified revision-bound macOS bundle that authorized testers connect to their own Mirror and operate without Nautilus product identity | ✅ Done |
| [CV-006](cv-006-versioned-macos-release/index.md) | Versioned macOS Release | A repeatable release process associates a macOS bundle, checksum and provenance with an immutable Git tag and source revision | ✅ Done |
| [CV-007](cv-007-trusted-self-update/index.md) | Trusted Self-Update | Mirror Desktop can verify and apply an authorized compatible release while preserving application and Mirror rollback and explain what is new in the offered release | ✅ Done |
| [CV-008](cv-008-conversation-spaces/index.md) | Conversation Spaces | Navigator can steer active work, operate more Journey turns concurrently, converse through Journey, conversation or persona destinations, search and navigate durable Conversation history and compose prompts by voice without weakening durable authority | ✅ Done |
| [CV-009](cv-009-trusted-macos-distribution/index.md) | Trusted macOS Distribution | Mirror Desktop can produce a repeatable macOS release artifact signed in Software Zen's Apple developer identity, accepted by Apple notarization, stapled for offline Gatekeeper verification and connected to the existing release provenance and updater trust boundaries without exposing credentials or widening distribution implicitly | 🟡 Planned |
| [CV-010](cv-010-first-run-assistant/index.md) | First-Run Assistant | A person opening Mirror Desktop for the first time is guided, without a terminal, from launch to a first answered turn: an existing Mirror is found and connected, and what is missing is installed and configured with them | ✅ Done |
| [CV-011](cv-011-embedded-pi/index.md) | Embedded Pi | Mirror Desktop hosts Pi inside the app, as it hosts the TypeScript Mirror, instead of installing a Pi CLI and running it as a separate process | ⚪ Discarded |
| [CV-012](cv-012-a-canonical-core-and-extensions/index.md) | A Canonical Core and Extensions | The app ships a minimal canonical set (Journey management, persona management, conversations by Journey and by persona); everything else, starting with the Context Map and the Agent Canvas, is an extension the person turns on or off | ⚪ Discarded |
| [CV-013](cv-013-nautilus-for-mirror/index.md) | Nautilus for Mirror | The app is renamed from Mirror Desktop to Nautilus for Mirror, one front end among others for the Mirror Core | ✅ Done |
| [CV-014](cv-014-a-demonstration-video/index.md) | A Demonstration Video | A short narrated video shows a new person what Nautilus does, recorded by the agent from a script in the real interface and reviewed by the Navigator before publication | ⚪ Discarded |
| [CV-015](cv-015-personas-beside-journeys/index.md) | Personas Beside Journeys | A persona is a place beside the Journeys: opened from the Personas tab, it holds one continuous conversation that sees the Journeys in motion and works at a desk of its own, set up on first use with a briefing in the Core; its journal, prompt and settings are in reach, and what is learned there returns to the Journeys it concerns | ✅ Done |
| [CV-016](cv-016-nautilus-on-linux/index.md) | Nautilus on Linux | A person on a common Linux desktop installs Nautilus for Mirror as one file, connects to their Mirror and works in their Journeys with updates, and is told plainly what the Linux build does not yet do | ✅ Done |
| [CV-017](cv-017-journeys-ready-to-work-in/index.md) | Journeys Ready to Work In | A person who creates a Journey and presses Start and set up finds it ready to work in: its own folder, the project, process and product files, a briefing around a working agreement in the Journey's language, and a canvas from the first day | ✅ Done |
| [CV-018](cv-018-nautilus-on-apple-silicon/index.md) | Nautilus on Apple Silicon | A person with an Apple chip Mac downloads the build made for it from the site and updates it from the app with the archive of the same architecture, while Intel and Windows are served as before | ✅ Done |
| [CV-019](cv-019-the-nautilus-manual/index.md) | The Nautilus Manual | One manual, read two ways: on GitHub by a person, and, in its essential part shipped with the app, by the agent inside it, which answers questions about the product and its technical side without access to the repository | ✅ Done, 2026-12-20 |
| [CV-020](cv-020-the-persons-mcp-servers-in-a-turn/index.md) | The Person's MCP Servers in a Turn | The MCP servers a person wrote in their own Pi configuration give their tools to a mediated turn, a failing server never takes the turn down, and nothing in a Journey's folder can add one | ✅ Done |
| [CV-021](cv-021-mirror-pocket/index.md) | Mirror Pocket | A person reaches the Mirror on their own computer from a phone, reads a Conversation, sends a message, follows the turn and cancels it, with the Mirror and its files staying on that computer | 🔄 Open, delivering |

## Delivery Arc — Operable Agent Cockpit

| Code | Delivery Story | Outcome | Status |
|------|----------------|---------|--------|
| [DS-001](ds-001-inherited-desktop-agent-baseline/index.md) | Inherited Desktop Agent Baseline | Existing parent-roadmap work gives Harness a Tauri app, Journey sidebar, live Pi invocation, response normalization and rich chat rendering | ✅ Done |
| [DS-002](ds-002-local-session-lifecycle/index.md) | Local Session Lifecycle | Navigator can start, clear and manage an in-memory chat session with explicit lifecycle state and no hidden Pi continuity | ✅ Done |
| [DS-003](ds-003-agent-provider-configuration/index.md) | Agent Provider Configuration | Navigator can inspect and adjust the local Pi command and invocation mode from the app instead of environment variables only | ✅ Done |
| [DS-004](ds-004-agent-run-control/index.md) | Agent Run Control | Navigator can see a running invocation clearly and cancel without restarting the app | ✅ Done |
| [DS-005](ds-005-local-conversation-history/index.md) | Persisted Journey Conversation | Harness preserves and restores the single local conversation for each Journey across app restarts | ✅ Done |
| [DS-006](ds-006-journey-management/index.md) | Journey Management | Navigator can switch across Journey sessions, search Journeys, order the list and pin important Journeys | ✅ Done |
| [DS-007](ds-007-workspace-context-attachments/index.md) | Workspace Context Attachments | Navigator can attach arbitrary local files by explicit path through picker or drag/drop while Pi remains responsible for reading and interpretation | ✅ Done |
| [DS-008](ds-008-provider-settings-persistence/index.md) | Persistent Agent Configuration and Journey Overrides | Harness remembers non-sensitive global agent defaults and lets each Journey inherit or override its model and thinking level | ✅ Done |
| [DS-009](ds-009-concurrent-journey-operations/index.md) | Concurrent Journey Operations | Navigator can operate multiple Journey-bound Pi runs concurrently without cross-run event, response, control or persistence leakage | ✅ Done |
| [DS-010](ds-010-journey-structure-management/index.md) | Journey Structure Management | Navigator can create, position and configure canonical Journeys from the Harness through explicit model-free Mirror transactions | 🟢 Done |
| [DS-011](ds-011-isolated-development-and-user-app-environments/index.md) | Isolated Development and User App Environments | Navigator can run a stable daily-use app and an unmistakable development app backed by Mirror Dev side by side without installation, Harness-state or Mirror-database collisions | 🟢 Done |
| [DS-012](ds-012-durable-turn-lifecycle/index.md) | Durable Turn Lifecycle | Harness gives every dedicated turn one durable, idempotent lifecycle authority so repeated sends, terminal adoption, projection, Mirror delivery and restart recovery no longer depend on distributed inference | 🟢 Done |

## Delivery Arc — Mirror Integration

| Code | Delivery Story | Outcome | Status |
|------|----------------|---------|--------|
| [CV-002.DS-001](cv-002-mirror-integration/ds-001-mirror-journey-and-conversation-import/index.md) | Mirror Journey and Conversation Import | Harness can explicitly import Mirror Journeys, render imported activity and reload a selected Mirror conversation into local Harness state | ✅ Done |
| [CV-002.DS-002](cv-002-mirror-integration/ds-002-mirror-mediated-pi-invocation/index.md) | Mirror-mediated Pi Invocation | Harness invokes Pi through Mirror context so agent work participates in Mirror conversation logging and memory instead of bypassing it | ✅ Done |
| [CV-002.DS-003](cv-002-mirror-integration/ds-003-pi-cli-output-parity/index.md) | Pi/Mirror Operational Loop Parity | The essential send-observe-answer loop preserves the meaningful visible execution phases of Pi with Mirror active | ✅ Done |
| [CV-002.DS-004](cv-002-mirror-integration/ds-004-conversation-and-mirror-context-parity/index.md) | Conversation and Mirror Context Parity | Conversation continuity, Pi-owned context usage/compaction, Journey, identity/persona and Mirror modes shape the live answer | ✅ Done |
| [CV-002.DS-005](cv-002-mirror-integration/ds-005-explicit-conversation-append-boundary/index.md) | Explicit Conversation Append Boundary | Harness records completed Journey turns through a generic explicit Mirror append primitive instead of runtime-session reconciliation | ✅ Done |

## Delivery Arc — Nautilus Method Integration

| Code | Delivery Story | Outcome | Status |
|------|----------------|---------|--------|
| [CV-003.DS-001](cv-003-nautilus-method-integration/ds-001-three-altitude-gui-experiment/index.md) | Three-Altitude Journey Workspace Foundation | Navigator can move among durable Operational, Tactical and Strategic workspace shells while the existing conversation remains usable | ✅ Done |
| [CV-003.DS-002](cv-003-nautilus-method-integration/ds-002-operational-journey-artifacts/index.md) | Operational Journey Artifacts | Artifacts presents a bounded visible Journey-root tree with a safe content, details and metadata viewer | ✅ Done |
| [CV-003.DS-003](cv-003-nautilus-method-integration/ds-003-tactical-journey-synthesis/index.md) | Tactical Journey Synthesis | Tactical view derives missions, evidence and deliverables from Journey activity and artifacts | ✅ Done |
| [CV-003.DS-004](cv-003-nautilus-method-integration/ds-004-strategic-realization-and-value/index.md) | Strategic Realization and Value | Strategic view derives realizations, impacts and value through pragmatic and integrative lenses | ✅ Done |
| [CV-003.DS-005](cv-003-nautilus-method-integration/ds-005-derived-meaning-checkpoints/index.md) | Derived Meaning Checkpoints | Navigator can inspect and correct the movement from provisional interpretation to explicit synthesis | ✅ Done |
| [CV-003.DS-006](cv-003-nautilus-method-integration/ds-006-three-published-journey-projections/index.md) | Three Published Journey Projections | Operational, Tactical and Strategic read models share a versioned, gated publication contract across Ariad, Mirror/Pi and Harness | ✅ Done |
| [CV-003.DS-007](cv-003-nautilus-method-integration/ds-007-ariad-operational-observatory/index.md) | Ariad Operational Observatory | Operational exposes a read-only Ariad observatory for Delivery, Refinement and Exploration structure without becoming an editor | ✅ Done |

## Delivery Arc — Dedicated Nautilus Journey Thread

| Code | Delivery Story | Outcome | Status |
|------|----------------|---------|--------|
| [CV-004.DS-001](cv-004-dedicated-nautilus-journey-thread/ds-001-dedicated-thread-and-generation-contract/index.md) | Dedicated Thread and Generation Contract | Harness represents one Nautilus thread per Journey, append-only generations and one active dedicated Pi/Mirror pair | ✅ Done |
| [CV-004.DS-002](cv-004-dedicated-nautilus-journey-thread/ds-002-journey-first-thread-provisioning/index.md) | Journey-First Thread Provisioning | A central start action creates and activates the dedicated pair before conversation is enabled | ✅ Done |
| [CV-004.DS-003](cv-004-dedicated-nautilus-journey-thread/ds-003-dedicated-turn-integrity/index.md) | Dedicated Turn Integrity | Live turns and recovery remain confined to the active dedicated pair without external parity machinery | ✅ Done |
| [CV-004.DS-004](cv-004-dedicated-nautilus-journey-thread/ds-004-conversation-restart-and-generation-history/index.md) | Conversation Restart and Generation History | Restart creates a fresh activated generation while preserving prior conversation history | ✅ Done |
| [CV-004.DS-005](cv-004-dedicated-nautilus-journey-thread/ds-005-legacy-parity-removal-and-desktop-review/index.md) | Legacy Parity Removal and Desktop Review | Superseded selection, import and reconciliation paths are removed after full desktop validation | ✅ Done |

## Delivery Arc - Private macOS Alpha

| Code | Delivery Story | Outcome | Status |
|------|----------------|---------|--------|
| [CV-005.DS-001](cv-005-private-macos-alpha/ds-001-mirror-desktop-product-boundary/index.md) | Mirror Desktop Product Boundary | External surfaces and new product coordinates express Mirror Desktop while Nautilus method and legacy semantics remain classified and compatible | ✅ Done |
| [CV-005.DS-002](cv-005-private-macos-alpha/ds-002-portable-user-runtime-binding/index.md) | Portable User Runtime Binding | The source-built app binds to each alpha user's own validated Mirror runtime without compiled personal coordinates | ✅ Done |
| [CV-005.DS-003](cv-005-private-macos-alpha/ds-003-reproducible-private-alpha/index.md) | Reproducible Private Alpha | A maintainer builds and privately delivers a verified bundle that an authorized external tester can connect, operate, restart and remove safely | ✅ Done |

## When a Capability Closes

Decided by the Navigator on 2026-12-19. A Capability Value is done when its **Done Condition** (or its Outcome, where it has no separate one) is satisfied, not when every Delivery Story ever named for it is built, and not by counting the stories already in production. What is still pending is asked one question: was it promised by the Outcome or the Done Condition? If it was, the capability stays open. If it was not, it is an improvement and leaves the capability by one of three ways, each recorded in the capability's own page before it closes:

- it becomes a Change Request in a Refinement Story (as CV-016.DS-006 became CR378);
- it is discarded, with the reason (as CV-017.DS-005 was);
- it grows into a Capability Value of its own, when it is new value and not an adjustment.

A story of a Delivery Story is built through its own record. It does not also get a Change Request that repeats it: the Linux stories of RS029 to RS031 did, and each was then tracked twice. A Change Request is for a change that is not a planned story.

## Baseline State and Next Horizon

**CV-010, First-Run Assistant, is Done** (Navigator, 2026-11-03): the 0.3 line runs production, phase 5 closed with the window back. **No horizon is selected.** CV-011 (Embedded Pi), CV-012 (A Canonical Core and Extensions) and CV-013 (Nautilus for Mirror) are captured as candidates (Navigator, 2026-11-03).

**Order to the launch (Navigator, 2026-11-03).** The Navigator will promote the app once it is renamed. Until then, in this order:

1. CR187 (RS026), a correction sent in the first seconds of a turn. ✅ Done: v0.3.0-alpha.13, checked in production 2026-11-04.
2. CR190 (RS026), the person in the header and in their turns. ✅ Done: v0.3.0-alpha.13, checked in production 2026-11-04.
3. [CV-012.DS-001](cv-012-a-canonical-core-and-extensions/ds-001-launch-with-only-the-canonical-set/index.md), the Context Map, the Agent's Canvas, Ariad and the Tactical and Strategic altitudes hidden by default, so they are not launched as canonical functions. ✅ Done: v0.3.0-alpha.14, validated in production 2026-11-04.
4. [CV-013](cv-013-nautilus-for-mirror/index.md), the rename, the last step before promotion. ✅ Done 2026-11-04: Nautilus for Mirror v0.4.0-alpha.1 and `nautilus.mirrormind.sh`.

After the launch (Navigator, 2026-11-04): CV-009 (signing), as soon as Apple allows, so the app is signed once, under its final name; then [CV-011](cv-011-embedded-pi/index.md) (Embedded Pi), starting with its Explorer Mode pass; then [CV-015](cv-015-personas-beside-journeys/index.md) (persona conversations, which left CV-008 on 2026-11-07) and the extension mechanism of CV-012. The Veronica installation item was dropped from the roadmap on 2026-11-13 (Navigator). They add to the app and take nothing away. History: CV-010 was the **selected** horizon from 2026-10-27. On 2026-10-28 it was re-based on a **0.3 line embedding the TypeScript Mirror**, with 0.2 frozen at alpha.58 ([decision](cv-010-first-run-assistant/decision-2026-10-28-the-0-3-line.md)). It was originally decided decided by the Navigator together with the Refinement Suspension. Its first Delivery Story serves people who already use Mirror; installation from nothing follows. CV-009's Apple enrollment is submitted and awaits Apple.

**Linux (Navigator, 2026-11-28).** [CV-016](cv-016-nautilus-on-linux/index.md), Nautilus on Linux, is captured as a candidate with seven candidate Delivery Stories and a test bench: a Linux Mint 22.3 Xfce virtual machine on the Navigator's Mac. It was selected on 2026-12-05, after DS-001 (the bench) measured what the port costs; DS-002, a Linux host runtime, begins first. No code of the app has changed yet.

**Journeys ready to work in (2026-11-28).** [CV-017](cv-017-journeys-ready-to-work-in/index.md), Journeys Ready to Work In, is captured as a candidate from an accepted exploration of how a new Journey is set up, with seven candidate Delivery Stories; the stories of its first, The Journey's Ground, are written. Its first, DS-001, is Done (2026-11-30) and integrated into `main`; DS-002 was closed on the same day (five review items deferred) and waits on the CV-017 branch to enter `main` with DS-003 and DS-004. DS-003 was closed the same day (six review items deferred), a Journey's language kept in the app's preferences; it waits on the CV-017 branch with DS-002 to enter `main` with DS-004. DS-004 was closed on 2026-12-01 (nine review items deferred), Start and set up with a message the app composes; the three went out in alpha.33 on 2026-12-01 and reached `main` the same day with the merge of the release branch, and the other three are not selected. The briefing is written by the embedded Core's `mirror identity set`, so DS-002 needs no new Core call.

**Personas beside Journeys (Navigator, 2026-12-20).** [CV-015](cv-015-personas-beside-journeys/index.md) was designed in Explorer Mode on 2026-12-19 and 2026-12-20, handed off ([exploration](../explorations/cv-015-personas-beside-journeys-the-persona-s-desk-and-its-conversation/index.md)) and selected the same day, its candidate list of 2026-11-07 rewritten into five Delivery Stories. DS-001, One Persona, End to End, comes first: it proves that the conversation sync bears a persona subject before anything else depends on it. It is built in two parts: Part 1, a skeleton on a fixture Journey in a rehearsal home with no Core change, was approved and started on 2026-12-21 on the branch `cv-015-ds-001-one-persona-end-to-end`; Part 2 swapped in four Core changes the same day, validated by the Navigator, and merged into the Core's `main` unreleased, for one Core release after the CV's last Core change. DS-002, The Desk, was planned on 2026-12-21.

CV-001 through CV-007 formed the completed Mirror Desktop baseline. CV-007 has since been reopened for one incremental Delivery Story, In-App What's New, without invalidating the trusted self-update evidence completed through DS-003. CV-001 through CV-006 remain completed historical contracts.

CV-009, Trusted macOS Distribution, is the other planned horizon. It closes a trust boundary the completed release and self-update work does not establish: that macOS recognizes the bundle as software signed by its accountable publisher. It is independent of CV-008, which is done, and is not selected.

CV-008, Conversation Spaces, is the planned product horizon translated from an accepted `mirror-desktop` exploration and subsequent explicit Navigator additions. It contains five independent Delivery Stories covering Steering, expanded cross-Journey concurrency, multiple conversations per Journey, voice prompt composition and Conversation search with turn navigation. All five are done and the Navigator closed it on 2026-11-13; Persona Conversation Spaces (DS-003) left on 2026-11-07 for CV-015.

## Delivery Arc - Versioned macOS Release

| Code | Delivery Story | Outcome | Status |
|------|----------------|---------|--------|
| [CV-006.DS-001](cv-006-versioned-macos-release/ds-001-release-candidate-and-provenance/index.md) | Release Candidate and Provenance | A maintainer can promote one clean authorized source revision into a uniquely versioned macOS release candidate whose tag, bundle artifact, checksum, provenance and release notes agree without publishing an in-app update channel | ✅ Done |

## Delivery Arc - Trusted Self-Update

| Code | Delivery Story | Outcome | Status |
|------|----------------|---------|--------|
| [CV-007.DS-001](cv-007-trusted-self-update/ds-001-update-channel-and-compatibility/index.md) | Update Channel and Compatibility | Mirror Desktop can inspect one configured authoritative release channel, identify whether a newer release is available, verify that its metadata is well formed and compatible, and present release notes without downloading or installing the update | ✅ Done |
| [CV-007.DS-002](cv-007-trusted-self-update/ds-002-verified-update-installation-and-recovery/index.md) | Verified Update Installation and Recovery | After explicit user consent, Mirror Desktop can download, verify, safely apply and recover or roll back an authorized compatible release without touching Mirror state | ✅ Done |
| [CV-007.DS-003](cv-007-trusted-self-update/ds-003-end-to-end-in-app-self-update/index.md) | End-to-End In-App Self-Update | A user running Mirror Desktop is notified when a trusted compatible newer version is available, clicks Update, and the installed app updates with relaunch verification and rollback protection | ✅ Done |
| [CV-007.DS-004](cv-007-trusted-self-update/ds-004-in-app-whats-new/index.md) | In-App What's New | The user can understand the meaningful changes in the exact offered release within the self-update experience and revisit its authoritative release notes | ✅ Done |

## Delivery Arc - Conversation Spaces

The codes identify the six accepted product demands. Current approved sequence after DS-002 is DS-004, then DS-003, then DS-005 so the shared conversation substrate precedes persona destinations. DS-006 is accepted into the roadmap without an assigned delivery position.

| Code | Delivery Story | Outcome | Status |
|------|----------------|---------|--------|
| [CV-008.DS-001](cv-008-conversation-spaces/ds-001-steering-during-active-turns/index.md) | Steering During Active Turns | Navigator can submit an additional message to the exact running turn and correct the agent's course without cancelling and silently restarting it | ✅ Done |
| [CV-008.DS-002](cv-008-conversation-spaces/ds-002-expanded-concurrent-journey-turns/index.md) | Expanded Concurrent Journey Turns | Mirror Desktop admits more simultaneous turns across independent Journeys through a bounded observable policy without cross-run leakage | ✅ Done |
| [CV-008.DS-004](cv-008-conversation-spaces/ds-004-multiple-conversations-per-journey/index.md) | Multiple Conversations per Journey | Navigator keeps the existing Journey-level workspace, explicitly focuses one Journey to browse additional Conversations, and can organize Mirror history or continue it through an agent handoff without a Mirror core update | ✅ Done |
| [CV-008.DS-005](cv-008-conversation-spaces/ds-005-voice-prompt-composition/index.md) | Voice Prompt Composition | Navigator can record a spoken prompt and place its transcription into the active composer for review and explicit sending | ✅ Done |
| [CV-008.DS-006](cv-008-conversation-spaces/ds-006-conversation-search-and-turn-navigation/index.md) | Conversation Search and Turn Navigation | Navigator can find text in the active Conversation and jump among recognizable turns without manually traversing the full transcript | ✅ Done |

## Delivery Arc - Trusted macOS Distribution

Software Zen is the intended Apple Developer Program organization and responsible publisher. The three Delivery Stories move from custody to a signed bundle to a verified, deliberately promoted artifact. No external account action, credential operation or distribution promotion is authorized by their presence here.

| Code | Delivery Story | Outcome | Status |
|------|----------------|---------|--------|
| [CV-009.DS-001](cv-009-trusted-macos-distribution/ds-001-software-zen-publisher-and-credential-custody/index.md) | Software Zen Publisher and Credential Custody | The Apple organization identity, release roles, encrypted VPS custody and personal-Mac release-runner procedure are explicit, minimal and auditable | 🟡 Planned |
| [CV-009.DS-002](cv-009-trusted-macos-distribution/ds-002-signed-macos-release-runner/index.md) | Signed macOS Release Runner | An authorized clean revision can produce a Developer ID-signed, Hardened Runtime Mirror Desktop bundle with inspectable signing evidence | 🟡 Planned |
| [CV-009.DS-003](cv-009-trusted-macos-distribution/ds-003-notarized-artifact-verification-and-promotion/index.md) | Notarized Artifact Verification and Promotion | A signed release candidate can be notarized, stapled, verified on a clean macOS host and deliberately admitted to the existing distribution route | 🟡 Planned |

## Delivery Arc - First-Run Assistant

| Code | Delivery Story | Outcome | Status |
|------|----------------|---------|--------|
| [CV-010.DS-001](cv-010-first-run-assistant/ds-001-find-and-connect-an-existing-mirror/index.md) | Find and Connect an Existing Mirror | A person with Mirror already installed sees it found, every requirement checked in plain language, and connects with one confirmation | Superseded (0.3: DS-005 phase 5a) |
| [CV-010.DS-005](cv-010-first-run-assistant/ds-005-speak-to-the-typescript-core/index.md) | The 0.3 Line: Mirror Desktop on an Embedded TypeScript Mirror | A 0.3 line hosts the TypeScript Core in-app on its own database, never touching production; 0.2 is frozen at alpha.58 and production migrates last | ✅ Done |

## Boundaries

- This roadmap is about Harness as a desktop application body.
- Nautilus method integration enters through user-visible Journey projections, not a form-based duplicate ontology.
- Pi remains the agentic operator.
- Each active Nautilus generation owns one dedicated native Pi session and one dedicated native Mirror conversation; external conversations remain independent and never become Nautilus transcript authority.
- Harness must not silently execute work, mutate files, invoke Mirror, or persist state without explicit user action.
- Local-first desktop operation is the default assumption.

## References

- [Baseline reconciliation plan](baseline-reconciliation-plan.md)
- [Baseline reconciliation receipt](baseline-reconciliation-receipt.md)
- [Conversation Spaces exploratory handoff](../explorations/conversation-spaces/index.md)
- [Journey setup exploratory handoff](../explorations/set-up-a-new-journey-from-the-start-journey-surface/index.md)
- [Ariad adoption](ariad-adoption.md)
- [Technical debt ledger](technical-debt-ledger.md)
- [App architecture](../../architecture/app-architecture.md)
- [App principles](../../product/app-principles.md)
- [Pi interaction model](../../product/pi-interaction-model.md)
