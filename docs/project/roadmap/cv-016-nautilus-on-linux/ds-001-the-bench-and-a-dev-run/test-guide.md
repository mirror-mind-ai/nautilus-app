[< Story](index.md)

# Test Guide - CV-016.DS-001 The Bench and a Dev Run

Nothing here changes the app, so there is no automated test of behavior. What is validated is that
the records are true and can be reproduced.

## Automated Validation

On the Mac, after every edit of the roadmap documents, in a clean environment:

```bash
env -i PATH="/usr/local/bin:/usr/bin:/bin" HOME="$(mktemp -d)" npm run roadmap:check
```

Pass: `Mirror Desktop roadmap: READY`. Fail: any finding; the document that caused it is corrected
before anything else.

On the Mint guest, from the clean clone, in a clean environment (the commands are written to the
guide by TS-2, and the exact form is fixed there):

```bash
env -i PATH="$PATH" HOME="$(mktemp -d)" npm ci
env -i PATH="$PATH" HOME="$(mktemp -d)" npm test
```

The Rust check and `npm run tauri:dev` follow the same form. The machine policy applies in the guest
as it does on the Mac: a test or a smoke never runs with an inherited environment.

## Navigator Validation

| Story | The Navigator checks | Pass | Fail |
|-------|----------------------|------|------|
| TS-1 | The five rows of Recorded Facts, each against its command run again in the guest | Every value reproduces | A value differs from the command, or a fact is guessed |
| TS-2 | A second run of the Linux section on a fresh clone | Nothing to add or correct | A package or a step the guide lacks |
| TS-3 | The record of the dev run | Another person meets the same first failure or the same window | The record cannot be reproduced |
| TS-4 | The list of failures | Each names a surface and a browser feature | A failure without a cause, or a pass without a check |
| US-1 | Their own look at the window in UTM | They say what is wrong and it is written as they said it | The record says what they did not say |
| US-2 | The reading | Each finding has an owner DS and each open decision is marked answered or still open | A finding without an owner, or a decision answered without evidence |

## Validation Evidence

Recorded in each story's own file as it runs. Bench preparation, decision 1 of the plan, read on 2026-11-28:

| Measure | Where it was read | Target | Result |
|---------|-------------------|--------|--------|
| Memory | `free -h`, total | 6 GiB | 5.8 GiB visible; 6144 MiB in UTM |
| Disk the guest sees | `lsblk`, `sda` | 30 GiB | 30G |
| Root partition | `lsblk`, `sda2`, mounted on `/` | Grown with the disk | 19.5G; not grown yet |
| Root filesystem | `df -h /`, `/dev/sda2` | Grown with the partition | 20G shown (rounded up); 9.2G used; 8.9G available; not grown yet |
| Disk image | UTM bundle, qcow2 header | 30 GiB virtual | 30.00 GiB virtual; 9.7 GB on the Mac |
| CD drive | UTM configuration; `lsblk`, `sr0` | No image | No image; empty drive |

Second reading, after `sudo growpart /dev/sda 2` (about 18:52 local time, from the disk's write time):

- Partition table: partition 2 grew from 19.5 GiB to 29.5 GiB. Its start is unchanged (sector 1050624), so no data moved; its end is sector 62914526, the last usable sector of a 30 GiB disk. The sizes agree: 62914526 - 1050624 + 1 = 61863903 sectors.
- The kernel's view of the partition: not read yet. `lsblk` after the boot is the check.
- Backup GPT header: its position is not checked yet. `sudo fdisk -l /dev/sda` after the boot is the check.
- Restore point: `Linux 2` in the UTM VM folder, made on 2026-11-29 at 08:43, after the growpart (2026-11-28, about 18:52), so it carries the grown partition table. Its disk is its own file (one hard link, a different inode from the original), its image was closed cleanly when copied (QCOW2 dirty bit clear), and it matches the original: 6144 MiB, 2 CPUs, 30 GiB virtual. The original's image is closed too, so the VM was not running at 08:50. It restores the boot and the filesystem resize; it does not undo the growpart, which ran without one.

Third reading, 2026-11-29, with the original `Linux` booted:

- Kernel view: `lsblk` shows `sda2` at 29.5G, so the kernel reads the grown partition.
- Partition table: `sudo fdisk -l /dev/sda` reads a 30 GiB GPT disk, with `sda2` from sector 1050624 to 62914526 (61863903 sectors). It printed no GPT warning, so the backup header is where it should be and `sgdisk -e` is not needed.
- Filesystem: not grown yet.

Fourth reading, 2026-11-29, same guest:

- Filesystem type: ext4 (`df -T /`), on `/dev/sda2`.
- `sudo resize2fs /dev/sda2` ran online, with no error: `old_desc_blocks = 3, new_desc_blocks = 4`. The filesystem is now 7732987 4 KiB blocks long, which is 29.5 GiB.
- `df -h /`: Size 29G, Used 9.3G, Avail 19G, Use% 34%. The size reads below the partition's 29.5 GiB because `df` does not count the space ext4 keeps for its own structures (inode tables, journal). The 30G estimated earlier was wrong.

TS-1 is validated, and its facts are in its own file (2026-11-29).

TS-2, round 1 (2026-12-05): the Linux section was followed on `Linux`; the frontend steps pass and `cargo check`
finishes (2 m 27 s); the record is in the story. Round 2 runs on a fresh clone of `Linux 2`.
