[< Parent](../index.md)

# CV-016.DS-001.US-2 - Read What Linux Costs

**Status:** 🟡 Candidate
**Type:** User Story

---

## User Story

As the Navigator,
I want one reading that sets the findings of the bench beside the decisions CV-016 left open,
So that I choose whether Linux enters, and in what order, from a measurement.

## Outcome

A short reading, written here after TS-1 to TS-4 and US-1 are done, with three parts: the findings,
the decisions the bench answered, and the decisions it did not.

## Acceptance Behavior

```text
Given TS-1 to TS-4 and US-1 are done
When the Navigator reads this file
Then each finding is listed with the Delivery Story that owns it, from DS-002 to DS-007,
  an order is proposed with its reason,
  each open decision of CV-016 is marked answered by the bench, or still open and why
```

## Scope

- Findings grouped by owner, not by the order they happened.
- The decisions the bench can answer: FUSE 2 and the artifact, the engine and the frontend, the floor
  from glibc and WebKitGTK. The ones it cannot: ARM64, Wayland, other distributions, voice, the status
  of the first release.
- A proposal for the Navigator's word, not a decision.

## Out Of Scope

- Selecting CV-016, opening RS029 or creating CRs. Each is the Navigator's own word.
- Any edit to the source, a workflow, a release or the site.

## Validation

The Navigator reads it and either selects the capability, or leaves it a candidate with what they
learned.
