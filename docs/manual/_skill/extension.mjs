// The manual of the installed app, handed to Pi as a skill.
//
// This file lies at the root of the bundle's `nautilus-manual/`, beside `SKILL.md` and the shipped
// chapters. Turns run with `--no-skills`, which stops Pi's discovery; Pi still adds the skill paths an
// extension answers `resources_discover` with, so the manual reaches the agent with no `--skill` flag.
// It answers with the folder it lives in and nothing else: no tool, no command, no other event.

import { dirname } from "node:path";
import { fileURLToPath } from "node:url";

const MANUAL = dirname(fileURLToPath(import.meta.url));

export default function nautilusManual(pi) {
  pi.on("resources_discover", () => ({ skillPaths: [MANUAL] }));
}
