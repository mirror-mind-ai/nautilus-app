[< Parent](../index.md)

# CV-017.DS-001.US-2 - See the Ground Ready

**Status:** 🟡 Candidate
**Type:** User Story

---

## User Story

As a person who has just created a Journey,
I want to find its folder and its starting files in the Agentic Field,
So that I can see where what is worth keeping will go.

## Outcome

Right after creation, the Agentic Field of the new Journey shows `project/`, `process/` and
`product/` with their five files, each readable in the viewer, and the project readme carries the
Journey's name and description.

## Acceptance Behavior

```text
Given a Journey just created with "Create a folder for me"
When the person opens its Agentic Field
Then the three folders and the five files are there,
  and the project readme shows the Journey's name and description

Given a Journey created in an existing folder that already held a project readme
When the person opens that readme
Then it is the person's own text, unchanged
```

## Scope

- The Agentic Field as it is today; no change to it is expected.

## Out Of Scope

- The briefing, the level card and the canvas strip, which come with DS-002, DS-004 and DS-005.

## Validation

The Navigator's look in the dev app, on the Journeys made for US-1.
