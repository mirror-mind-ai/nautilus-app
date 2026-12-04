[< Story](index.md)

# Test Guide - CV-018.DS-003

Built test first, with fakes for `gh`, `ssh`, `scp` and HTTP. Nothing here reads the real key, writes to the host, creates a release or pushes.

## Aggregate Validation

Passes when the route's tests pass in a clean environment (`/usr/sbin` on the PATH) and the dry-run plan and a fake confirmation, read by the Navigator, show only the arm64 names and lanes.

## Automated Validation

| Story | Test |
|-------|------|
| TS-1 | the arm64 names (download alias, its manifest, checksums, GitHub assets) are derived in one place and share none with the x64 and Windows sets; staging writes the alias and its manifest and leaves `latest.json` and `nautilus-latest.dmg` out |
| TS-2 | verification reads every lane manifest, the alias manifest and the bytes behind the alias and the archive, and fails on a stale version, a missing signature, the x64 archive on the lane, a digest that is not the confirmed one |
| TS-3 | `plan` writes nothing; `prepare` refuses a missing tag, a missing or not-green CI run, a descriptor that does not match, an archive of the wrong architecture, a signature that does not verify against the public key; `publish` without `--yes` is a dry run; with `--yes` the stages run in order (assets, archive and download, manifests last), resume after a failure, and a failed verification stops before the evidence; the confirmation and the state carry no key |
| TS-4 | the guide names the commands, the lane and the download, and says what is not covered |

## Navigator Validation

US-1.

## Pass and Fail

Fail if any x64 or Windows name, lane or manifest differs from before, or if a test could reach the real host or the key.
