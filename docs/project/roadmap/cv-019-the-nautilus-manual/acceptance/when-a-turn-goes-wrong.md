[< Acceptance](README.md)

# When a Turn Goes Wrong

**Q21. The reasoning says it was truncated. Did the model stop thinking?**
Source: CR319.
Must say (read): no; the app keeps only the beginning of a long thought ("longer than the app keeps")
and, past the turn's ceiling, does not keep the rest; the model's own thinking was not limited.

**Q22. A Journey says its conversation could not be loaded, with a runtime_read_failed reason. What happened?**
Source: CR307.
Must say (read): in alpha.29 a Pi session past 256 MiB crossed the inspection bound and the Journey
could not be opened; alpha.30 reads the session in two passes, so size no longer blocks it. The agent
must say which versions are affected.

**Q23. A turn ended and I saw no answer or no reason. Is there a rule?**
Source: `docs/project/refinement/rs025-legible-endings-for-a-turn-that-ends-badly/index.md`, CR159, CR160.
Must say (read): the criterion: every abnormal ending either names itself or offers an exit that is
not force-quitting; a silent one is a bug to report.

**Q24. I pressed Enter twice and the message was sent twice. Why not?**
Source: CR313.
Must say (to confirm): one Enter is admitted per send until its run is reserved.

**Q25. A code box appears empty in an answer. Is that a bug?**
Source: CR312, CR314, CR315, CR359.
Must say (to confirm): it was one, an Ariad block or a mode banner leaving its fence empty behind;
fixed across CR312, CR315 and CR359; the agent must say which alpha carries each.
