[< Story](index.md)

# Test Guide - CV-019.DS-001

Built test first. Nothing here touches production, a signing key or any Mirror home that is not a throwaway. The suite runs in a
clean environment with a scratch `HOME`, as the machine's policy requires, and the dev app is bound to a rehearsal home.

## Aggregate Validation

Passes when every child story passes and the Navigator, in a dev build, gets right answers to Q2, Q3 and Q5 from the chapter
with the repository out of reach, and reads the chapter on GitHub from the README in two clicks.

## Automated Validation

| Story | Test | Red before |
|-------|------|-----------|
| TS-1 | the extension answers `resources_discover` with its own folder and registers nothing else; it is offered only when the resource holds `SKILL.md` beside it; a mediated turn names it beside the person's extensions; no turn carries `"--skill"`; the isolation test is unchanged | yes (3 red, `8634dab1`), green in `593216ac` |
| TS-2 | the stable config maps `_skill/SKILL.md` and `_skill/extension.mjs` to the root of `nautilus-manual/`; it ships nothing else than them and the shipped parts; every shipped part that exists is declared; no symlink; no relative link leaves what ships; no channel overlay replaces an entry; the pinned runtime carries no manual; a cargo run finds the manual beside its executable, and the turn looks there | yes: 2 vitest and 2 Rust red, `dfd9e2d0`; the guards on symlinks, links and undeclared parts were seen failing on a temporary probe; green in `8f85d5fb` |
| TS-3 | the name is `nautilus-manual` and Pi's rules hold; the description names install, update, Windows, Linux and macOS; every shipped page is indexed by a path that exists; the body asks to name the page and to say when the manual does not cover a question | yes (3 of 4 red), `48ef9404`; green in `25290d51` |
| TS-4 | `AGENTS.md` holds the rule with the same commit and the **Manual** line; the protocol has "The Manual Line" with `none: <reason>` and the Pull Request case; every shipped page opens with `covers:` naming files that exist | yes (2 of 3 red), `70b06ea8`; green in `46673e02` |
| US-2 | the README links the manual's index, which links the chapter; the chapter opens with `covers:` naming files that exist; every relative link resolves; the Linux floor, the PowerShell line, the four download addresses and the app's two sentences match their sources | yes (6 of 6 red), `48ef9404`; green in `25290d51` |

## Navigator Validation

**US-1**, in a dev build, in a Journey whose folder is not the repository and whose home is a rehearsal one:

1. Open a Conversation and ask, without naming the skill: *"O instalador do Windows diz que uma política de controle de
   aplicativos bloqueou o arquivo. O que faço?"* (Q2)
2. Ask: *"O AppImage não abre e o terminal fala de fusermount."* (Q3)
3. Ask: *"O app fechou sozinho no meio de uma atualização. Algo deu errado?"* (Q5)

For each, compare the answer with the **Must say** of the question in `acceptance/`, and ask the agent where it read it. The
answer should name the page. If the agent answers without having read the manual, say so: that is a failure of the description,
not of the chapter. Then ask something the manual does not cover and see that the agent says so instead of inventing.

**US-2**: open the repository's README on GitHub, reach the chapter in two clicks, and follow each link.

## Pass and Fail

Fail if any turn carries `--skill` or a skill other than the app's, if the shipped resource holds anything outside its five parts, if an
answer states a fact the chapter does not contain, or if the isolation of any turn changed.
