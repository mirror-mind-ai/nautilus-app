[< CV-017](../index.md)

# CV-017.DS-001 - The Journey's Ground

**Status:** ✅ Done

Pulled on 2026-11-29 and planned the same day; validated by the Navigator in the dev app over two routes and closed on 2026-11-30 ("aceito. feche a ds"). Integrated into `main` on 2026-11-30 as the first unit of coherence of CV-017.

## Outcome

When a Journey is created, the app plans its folder from the tree, creates it with the five starting
files of the project, process and product triad, and registers it with the Core, with no model. The
person can choose an existing folder instead, and nothing that exists is overwritten. A Journey made
this way is ready to talk: its first turn runs in its own folder.

## Candidate Stories

| Code | Story | Type | Outcome | Status |
|------|-------|------|---------|--------|
| [CV-017.DS-001.TS-1](cv-017-ds-001-ts-1-plan-a-new-journeys-folder-from-the-tree/index.md) | Plan a New Journey's Folder From the Tree | Technical Story | A pure plan names the folder of a Journey about to be created and says what is there now, creating nothing | ✅ Done |
| [CV-017.DS-001.TS-2](cv-017-ds-001-ts-2-create-the-folder-and-the-starting-files/index.md) | Create the Folder and the Starting Files | Technical Story | One native command creates the planned folder and the five starting files from one tested text, and never changes a file that exists | ✅ Done |
| [CV-017.DS-001.TS-3](cv-017-ds-001-ts-3-create-then-register/index.md) | Create, Then Register | Technical Story | The create path plans, creates and only then sends `create_journey` with the folder, and a refused registration leaves the folder in place and says where | ✅ Done |
| [CV-017.DS-001.US-1](cv-017-ds-001-us-1-choose-where-the-journey-lives/index.md) | Choose Where the Journey Lives | User Story | The New Journey form shows the planned folder and lets the person choose an existing one instead | ✅ Done |
| [CV-017.DS-001.US-2](cv-017-ds-001-us-2-see-the-ground-ready/index.md) | See the Ground Ready | User Story | Right after creating a Journey, the person finds its folder and its starting files in the Agentic Field | ✅ Done |

## Order

TS-1 comes first. TS-2 needs the plan of TS-1, and TS-3 needs TS-2. US-1 needs TS-1 and TS-3. US-2
closes the story.

## Decisions to Confirm When the Story Is Planned

- The ground is made with the Journey's creation, because the Core registers only a folder that
  exists (CV-017, Open Before Planning).
- In a folder the person chose, the app creates only the missing starting files and says which.
- The root of a new root Journey follows the folder the person's other root Journeys share when they
  agree, `~/Mirror Journeys` otherwise.

## Done Condition

Every story above is done. A Journey created in the dev app, under a test folder the Navigator chose,
has its folder at the planned path with the five files, is registered with the Core with that path, and
its first turn runs there. No existing Journey's folder was moved, created or changed by the story.
