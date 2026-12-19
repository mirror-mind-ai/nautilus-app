[< RS036](index.md)

# CR383: Say What the Turn Loads From the Person's Pi

**Status:** captured 2026-12-19; nothing built
**Difficulty (estimated):** small, from the unknowns and the work each CR names; the Navigator corrects it
**Driver:** Navigator
**Delivery:** none yet
**Requested:** on 2026-12-19, when the Navigator closed CV-020: its DS-004, outside the Done Condition, left the capability as a Change Request.

## Friction

A person who brings their own Pi setup does not know what a Nautilus turn loads from it, from where, and what it leaves out. The measurement of CV-020.DS-001 found it, and the guide does not say it yet.

## What Is Known

Read from CV-020, not built.

- The story: the guide for people who bring their own Pi setup says what is loaded, from where, and what is not.
- The facts it needs are in the CV-020 measurement and in the alpha.39 note: the servers of the person's own `~/.pi/agent/mcp.json` load in a mediated turn, a Journey folder's `.pi/mcp.json` does not, and what the person switched off in their Pi settings stays off.
- The story was [CV-020.DS-004](../../roadmap/cv-020-the-persons-mcp-servers-in-a-turn/index.md), named and not planned.

## Not Known

Which guide it joins, now that the manual of CV-019 is being planned; whether the manual is the right home.

## To Plan When It Is Pulled

Write it in the place the manual gives, from the measurement and the alpha.39 note, and check each line against the code.
