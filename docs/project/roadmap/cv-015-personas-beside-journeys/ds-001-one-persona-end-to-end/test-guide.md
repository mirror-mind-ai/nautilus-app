[< Story](index.md)

# Test Guide - CV-015.DS-001

Part 1 changes behavior, so it is built test first. What the agent proves is in the automated section;
what only the Navigator can see is in the Navigator section. Nothing here runs against the production
Mirror home, any `~/.mirror-minds` path, or among the Navigator's real Journeys; every run binds a
rehearsal home under a test folder, and the dev app's previous binding is kept beside and restored.

## Aggregate Validation

Part 1 passes when every child story below passes and the Part 1 close condition of
[the story](index.md) holds in the dev app: a turn with the Strategist settles in the Pi session at
`<home>/personas/estrategista/`, in the turn journal and in the rehearsal home's database under the
fixture Journey; the conversation resumes after a restart; a Journey conversation turns exactly as
before; and a release build or an unmarked home refuses the persona conversation.

## Child Work Packages

- CV-015.DS-001.TS-1, TS-2, TS-3, TS-4, TS-5, US-1

## Automated Validation

All commands run from the worktree `~/.cache/nautilus-cv015`, in a clean environment, as the machine
policy requires. The first run is taken before any change, as the baseline.

```bash
T=$(mktemp -d); env -i PATH=$HOME/.cargo/bin:/usr/local/bin:/usr/bin:/bin:/usr/sbin:/sbin HOME=$T TMPDIR=$T npx vitest run
T=$(mktemp -d); env -i PATH=$HOME/.cargo/bin:/usr/local/bin:/usr/bin:/bin:/usr/sbin:/sbin HOME=$T TMPDIR=$T npx tsc --noEmit -p .
(cd src-tauri && T=$(mktemp -d); env -i PATH=$HOME/.cargo/bin:/usr/local/bin:/usr/bin:/bin:/usr/sbin:/sbin HOME=$T TMPDIR=$T cargo test)
env -i PATH="/usr/local/bin:/usr/bin:/bin" HOME="$(mktemp -d)" npm run -s roadmap:check
```

The frontend build (`npx vite build`) runs before `cargo test`, and the two suites never run at the
same time. From TS-7 the worktree embeds the Core branch through the dev pin, and TS-8 deletes the
`persona-skeleton` feature, so there is one cargo run, not two. Pass: every suite green on the dev pin,
`roadmap:check` ready, and the counts at the end are the baseline plus the tests both parts added. Fail:
any red test, any count that dropped, or a baseline that was not green before the first change.

**The test each story starts with.**

- **TS-1**: the two subject modules read `persona--estrategista` as a persona and any plain slug as a
  Journey, refuse a malformed key, and are the only files that match the prefix in a source search.
- **TS-2**: with the feature and a marked temporary home, the bridge registers
  `fixture-persona-estrategista` once and translates both Core calls; without the feature or the
  marker, provisioning refuses and creates nothing; the release profile compiles no fixture symbol.
- **TS-3**: provisioning a persona key makes the desk, the thread, the catalog and one Mirror
  Conversation in a temporary home, and a second call reuses them; a Journey key behaves byte for
  byte as the pinned tests say.
- **TS-4**: the envelope names the persona and no Journey; the cwd is the desk; `prepare_turn` sends a
  null `journeyId`; the journal record reaches `settled` with the receipt `accepted`.
- **TS-5**: the Journey-turn pinning tests, written before any persona code, stay green; the registry
  audit shows no consumer receives a persona key.
- **US-1**: the persona click opens Conversation beside Prompt; outside the fence Conversation says it
  is not available yet; `renderToStaticMarkup` tests cover both.
- **TS-9**: a persona key sent as a Journey id is refused by the real Core on provisioning and on the
  append, the app reports it and no Journey gains a conversation, message or memory; a held persona
  conversation is not rebound onto a Journey; the reserved prefix is refused as a Journey slug on
  creation and rename, on both pins.

## Navigator Validation

In the dev app opened from the worktree, bound to the rehearsal home (the validating turn gives the
exact command and the binding steps, and restores the previous binding afterwards).

1. **Click the Strategist in the Personas tab, then Start.** Expect its place with Conversation and
   Prompt, the name and glyph in the header, and a plain Start the first time. Fail: a Journey view
   opens, another Journey's name or colour shows, or the persona screen replaces the place.
2. **Send a message.** Expect streaming as in a Journey, then a settled turn. Fail: no stream, an
   error, or a turn that never settles.
3. **Read the three bodies.** Expect the desk `<home>/personas/estrategista/` as the Pi session's `cwd`
   (the session itself stays in the app's `pi-sessions/`), a `settled` journal record, and the
   Conversation with `journey` empty and `persona` `estrategista` in the home's database. Fail: any
   body missing, or anything written to a Journey.
4. **Restart the app and click the Strategist.** Expect the same conversation. Fail: a new empty one.
5. **Open a Journey and send a message.** Expect today's behavior exactly. Fail: any difference.
6. **The fail-closed fence** is TS-9's test, not a Navigator step now: a persona key sent through an
   unbranched seam is refused by the Core and writes nothing to any Journey. The rehearsal marker and
   its refusal left with TS-8.

Part 1 closes only on the Navigator's word after these steps.

## Navigator Validation - Part 2 (US-2)

In the dev app on the dev pin, bound to a fresh rehearsal home (the validating turn prepares it and
gives the command; the Part 1 home keeps its fixture leftovers and is not reused). The home seeds the
Core's own personas, so the Strategist is `strategist`.

1. **Click the Strategist in the Personas tab, then Start.** Expect its place with Conversation and
   Prompt, and a plain Start the first time.
2. **Ask across subjects.** Send a question another persona would be routed to, like a money or a
   health question. Expect every answer to come from the Strategist, signed `◇ strategist`, whatever
   the subject. Fail: an answer signed by another persona, or a turn routed to a Journey.
3. **Restart and click the Strategist again.** Expect the same conversation. Fail: a new empty one.
4. **Open a Journey and send a message.** Expect today's behavior exactly, with the doorman routing
   personas there as it always has. Fail: any difference.

Part 2 closes only on the Navigator's word after these steps.

**Validation (2026-12-21, Part 2).** The Navigator ran the steps in the dev app bound to `~/Mirror Homes/cv015-personas-p2`
on the dev pin: a medical question in the Strategist's conversation came signed `◇ strategist`, a
finance question kept the Strategist, the turn settled with no error after the receipt fix
(`d9000361`), and after restarting the app the question and the answer were there. The binding was
restored to `~/Mirror Homes/cv017-ds002`; the rehearsal binding is kept beside as
`runtime-home.v2.json.cv015-personas-p2`.

## Runs

Every run in the worktree `~/.cache/nautilus-cv015`, clean environment, throwaway `HOME`, cargo with
`CARGO_TARGET_DIR=~/.cache/nautilus-cv015-target` and the person's `CARGO_HOME` and `RUSTUP_HOME`
passed through (with `HOME` alone thrown away, rustup finds no toolchain).

| When | What | Frontend (vitest) | `tsc` | Cargo | Notes |
| --- | --- | --- | --- | --- | --- |
| 2026-12-21 | Baseline at `8868d470`, before any change | 505 files, 4417 passed, 13 skipped | clean | 719 passed, 15 ignored, 3 warnings | `vite build` green |
| 2026-12-21 | TS-1 at `0905441e` | 506 files, 4456 passed, 13 skipped | clean | 722 passed, 15 ignored, 3 warnings | +39 frontend, +3 Rust; no new warning; production `front-door.log` and `backups/` unchanged since 2026-12-20 |

| 2026-12-21 | TS-5, the Journey regression, at `819dbaa1` | 506 files, 4459 passed, 11 skipped | clean | 727 passed, 15 ignored, 3 warnings | +1 frontend, +5 Rust; two tests of `privateAlphaPreflight.test.ts` now run instead of skipping, because the host runtime was materialized in the worktree for the real-host test; that ignored test ran green on its own against the pinned Core |

| 2026-12-21 | TS-2 at `b017a1ba` | 507 files, 4463 passed, 11 skipped | clean | 734 passed, 15 ignored, 3 warnings; with `--features persona-skeleton`, 741 passed, 16 ignored, 3 warnings | +4 frontend, +7 Rust without the feature, +6 more with it; the 8 real-host tests ran green with the feature; production `front-door.log` gained three `identity` reads at 09:22 and 09:23 that the agent's runs did not make (identical runs from 09:26 to 09:30 left nothing) |
| 2026-12-21 | TS-3 at `26e54f7d` | 507 files, 4463 passed, 11 skipped | clean | 744 passed, 15 ignored, 3 warnings; with `--features persona-skeleton`, 751 passed, 17 ignored, 3 warnings | +10 Rust; 9 real-host tests green with the feature; no frontend change, so no `vite build`; production `front-door.log` unchanged since 09:23:03 and no `personas/` there |
| 2026-12-21 | TS-4 at `0afef809` | 507 files, 4467 passed, 11 skipped | clean | 751 passed, 15 ignored, 3 warnings; with `--features persona-skeleton`, 758 passed, 17 ignored, 3 warnings | +4 frontend, +7 Rust; 9 real-host tests green; `vite build` green |
| 2026-12-21 | TS-7 at `e38ea9c7` | 508 files, 4478 passed, 11 skipped | clean | 751 passed, 15 ignored, 3 warnings; with `--features persona-skeleton`, 758 passed, 17 ignored, 3 warnings | dev pin to the Core branch `5fc756ac`; +2 test edits and the vendored branch tarball; 9 real-host tests green on the branch runtime; `requireReleasedCore` refuses the pin |
| 2026-12-21 | US-2 at `d9000361` | 507 files, 4477 passed, 11 skipped | clean | 751 passed, 21 ignored, 3 warnings | +1 ignored real-host context test; 13 real-host tests green; a persona receipt fix in the append pipeline after the Navigator's first pass |
| 2026-12-21 | TS-9 at `2b8b19c6` | 507 files, 4473 passed, 11 skipped | clean | 751 passed, 20 ignored, 3 warnings | +3 ignored real-host fence tests; 12 real-host tests green on the dev pin; the two pin-neutral fence tests green on the official pin (`e0cf10c`) too; `vite build` green |
| 2026-12-21 | TS-8 at `e59f415a` | 507 files, 4473 passed, 11 skipped | clean | 751 passed, 17 ignored, 3 warnings | the swap on the dev pin; the `persona-skeleton` feature, fixture module and rehearsal fence deleted; 9 real-host tests green with no feature, including the persona conversation held to the seeded `strategist` |
| 2026-12-21 | US-1 at `4c763104` | 508 files, 4478 passed, 11 skipped | clean | no Rust change; `cargo check --features persona-skeleton` green | +11 frontend; the dev app built and launched with the feature, bound to `~/Mirror Homes/cv015-personas`; production `front-door.log` gained an `identity` write with its backup at 14:25 that no agent command made (see the note below) |

The real-host test runs with
`MIRROR_HOST_RUNTIME=~/.cache/nautilus-cv015/.mirror-host/runtime/darwin-x64 cargo test -- --ignored real_host`
after `node scripts/mirror_host_pin.mjs materialize`, in the same clean environment. From TS-8 the
persona real-host tests run without any feature: `real_host_holds_a_persona_conversation` and
`real_host_prepares_a_known_persona_and_refuses_an_unknown_one`. The dev app opens with plain
`npm run tauri:dev`; the `--features persona-skeleton` suffix left with the feature.

**Note on production (2026-12-21).** The production `front-door.log` gained three `identity` reads at
09:22 and 09:23, and at 14:25 an `identity` write that archived `memory_20261221_142550.zip` and
refreshed `frontdoor-pre-write-backup.db`. No agent run made them: every suite ran with `env -i` and a
throwaway `HOME`, no `mirror` command was run against production, and the same suites before and
after left nothing. They match another session writing identity.

**Validation (2026-12-21).** The Navigator ran the six steps in the dev app bound to `~/Mirror Homes/cv015-personas` and reported that everything worked: "Parte 1 Validada". Part 1 is closed. The dev app's binding was restored to `~/Mirror Homes/cv017-ds002`; the rehearsal binding is kept beside as `runtime-home.v2.json.cv015-personas`.
