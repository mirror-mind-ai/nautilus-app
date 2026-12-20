[< Acceptance](README.md)

# When a Turn Goes Wrong

**Q21. The reasoning says it was truncated. Did the model stop thinking?**
Source: CR319.
Must say (read): no; the app keeps only the beginning of a long thought ("longer than the app keeps")
and, past the turn's ceiling, does not keep the rest; the model's own thinking was not limited. Settled

**Q22. A Journey says its conversation could not be loaded, with a runtime_read_failed reason. What happened?**
Source: CR307.
Must say (read): seen in alpha.29, a Pi session past 256 MiB crossed the inspection bound and the Journey
could not be opened; alpha.30 reads the session in two passes, so size no longer blocks it. The agent
says alpha.29 and alpha.30 and does not claim how early the bound existed. Settled

**Q23. A turn ended and I saw no answer or no reason. Is there a rule?**
Source: `docs/project/refinement/rs025-legible-endings-for-a-turn-that-ends-badly/index.md`, CR159, CR160.
Must say (read): the criterion: every abnormal ending either names itself or offers an exit that is
not force-quitting; a silent one is a bug to report. Settled

**Q24. I pressed Enter twice and the message was sent twice. Why not?**
Source: CR313 (done 2026-11-30, alpha.32).
Must say (read): since alpha.32 a send takes a gate (`createSendAdmissionGate`): one Enter is admitted per send until its run is reserved, so a second Enter in that window does nothing. Recorded limit: the guard was proven by tests on the gate and its wiring, and by the Navigator's use; the window itself was not driven in a running app by the assistant. Settled

**Q25. A code box appears empty in an answer. Is that a bug?**
Source: CR312, CR314, CR315, CR359.
Must say (read): it was a bug, with four paths, each fixed: CR312 (alpha.32) took the code fence out with the Ariad block it held; CR314 (alpha.34) took Ariad blocks out of the live comments of a run; CR315 (alpha.34) took a mode banner out with the fence it came in; CR359 (alpha.38) left no empty code box where an Ariad block was. A box drawn on an older version is expected; one on alpha.38 is worth reporting. Settled