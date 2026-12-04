[< RS016](index.md)

# CR324: Give the Anthropic Install Test Room to Run a Fresh Binary

**Status:** done 2026-12-04, on the Navigator's word; on branch `cr324-anthropic-install-test-timeout` (`39ee2c1a`), merged into `main` on 2026-12-04 (`db076e0d`)
**Driver:** Navigator
**Requested:** on 2026-12-04, in this Journey, after a test of the Anthropic provider's installer timed out in two full runs of the suite on `main` while preparing a release: "investigate the Anthropic install test", and then "register and implement CR324".

## Friction

`src/tests/cr173AnthropicInstall.test.mjs` timed out at the 5,000 ms default in two of the four full-suite runs I did (5.2 s each), and passed alone nine of nine every time. It is a test that is right and slow, and when it fails it stops the suite from being green, which a release's `npm-tests` gate needs.

**Measured, not guessed:**

- Alone, the case "checks Claude Code starts with a throwaway home" takes about 0.8 s. With 24 busy loops on a 12-CPU machine it took 1.7 s, so CPU load alone does not explain it.
- In the full suite, on a copy of the file instrumented with timers (removed afterwards), the step that runs the stub `claude` script, `checkVersion`, averaged 1.8 to 3.1 s and reached 4.2 s; building the tarballs took about 100 ms; the rest of the install is small. The failing case calls the install twice and the first one runs that script for real, so it adds up to about 5 s.
- The three cases that run the default `checkVersion` (lines 77, 104 and 128) are the ones exposed; the others take under 400 ms.

**Not proven:** why running a script just written to disk gets slow under the suite. I suspect the system's check of a new executable, which several test files trigger at once while other sessions also build on this machine, but I measured that the step is slow, not what makes it slow.

**Production is not affected:** there `checkVersion` runs the real, signed Claude Code binary once, with its own 60 s limit (`mirror-host/pi-install.mjs`).

## What was planned

Give the three cases that run the stub for real a limit of 30 s, as a third argument to `it`, with a comment that says why. Nothing else changes: the test still runs the real default `checkVersion`, which is what the cases are for. Replacing it with a double was considered and left out, because the case "checks Claude Code starts" exists to see the real exec.

## Built and tested

Worktree `~/.cache/nautilus-cr324`, branch `cr324-anthropic-install-test-timeout`, cut from local `main`, one commit (`39ee2c1a`), one file: `src/tests/cr173AnthropicInstall.test.mjs`, where the three cases that run the stub for real take `FRESH_BINARY_TIMEOUT_MS`, 30 s, with a comment that says why. No production code changed.

The red is artificial and I say so: with the limit at 300 ms, the three cases timed out ("Test timed out in 300ms"), which shows the limit is what decides them; at 30 s all nine pass. Three full runs of the suite in a clean environment and a throwaway `HOME`, with `/usr/sbin` on the `PATH`: 435 files, 3,675 tests passed, 10 skipped, every time; `npm run build` passes. Before the change, two of four full runs on `main` failed on this test.

**A wider finding, not acted on:** with 24 busy loops on the 12 CPUs, a full run passed the Anthropic test but failed two cases of `src/tests/cv010DevTsHome.test.mjs`, which spawn the host; run alone they pass (5 of 5). The same class of problem, a default 5 s limit on tests that spawn processes, exists elsewhere and only shows under heavy load. A project-wide `testTimeout` is the alternative to giving each file its room; I did not take it because it would hide slowness in tests that should be fast, and it is the Navigator's call.

## Observed

Nothing beyond the runs above. The cause of the slow first run of a fresh script is still not established.

## Closed

On 2026-12-04 the Navigator wrote "pode fechar, fazer push e gerar release" (close, push and generate the release). The CR has no app to validate in, so the word followed the record above and was not preceded by a run of theirs.

Delivery: merged into `main` by a merge commit (`db076e0d`). `src/` on `main` is identical to the tested branch, `npm run build` passes, and the suite on the merged `main` passed twice in a row: 437 files, 3,677 tests, 10 skipped, the first time since the timeout appeared that two runs there were both green. The wider finding about `cv010DevTsHome.test.mjs` under heavy load stays open and is not a CR.

## Not Done

- ~~Nothing is implemented at the time of writing.~~ Built, see above.
- The cause of the slow first run of a fresh script is not established.

## Falsifier

With the limit at 1 s, the case "checks Claude Code starts with a throwaway home" times out; with 30 s it passes alone, and the whole suite is green in at least three runs in a row on `main`. If it still times out at 30 s, the cause is not the one measured and this CR reopens.
