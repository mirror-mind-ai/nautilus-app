# Debt Review — CV-017.DS-002

## Status

review:defer

## Summary

Five items deferred, all recorded in the TS-2 and TS-4 stories: (1) the agent does not read process/agreements.md in a delta turn, so a rule written there reaches later turns only through the conversation, a known limit to revisit; (2) case F, the agreement after a compaction, was not measured and waits for the compaction notice defect to be fixed; (3) mirror identity set creates a Journey for an unknown id, a Core change that needs its own authorization; (4) each briefing write copies the whole database first, 2 to 3 s on a 120 MB home; (5) a runtime laid out before the launchers reports STALE and must be rematerialized before a release from this branch.

## Child Work Packages

- CV-017.DS-002.TS-1
- CV-017.DS-002.TS-2
- CV-017.DS-002.TS-3
- CV-017.DS-002.US-1
- CV-017.DS-002.TS-4

## Boundary

No push or release action is authorized by this checkpoint.
<!-- ariad-seal sha256:fd5d7f05091fa601c7b9275ed274861b9e2ed3558ce267b63a6da9d5cc4b0539 — Ariad wrote this file and rewrites it only while this line matches the text above it. Edit the file and Ariad will leave it as it is. -->
