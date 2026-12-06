[< RS029](index.md)

# CR328: The Pin Names linux-x64

**Status:** done 2026-12-05, validated by the Navigator, who ran the checks below: `verify` read READY and the suite read 17 passed. The code is on the branch `cv-016-nautilus-on-linux` and was merged into `main` by `87ac008b` on 2026-12-06: capability work reaches `main` by unit of coherence, as a separate act
**Driver:** Navigator
**Requested:** on 2026-12-05, in this Journey, approving the plan of CV-016.DS-002: "Abra a RS029 com uma CR por história (TS-1 a TS-4, US-1, US-2)". This CR carries the story CV-016.DS-002.TS-1.

## Friction

The story and its reasons are in [CV-016.DS-002.TS-1](../../roadmap/cv-016-nautilus-on-linux/ds-002-a-linux-host-runtime/cv-016-ds-002-ts-1-the-pin-names-linux-x64/index.md) and in the [plan](../../roadmap/cv-016-nautilus-on-linux/ds-002-a-linux-host-runtime/plan.md). In short: the app has no name for `linux-x64`, so it cannot make a Mirror on Linux.

## What was planned

The story's acceptance behavior and its tests first, as written there. This document carries the status and the evidence; the story carries the intent.

## What was built

On the branch `cv-016-nautilus-on-linux` (worktree `~/.cache/nautilus-cv016`, cut from `origin/main` at `43dbda95`), commit `8754173c`:

- `PLATFORMS` in `scripts/mirror_host_pin.mjs` lists `linux-x64`; `mirror-host/pin.json` pins `node-v24.22.2-linux-x64.tar.gz`, sha256 `361718c4...482a9`.
- Tests first, red before the code: the new pin test (a linux-x64 entry is present, correctly named and hashed, and a pin that lacks, misnames or mis-hashes it is refused), the flipped `bundleConfig("linux-x64")` assertion, and the platform list. The Windows zip test is skipped where the system `tar` is not bsdtar (`tarWritesZip` in `src/tests/support/posix.mjs`).
- Green after: `cv010HostPin` 17 passed; the 12 test files that read the pin, 125 passed and 2 skipped; `node scripts/mirror_host_pin.mjs verify` READY, all in a clean environment on the Mac.

## Not Done

- The hash was checked against the bytes of the downloaded archive, and they match Node's list. **Its PGP signature was not verified**: this Mac has no `gpg`. The plan asked for the signature or a second fetch; the second fetch was done, the signature was not.
- Not run on Linux: `materialize` is TS-2.
- Not merged into `main`, not pushed.

## Falsifier

`node scripts/mirror_host_pin.mjs verify` accepts the pin, and removing the `linux-x64` entry from `pin.json` makes it refuse with "Node has no archive pinned for linux-x64".
