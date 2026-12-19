[< RS030](index.md)

# CR357: Say Why a Linux Update Could Not Be Installed

**Status:** captured 2026-12-07; nothing built
**Difficulty (estimated):** small, from the unknowns and the work each CR names; the Navigator corrects it
**Driver:** Navigator
**Requested:** on 2026-12-07, in this Journey, after the bench run of CV-016.DS-005.US-2: "Capture a proposta das mensagens como CR357 na RS032 (captured, nada construído)".

## Friction

On the Linux bench the update's refusals left the AppImage intact and the app open, which is right, but two of them said too little and one said nothing:

- **A folder the person cannot write.** The whole 133 MB was downloaded and then the panel said "Permission denied (os error 13)". It names neither the folder nor what to do.
- **A cut download.** The panel said "error decoding response body". It does not say the download was interrupted, nor that nothing was changed.
- **A restart on a machine without the mount helper.** The update installed, the app closed and did not reopen, with no word: the runtime's refusal went to the log of a program the person did not start from a terminal. It happens when the app was started with `--appimage-extract-and-run`; it does not when it was started with the variable `APPIMAGE_EXTRACT_AND_RUN=1`.
- The signature of another key, by contrast, said "The signature was created with a different key than the one provided", which is the shape the others should have.

The evidence is in [CV-016.DS-005.US-2](../../roadmap/cv-016-nautilus-on-linux/ds-005-linux-updates-and-a-release-route/cv-016-ds-005-us-2-what-a-person-meets-when-the-update-cannot-happen/index.md), rows R3, R4 and R6.

## What was planned

Nothing yet; this is a capture. A proposal to be decided after DS-005: check, before downloading, that the folder of the AppImage can be written, and say which folder and where to move the file; say that a download was interrupted and that nothing was changed; and, when the restart cannot happen, say so before the app closes, or restart in the extraction mode the app was started in. Whether any of it is built, and in what order, is the Navigator's.

## What was built

Nothing.

## Not Done

- Everything: no test, no code, no decision about the order.

## Falsifier

Each of the four situations above, run again on the bench, ends with a sentence a person can act on, and the AppImage they had is still intact.
