[< Parent](../index.md)

# CV-018.DS-001.TS-2 - An arm64 Update Configuration

**Status:** 🟢 Built on the branch (`5e56d844`); record in [the story](../index.md#what-was-built-ts-2-and-ts-3-2026-12-04)
**Type:** Technical Story

---

## Technical Story

In order that an arm64 app poll a lane of its own,
As the build,
I want an overlay configuration whose updater endpoint is the fixed arm64 lane, and a preflight that accepts it only for that build,
So that the installed x64 and Windows apps keep their endpoint and the guard stays whole for them.

## Acceptance Behavior

```text
Given the user-channel configuration
When the preflight reads it
Then it still demands {{target}} and {{current_version}}, and is ready

Given the arm64 overlay merged over the user-channel configuration
When the preflight reads it
Then the endpoint is https://updates.mirrormind.sh/nautilus/macos-arm64/{{current_version}}/latest.json,
  the public key is the user channel's, and the report is ready

Given the user-channel configuration with the fixed arm64 lane, or the arm64 overlay with {{target}}
When the preflight reads either
Then it is blocked and says which crossing it found
```

## Notes

The preflight learns the build's kind (user, arm64) from an explicit argument, not from the endpoint text, so a typo cannot change which rule applies. Nothing builds with the overlay yet; DS-002 does.
