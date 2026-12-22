[< Parent](../index.md)

# CV-015.DS-004.US-4 - One Field Chamber for Journeys and Personas

**Status:** 🟠 Implemented: revision built on 2026-12-22 on the branch `cv-015-ds-004-the-personas-views`, waiting for the Navigator's validation (`b4f9bcc9`)
**Type:** User Story

---

## User Story

In order to answer why a Journey has a chamber and a persona has none,
As a person using the app,
I want one chamber named for what it holds, governing every place,
So that turning it on or off changes Journeys and personas alike, and its words say so.

## Outcome

Settings › Chambers says Field Chamber, with the appendix's intro and card. The persisted id stays `journey`. Its switch
governs a persona's place as it governs a Journey's: off, both show the conversation alone. CR393's tests take the new
words; the comments name the chamber as the code already describes it. The manual gains "What is a chamber?" with its
pair.

## Acceptance Behavior

```text
Given Settings › Chambers
When the person reads it
Then it names the Field Chamber and the views it holds in a Journey and in a persona

Given the Field Chamber turned off
When the person opens a persona, then a Journey
Then each shows its conversation alone
```

## Scope

- The chamber's words, its gate on a persona's place, the manual's question and its pair.

## Out Of Scope

- A switch per view. A second chamber. Migrating the persisted id.

## Validation

Vitest; the Navigator's steps 2 and 11.
