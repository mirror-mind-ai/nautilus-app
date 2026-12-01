[< RS016](index.md)

# CR316: Declare the MIT License

**Status:** in_progress 2026-12-01, delivered on `main` in `7bdb3662` at the Navigator's word ("commit e push"), after reading the diffs and asking for the `authors` field to say the same thing as the copyright line; waiting for the Navigator's word to close as done
**Driver:** Navigator
**Requested:** the Navigator, on 2026-12-01, answering the Windows signing demand brought by Rodrigo: the intention is MIT for the app, the same as the Core and the installer.

## Friction

The repository declares no license at all. There is no `LICENSE` file, `src-tauri/Cargo.toml` says `license = "UNLICENSED"`, and `package.json` says `"private": true` with no `license` field. The Core and the Mirror installer are MIT; Nautilus for Mirror, which embeds the Core, contradicts both.

This is not only tidiness. The Windows Smart App Control blocks the unsigned installer on new Windows 11 machines, with no "run anyway", so the only way out today is disabling the protection for the whole computer. The free route is the SignPath Foundation, which signs open source projects: it verifies that the project it signs carries an OSI-approved license in the public repository. A repository with no license and a manifest reading `UNLICENSED` is a project it cannot accept, and the application form asks for the license as a fact the reviewer checks. So the declaration is what unblocks the external request, not a document to write afterwards.

`docs/release/windows-release.md` already records the decision as owed: "Not code-signed yet; the hand download says what to click... the same later decision (SignPath Foundation or Azure Trusted Signing), to be taken once for both."

## What Changes

- `LICENSE` at the repository root: the MIT text verbatim, with `Copyright (c) 2026 Alisson Vale and contributors`. The start year is the first commit of the repository, 2026-08-24; "and contributors" covers the contributions to the same work without naming each one.
- `src-tauri/Cargo.toml`: `license = "UNLICENSED"` becomes `license = "MIT"`. It is the only occurrence of the string in the repository.
- `package.json`: `"license": "MIT"` is added. The package stays `"private": true`, which is about publication to npm and is untouched.

No behavior, no runtime artifact, no build output changes.

## Scope

The declaration covers the source in this repository. What the installer embeds keeps its own licenses and is not relicensed here: the Mirror Core inside `vendor/mirror-host` (MIT), `yaml` (ISC), and Pi. The application is a work that assembles them; that the assembled bundle ships under MIT does not rewrite the terms of what it carries, and their notices are not removed.

`docs/release/windows-release.md` records the signing decision as still owed. It is not part of this CR: it changes when the Foundation answers, in a documentation change of its own.

## Acceptance

The default branch of the public repository declares MIT in the three places a reader looks: a `LICENSE` file at the root, the `license` field of the Rust manifest and the `license` field of the Node manifest. GitHub's own license detection reads the repository as MIT.

## Validation

The Navigator read the diff of the three files, and asked for one correction before it was committed: `authors` said `Mirror Mind` while the copyright said Alisson Vale and contributors, so the manifest described an owner the LICENSE did not. The Navigator word was "commit e push" on 2026-12-01.

`cargo metadata` reads the manifest after the change (`authors` and `license` as above), and `package.json` parses with `"license": "MIT"`. There was nothing to see in a running app and nothing to exercise on a device: this is a declaration, and the check is that it says what was decided, in the places it belongs.

## Falsifier

The public repository still shows no detected license, or a reader who opens the manifests finds `UNLICENSED` or no license field: this CR reopens.

## Ordering and Dependencies

This CR blocks the Foundation application, because the application names the license of a public project and the reviewer follows that link. The application itself is the Navigator's own act, outside this workbench; it is not a Change Request. It carries one question of its own, whether the Foundation limits signing volume, which is asked in the form and answered there.

The order is: this CR reaches the default branch, the Navigator applies, and only then does the Windows signing work become capturable with a known scope (SignPath's CI route, or a paid certificate if the Foundation refuses). That later work is not captured here, because its shape depends on the answer.
