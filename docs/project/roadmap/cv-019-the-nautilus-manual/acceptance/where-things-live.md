[< Acceptance](README.md)

# Where Things Live

**Q6. Does Nautilus send my conversations anywhere?**
Source: `docs/privacy.md`.
Must say (read): no telemetry, analytics, crash reporting or account; conversations, Mirror and Journey
files stay on the machine; prompts and context travel only to the model provider the person configured,
under that provider's terms; the one request of the app is the update check, carrying version and
platform. Note for DS-002: `privacy.md` names `updates.mirrormind.ai` while the guides name
`updates.mirrormind.sh`; settle which is true before either is shipped.

**Q7. If I uninstall Nautilus, do I lose my Mirror and my conversations?**
Source: `docs/privacy.md`.
Must say (read): no; the program is removed and the data is not; a later install finds it; deleting it
is a separate act in the file manager.

**Q8. Where does Nautilus keep my Journeys' conversations on disk?**
Source: `docs/architecture/settlement-durable-state-model.md`, `docs/architecture/app-architecture.md`.
Must say (to confirm): the Pi session as the agent's transcript, the app's own projections beside it,
and which of them is the authority. The agent must give the layout per system and must not guess a path.

**Q9. What is a Mirror home, and why does the app show "Create your Mirror"?**
Source: CV-010, CR318.
Must say (to confirm): the home is the folder holding the person's Mirror; the screen offers to create
one when none is found; since CR318 an incomplete installation no longer shows that screen.

**Q10. What does the app do with an image I paste into the composer?**
Source: CR304, CR305.
Must say (read): a pasted image is kept as a copy under `pasted/` and attached; on Windows a file copied
in Explorer is attached where it is, with nothing copied; a screen capture, which has no file, is kept
as in CR304.
