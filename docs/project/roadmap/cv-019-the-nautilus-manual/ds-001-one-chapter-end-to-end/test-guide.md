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
| TS-1 | a turn built for a Journey carries `--skill` with the bundled skill's path and no other skill flag; a skill path outside the bundle's resources is refused by the constructor; the assertion on `mirror_runtime_skill_paths` is unchanged; a compaction and every other Pi invocation of the app carry no `--skill`; `--no-skills` is still on every turn | to write |
| TS-2 | the bundle configuration of each channel still carries `mirror-host/` unchanged and adds the manual resource; the staged resource holds only `guide/`, `reference/`, `troubleshooting/` and `SKILL.md`; it holds no symlink; no relative link of a shipped page leaves the resource | to write |
| TS-3 | `SKILL.md` has a valid name (`nautilus-manual`) and a description over the minimum that says what it does and when it applies; every path in its body exists in the staged resource | to write |
| TS-4 | `AGENTS.md` names the rule; the first page opens with `covers:` naming files that exist | to write |
| US-2 | every link of `docs/manual/index.md` and of the chapter resolves, and the chapter cites a source for each fact of Q2, Q3 and Q5 | to write |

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

Fail if any turn carries a skill other than the app's, if the shipped resource holds anything outside its four parts, if an
answer states a fact the chapter does not contain, or if the isolation of any turn changed.
