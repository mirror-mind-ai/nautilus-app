# Debt Review — CV-017.DS-001

## Status

review:defer

## Summary

Two items are deferred, none blocks the story. One: in the first validation run a child Journey was registered as a root with a folder under the roots directory, and it could not be reproduced afterwards; if it happens again the dialog text is needed to find the cause. Two: the form does not warn before submitting that the chosen id already exists in the tree, so the person learns it from the Core's refusal, which now leaves nothing on disk. The folder the app prepares is remembered only for the running process, so an app closed between preparing and registering leaves an empty folder, which is harmless and is completed or reused on the next attempt.

## Child Work Packages

- CV-017.DS-001.TS-1
- CV-017.DS-001.TS-2
- CV-017.DS-001.TS-3
- CV-017.DS-001.US-1
- CV-017.DS-001.US-2

## Boundary

No push or release action is authorized by this checkpoint.
<!-- ariad-seal sha256:a57b71e1ee492ac0ec812cc553e9fb7d85ad90299313e0acaefba53a3bbe4c74 — Ariad wrote this file and rewrites it only while this line matches the text above it. Edit the file and Ariad will leave it as it is. -->
