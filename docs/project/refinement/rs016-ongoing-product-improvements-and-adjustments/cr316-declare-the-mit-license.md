[< RS016](index.md)

# CR316: Declare the MIT License

**Status:** done 2026-12-01, closed by the Navigator after the Foundation application was submitted; delivered on `main` in `7bdb3662`, with the two pages the form asks for added in `9a77a9f0` and `5218de69`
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

This CR blocked the Foundation application, because the application names the license of a public project and the reviewer follows that link. The application itself was the Navigator's own act, outside this workbench, and it is not a Change Request.

What the application needed beyond the declaration, and what this CR therefore ended up carrying, was two pages it asks for by URL. The download page: the Windows section of the README now says that signing is being arranged through the SignPath Foundation (`9a77a9f0`), written in the future tense because the installer is not signed yet. The privacy policy: `docs/privacy.md` (`5218de69`), read from the source before writing it down, since the form asks for one when the software collects data and this app collects nothing.

The order was: this CR reached the default branch, both pages answered, and the Navigator submitted the form on 2026-12-01 ("Form submitted"). The application also asked, in its `Reputation` field, only what is true: the embedded runtime's 4,285 npm downloads in November 2026, testers on both systems, and that adoption is a small circle today. The Foundation may still refuse on that field, which is a fact about the project and not a defect in the application.

The Foundation's question about signing volume, which Rodrigo asked to have asked, has no field in the form. It goes by e-mail, to the address the Foundation answers from.

The Windows signing work itself is not captured here, because its shape depends on the answer: SignPath's CI route if the Foundation accepts, a paid certificate if it refuses. It becomes capturable once that answer arrives.
