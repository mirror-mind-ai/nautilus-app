[< RS016](index.md)

# CR324: Give the Anthropic Install Test Room to Run a Fresh Binary

**Status:** planned 2026-12-04; investigated and measured, nothing built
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

## Not Done

- Nothing is implemented at the time of writing.
- The cause of the slow first run of a fresh script is not established.

## Falsifier

With the limit at 1 s, the case "checks Claude Code starts with a throwaway home" times out; with 30 s it passes alone, and the whole suite is green in at least three runs in a row on `main`. If it still times out at 30 s, the cause is not the one measured and this CR reopens.
