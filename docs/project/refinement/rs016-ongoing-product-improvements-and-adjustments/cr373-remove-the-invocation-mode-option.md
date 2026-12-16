[< RS016](index.md)

# CR373: Remove the Invocation Mode Option

**Status:** captured 2026-12-16; read against the code, nothing built
**Driver:** Navigator
**Requested:** on 2026-12-16, in this Journey, after validating the display choices of PR #52 in Settings › Advanced: "Crie uma CR para removermos a opção do Advanced 'Invocation mode' (a não ser que seja realmente necessária)."

## Friction

Settings › Advanced offers "Invocation mode": **Mirror runtime Pi** (the default) or **Raw local Pi**. CR292 moved it there because choosing Raw "may lose what the app is for". An option whose wrong choice breaks the app and whose right choice is always the default is a cost for the person and a branch for the code.

## What Was Found

Read from the code on 2026-12-16. Whether Raw is still used by anyone was not measured; nothing in the app leads to it except this select.

- **What Raw does.** In `raw`, the text sent to Pi is the older task packet that asks for one fenced JSON mission draft (`createRawPiInvocationPrompt`), and Pi runs without its RPC mode (`rpcMode` is true only for `mirror` and outside safe test mode, `piProcessStream.ts`). In the Rust shell, `mirror` is what turns on the global extensions, `--no-extensions`, the MCP built-ins, the usage-limits extension and the Mirror context folder (`main.rs`, `config.invocation_mode == "mirror"`).
- **What the person loses by choosing Raw.** The Journey authority block, the Mirror context, the person's extensions and MCP servers (CV-020), the conversation as Pi's own session, compaction signals, the usage readings of #52. In short, the product.
- **What still reads it.** `AgentInvocationMode` in `providerConfig.ts`; the settings validator, which rejects any value but `mirror` and `raw` (`agentProfile.ts`); `defaultPiProviderConfig` and `safeTestProviderConfig`, which is `raw` on purpose (safe test mode runs `cat`, with no Pi); the Advanced select and the paragraph about Raw; a small number of tests.
- **What a stored `raw` does after removal.** Someone who chose Raw has `invocationMode: "raw"` in their agent settings file. The validator would throw on a value it no longer knows, so the removal needs to read an old `raw` as `mirror` rather than fail to open the settings.

## What Would Be Planned

1. **Decide with the Navigator before building:** remove the select and keep the mode in code for safe test mode only (the smaller change), or remove the `raw` route altogether (task-packet prompt, the non-RPC path, `AgentInvocationMode`), which leaves safe test mode as its own flag. The second is the cleaner end and a larger diff; the first is what this CR recommends, with the second left as a follow-up.
2. **Measure** whether any home the Navigator keeps has `invocationMode: "raw"` stored, and whether the Windows contributors use it.
3. **Tests first:** an old `raw` in the settings file opens as `mirror` (and is written back as `mirror` on the next save); Settings › Advanced has no Invocation mode; safe test mode still runs.
4. **Validate in the dev app:** Advanced no longer shows the select; a settings file holding `raw` opens without error and runs a mediated turn.

## Not Done

Nothing built. Out of scope: safe test mode itself, which stays under Diagnostics.

## Falsifier

If a person or an internal test path depends on Raw to do something the mirror route cannot, found in step 2, the option stays and this CR is parked with that reason written here.
