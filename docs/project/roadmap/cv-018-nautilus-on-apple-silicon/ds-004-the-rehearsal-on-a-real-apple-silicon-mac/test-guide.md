[< Story](index.md)

# Test Guide - CV-018.DS-004

TS-1 to TS-3 are built test first with fakes, as in DS-003. US-1 is the real thing and the only part that needs a Mac with an Apple chip.

## Automated Validation

| Story | Test |
|-------|------|
| TS-1 | the rehearsal overlay differs from the arm64 one only by its folder; the preflight reads it as arm64-rehearsal and blocks it as production and the reverse; the rehearsal folder is not inside the production one |
| TS-2 | the workflow fires on `rehearsal/**` and not on tags or the default branch, holds no secret, takes the version from the branch name and refuses a name that is not a rehearsal version; the descriptor check accepts a ref in place of a tag |
| TS-3 | the route with `--channel rehearsal` publishes only under the rehearsal base URL, uploads nothing to GitHub, commits and pushes nothing, refuses a production version, and the production route refuses a rehearsal base URL |

## Navigator and Tester Validation (US-1)

The tester follows the procedure and reports: the version before and after, whether the app offered the update by itself, whether it installed and reopened, whether the data is intact, any macOS prompt, and the time of the first opening of the arm64 app. The agent also reads, from the host, that the app polled the rehearsal lane (the access log, if it can be read).

## Pass and Fail

Pass: N installed, N+1 offered, installed, reopened on N+1 with the data. Fail on any of those, or if a production path was written. A failure is recorded as a finding, not retried silently.
